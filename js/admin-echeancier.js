/* Versus · 🗓️ L'ÉCHÉANCIER DE L'ADMIN (Théo, 09/12/2026 : « tout ce qui arrive dans les mois à venir », et la feuille de route : les chantiers).
   Premier sous-onglet de Réglages › 🛠️ Admin (js/admin.js). Chargé à la demande, seulement quand l'admin l'ouvre : un joueur ne le charge jamais.
   ▸ Les DATES viennent du code (constantes déjà là : APERCUS, VN, AW, VA, SAISON, TICKET_MOIS, PREPA des jeux du calendrier, SEM_JEUX…), pour ne jamais être fausses.
   ▸ Les ÉTATS (construit, validé par Théo, santé) et les CHANTIERS : les deux tables juste en dessous, à tenir à jour à la main.
   ▸ Aucun contenu secret : jamais le nom d'un jeu, une énigme, un lieu ; seulement « Grand jeu de mars », « Fouille de mai »…
   Affichage compact (10/12/2026) : 🚧 Chantiers, filtres, ⏭️ Prochain, le mois en cours déplié, les autres mois repliés, le passé tout en bas.
   Tests : outils-tests/techeancier-compact.js, outils-tests/tadmin-themes.js */
"use strict";

/* =====================================================================================================
   ✏️ À TENIR À JOUR (Théo ou Claude) : une ligne par sujet.
   construit : "oui" | "en cours" | "à faire"     validé par Théo : "oui" | "à valider"     santé : "ok" (aucun bug connu) | "bug" (bug connu) | "?" (pas encore testé)
   ===================================================================================================== */
const ECH_ETATS = {
  //  sujet          construit    validé       santé   petite note (facultative, jamais un secret)
  avent26:        ["oui",       "oui",       "ok"],
  votenoel:       ["oui",       "oui",       "ok",   "captures validées le 09/12"],
  fouille:        ["oui",       "oui",       "ok"],
  enquete:        ["oui",       "oui",       "ok"],
  photo27:        ["oui",       "oui",       "ok",   "captures validées le 11/12, chaque 8 en 2027"],
  ori27:          ["oui",       "oui",       "ok",   "ouvre le 16 (février : le 14), une seule tentative"],
  annonce20:      ["oui",       "oui",       "ok",   "captures validées le 11/12, chaque 20 en 2027"],
  manche:         ["oui",       "oui",       "ok"],
  saison27:       ["oui",       "oui",       "ok"],
  gj2027:         ["oui",       "oui",       "ok"],
  pj2027:         ["oui",       "oui",       "ok"],
  ticket:         ["oui",       "oui",       "ok"],
  failles:        ["oui",       "oui",       "?",    "pas encore ouvertes aux joueurs"],
  fleau:          ["oui",       "oui",       "ok",   "check-up du 16/12 : dates, robots, aperçu, 2028+ ; essai admin contre 3 robots"],
  roifailles:     ["oui",       "oui",       "?"],
  coffre:         ["oui",       "oui",       "?"],
  awards27:       ["oui",       "oui",       "?"],
  votemi27:       ["oui",       "oui",       "?"],
  va27:           ["oui",       "oui",       "?"],
  bascule2028:    ["oui",       "oui",       "ok",   "branchée le 17/12 (v24.01), jusqu'en 2050"],
  cartes2028:     ["oui",       "oui",       "ok"],
  cartes2029:     ["oui",       "oui",       "?"],
  cartes2030:     ["oui",       "oui",       "?"]
};
/** 🔧 les chantiers (la feuille de route) : état "en cours" | "à faire" | "fait" (fait récemment) | "idée" ; validé "oui" | "à valider" ;
    clé (6e case) : l'identifiant gardé par le serveur quand Théo touche « 👍 Je valide » (lettres, chiffres, - ; ne jamais la changer) */
const ECH_CHANTIERS = [
  //  état        validé       icône  intitulé                                   petite note                                       clé                 séances  quand (avant 1er janvier « noel » | « 2027 » | « plus tard »)
  // 🔝 CE QUI RESTE, par priorité (mis à jour le 17/12/2026 : Théo a tout validé, « pour éviter d'avoir 66 chantiers ») ; tout en bas, ce qui est fait
  // avant le 1er janvier
  ["fait", "oui", "🌀", "Variantes des Failles plus douces", "✅ v24.00 · pause + zone sûre au changement, houle au surf, brouillard qui s'épaissit, vent qu'on sent, toile entre les mondes", "ch-failles-douces", 1, "noel"],
  ["fait", "oui", "💀", "Finale du Fléau : éclats bleus jamais en même temps que les rouges", "✅ v24.00 · retour de tes essais du 17/12", "ch-fleau-eclats", 1, "noel"],
  ["fait", "oui", "🩺", "Check-up de Moi", "✅ v24.13 · petites corrections, point rouge et 2 défauts, pour toi et les autres joueurs (validé le 18/12)", "ch-checkup-moi", 1, "noel"],
  ["fait", "oui", "🧹", "Retours du 17/12", "✅ carte du grand jeu en simulation, Butin et Succès plus compacts, messages des incursions plus clairs", "ch-retours-17", 1, "noel"],
  ["à faire", "oui", "🎬", "À toi : mettre à jour puis envoyer les vidéos (Bourse vers le 18/12, puis jeux)", "Bourse : Fusée au lieu du Flair, 24 succès ; 12 univers : sans numéro d'épisode, nouveau Gant ; jeux : + course d'orientation", "ch-videos-maj", 0, "noel"],
  // pendant 2027
  ["fait", "oui", "📈", "Artema : décalage d'une séance", "✅ confirmé le 30/12 avec tes 10 points (v24.63)", "ch-artema-decalage", 1, "2027"],
  // 2028 et après
  ["fait",     "oui", "🔌", "Brancher 2028 sur le championnat",         "✅ v24.01 + serveur V193 · et la petite carte « ce qui change » chaque 1er janvier", "ch-branchement-2028", 3, "plus tard"],
  ["fait",     "oui", "📜", "Calendriers de 2028 à 2050",               "✅ v24.01 · après 2030, les 36 cartes de 2028 à 2030 tournent en boucle", "ch-calendriers", 3, "plus tard"],
  ["à faire",  "oui", "🔥", "Paliers qui durcissent sur tous les grands jeux", "", "ch-paliers", 2, "plus tard"],
  ["à faire",  "oui", "🎨", "12 nouveaux décors de petits jeux pour 2028", "", "ch-decors-2028", 3, "plus tard"],
  ["à faire",  "oui", "🎄", "Avent 2028, 2029, 2030…",                  "jeux repris avec d'autres habillages et des règles qui changent (miroir, vent…)", "ch-avent-futur", 2, "plus tard"],
  ["à faire",  "oui", "🔍", "L'objet caché sur les cartes 2D",          "", "ch-objet-cache", 2, "plus tard"],
  ["à faire",  "oui", "🎬", "Vidéos d'annonce des univers 2028, 2029, 2030", "une par année, avec les cartes 2D, prêtes d'avance", "ch-videos-univers", 3, "plus tard"],
  ["à faire", "oui", "🛂", "Passeport des 12 mondes (2028)", "l'équivalent du Gant pour les Jeux : 6 tampons → lot arc-en-ciel", "ch-passeport", 2, "plus tard"],
  ["à faire", "oui", "🧩", "Puzzle caché sur les cartes 2D (2028 à 2030)", "validé le 16/12 : pas en 2027", "ch-puzzle", 2, "plus tard"],
  // ✔️ FAIT (le plus récent en haut)
  ["fait", "oui", "🎁", "v23.97 : Butin avec le vrai objet", "✅ v23.97 · chaque case du Butin montre le vrai objet (plaque, casque…), en-têtes compacts", "ch-v2397", 1, "noel"],
  ["fait", "oui", "🐢", "v23.96 : rapide jusqu'en 2050", "✅ v23.96 · Classement et Mois restent rapides avec des années de données ; fenêtre des titres une seule fois", "ch-v2396", 1, "noel"],
  ["fait", "oui", "🏅", "v23.95 : records sans « nouveau »", "✅ v23.95 · mur des records sans étiquette « nouveau » ni annonce", "ch-v2395", 1, "noel"],
  ["fait", "oui", "✨", "v23.94 : un seul ✨", "✅ v23.94 · plus de ✨ sur Vitrine ; égalités 2027 sans « arrivé en premier »", "ch-v2394", 1, "noel"],
  ["fait", "oui", "💀", "Finale contre le Fléau (combat du 21 au 23/12/2027, dénouement le 24)", "✅ validée le 17/12 après tes essais (« très bien ») ; seule retouche : les éclats bleus (en cours, plus haut)", "ch-finale", 2, "2027"],
  ["fait", "oui", "🧹", "Petits restes", "✅ images floutées des petits jeux, Pause de l'enquête, carte « Bientôt » qui ne saute plus", "ch-restes", 1, "noel"],
  ["fait", "oui", "✨", "v23.93 : ✨ « nouvel objet », ✨ du Butin, fin du diaporama « Nouvelles règles »", "✅ v23.93 · ✨ sur 🏁 Bourse, l'Écurie et 🎁 Objets tant qu'un objet attend · le 1/1, l'affichette remplace le diaporama (📖 Règles reste) · une ligne courte + « ? » sous chaque titre · 🌀 « Voir le décor » depuis la simulation", "ch-v2393", 1, "noel"],
  ["fait", "oui", "❓", "Moins de pavés de texte", "✅ v23.93 · une ligne courte sous chaque titre, l'explication derrière un « ? » (Succès, Titres, Légendes, Coupe brisée, Mondes)", "ch-paves", 1, "noel"],
  ["fait", "oui", "👑", "Cérémonie du Roi de Noël (25/12 au matin)", "✅ v23.93 · podium des 3, récompenses du 1er, « C'est toi ! » ; l'ancienne ligne des archives de Noël retirée", "ch-roi-noel", 1, "noel"],
  ["fait", "oui", "🥇", "Égalités des grands jeux 2027 : le premier arrivé devant", "✅ v23.93 + serveur V190 · à même score, le premier à avoir fait ce record passe devant ; sans heure connue, mêmes points", "ch-egalites-2027", 1, "noel"],
  ["fait", "oui", "🧤", "Premier millionnaire grandiose, récompenses à la hauteur", "✅ souvenirs du 2e au 5e, journée dorée, Gant à vie (v23.82)", "ch-recompenses", 2, "noel"],
  ["fait", "oui", "🎩", "Aucun jeu trop long, difficulté qui monte petit à petit", "✅ durées mesurées aux robots et corrigées : v23.61, v23.65, v23.70, v23.75, v23.89", "ch-sans-fin", 2, "noel"],
  ["fait", "oui", "🗂️", "Grand rangement + relecture sécurité", "✅ 16/12 · docs et agents sortis du public, historique purgé, carte du code (CARTE.md) · ✅ v23.89 sécurité", "ch-rangement", 3, "noel"],
  ["fait", "oui", "🎁", "Butin et flou des récompenses", "✅ v23.91 · ce qui est à gagner reste flou ; Ticket d'or très flou dans les Légendes", "ch-butin", 1, "2027"],
  ["fait", "oui", "🎁", "Butin compact, Failles 2027 qui changent, incursions, pilote automatique", "✅ v23.92 + serveur V189 · Objets en 3 cases fixes, Légende prise au nom du gagnant · variante des Failles après 20 s + préavis · 🌀 incursions du 22 (décor seulement) + petit message · 🤖 un e-mail seulement si ça casse · duel : premier arrivé devant", "ch-v2392", 1, "noel"],
  ["fait", "oui", "🏆", "Trophées de la Bourse visibles par tous", "✅ v23.91 · aperçu dès le 16/12 pour la vidéo, récompenses floues, objectifs pas encore annoncés masqués", "ch-v2391", 1, "noel"],
  ["fait", "oui", "🧩", "Cosmétiques Bourse / Jeux de même valeur, essai de la finale", "✅ v23.90 · étiquettes Souvenir, objet or du meilleur du mois, plaque Vainqueur de GP (acier → or) · 💀 Aperçus › Essai de la finale · 🏆 Vitrines début janvier", "ch-v2390", 1, "noel"],
  ["fait", "oui", "✂️", "Chasse aux phrases, sécurité, classement Bourse façon Jeux", "✅ v23.89 · 12 phrases retirées · durées hibou, croquet, chaîne, traversée · sécurité : tout corrigé · habillages vibreur (Bourse) et univers du mois (Jeux) · 3D en pause pendant le défilement", "ch-v2389", 1, "noel"],
  ["fait", "oui", "🎬", "Vidéo d'annonce de la guerre des Failles (le Fléau)", "faite et validée le 16/12/2026 (75 s) ; à envoyer sur WhatsApp le 20/11/2027 (rappel dans le calendrier)", "ch-video-fleau", 0, "2027"],
  ["fait", "oui", "🎮", "Ton check-up des grands jeux 2027", "✅ v23.86 · 22 jeux testés, tout s'ouvre au bon jour · ✅ v23.89 réglages de durée validés", "ch-checkup-jeux", 2, "noel"],
  ["fait", "oui", "🎞️", "« Ton année » chaque 1er janvier", "✅ v23.84 · 2026 en janvier 2027, puis chaque année jusqu'en 2050 · ✅ v23.89 jamais avant le 5 janvier ; à revoir dans Mois › Bilans", "ch-diapo", 1, "noel"],
  ["fait",     "oui", "🏷️", "Plaques : logo seul dans les classements", "✅ v23.85 · logo rond (anneau d'or si dorée), toucher = la plaque entière ; plaque entière dans la Vitrine et sur la F1 ; plus de « (toi) », « Grille de départ » ni lignes « Toi : … »", "ch-v2385", 1, "noel"],
  ["fait",     "oui", "🐢", "Écurie plus rapide sur un téléphone lent", "✅ v23.83 · ouverture en janvier ≈ 1,2 s → 0,9 s (téléphone lent), réouvertures ≈ 0,6 → 0,45 s ; bandeau du vote vérifié : il ne cache pas l'écurie", "ch-v2383", 1, "noel"],
  ["fait",     "oui", "🧤", "Gant de l'infini à vie + carte du mois", "✅ v23.82 · pierres serties sur la livrée (2D et 3D), gardées à vie, traînée infinie ; sur la carte, chacun porte l'accessoire du thème ; flammes de juillet retirées", "ch-v2382", 1, "noel"],
  ["fait",     "oui", "⚖️", "Équilibre de la compète des grands jeux 2027", "✅ v23.81 · à score égal, départage : 🐛 ver au centième, 🦉 hibou au temps, 💍 anneau au millimètre, ⛵ traversée à l'avancée vers l'île suivante · points 5·3·2·1 inchangés · 3 000 mois simulés par des robots", "ch-v2381", 1, "noel"],
  ["fait",     "oui", "📈", "Artema : quantité, et « d'août » partout", "✅ v23.80 · 🎯 Point Artema : alerte « faute de frappe ? » dès 1 % d'écart sur la quantité (case modifiable depuis v23.46) · « d'août », « d'avril », « d'octobre » partout (fini « la fouille de août »)", "ch-v2380", 1, "noel"],
  ["fait",     "oui", "🏅", "Badges Bourse / Jeux séparés", "✅ v23.79 · 🏅 Mes badges avec deux sous-onglets 🏁 Bourse / 🎮 Jeux (comme la plaque) · dans les classements des jeux, seulement les badges des jeux (🎫 Ticket, 🧝 Lutin) · jamais un badge coupé · toucher un badge = sa bulle", "ch-v2379", 1, "noel"],
  ["fait",     "oui", "🧪", "Vieux tests remis au vert, « ? » retiré de Mois par mois", "✅ v23.78 · le « ? » qui gênait sur 📊 Mois par mois est retiré · 11 vieux tests mis à jour après les changements validés (Mois passés, Rejouer, ordre des périodes…) · un mot trop proche d'un trésor remplacé", "ch-v2378", 1, "noel"],
  ["fait",     "oui", "🏷️", "Deux plaques : une pour la Bourse, une pour les Jeux", "✅ v23.77 · 🏷️ Ma plaque avec deux sous-onglets 🏁 Bourse / 🎮 Jeux, Vitrine plus compacte · plaque Jeux à côté du nom dans les classements des jeux · chacun choisit, ou « 🚫 Ne rien afficher » · seules les plaques gagnées, jamais avant leur date", "ch-v2377", 1, "noel"],
  ["fait",     "oui", "🗝️", "La fouille dans 🎮 Jeux, un classement en direct par jeu", "✅ v23.76 · plus rien de la fouille sur la Bourse (2D, 3D, plein écran), dès décembre · tuile de la fouille avec son classement · « Toi : 2e · 3 pts » et 🏆 sous chaque jeu 2027 · tableau du mois jeu par jeu · ⚔️ duel : essais et temps à l'envers · pastille « ✥ Déplacer » au-dessus du joystick", "ch-v2376", 1, "noel"],
  ["fait",     "oui", "🏁", "Course ★ dès Noël, classement plus compact, records et périodes 2027", "✅ v23.75 · Course de la Bourse variante ★ (aussi pendant la chauffe) · bannière « Ça s'ouvre aujourd'hui » · durées 2027 · plaque dorée mise toute seule · mur des records et période 2027+ depuis le 1/1/2027 · 1 M retiré · légende compacte, duel en jeux devant l'autre", "ch-v2375", 1, "noel"],
  ["fait",     "oui", "📣", "Annonce de janvier compacte, courbes rapides, Noël gardé", "✅ v23.74 · annonce du 20/12 en 2 cartes · courbes : copie serveur 90 s + copie gardée aux mises à jour · 🎄 Noël 2026 en puce, 📜 Mois passés retiré · 3 sous-onglets pleine largeur", "ch-v2374", 1, "noel"],
  ["fait", "oui",       "📊", "Stats 2027 → un seul onglet 🏆 Classement",       "✅ v23.73 onglet 🏆 Classement unique (variante C) : points, duel, forme, acharnement ; 📊 Stats retiré", "ch-stats-2027", 1, "noel"],
  ["fait",     "oui", "⚔️", "Annonce commune « Les titres ont bougé ! »", "✅ v23.72 · 🚩 Drapeau, 🔥 Flamme, 🚀 Fusée le 1er, après la course ; titres gardés en une ligne ; petite bannière si rien ne bouge", "ch-titres", 1, "noel"],
  ["fait",     "oui", "🧹", "Écrans compacts",                          "✅ v23.71 · Stand : la fenêtre des cartes sur une ligne (on la touche pour le détail) ; Succès : toucher un nom = ses succès ; une quarantaine de phrases raccourcies", "ch-compact", 1, "noel"],
  ["fait", "oui", "🔒", "Relecture sécurité et aucune limite de score", "✅ v23.57, v23.65 (plus de score ni de temps maximum), v23.89 (tout corrigé)", "ch-securite-limites", 2, "noel"],
  ["fait", "oui", "⚖️", "Équilibre des grands jeux, coop et compète", "✅ v23.61 règle B · v23.64 objectif possible dès le 8 · v23.81 compète · v23.92 Failles calées sur Noël", "ch-equilibre", 2, "noel"],
  ["fait", "oui", "🏁", "Bourse › Course : variante ★", "✅ v23.75 (aussi pendant la chauffe)", "ch-course-etoile", 2, "noel"],
  ["fait", "oui", "🆕", "Bannière « Ça s'ouvre aujourd'hui »", "✅ v23.75", "ch-ouvre-auj", 1, "noel"],
  ["fait", "oui", "🗳️", "Bandeau du vote de Noël et écurie lente", "✅ v23.83 · le bandeau ne cache pas l'écurie", "ch-vote-ecurie", 1, "noel"],
  ["fait", "oui", "🤖", "Pilote automatique", "✅ serveur V189 + v23.92 · contrôle chaque matin, un e-mail seulement si quelque chose casse, puis quand c'est réparé", "ch-pilote", 2, "2027"],
  ["fait",     "oui", "🔢", "Compte les rennes sans fin + Suis l'aurore (boule qui saute, poignée)", "✅ v23.53 et v23.61 · aussi les héros et Suis la faille (2027) · ✅ v23.70 Compte les rennes et les héros plus courts (≈ 2 min 20 au lieu de 3 min)", "ch-rennes-aurore", 1, "noel"],
  ["fait",     "oui", "👥", "Barre par joueur, prochain palier, « Fusée volée ! »", "✅ v23.61 barre par joueur · ✅ v23.69 🎯 prochain palier en fin de partie, « Fusée volée ! » le 1er (dès mars 2027), stats 2027 sans paliers des robots", "ch-barres-paliers", 1, "noel"],
  ["fait",     "oui", "🎚️", "Qui compte : sortir quelqu'un des objectifs communs", "✅ v23.64 · règle B en 8 jours · trophée « pour ceux qui ont joué » · jeux seulement ; un seul retiré auto sous 10 % ; le Fléau aussi", "ch-qui-compte", 1, "noel"],
  ["fait",     "oui", "🕹️", "Joystick et flèches déplaçables, un réglage pour toute la 3D", "✅ v23.67 · icône ✥ → déplacer → Valider ; même place partout, debout/couché à part, mémoire 🧠 ; flèches ajoutées à la course d'orientation ; joystick revenu en Visite (disparu depuis v23.38)", "ch-joystick", 1, "noel"],
  ["fait",     "oui", "🧮", "Détail des points Bourse : le pourquoi de chaque mois + bonus de saison en cours", "✅ v23.60 · série, rival secret, régularité ; « en fin de saison » écrit clairement", "ch-detail-points", 1, "noel"],
  ["fait",     "oui", "🩺", "Santé de l'appli lisible",                 "✅ v23.61 · vraies dates, phrase simple, « Traité » et « Vider », soucis regroupés", "ch-sante-lisible", 1, "noel"],
  ["fait",     "oui", "✂️", "Moi plus compact",                         "✅ v23.59", "ch-moi-compact", 1, "noel"],
  ["fait",     "oui", "🗳️", "Votes : repêchage, 20 jeux, le vote de chacun après le résultat", "✅ v23.61", "ch-votes-repechage", 1, "noel"],
  ["fait",     "oui", "📸", "Concours photo 2027 : 🥇 +3 · 🥈 +1, finale, cérémonie", "✅ v23.61", "ch-photo-2027", 1, "noel"],
  ["fait",     "oui",       "🎨", "Décors : rat chef et gant des Failles",    "✅ v23.58 cartes, v23.62 3D", "ch-decors-retouches", 1, "noel"],
  ["fait",     "oui", "⚡", "Fluidité : ouvertures, serveur lent, défilement, 3D qui s'allège toute seule", "✅ v23.53 jeux fluides, v23.56 3D allégée, v23.61 serveur plus rapide · ✅ v23.66 dernier état connu partout : photo 0,1 s au lieu de 3 s, Jeux 2027 0,6 s au lieu de 5,5 s, Stats 0,7 s au lieu de 5,7 s · ✅ v23.68 Stats de décembre 1re ouverture 0,2 s au lieu de 5,4 s, réessai automatique visible dans les jeux de l'Avent (bonshommes de Nicolas) · ✅ v23.71 grand écran d'ordinateur : la 3D peut enfin s'alléger (Kévin, 16 images/s en 2560 × 1440)", "ch-fluidite", 2, "noel"]
];
/** ⏱️ estimation (Théo, 10/12/2026) : une séance ≈ 1 h avec Théo (le travail des agents en plus, sans lui) */
const ECH_SEANCE_H = 1, ECH_QUAND = [["noel", "Avant le 1er janvier"], ["2027", "Pendant 2027"], ["plus tard", "2028 → 2035, prêt avant la fin de l'abonnement"]];
function echEstimation(route) {
  const t = {}; route.filter(c => c[0] !== "fait" && c[0] !== "idée" && c[6]).forEach(c => { t[c[7]] = (t[c[7]] || 0) + c[6]; });
  const l = ECH_QUAND.filter(([k]) => t[k]); if (!l.length) return "";
  const tot = l.reduce((s, [k]) => s + t[k], 0);
  return '<p class="ech-estim">⏱️ <b>Reste ≈ ' + tot + " séance" + (tot > 1 ? "s" : "") + " (≈ " + tot * ECH_SEANCE_H + " h avec toi)</b><br>" + l.map(([k, n]) => n + " : " + t[k]).join(" · ") + "</p>";
}
/** 💀 le Fléau (son fichier, js/29-failles.js, n'est chargé qu'à la demande : ses dates sont recopiées ici) */
const ECH_FLEAU = { attaque: 20271221, finAttaque: 20271223, finale: 20271224 };
const ECH_FIN = 20280131;   // la liste détaillée s'arrête fin janvier 2028 ; ensuite, « Plus loin » (2028-2030) en résumé
/* ===================================================================================================== */

const ECH_MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const ECH_MC = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const echNum = t => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const echIsoNum = s => +String(s).replace(/-/g, "");
const echJour = n => new Date(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100, 12).getTime();
const echCourt = n => (n % 100 === 1 ? "1er" : String(n % 100)) + " " + ECH_MC[Math.floor(n / 100) % 100 - 1] + " " + Math.floor(n / 10000);
const echIso = n => Math.floor(n / 10000) + "-" + String(Math.floor(n / 100) % 100).padStart(2, "0") + "-" + String(n % 100).padStart(2, "0");
const echMoisDe = n => ECH_MOIS[Math.floor(n / 100) % 100 - 1] + (Math.floor(n / 10000) !== 2027 ? " " + Math.floor(n / 10000) : "");
const echDernier = k => k * 100 + new Date(Math.floor(k / 100), k % 100, 0).getDate();
const echSuivant = k => k % 100 === 12 ? k + 89 : k + 1;
/** aujourd'hui : l'heure VRAIE (l'échéancier ne suit pas une date simulée) */
function echAuj() { return echNum(typeof maintenantReel === "function" ? maintenantReel() : Date.now()); }

/** 📅 tous les événements datés, de décembre 2026 à fin janvier 2028 : { d, fin?, ico, txt, sujet, voir?, jour?, manque? } */
function echEvenements() {
  const L = [], add = (d, ico, txt, sujet, o) => { if (d) L.push(Object.assign({ d, ico, txt, sujet }, o || {})); };
  const A = typeof APERCUS !== "undefined" ? APERCUS : {}, ap = id => A[id] ? echIsoNum(A[id].sortie) : 0, apFin = id => A[id] && A[id].fin ? echNum(new Date(A[id].fin + "T12:00:00").getTime() - 864e5) : 0;
  // 🎄 Noël 2026
  add(ap("avent"), "🎄", "Calendrier de l'Avent 2026 : une case par jour", "avent26", { fin: apFin("avent"), voir: "data-baavent" });
  add(apFin("avent"), "🎄", "Dernier jour de l'Avent 2026", "avent26");
  if (apFin("avent")) add(echNum(echJour(apFin("avent")) + 864e5), "👑", "Le Roi de Noël 2026 est couronné", "avent26", { voir: "data-baroinoel" });   // 👑 la cérémonie (js/43-roi-noel.js) ; 16/12/2026 (Théo) : plus de ligne « archives »
  if (typeof VN !== "undefined") { add(VN.ouvre, "🗳️", "Vote du jeu de Noël préféré", "votenoel", { fin: VN.ferme, voir: "data-bavn" }); }   // 30/12/2026 (Théo) : plus de ligne « Résultats » le 1/1 (déjà vus dès le 5e vote ; rangés dans 🏆 Classement depuis le 28/12)
  // 🎮 chaque mois de 2027 : le calendrier des jeux (PREPA, fabriqué depuis le code des jeux) ; sans lui, SEM_JEUX et les jours du mois
  const T = { grand: ["🎮", "Grand jeu", "gj2027"], petit: ["🎲", "Petit jeu", "pj2027"], fouille: ["🗝️", "Fouille du trésor", "fouille"], enquete: ["🔎", "Enquête de la carte", "enquete"], orientation: ["🧭", "Course d'orientation", "ori27"] };
  const P = typeof PREPA !== "undefined" && PREPA.jeux ? PREPA.jeux : null;
  if (P) P.forEach(j => { const t = T[j.type]; if (t) add(j.d, t[0], t[1] + " " + deMois(echMoisDe(j.d)), t[2], Object.assign({ manque: j.manque || [], jour: true }, j.type === "fouille" || j.type === "orientation" ? { fin: echDernier(Math.floor(j.d / 100)) } : {})); }); // la fouille (et 🧭 la course d'orientation, 10/12/2026) dure jusqu'au dernier jour du mois
  else for (let k = 202701; k <= 202712; k = echSuivant(k)) {
    if (k < 202712) add(k * 100 + 1, T.grand[0], T.grand[1] + " de " + echMoisDe(k * 100 + 1), "gj2027", { jour: true });
    if (typeof SEM_JEUX !== "undefined" && SEM_JEUX[k]) add(k * 100 + (typeof semJour1 === "function" ? semJour1(k) : 16), T.petit[0], T.petit[1] + " de " + echMoisDe(k * 100 + 1), "pj2027", { jour: true });
    add(typeof jxFouilleDe === "function" && jxFouilleDe(k) ? jxFouilleDe(k).debut : k * 100 + 8, T.fouille[0], T.fouille[1] + " de " + echMoisDe(k * 100 + 1), "fouille", { jour: true });
    add(k * 100 + ori27Jour(k), T.orientation[0], T.orientation[1] + " de " + echMoisDe(k * 100 + 1), "ori27", { fin: echDernier(k), jour: true });   // 🧭 chaque mois (25/12/2026)
  }
  // 📣 l'annonce du 20 : le 20/12/2026 dans la case du 20 de l'Avent ; puis chaque 20 de janvier à novembre 2027, dans l'appli (Théo, 10/12/2026 ; js/35-annonces.js) ;
  // 🏁 le dernier jour : la fin de la manche (relevés vers 19 h ; la course s'ouvre le soir même, dès qu'ils sont tous arrivés)
  // 📸 le concours photo du mois (Théo, 10/12/2026) : le 8, de janvier à novembre 2027 (pas en décembre : l'Avent des Failles) ; jamais le thème ici
  for (let k = 202701; k <= 202711; k++) add(k * 100 + 8, "📸", "Concours photo " + deMois(echMoisDe(k * 100 + 1)) + " (photos du 8 au 15, vote dès le 16)", "photo27", { fin: echDernier(k), jour: true });
  for (let k = 202612; k <= 202712; k = echSuivant(k)) {
    if (k <= 202711) add(k * 100 + 20, "📣", "Annonce de " + echMoisDe(echSuivant(k) * 100 + 1) + (k === 202612 ? " (case du 20 de l'Avent)" : ""), "annonce20", { jour: true });
    add(echDernier(k), "🏁", k === 202712 ? "Finale de la saison 2027 : dernier jour de la dernière manche" : "Fin de la manche de " + echMoisDe(k * 100 + 1) + " (la course s’ouvre dès que tous les relevés sont arrivés, vers 19 h-20 h)", "manche", { jour: true });
  }
  if (typeof SAISON !== "undefined") add(echNum(SAISON.depart.getTime()), "🎆", "Ouverture de la saison 2027", "saison27", { jour: true });
  if (typeof TICKET_MOIS !== "undefined") add(echNum(TICKET_MOIS.debut.getTime()), "🎫", "Le ticket d'or : une tablette par jour, tout le mois", "ticket", { fin: echNum(TICKET_MOIS.fin.getTime() - 864e5), jour: true });
  // 🌀 décembre 2027
  add(ap("failles"), "🌀", "La guerre des Failles : une faille par jour", "failles", { fin: apFin("failles"), voir: "data-bafailles" });
  (typeof FA_EVTS !== "undefined" ? FA_EVTS : [4, 8, 12, 16, 20]).forEach(j => add(20271200 + j, "⚡", "Événement des Failles (jour " + j + ")", "failles"));
  add(20271120, "🎬", "Envoyer la vidéo du Fléau sur WhatsApp (dépôt privé : versus/docs/videos/fleau/)", "fleau", { jour: true });
  add(ECH_FLEAU.attaque, "💀", "Le Fléau attaque", "fleau", { fin: ECH_FLEAU.finAttaque });
  add(ECH_FLEAU.finale, "💀", "Le dénouement : la finale contre le Fléau", "fleau");
  if (apFin("failles")) add(echNum(echJour(apFin("failles")) + 864e5), "👑", "Annonce du Roi des Failles 2027", "roifailles", { voir: "data-baroifa" });
  add(ap("coffre"), "🗝️", "La chasse au coffre de la Coupe", "coffre", { voir: "data-bacoffre" });
  if (typeof AW !== "undefined") { add(AW.ouvre, "🏆", "Versus Awards 2027 : le vote", "awards27", { fin: AW.ferme, voir: "data-baaw" }); add(AW.resultats, "🏆", "Résultats des Awards 2027", "awards27"); }
  if (typeof VM_ED !== "undefined") [1, 2].forEach(n => { const E = VM_ED[n]; add(E.ouvre, "🗳️", E.nom, "votemi27", { fin: E.ferme, voir: n === 2 ? "data-bavm2" : "data-bavm" }); add(E.resultats, "🗳️", "Résultats : " + E.nom.charAt(0).toLowerCase() + E.nom.slice(1), "votemi27"); });
  if (typeof VA !== "undefined") { add(VA.ouvre, "🌀", "Vote du jeu des Failles préféré", "va27", { fin: VA.ferme, voir: "data-bava" }); add(VA.resultats, "🌀", "Résultats du vote des Failles", "va27"); }
  add(ap("cartes2028"), "🗺️", "Bascule en 2028 : la nouvelle saison", "bascule2028", { voir: "data-ba2028" });
  const ordre = { avent26: 0, saison27: 1 };
  return L.filter(x => x.d >= 20261201 && x.d <= ECH_FIN).sort((a, b) => a.d - b.d || (ordre[a.sujet] ?? 5) - (ordre[b.sujet] ?? 5));
}
/** 🔭 plus loin : 2028-2030 en résumé */
function echPlusLoin() {
  return [[2028, "🗺️", "Saison 2028 : 12 nouveaux univers", "cartes2028", "data-ba2028"], [2029, "🗺️", "Saison 2029 : 12 univers", "cartes2029", "data-ba2029"], [2030, "🗺️", "Saison 2030 : 12 univers", "cartes2030", "data-ba2030"]];
}

/* ---------- l'affichage (compact, Théo 10/12/2026 : « trop long ») ----------
   ▸ en haut : 🩺 mouchard, ⏭️ Prochain, 🚧 Chantiers (replié, disparaît quand tout est validé), filtres en pastilles.
   ▸ la liste : un accordéon par mois, seul le mois en cours déplié ; le passé derrière « Voir les N passés » ; 2028 et après : une ligne par année.
   ▸ rien n'est mémorisé d'une ouverture à l'autre (echOuvrir repart de zéro ; echRendre, pendant la visite, garde ce qui est déplié). */
const ECH_P = {   // [classe, icône, texte lu par le lecteur d'écran]
  c: { "oui": ["ok", "🔨", "construit"], "en cours": ["att", "🔨", "construction en cours"], "à faire": ["ko", "🔨", "à construire"] },
  v: { "oui": ["ok", "👍", "validé par toi"], "à valider": ["att", "👍", "à valider"] },
  s: { "ok": ["ok", "✅", "aucun bug connu"], "bug": ["ko", "🐞", "bug connu"], "?": ["neutre", "❔", "pas encore testé"] },
  ch: { "en cours": ["att", "🚧", "en cours"], "à faire": ["ko", "📝", "à faire"], "fait": ["ok", "✔️", "fait"], "idée": ["neutre", "💡", "idée"] }
};
/** une petite icône d'état (couleur selon l'état, grisée si pas fait) + son texte pour le lecteur d'écran */
const echIcone = (g, v) => { const x = ECH_P[g][v] || ["neutre", "❔", v]; return '<span class="ech-e ' + x[0] + '" data-v="' + esc(v) + '" title="' + esc(x[2]) + '"><span aria-hidden="true">' + x[1] + '</span><span class="ech-sr">' + esc(x[2]) + "</span></span>"; };
/* ---------- 👍 « Je valide » (Théo, 10/12/2026 ; serveur V179, versus/Validations.js) ----------
   À l'ouverture, l'échéancier lit les validations du serveur ({ sujet: "aaaa-mm-jj" }) : un sujet validé là compte comme « validé = oui ».
   Le bouton n'est proposé qu'en « Le réel » (en vue joueur ou en simulation, posterAdmin refuse : pas de bouton). Échec : message clair, rien ne change. */
const ECH_VAL = { v: {}, lu: false, envoi: "", msg: "", bugs7: 0 };
/** on peut valider d'ici : admin en « Le réel », en ligne */
function echPeutValider() { return typeof posterAdmin === "function" && typeof gestionAdmin === "function" && gestionAdmin() && typeof SOURCE !== "undefined" && SOURCE === "api" && !window.DATE_SIM && !(typeof simulation === "function" && simulation()); }
const echValLe = k => ECH_VAL.v && ECH_VAL.v[k] ? String(ECH_VAL.v[k]) : "";
/** « 👍 Je valide » (pas encore validé) ou « validé le jj/mm · ↩️ annuler » (validé depuis l'appli) */
function echBoutonValider(k, valide) {
  if (!k) return "";
  const le = echValLe(k);
  if (le) { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(le); return '<span class="ech-val"><small>👍 validé le ' + esc(m ? +m[3] + "/" + +m[2] : le) + "</small>" +
    (echPeutValider() ? '<button class="ech-b ech-annuler" type="button" data-ech-annuler="' + esc(k) + '"' + (ECH_VAL.envoi ? " disabled" : "") + ">↩️ annuler</button>" : "") + "</span>"; }
  if (valide || !echPeutValider()) return "";
  return '<button class="ech-b ech-valider" type="button" data-ech-valider="' + esc(k) + '"' + (ECH_VAL.envoi ? " disabled" : "") + ">" + (ECH_VAL.envoi === k ? "⏳ Envoi…" : "👍 Je valide") + "</button>";
}
/** l'état d'un sujet de ECH_ETATS, avec les validations du serveur */
function echEtatSujet(k) { const e = (ECH_ETATS[k] || ["à faire", "à valider", "?"]).slice(); if (echValLe(k)) e[1] = "oui"; return e; }
/** un chantier de la feuille de route, avec les validations du serveur */
function echChantierEtat(c) { const e = c.slice(); if (echValLe(c[5])) e[1] = "oui"; return e; }
/** envoie « oui » (valider) ou « non » (annuler) ; la ligne change dès la réponse */
async function echValider(k, op) {
  if (ECH_VAL.envoi || !echPeutValider()) return;
  ECH_VAL.envoi = k; ECH_VAL.msg = ""; echRendre();
  let r = null; try { r = await posterAdmin({ action: "valider", op, sujet: k }); } catch (e) { r = null; }
  ECH_VAL.envoi = "";
  if (r && r.ok && r.valides && typeof r.valides === "object") { ECH_VAL.v = r.valides; ECH_VAL.lu = true; majBadgeValider(); ECH_VAL.msg = op === "oui" ? "👍 C'est noté : validé." : "↩️ Validation retirée."; }
  else ECH_VAL.msg = "⚠️ " + (op === "oui" ? "La validation" : "L'annulation") + " n'est pas partie (" + ((r && r.message) || "pas de réponse du serveur") + "). Rien n'a changé : réessaie plus tard.";
  echRendre();
}
/** lit les validations du serveur (à chaque ouverture) */
async function echLireValidations() {
  if (!echPeutValider()) return;
  let r = null; try { r = await posterAdmin({ action: "valider", op: "lire" }); } catch (e) { r = null; }
  if (r && r.ok && r.valides && typeof r.valides === "object") { ECH_VAL.v = r.valides; ECH_VAL.lu = true; if (typeof r.bugs7 === "number") ECH_VAL.bugs7 = r.bugs7; echRendre(); majBadgeValider(); }
}
/* 🔴 (Théo, 10/12/2026 : « un badge rouge sur l'onglet Admin quand une chose est à valider aujourd'hui ») · ce qui se passe AUJOURD'HUI (ouvert ou en cours)
   et que tu n'as pas encore validé : un point rouge sur ⚙️ (là où est l'admin) et « N à valider » sur le sous-onglet 🗓️ Échéancier.
   Seulement pour l'admin en « Le réel », en ligne, une fois les validations du serveur lues (jamais de faux badge) ; il s'éteint dès le 👍. */
function echAValiderAuj() {
  const auj = echAuj(), vus = new Set();
  echEvenements().forEach(x => { if (x.d <= auj && (x.fin || x.d) >= auj && ECH_ETATS[x.sujet] && echEtat(x)[1] === "à valider") vus.add(x.sujet); });
  return [...vus];
}
let ECH_BADGE_LECTURE = false;
function majBadgeValider() {
  let n = 0; try { if (echPeutValider()) { if (!ECH_VAL.lu) { if (!ECH_BADGE_LECTURE) { ECH_BADGE_LECTURE = true; echLireValidations(); } } else n = echAValiderAuj().length; } } catch (e) { n = 0; }
  // 🐞 (Théo, 10/12/2026 : « un petit compteur des signalements de la semaine sur le bouton Santé ») : signalements des joueurs des 7 derniers jours encore « À faire » (serveur V180)
  const nb = ECH_VAL.lu && echPeutValider() ? Math.max(0, Number(ECH_VAL.bugs7) || 0) : 0;
  const g = document.getElementById("btn-reglages");
  if (g) { let i = g.querySelector(".regl-pastille"); const lab = "Réglages" + (n ? " · " + n + " à valider aujourd'hui" : "") + (nb ? " · " + nb + " signalement" + (nb > 1 ? "s" : "") + " de joueur cette semaine" : "");
    if (n && !i) g.insertAdjacentHTML("beforeend", '<i class="regl-pastille" aria-hidden="true"></i>'); else if (!n && i) i.remove(); g.setAttribute("aria-label", lab); }   // Théo, 12/12/2026 : plus de point rouge sur ⚙️ pour un signalement (le mail suffit)
  const sa = document.querySelector('[data-adm-onglet="sante"]');
  if (sa) { let t = sa.querySelector(".adm-bug7"); if (nb) { if (!t) { sa.insertAdjacentHTML("beforeend", '<span class="adm-badge adm-bug7"></span>'); t = sa.querySelector(".adm-bug7"); } t.textContent = "🐞 " + nb; const l = nb + " signalement" + (nb > 1 ? "s" : "") + " de joueur cette semaine, à regarder"; t.setAttribute("aria-label", l); t.title = l; } else if (t) t.remove(); }
  const b = document.querySelector('[data-adm-onglet="echeancier"]');
  if (b) { let t = b.querySelector(".adm-badge"); if (n) { if (!t) { b.insertAdjacentHTML("beforeend", '<span class="adm-badge rouge"></span>'); t = b.querySelector(".adm-badge"); } t.textContent = String(n); t.setAttribute("aria-label", n + " à valider aujourd'hui"); t.title = n + " à valider aujourd'hui"; } else if (t) t.remove(); }
}
/** l'état d'un événement : la table, les validations du serveur, et ce qui manque encore au jeu (PREPA) */
function echEtat(x) {
  const e = echEtatSujet(x.sujet);
  if (x.manque && x.manque.length) { if (e[0] === "oui") e[0] = "en cours"; e[3] = "manque : " + x.manque.join(", "); }
  return e;
}
/** 👁️ l'aperçu admin de chaque sujet (la tuile du même attribut, dans les autres sous-onglets) ; x.voir l'emporte */
const ECH_APERCU = { avent26: "data-baavent", votenoel: "data-bavn", gj2027: "data-bamj", pj2027: "data-basem", fouille: "data-batres", enquete: "data-baenq", ticket: "data-baticket",
  manche: "data-barideau", saison27: "data-bacirc", failles: "data-bafailles", fleau: "data-bafailles", roifailles: "data-baroifa", coffre: "data-bacoffre", awards27: "data-baaw", va27: "data-bava", votemi27: "data-bavm",
  bascule2028: "data-ba2028", cartes2028: "data-ba2028", cartes2029: "data-ba2029", cartes2030: "data-ba2030" };
/** les boutons d'une ligne à venir (Théo, 10/12/2026 : « le seul endroit pour tester ce qui arrive ») :
    ⏩ Voir = l'appli à cette date comme un joueur (allerDateSim, js/admin.js : 🎮 vrai joueur ou 👁️ vue joueur, selon « Voir comme un joueur ») ;
    👁️ Aperçu = la tuile de son aperçu admin, quand elle existe (admin allumé). Rien pour le passé. */
function echVoir(x, auj, blk, grand) {
  if ((x.fin || x.d) < auj) return "";
  const v = x.voir || ECH_APERCU[x.sujet], ap = v && blk && blk.querySelector(".adm-pan [" + v + "]");
  const voir = !x.an && x.d > auj && typeof adminActif === "function" && adminActif();
  return (voir ? '<button class="' + (grand ? "lien ech-voir" : "ech-b") + '" type="button" data-djour="' + echIso(x.d) + '" aria-label="Voir l\'appli au ' + esc(echCourt(x.d)) + ' comme un joueur">⏩ Voir</button>' : "") +
    (ap ? '<button class="' + (grand ? "lien ech-voir" : "ech-b") + '" type="button" data-ech-voir="' + v + '" aria-label="Aperçu : ' + esc(x.txt) + '">👁️ Aperçu</button>' : "");
}
function echLigne(x, auj, blk, prochain) {
  const e = echEtat(x), passe = (x.fin || x.d) < auj, encours = x.d <= auj && x.fin && x.fin >= auj;
  const date = x.an ? String(Math.floor(x.d / 10000)) : echCourt(x.d).replace(/ \d{4}$/, "");
  return '<li class="ech-l' + (passe ? " passe" : "") + (encours ? " encours" : "") + (prochain ? " prochain" : "") + '" data-ech-d="' + x.d + '">' +
    '<span class="ech-d">' + esc(date) + (x.fin && x.fin !== x.d ? "<small>→ " + esc(echCourt(x.fin).replace(/ \d{4}$/, "")) + "</small>" : "") + "</span>" +
    '<span class="ech-i" aria-hidden="true">' + x.ico + '</span><span class="ech-t"><b>' + esc(x.txt) + "</b>" + (encours ? ' <em class="ech-enc">en ce moment</em>' : "") +
    '<span class="ech-ps">' + echIcone("c", e[0]) + echIcone("v", e[1]) + echIcone("s", e[2]) + (e[3] ? '<small class="ech-note">' + esc(e[3]) + "</small>" : "") + "</span>" +
    echBoutonsLigne(echVoir(x, auj, blk) + (ECH_ETATS[x.sujet] ? echBoutonValider(x.sujet, e[1] === "oui") : "")) + "</span></li>";
}
/** 🎛️ les filtres : [id, libellé, test sur l'état] */
const ECH_FILTRES = [["tout", "Tout", () => true], ["valider", "👍 À valider", e => e[1] === "à valider"], ["faire", "🔨 À faire/en cours", e => e[0] !== "oui"], ["bug", "🐞 Bug", e => e[2] === "bug"]];
let ECH_VUE = { f: "tout" };
/** 🚧 les chantiers : ce qui n'est pas encore validé (ou a un bug, ou n'est pas testé) ; [] quand tout est validé */
const ECH_NOMS = { avent26: ["🎄", "Calendrier de l'Avent 2026"], votenoel: ["🗳️", "Vote du jeu de Noël"], fouille: ["🗝️", "Fouilles du trésor"], enquete: ["🔎", "Enquêtes de la carte"], photo27: ["📸", "Concours photo du mois"], ori27: ["🧭", "Courses d'orientation 2027"],
  annonce20: ["📣", "Annonce du 20"], manche: ["🏁", "Fins de manche"], saison27: ["🎆", "Saison 2027"], gj2027: ["🎮", "Grands jeux 2027"], pj2027: ["🎲", "Petits jeux 2027"],
  ticket: ["🎫", "Ticket d'or"], failles: ["🌀", "Guerre des Failles"], fleau: ["💀", "Le Fléau"], roifailles: ["👑", "Roi des Failles"], coffre: ["🗝️", "Chasse au coffre"],
  awards27: ["🏆", "Versus Awards 2027"], va27: ["🌀", "Vote des Failles"], votemi27: ["🗳️", "Votes des jeux (juin, novembre)"], bascule2028: ["🗺️", "Bascule en 2028"], cartes2028: ["🗺️", "Cartes 2028"], cartes2029: ["🗺️", "Cartes 2029"], cartes2030: ["🗺️", "Cartes 2030"] };
/** ⚠️ la préparation (venue du 📜 journal le 10/12/2026) : les jeux du calendrier des ECH_PREPA prochains jours à qui il manque quelque chose (js/preparation.js).
    Jamais le nom d'un jeu : « Enquête de la carte de janvier » et ce qui manque. */
const ECH_PREPA = 30, ECH_TYPES = { grand: ["🎮", "Grand jeu"], petit: ["🎲", "Petit jeu"], fouille: ["🗝️", "Fouille du trésor"], enquete: ["🔎", "Enquête de la carte"], orientation: ["🧭", "Course d'orientation"] };
function echPrepa() {
  const auj = echAuj(), fin = echNum(echJour(auj) + ECH_PREPA * 864e5);
  return (typeof PREPA !== "undefined" && PREPA.jeux ? PREPA.jeux : []).filter(j => j.d >= auj && j.d <= fin && j.manque && j.manque.length);
}
function echChantiers() {
  // 17/12/2026 (Théo valide tout, « pour éviter d'avoir 66 chantiers ») : ce qui reste (en cours, à faire) se voit toujours ; ce qui est fait ou une idée quitte le bloc une fois validé
  // v24.13 (Théo, 18/12/2026 : « épurer, 23 chantiers ») : « Chantiers » = ce qui est vraiment en cours avant 2028 ; les projets lointains (2028 et après, « plus tard ») restent dans « Plus loin » de l'échéancier, plus ici
  const route = ECH_CHANTIERS.map(echChantierEtat).filter(c => c[7] !== "plus tard" && (c[0] === "en cours" || c[0] === "à faire" || c[1] !== "oui")), prepa = echPrepa();
  const sujets = Object.keys(ECH_ETATS).filter(k => { const e = echEtatSujet(k); return e[1] !== "oui" || e[2] === "bug" || (e[2] === "?" && !echValLe(k)); });   // 👍 validé depuis l'appli : quitte le bloc (sauf bug connu)
  return { route, sujets, prepa, n: route.length + sujets.length + prepa.length };
}
function htmlChantiers() {
  const C = echChantiers(); if (!C.n) return "";
  const G = [["en cours", "🚧 En cours"], ["à faire", "📝 À faire"], ["fait", "✔️ Fait, à valider"], ["idée", "💡 Idées"]];
  const route = G.map(([e, t]) => { const l = C.route.filter(c => c[0] === e); return l.length ? '<div class="adm-etiq">' + t + '</div><ul class="ech-liste ech-ch">' +
    l.map(c => '<li class="ech-l"><span class="ech-i" aria-hidden="true">' + c[2] + '</span><span class="ech-t"><b>' + esc(c[3]) + '</b><span class="ech-ps">' + echIcone("ch", c[0]) + echIcone("v", c[1]) + (c[4] || c[6] ? '<small class="ech-note">' + esc((c[4] || "") + (c[6] && c[0] !== "fait" ? (c[4] ? " · " : "") + "≈ " + c[6] + " séance" + (c[6] > 1 ? "s" : "") : "")) + "</small>" : "") + "</span>" + echBoutonsLigne(echBoutonValider(c[5], c[1] === "oui")) + "</span></li>").join("") + "</ul>" : ""; }).join("");
  const prepa = C.prepa.length ? '<div class="adm-etiq">⚠️ Préparation · ' + C.prepa.length + " jeu" + (C.prepa.length > 1 ? "x" : "") + " des " + ECH_PREPA + ' prochains jours pas prêt' + (C.prepa.length > 1 ? "s" : "") + '</div><ul class="ech-liste ech-ch ech-prepa">' +
    C.prepa.map(j => { const t = ECH_TYPES[j.type] || ["🎮", "Jeu"]; return '<li class="ech-l"><span class="ech-i" aria-hidden="true">' + t[0] + '</span><span class="ech-t"><b>' + esc(t[1] + " de " + echMoisDe(j.d)) + " · " + esc(echCourt(j.d)) + '</b><small class="ech-note ech-manque">manque : ' + esc(j.manque.join(", ")) + "</small></span></li>"; }).join("") + "</ul>" : "";
  const sujets = C.sujets.length ? '<div class="adm-etiq">🗓️ Sujets de l\'échéancier</div><ul class="ech-liste ech-ch">' + C.sujets.map(k => { const e = echEtatSujet(k), n = ECH_NOMS[k] || ["•", k];
    return '<li class="ech-l"><span class="ech-i" aria-hidden="true">' + n[0] + '</span><span class="ech-t"><b>' + esc(n[1]) + '</b><span class="ech-ps">' + echIcone("c", e[0]) + echIcone("v", e[1]) + echIcone("s", e[2]) + (e[3] ? '<small class="ech-note">' + esc(e[3]) + "</small>" : "") + "</span>" + echBoutonsLigne(echBoutonValider(k, e[1] === "oui")) + "</span></li>"; }).join("") + "</ul>" : "";
  return '<details class="ech-chantiers" id="ech-chantiers" data-k="chantiers"><summary><span>🚧 <b>Chantiers · ' + C.n + "</b></span><small>" + (C.prepa.length ? "⚠️ " + C.prepa.length + " jeu" + (C.prepa.length > 1 ? "x" : "") + " pas prêt" + (C.prepa.length > 1 ? "s" : "") + " · " : "") + "pas encore validé, bug ou pas testé</small></summary>" + echEstimation(C.route) + prepa + route + sujets + "</details>";
}
const echBoutonsLigne = b => b ? '<span class="ech-bs">' + b + "</span>" : "";
const echPluriel = (n, m) => n + " " + m + (n > 1 ? "s" : "");
const echCap = s => s.replace(/^./, c => c.toUpperCase());
/** le résumé d'un groupe : « 9 rendez-vous · 2 à valider · 1 🐞 » */
function echResume(l) {
  const v = l.filter(x => echEtat(x)[1] === "à valider").length, b = l.filter(x => echEtat(x)[2] === "bug").length;
  return l.length + " rendez-vous" + (v ? " · " + v + " à valider" : "") + (b ? " · " + b + " 🐞" : "");
}
/** un repli « Voir les N passés » */
const echPasses = (l, corps, k) => '<details class="ech-passes" data-k="' + k + '"><summary>🕰️ Voir ' + (l.length > 1 ? "les " + l.length + " passés" : "le passé (1)") + "</summary>" + corps + "</details>";
/** 🩺 la jauge du mouchard (lue avec le 📜 journal du serveur, ou déjà lue dans 🩺 Santé de l'appli) : en tête s'il y a des erreurs récentes */
function echSante() {
  const M = typeof JN !== "undefined" && JN.srv && JN.srv.mouchard, n = M ? M.n : typeof ADM_SANTE !== "undefined" ? ADM_SANTE.mouchard : null;
  if (n) return '<div class="ech-alerte" role="status"><b>🩺 ' + n + " souci" + (n > 1 ? "s" : "") + " repéré" + (n > 1 ? "s" : "") + " par le mouchard ces 7 derniers jours</b>" +
    (M && M.types ? "<span>" + Object.keys(M.types).map(t => esc(t) + " " + M.types[t]).join(" · ") + "</span>" : "") + '<button class="lien" type="button" data-ech-sante="1">🩺 Voir le détail</button></div>';
  if (n === 0) return '<p class="ech-ok">🩺 Mouchard : rien à signaler ces 7 derniers jours.</p>';
  return typeof JN !== "undefined" && JN.etat === "attente" ? '<p class="info">🩺 Lecture du mouchard…</p>' : "";
}
function htmlEcheancier() {
  const auj = echAuj(), blk = document.getElementById("regl-adm"), Ltout = echEvenements();
  const pi = Ltout.findIndex(x => x.d >= auj), P = pi >= 0 ? Ltout[pi] : null, kAuj = Math.floor(auj / 100), anAuj = Math.floor(auj / 10000);
  let h = echSante() + (echPrepa().length ? "" : '<p class="ech-ok">✅ Les jeux des ' + ECH_PREPA + " prochains jours sont prêts (fichier, image, serveur, test).</p>"), pro = "";
  if (P) { const n = Math.round((echJour(P.d) - echJour(auj)) / 864e5);
    pro = '<div class="ech-prochain"><small>⏭️ Prochain</small><b>' + P.ico + " " + esc(P.txt) + "</b><span>" + (n === 0 ? "aujourd'hui" : n === 1 ? "demain" : "dans " + n + " jours") + " · " + esc(echCourt(P.d)) + "</span><span class=\"ech-bs\">" + echVoir(P, auj, blk, true) + "</span></div>"; }
  h += htmlChantiers() + (ECH_VAL.msg ? '<p class="ech-msg" role="status">' + esc(ECH_VAL.msg) + "</p>" : "");   // Théo (10/12) : en haut, Chantiers · filtres · ⏭️ Prochain · le mois en cours ; le passé tout en bas
  // 🎛️ filtres (le nombre de lignes de chacun)
  const tous = Ltout.map((x, i) => Object.assign({ i }, x)).concat(echPlusLoin().map(([y, ico, txt, sujet, voir]) => ({ d: y * 10000 + 101, ico, txt, sujet, voir, an: true, i: -1 })));
  const F = ECH_FILTRES.find(f => f[0] === ECH_VUE.f) || ECH_FILTRES[0], filtre = ECH_VUE.f !== "tout";
  h += '<div class="ech-filtres" role="group" aria-label="Filtrer l\'échéancier">' + ECH_FILTRES.map(f => { const n = tous.filter(x => f[2](echEtat(x))).length;
    return '<button class="chip ech-f" type="button" data-ech-filtre="' + f[0] + '" aria-pressed="' + (f === F) + '">' + esc(f[1]) + (f[0] === "tout" ? "" : ' <small>' + n + "</small>") + "</button>"; }).join("") + "</div>";
  h += '<p class="info ech-leg">🔨 construit · 👍 validé par toi · ✅ santé : en couleur = fait, grisé = pas encore.' + (typeof adminActif === "function" && adminActif() ? " ⏩ Voir : l'appli ce jour-là, comme un joueur. 👁️ Aperçu : l'aperçu admin." : " <b>Allume l'admin</b> pour ⏩ Voir et 👁️ Aperçu.") + "</p>" + pro;
  const L = tous.filter(x => F[2](echEtat(x)));
  if (!L.length) return h + '<div class="ech-cal"><p class="info ech-vide">Rien ici : ' + (ECH_VUE.f === "bug" ? "aucun bug connu 🎉" : ECH_VUE.f === "valider" ? "aucun rendez-vous à valider 🎉" : "aucun rendez-vous à faire ou en cours 🎉") + "</p></div>";
  // 📅 les groupes : mois passés · mois en cours · mois à venir · années lointaines (2 ans et plus après aujourd'hui)
  const passe = x => (x.fin || x.d) < auj, lointain = x => Math.floor(x.d / 10000) > anAuj + 1;
  const ligne = x => echLigne(x, auj, blk, x.i === pi && x.i >= 0);
  const vieux = L.filter(passe), actuel = L.filter(x => !passe(x) && Math.floor(x.d / 100) <= kAuj);   // ce qui court encore (commencé avant) reste dans le mois en cours
  const mois = {}, ans = {};
  L.forEach(x => { const k = Math.floor(x.d / 100); if (k <= kAuj) return; if (lointain(x)) (ans[Math.floor(x.d / 10000)] = ans[Math.floor(x.d / 10000)] || []).push(x); else (mois[k] = mois[k] || []).push(x); });
  const titreMois = k => echCap(ECH_MOIS[k % 100 - 1]) + " " + Math.floor(k / 100);
  const marque = '<li class="ech-auj" aria-label="Aujourd\'hui">📍 Aujourd\'hui · ' + esc(echCourt(auj)) + "</li>";
  const groupe = (k, titre, l, ouvert, corps, cls) => '<details class="ech-m' + (cls || "") + '" data-k="' + k + '"' + (ouvert ? " open" : "") + '><summary><b>' + esc(titre) + "</b><span>· " + esc(l.length ? echResume(l) : "rien d'autre ce mois-ci") + "</span></summary>" + corps + "</details>";
  let c = groupe(kAuj, titreMois(kAuj), actuel, true, '<ol class="ech-liste">' + marque + actuel.map(ligne).join("") + "</ol>", " ech-encours");
  Object.keys(mois).sort().forEach(k => { c += groupe(k, titreMois(+k), mois[k], filtre, '<ol class="ech-liste">' + mois[k].map(ligne).join("") + "</ol>"); });
  Object.keys(ans).sort().forEach(y => { c += groupe("y" + y, "🔭 " + y, ans[y], filtre, '<ol class="ech-liste">' + ans[y].sort((a, b) => a.d - b.d).map(ligne).join("") + "</ol>", " ech-an"); });
  // 🕰️ tout le passé (mois passés et début du mois en cours), TOUT EN BAS, replié ; le plus récent en haut
  if (vieux.length) { let m = 0, corps = "";
    vieux.slice().sort((a, b) => b.d - a.d).forEach(x => { const k = Math.floor(x.d / 100); if (k !== m) { if (m) corps += "</ol>"; corps += '<h6 class="ech-sous">' + esc(titreMois(k)) + '</h6><ol class="ech-liste">'; m = k; } corps += ligne(x); });
    c += echPasses(vieux, corps + "</ol>", "passes"); }
  return h + '<div class="ech-cal">' + c + "</div>";
}
/** redessine ; garder = true (par défaut) : ce qui est déplié pendant la visite le reste */
function echRendre(garder) {
  const z = document.getElementById("ech-zone"); if (!z) return;
  const ouverts = garder === false ? null : new Set([...z.querySelectorAll("details[data-k]")].filter(d => d.open).map(d => d.dataset.k)), aDeja = z.querySelector(".ech-cal");
  z.innerHTML = htmlEcheancier();
  if (ouverts && aDeja) z.querySelectorAll("details[data-k]").forEach(d => { d.open = ouverts.has(d.dataset.k); });
  if (!z.dataset.branche) { z.dataset.branche = "1";
    z.addEventListener("click", ev => { const v = ev.target.closest && ev.target.closest("[data-ech-valider], [data-ech-annuler]");
      if (v) { if (v.dataset.echValider) echValider(v.dataset.echValider, "oui"); else echValider(v.dataset.echAnnuler, "non"); return; }
      const b = ev.target.closest && ev.target.closest("[data-ech-filtre]"); if (!b) return;
      ECH_VUE.f = b.dataset.echFiltre; echRendre(false); const n = z.querySelector('[data-ech-filtre="' + ECH_VUE.f + '"]'); if (n) n.focus({ preventScroll: true }); }); }
}
/** le sous-onglet s'ouvre : l'échéancier (tout replié sauf le mois en cours, filtre « Tout »), puis (en « Le réel », une fois toutes les 2 min au plus) le journal du serveur pour la jauge du mouchard */
function echOuvrir() {
  ECH_VUE = { f: "tout" }; ECH_VAL.msg = ""; echRendre(false);
  echLireValidations();   // 👍 les validations gardées par le serveur
  if (typeof JN === "undefined" || typeof posterAdmin !== "function" || typeof gestionAdmin !== "function" || !gestionAdmin() || SOURCE !== "api") return;
  if (JN.etat === "attente" || (JN.srv && Date.now() - JN.t < 120000)) return;
  JN.etat = "attente"; echRendre();
  posterAdmin({ action: "journal" }).then(r => { if (r && r.ok) { JN.srv = r; JN.t = Date.now(); JN.etat = "ok"; } else JN.etat = "echec"; echRendre(); }).catch(() => { JN.etat = "echec"; echRendre(); });
}
