/* ============================================================
   Versus · 🧭 LA COURSE D'ORIENTATION DE 2027 (Théo, 10/12/2026)
   ------------------------------------------------------------
   CHAQUE MOIS (Théo, 25/12/2026 ; avant : les mois pairs), du 16 au dernier jour du mois (Théo, 26/12/2026 : « au minimum 15 jours pour finir les jeux » ; février : dès le 14 ; avant : le 22), sur la carte 3D du circuit du mois
   (Nico : « pas au même endroit », « une autre map que celle de Noël »). Même jeu que Noël (js/orientation.js : 6 balises dans l'ordre,
   visibles seulement de près, énigme dès le départ, cercles au bout de 2 et 4 minutes, ⏸ pause comptée par le serveur, « Voici une balise », vue qui se penche).
   - 📸 Chaque balise découvre un morceau de la photo mystère ; la photo complète montre l'arrivée secrète 🏁 (js/orientation.js).
   - Une seule tentative, comme à Noël. Le meilleur temps gagne ; 5 · 3 · 2 · 1 au classement 🎮 des jeux du mois, comme un petit jeu.
   - 🔒 Avant l'ouverture : une carte VERROUILLÉE (« 🔒 ouvre le 16 », comme la fouille et l'enquête), sans rien dire des balises. Les balises sont SEULEMENT sur le serveur
     (app_scripts/versus/Orientation.js), données au ▶ Partir ; l'appli ne connaît que des balises d'EXEMPLE (aperçu admin).
   - Serveur : action « orientation » (op etat · debut · balise · pause · reprise · arrivee). Le classement des jeux vient du serveur (JeuxSaison.js).
   - 🛠️ Aperçu admin : « Vue joueur » à une date (Admin › 📅 Date par date, ou ⏩ Voir dans l'échéancier) : la carte et la course avec les balises
     d'exemple ci-dessous, rien n'est envoyé.
   Test : outils-tests/torientation-2027.js
   ============================================================ */
"use strict";
const ORI27 = { mois: Array.from({ length: 12 }, (_, i) => 202701 + i), n: 6 };
/** 🗓️ le jour d'ouverture : le 16, ou plus tôt pour toujours laisser 15 jours (février : le 14). Même calcul au serveur (Orientation.js, vsOri27Jour_) */
function ori27Jour(mois) { return Math.min(16, new Date(Math.floor(mois / 100), mois % 100, 0).getDate() - 14); }
/** 🔎 les personnages et lieux de chaque carte 3D [énigme, x, z, handicap] (Théo, 26 et 27/12/2026) : places relevées à l'œil sur les cartes, AUCUN lien avec les balises (secrètes).
    Quelle énigme désigne quoi : dépôt privé, versus/docs/jeu/INDICES_ORIENTATION.md. L'indice est calculé sur le téléphone, une fois la course lancée (oriLieu, js/orientation.js). Test : outils-tests/tlieux.js */
const ORI27_LIEUX = {
  silverstone: [["marche sans rythme", 446, 235], ["un abri contre le soleil", 240, 395], ["elles battent comme celles des libellules", 90, 335], ["rien n'y pousse, tout est pâle", 130, 397], ["une porte sans mur", 185, 285], ["là où brille le pouvoir", 196, 20], ["on ne passe pas sans permission", 190, 88], ["on ne passe pas sans permission", 310, 70], ["il ne mangera plus personne", 410, 480], ["elle récolte l'or du désert", 635, 330], ["le vent l'a percée", 570, 225], ["il va encore grandir", 500, 150], ["il surveille les freinages", 730, 225], ["là où l'on crie le plus fort", 390, 140], ["deux bosses, pas de chameau", 265, 305], ["un pied fin, une tête lourde", 600, 65], ["ils tiennent par miracle", 560, 440], ["un sommet que le vent déplace", 650, 450], ["une vague qui ne mouille pas", 555, 285]],
  djeddah: [["au cœur du match", 150, 350], ["bien visé, dix points", 122, 250], ["bien visé, dix points", 130, 445], ["les courageux s'y assoient", 85, 325, 25], ["les courageux s'y assoient", 190, 400, 25], ["les loyaux s'y assoient", 190, 310, 25], ["les loyaux s'y assoient", 85, 400, 25], ["les malins s'y assoient", 155, 240, 25], ["les malins s'y assoient", 95, 465, 25], ["les rusés s'y assoient", 130, 470], ["toute petite à côté des grands", 168, 465], ["même l'ombre a des rayures", 222, 455], ["ça grince sous les pas", 235, 340], ["debout depuis toujours", 212, 365], ["il n'aime pas qu'on l'approche", 245, 280], ["sacrifie d'abord un pion", 302, 290], ["le ciel pour plafond", 325, 350], ["haute, les pieds presque dans l'eau", 290, 470], ["le dîner est servi", 385, 370], ["le cœur de pierre", 405, 295], ["jette une pièce, fais un vœu", 535, 350], ["il y pousse de drôles de choses", 550, 410], ["il y pousse de drôles de choses", 308, 398], ["le gardien a la main verte", 680, 350], ["ne trempe pas les pieds", 590, 455], ["la vue vaut bien un plongeon", 430, 490], ["elle boude dans son coin", 155, 150], ["les courageux y dorment", 230, 105], ["le courrier part d'ici", 275, 215], ["le vent y joue avec le soleil", 570, 130], ["personne pour voisin", 480, 90], ["de là-haut, on voit tout", 525, 290], ["le règlement est formel", 775, 250]],
  melbourne: [["il a perdu la tête", 185, 205], ["encore une goutte, très chère ?", 130, 305], ["un éternuement, et tout s'écroule", 180, 375], ["laisse infuser", 290, 205], ["ça pique la langue", 340, 312], ["ça coule sans s'arrêter", 350, 250], ["attention, c'est brûlant", 435, 200], ["en retard, toujours en retard", 510, 170], ["joyeux non-anniversaire", 650, 262], ["un sucre ou deux ?", 255, 440], ["un sucre ou deux ?", 320, 455], ["un sucre ou deux ?", 375, 460], ["un nuage de lait ?", 430, 455], ["un nuage de lait ?", 480, 440], ["une miette suffirait", 550, 412], ["une gorgée, et tout grandit", 592, 415], ["elles chantent et se moquent", 240, 70], ["un raccourci vu d'en haut", 310, 110], ["là où l'on crie le plus fort", 385, 145], ["la Reine compte sur eux", 660, 90], ["quelqu'un ne l'a pas finie", 595, 345], ["pour remuer sans bruit", 315, 385]],
  suzuka: [["les rois n'y montent plus la garde", 155, 250], ["cent onze ans, quel bel âge", 170, 395], ["ce soir, on danse", 245, 402], ["ça finit en bouquet", 165, 450], ["il fait peur, mais pas longtemps", 112, 440], ["d'une rive à l'autre", 320, 265], ["ici, l'eau travaille", 435, 305], ["debout depuis toujours", 262, 185], ["pas un seul coin", 505, 455], ["il pousse sur le toit", 510, 405], ["on s'y lève tôt", 600, 298], ["compte jusqu'à t'endormir", 622, 322], ["gare aux voleurs de carottes", 575, 320], ["jamais deux sans trois", 685, 300], ["là où l'on crie le plus fort", 405, 455], ["la terre a de la fièvre", 230, 85], ["la terre a de la fièvre", 630, 90], ["le printemps les a oubliés", 445, 185], ["de l'ombre, tout en bas", 570, 395]],
  miami: [["il se tient bien droit", 215, 265], ["un chapeau, mais pas de tête", 155, 190], ["un chapeau, mais pas de tête", 240, 130], ["un chapeau, mais pas de tête", 165, 300], ["un chapeau, mais pas de tête", 130, 485], ["à la queue leu leu", 560, 292], ["il murmure avec les ancêtres", 390, 425], ["le ciel s'y regarde", 530, 357], ["freine, ou tu nages", 600, 165], ["il est tombé sans un cri", 530, 465], ["il est tombé sans un cri", 570, 410], ["il est tombé sans un cri", 640, 345], ["il a oublié la gravité", 540, 185], ["là où l'on crie le plus fort", 385, 150], ["on les monte sans selle", 370, 170], ["tombée du ciel, elle a pris racine", 460, 130, 25], ["tombée du ciel, elle a pris racine", 475, 285, 25], ["tombée du ciel, elle a pris racine", 550, 468, 25], ["on s'y perd facilement", 130, 390], ["on s'y perd facilement", 100, 310], ["on s'y perd facilement", 100, 220], ["on s'y perd facilement", 220, 95], ["il a pris du ventre", 270, 355], ["seul à regarder la course", 640, 315]],
  montreal: [["ne te penche pas trop", 200, 395], ["ça coupe net", 130, 280], ["ça coupe net", 200, 285], ["ça coupe net", 260, 280], ["il vise les étoiles", 190, 195], ["le plan se prépare ici", 388, 205], ["on y surveille tout", 305, 140, 25], ["on y surveille tout", 460, 150, 25], ["un soleil de la mauvaise couleur", 570, 195], ["le plus rapide, dit son pilote", 385, 435], ["le maître est de mauvaise humeur", 560, 315], ["on t'attendait", 590, 390], ["il ne parle jamais", 530, 465, 25], ["il ne parle jamais", 620, 445, 25], ["elle tire d'abord", 490, 437, 25], ["elle tire d'abord", 640, 230, 25], ["elle tire d'abord", 190, 490, 25], ["elle tire d'abord", 120, 350, 25], ["elle tire d'abord", 300, 290, 25], ["elle tire d'abord", 535, 115, 25], ["une planète va disparaître", 540, 30]],
  bahrein: [["une pincée suffit", 195, 180], ["cinq par jour", 215, 315], ["chaud devant !", 290, 185], ["chaud devant !", 350, 185], ["goûte avant de saler", 155, 385], ["tout finit là", 115, 440], ["tout le monde peut cuisiner", 235, 440], ["livré ce matin", 315, 430, 25], ["livré ce matin", 385, 240, 25], ["livré ce matin", 650, 265, 25], ["un goût d'enfance", 370, 320], ["quelqu'un lui tire les cheveux", 385, 375], ["il garde le secret au chaud", 405, 305], ["n'y pose pas la main", 428, 290], ["ça déborde si tu ne regardes pas", 310, 270], ["on peut se voir dedans", 445, 215], ["l'hiver toute l'année", 580, 235], ["avec modération", 590, 290], ["blanc comme neige", 500, 385], ["là où l'on crie le plus fort", 435, 455], ["la première à partir le matin", 140, 215], ["après le service", 145, 335], ["la ville dort derrière", 310, 20]],
  spa: [["il s'ouvre quand il a faim", 400, 280], ["l'autre côté n'est pas loin", 160, 305, 35], ["l'autre côté n'est pas loin", 205, 302, 35], ["l'autre côté n'est pas loin", 300, 302, 35], ["l'autre côté n'est pas loin", 415, 308, 35], ["l'autre côté n'est pas loin", 495, 303, 35], ["l'autre côté n'est pas loin", 595, 305, 35], ["l'autre côté n'est pas loin", 680, 325, 35], ["plus personne ne rentre le soir", 200, 445], ["plus personne ne rentre le soir", 260, 440], ["plus personne ne rentre le soir", 330, 435], ["plus personne ne rentre le soir", 395, 440], ["les murs répondent", 220, 180], ["les murs répondent", 300, 165], ["les murs répondent", 385, 160], ["les murs répondent", 460, 165], ["les murs répondent", 550, 170], ["une drôle de veilleuse", 550, 262], ["une lueur bien froide", 595, 215], ["il ne craint pas la pluie", 635, 265], ["là où l'on crie le plus fort", 480, 440], ["ouvert tard le soir", 250, 262], ["ouvert tard le soir", 300, 275], ["ouvert tard le soir", 450, 265], ["n'écoute pas l'horloge", 555, 350], ["ça rampe au-dessus de toi", 70, 385], ["ça rampe au-dessus de toi", 95, 440], ["ça rampe au-dessus de toi", 145, 490]],
  lasvegas: [["dix ans de siège pour ça", 205, 430], ["un cadeau à refuser", 295, 460], ["un naufragé s'en contenterait", 240, 185], ["il n'a pas pardonné", 390, 300], ["trois pointes, une colère", 440, 285], ["tiens bon la barre", 330, 235], ["tiens bon la barre", 400, 205], ["tiens bon la barre", 470, 195], ["tiens bon la barre", 530, 240], ["là où l'on crie le plus fort", 400, 435], ["moins de trois secondes", 450, 490], ["lève le pied", 735, 260], ["il avale et recrache", 790, 215], ["six marins de moins", 670, 95], ["une prière avant de partir", 350, 10], ["terre en vue", 650, 455]],
  singapour: [["ses fruits ont un bâton", 205, 362], ["il pousse même sans pluie", 105, 415, 25], ["il pousse même sans pluie", 240, 400, 25], ["il pousse même sans pluie", 95, 270, 25], ["il pousse même sans pluie", 510, 405, 25], ["un sourire acidulé", 160, 255], ["elle a trop mâché", 285, 245], ["ça mousse en tombant", 380, 155], ["priorité à droite ?", 375, 310], ["un gourmand y est tombé", 410, 400], ["un gourmand y est tombé", 420, 460], ["un gourmand y est tombé", 440, 520], ["aspiré par gourmandise", 545, 340], ["ça monte, sauf si ça bouche", 565, 240], ["ça monte, sauf si ça bouche", 600, 140], ["plein de vitamines, paraît-il", 510, 335], ["Noël en petit format", 650, 308], ["elle fait la sieste", 635, 420], ["la langue en garde la couleur", 690, 395], ["la langue en garde la couleur", 585, 425], ["baisse la tête, tire la langue", 740, 185], ["baisse la tête, tire la langue", 750, 240], ["là où l'on crie le plus fort", 660, 165], ["il va partout, même dehors", 685, 110], ["une tour qui colle", 705, 350], ["à escalader avec les dents", 215, 75], ["à escalader avec les dents", 520, 85]],
  interlagos: [["on entre, on ne sort pas", 105, 350], ["la vie tranquille, avant", 80, 420], ["la vie tranquille, avant", 95, 490], ["on y récolte en été", 220, 375, 25], ["on y récolte en été", 265, 365, 25], ["on y récolte en été", 275, 335, 25], ["on y récolte en été", 240, 440, 25], ["on y récolte en été", 290, 430, 25], ["on y récolte en été", 420, 340, 25], ["d'ici, on voit venir l'ennemi", 310, 345], ["les voisins sont loin", 365, 325], ["la première en danger", 165, 380], ["ici, tout le monde a fui", 280, 215], ["il dépasse d'une tête", 430, 265], ["il devait tenir cent ans", 625, 375], ["là où l'on crie le plus fort", 425, 145], ["le foin reste au sec", 624, 446], ["frappe avant d'entrer", 490, 360], ["il manque le toit, et le reste", 590, 375]],
  monza: [["les héros y ont la vue", 195, 285], ["il chatouille les nuages", 240, 245], ["un claquement de doigts", 285, 190], ["on y vit comme un roi", 400, 240], ["elle ne cligne jamais", 390, 300], ["beau, mais dangereux", 235, 190], ["ça vient de tomber", 190, 410, 25], ["ça vient de tomber", 255, 420, 25], ["un pas, et tu es ailleurs", 180, 360, 25], ["un pas, et tu es ailleurs", 310, 385, 25], ["un pas, et tu es ailleurs", 465, 355, 25], ["un pas, et tu es ailleurs", 470, 110, 25], ["un pas, et tu es ailleurs", 705, 210, 25], ["dessiné sans crayon", 390, 445], ["elle ne soutient rien", 560, 405, 25], ["elle ne soutient rien", 655, 290, 25], ["on s'y raconte la bataille", 560, 235], ["ça commence toujours petit", 510, 230], ["après la pluie", 580, 75], ["la nuit a un sommet", 650, 440], ["on s'y serre pour mieux voir", 430, 130], ["tout petits, d'habitude", 90, 490], ["tout petits, d'habitude", 170, 490]]
};
/** balises d'EXEMPLE (aperçu admin et tests) : inventées, loin des vraies (qui restent sur le serveur), vérifiées par le robot (10 et 25/12/2026).
    Tous les mois se jouent en date simulée (Théo, 27 et 28/12/2026) : aucune énigme en commun avec la vraie course du mois, et à plus de 60 m de tout ce qui est vrai (outils-tests/tlieux.js, VRAIES=1).
    La 3e balise sert aussi de cachette à la fouille inventée (fouilleSimulee, js/4-grandprix.js). */
const ORI27_EXEMPLE = {
  djeddah: [[215, 1.3, 380], [152, 1.6, 364], [620, 1.3, 430], [380, 1.3, 130], [255, 1.3, 180], [560, 1.3, 210]],
  suzuka: [[187, 1.9, 297], [259, 1.6, 404], [313, 2.3, 225], [154, 1.6, 459], [99, 1.6, 436], [610, 1.4, 459]],
  montreal: [[187, 16.6, 391], [192, 16.6, 209], [551, 16.3, 306], [375, 16.6, 201], [527, 16.6, 26], [544, 16.6, 467]],
  spa: [[402, 10.6, 294], [559, -6.7, 251], [680, 1.3, 234], [734, 1.3, 108], [467, -6.7, 436], [72, -6.7, 399]],
  singapour: [[377, -6.7, 324], [117, 1.3, 246], [279, 1.3, 273], [549, 1.3, 264], [675, 1.3, 129], [702, 1.3, 309]],
  silverstone: [[505, 1.2, 295], [144, 1.5, 342], [265, 1.7, 333], [627, 2, 299], [348, 2, 212], [650, 3.2, 470]],
  melbourne: [[273, 5, 204], [350, 18.3, 467], [527, 1.4, 141], [522, 9.6, 421], [724, -0.5, 135], [132, -6.7, 319]],
  miami: [[202, -6.7, 261], [562, -6.7, 306], [557, 10.5, 427], [532, -6.7, 371], [372, -6.7, 184], [388, 14.8, 110]],
  bahrein: [[360, 16.2, 421], [157, -6.7, 399], [432, 2.3, 211], [117, -6.7, 454], [187, -6.2, 159], [389, -5.2, 296]],
  lasvegas: [[367, -6.7, 307], [786, -6.7, 202], [672, -6.7, 109], [491, 5.6, 392], [751, -3.5, 249], [352, -6.7, 24]],
  interlagos: [[328, 2.1, 444], [203, -5.5, 146], [616, 3, 441], [140, 14.6, 345], [357, -6.7, 320], [547, -6.7, 346]],
  monza: [[262, 1.2, 162], [236, 1.6, 232], [392, 1.6, 314], [268, 1.2, 441], [387, 17.3, 236], [562, 1.6, 249]]
};
/** arrivées secrètes d'EXEMPLE : p = l'endroit, v = la photo [zoom, inclinaison, orbite] ; inventées aussi */
const ORI27_ARR_EX = {
  silverstone: { p: [668, 12.8, 185], v: [0.2, 0.62, 2.1] },
  djeddah: { p: [591, 1.2, 476], v: [0.2, 0.62, 9.44] },
  melbourne: { p: [662, 16, 253], v: [0.2, 0.62, 2.27] },
  suzuka: { p: [525, 1.2, 91], v: [0.2, 0.62, 12.94] },
  miami: { p: [413, 4.3, 332], v: [0.2, 0.62, 6.3] },
  montreal: { p: [446, 8.7, 424], v: [0.2, 0.62, 7.7] },
  bahrein: { p: [170, 19.2, 434], v: [0.2, 0.62, 2.27] },
  spa: { p: [596, -5.8, 281], v: [0.2, 0.62, 8.04] },
  lasvegas: { p: [742, 9.1, 436], v: [0.27, 0.6, 5.11] },
  singapour: { p: [431, 1.2, 374], v: [0.2, 0.62, 9.1] },
  interlagos: { p: [262, 2.3, 445], v: [0.2, 0.62, 2.97] },
  monza: { p: [390, 1.2, 363], v: [0.2, 0.62, 10.14] }
};
/** les courses de 2027 rejoignent ORI_PARCOURS (js/orientation.js) : un jeu « ori<aaaamm> » = le circuit du mois (CAL_GP), 6 balises */
ORI27.mois.forEach(m => { const ci = typeof CAL_GP !== "undefined" ? CAL_GP[m % 100 - 1] : "";
  ORI_PARCOURS["ori" + m] = { circuit: ci, mois: m, n: ORI27.n, photo: true, nom: "La course d'orientation", lieu: MOIS_L[m % 100 - 1] };
  if (ci && ORI27_EXEMPLE[ci]) ORI_EXEMPLE[ci] = ORI27_EXEMPLE[ci]; });

const O27 = { srv: null, t: 0, enCours: null, echec: false };
/** la course du mois aaaamm, ou null (pas un mois de 2027) */
function ori27Def(mois) { return ORI27.mois.indexOf(+mois) >= 0 ? ORI_PARCOURS["ori" + mois] : null; }
function ori27Ouvre(mois) { return mois * 100 + ori27Jour(mois); }
function ori27Ferme(mois) { return mois * 100 + (typeof jxDernier === "function" ? jxDernier(mois) : 28); }
/** 🛠️ l'aperçu de l'admin (vue joueur à une date) : balises d'exemple, rien n'est demandé ni envoyé */
function ori27Apercu() { try { return typeof jxSimAdmin === "function" && jxSimAdmin(); } catch (e) { return false; } }
/** l'état du serveur pour la course du mois (null tant qu'il n'est pas lu) */
function ori27Vue(mois) { const l = O27.srv && Array.isArray(O27.srv.courses) ? O27.srv.courses : []; return l.find(x => x && +x.mois === +mois) || null; }
/** lit l'état (au plus toutes les 30 s, sauf force) puis redessine la carte de 🎮 Jouer et la fenêtre ouverte */
function ori27Charger(force) {
  if (ori27Apercu() || typeof posterAdmin !== "function") return Promise.resolve(false);
  if (O27.enCours) return O27.enCours;
  if (!force && O27.srv && Date.now() - O27.t < 30000) return Promise.resolve(true);
  O27.enCours = posterAdmin({ action: "orientation", op: "etat" }, 15000).then(r => { O27.enCours = null; const ok = ori27Recevoir(r); O27.echec = !ok; return ok; }, () => { O27.enCours = null; O27.echec = true; ori27Redessiner(); return false; });
  return O27.enCours;
}
/** une réponse du serveur (état, arrivée) : { courses: […] } */
function ori27Recevoir(r) {
  if (!r || !r.ok || !Array.isArray(r.courses)) return false;
  O27.srv = { courses: r.courses, aujourdhui: r.aujourdhui }; O27.t = Date.now(); ori27Redessiner(); return true;
}
function ori27Redessiner() {
  try { if (typeof jxMajJouer === "function") jxMajJouer(); } catch (e) { }
  document.querySelectorAll(".ori27-ov .av-jeu").forEach(z => { const h = ori27Html(+z.dataset.mois); if (z._h !== h) { z.innerHTML = h; z._h = h; } });
}
/** mon nom (comme l'enquête) */
function ori27Moi() { try { return moiVrai() || ""; } catch (e) { return ""; } }
/** le classement du mois pour l'arrivée (js/orientation.js) : [{ nom, s }] */
function ori27Classement(jeu) { const P = ORI_PARCOURS[jeu], v = P && ori27Vue(P.mois); return v && Array.isArray(v.classement) ? v.classement : []; }
/** après l'arrivée : retour à 🎮 Jeux › Jouer, la fenêtre de la course rouverte */
function ori27Retour(jeu) {
  const P = ORI_PARCOURS[jeu];
  try { if (typeof jxChoisir === "function") jxChoisir("jeux"); if (typeof jxChoisirOnglet === "function") jxChoisirOnglet("jouer"); if (typeof vueActive === "function" && vueActive() !== "trophees") allerA("trophees"); else rendreTrophees(); } catch (e) { }
  if (P) setTimeout(() => ori27Ouvrir(P.mois), 200);
}

/* ---------- 🎮 la carte de Jeux › Jouer : verrouillée avant l'ouverture ---------- */
function ori27Carte(mois, j) {
  const P = ori27Def(mois); if (!P || j > ori27Ferme(mois)) return "";
  if (j < ori27Ouvre(mois)) return ori27CarteFermee(mois);
  const jeu = "ori" + mois, ap = ori27Apercu(), v = ap ? null : ori27Vue(mois), c = ap ? null : oriCourseLue(jeu), nom = "La course " + jxDuMois(mois);
  const jours = "du " + ori27Jour(mois) + " au " + jxDernier(mois) + " " + MOIS[mois % 100 - 1];
  const tete = '<div class="jxf-h"><b>🧭 La course d\'orientation</b><small>' + ORI27.n + " balises dans l'ordre, puis l'arrivée secrète 📸 · une seule tentative · le plus rapide gagne · 🎮 5·3·2·1</small></div>";
  let det = "🧭 Ouverte : " + ORI27.n + " balises t'attendent sur la carte du mois", bt = "🧭 Courir";
  if (ap) det = "👁️ Aperçu admin : balises d'exemple, rien n'est envoyé";
  else if (!v && !O27.srv) det = O27.echec ? "📶 Pas encore chargée (réseau ?)" : "⏳ Chargement…";
  else if (v && v.moi && v.moi.fini) { const k = (v.classement || []).findIndex(x => x.nom === ori27Moi()); det = "✅ Course courue : " + oriTempsCourt(v.moi.s) + (k >= 0 ? " · " + (k ? k + 1 + "e" : "1er") : ""); bt = "Voir"; }
  else if (c && c.fin && !c.envoye) { det = "🏁 Arrivé, mais ton temps n'est pas encore parti"; bt = "📤 Envoyer"; }
  else if (c && c.fin && c.refus) { det = "❌ Temps refusé : " + c.refus; bt = "Voir"; }
  else if ((v && v.moi && v.moi.parti) || c) { det = "⏱️ Ta course est lancée : le chrono tourne !"; bt = "Reprendre"; }
  if (v && Array.isArray(v.classement) && typeof D !== "undefined" && D && Array.isArray(D.personnes) && D.personnes.length) {   // 👥 13/12/2026 (Théo) : « 2 sur 5 ont couru »
    const n = v.classement.length, t = D.personnes.length; det += " · " + (n === 0 ? "personne n'a encore couru" : n + " sur " + t + (n > 1 ? " ont couru" : " a couru")); }
  return '<section class="jxf jxf-ouvert ori27-c" aria-label="' + esc(nom) + '">' + tete + '<div class="jxf-l"><span class="jxf-i" aria-hidden="true">🧭</span><span class="jxf-t"><b>' + esc(nom) + "</b><small>" + esc(jours) +
    '</small><small class="jxf-d">' + esc(det) + '</small></span><button type="button" class="btn acc jxf-b" data-jxori="' + mois + '">' + esc(bt) + "</button></div></section>";
}

/** 🔒 avant l'ouverture (Théo, 26/12/2026 : « il n'y avait pas la course d'orientation, c'est un peu dommage ») */
function ori27CarteFermee(mois) {
  const d = ori27Jour(mois), nom = "La course " + jxDuMois(mois);
  return '<section class="jxf jxf-avenir ori27-f" aria-label="' + esc(nom + " : ouvre le " + d) + '"><div class="jxf-h"><b>🧭 La course d\'orientation</b><small>' + ORI27.n + ' balises sur la carte 3D, puis l\'arrivée secrète · le plus rapide gagne · 🎮 5·3·2·1</small></div><div class="jxf-l"><span class="jxf-v" aria-hidden="true"><i>🧭</i><span class="jxf-c">🔒 ouvre le ' + d +
    '</span></span><span class="jxf-t"><b>' + esc(nom) + "</b><small>du " + d + " au " + jxDernier(mois) + " " + MOIS[mois % 100 - 1] + '</small><small class="jxf-d">🔒 les balises arrivent ce jour-là</small></span></div></section>';
}

/* ---------- la fenêtre de la course (règle, « Voici une balise », départ, classement) ---------- */
function ori27Html(mois) {
  const P = ori27Def(mois); if (!P) return "";
  const jeu = "ori" + mois, ap = ori27Apercu(), v = ap ? null : ori27Vue(mois), c = ap ? null : oriCourseLue(jeu);
  const fini = !!(v && v.moi && v.moi.fini), refus = !fini && c && c.fin && c.envoye && c.refus, attente = !fini && !refus && c && c.fin && !c.envoye, lancee = !fini && ((v && v.moi && v.moi.parti) || (c && !c.fin));
  const ferme = !ap && v && !v.ouverte;
  const bouton = fini || refus || ferme ? "" : attente ? '<button class="btn acc" type="button" data-ori27-renvoyer>📤 Envoyer mon temps</button>' :
    '<button class="btn acc" type="button" data-ori27-partir' + (!ap && !v ? " disabled" : "") + ">" + (ap ? "🧭 Partir (aperçu)" : lancee ? "🧭 Reprendre ma course (le chrono tourne)" : "🧭 Partir (une seule fois)") + "</button>";
  const etat = fini ? "✅ Course courue : <b>" + esc(oriTempsCourt(v.moi.s)) + "</b>" : refus ? "❌ Ton temps (" + esc(oriDuree(c.s)) + ") a été refusé : " + esc(c.refus) : attente ? "🏁 Arrivé en <b>" + esc(oriDuree(c.s)) + "</b>, mais ton temps n'est pas encore parti." :
    lancee ? "⏱️ Ta course est lancée : le chrono tourne, reprends-la vite !" : ap ? "👁️ Aperçu admin : balises d'exemple inventées, rien n'est envoyé." : !v ? (O27.echec ? "📶 La course n'a pas pu être chargée (réseau ?)." : "⏳ La course arrive…") : "Tu n'as pas encore couru : prends ton temps avant de partir.";
  return '<p class="ori-une">⚠️ Une seule tentative</p><ol class="ori-et">' + oriEtapes(ORI_PARCOURS[jeu] || { n: ORI27.n }).map(x => '<li><i aria-hidden="true">' + x[0] + "</i><span><b>" + esc(x[1]) + "</b> " + esc(x[2]) + "</span></li>").join("") + '</ol><p class="ori-et-p">⏸ ' + ORI_PAUSES + " pauses possibles, " + Math.round(ORI_PAUSE_S / 60) + " min en tout. Si tu quittes en route, le chrono continue.</p>" + oriVoici() + '<p class="ori-rec">' + etat + "</p>" +
    (bouton ? '<div class="btn-row ori-go">' + bouton + "</div>" : "") + (ori27Testable(mois) && typeof enqEssaiHtml === "function" ? enqEssaiHtml(mois) : "") + ori27HtmlClas(v, mois, ap);
}
/** ⚠️ « Une seule tentative » (la même question depuis la fenêtre ou depuis la carte testée) */
function ori27Confirmer() { const ap = ori27Apercu(); return confirmerUneSeule({ quoi: ap ? "pour les joueurs, une fois partis, leur course compte, même s'ils s'arrêtent en route. (👁️ Aperçu : rien n'est envoyé.)" : "une fois parti, ta course compte, même si tu t'arrêtes en route.",
      plein: "📱 La course se joue en plein écran : la carte s'ouvre tout de suite, et le chrono ne part que quand tu touches le gros ▶ Partir.",
      chrono: "Le chrono s'arrête à la dernière balise. ⏸️ Pause possible " + ORI_PAUSES + " fois, " + Math.round(ORI_PAUSE_S / 60) + " min en tout (la carte est cachée pendant la pause). Si tu quittes, le chrono continue.",
      oui: ap ? "🧭 Oui, je pars (aperçu)" : "🧭 Oui, je pars" }); }
/** 🗺️ v24.28 : la carte se teste avant de partir, jamais une fois la course lancée */
function ori27Testable(mois) { const v = ori27Vue(mois); return !ori27Apercu() && !!v && !!v.ouverte && !v.moi && !oriCourseLue("ori" + mois); }
function ori27HtmlClas(v, mois, ap) {
  const MED = ["🥇", "🥈", "🥉"], PTS = [5, 3, 2, 1], moi = ori27Moi(), l = v && Array.isArray(v.classement) ? v.classement.filter(x => x && typeof x.nom === "string") : [], i = l.findIndex(x => x.nom === moi);
  const L = ap ? '<p class="av-vide">👁️ Aperçu : le classement des joueurs s\'affiche ici (meilleur temps d\'abord).</p>' : l.length ? '<ol class="av-clas-l">' + l.map((x, k) => '<li class="' + (x.nom === moi ? "moi" : "") + (k < 3 ? " m" + (k + 1) : "") + '"><span class="av-pl">' + (MED[k] || k + 1 + "e") +
    '</span><span class="av-nm">' + esc(x.nom) + (x.nom === moi ? '<span class="sr"> (toi)</span>' : "") + '</span><b class="av-sc">' + (typeof htmlAppareil === "function" ? htmlAppareil(x.app) : "") + esc(oriTempsCourt(x.s)) + (PTS[k] ? " <small>· " + PTS[k] + " pt" + (PTS[k] > 1 ? "s" : "") + "</small>" : "") + "</b></li>").join("") + "</ol>"
    : '<p class="av-vide">Personne n\'a encore couru.</p>';
  const rang = i >= 0 ? '<p class="av-rang">Ton rang : <b>' + (i ? i + 1 + "e" : "1er") + "</b> sur " + l.length + (i === 0 ? " 👑" : "") + "</p>" : "";
  return '<div class="av-clas"><div class="av-clas-h"><b>🏆 Classement en direct</b><small>jusqu\'au ' + esc(jxJ(ori27Ferme(mois), true)) + ", 23 h 59 · une course chacun, le meilleur temps gagne</small></div>" + L + "</div>";
}
function ori27Ouvrir(mois) {
  const P = ori27Def(mois); if (!P) return null;
  document.querySelectorAll(".ori27-ov").forEach(x => x.remove());
  const o = document.createElement("div"); o.className = "av-case ori27-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "La course d'orientation");
  o.innerHTML = '<div class="av-carte"><div class="av-corps"><button class="av-x" type="button" aria-label="Fermer">✕</button><span class="av-k">' + (ori27Apercu() ? "🛠️ Aperçu · admin seul" : "🧭 " + esc(MOIS_L[mois % 100 - 1].replace(/^./, c => c.toUpperCase()))) +
    '</span><h3><span aria-hidden="true">🧭</span> La course d\'orientation</h3><div class="av-jeu" data-mois="' + mois + '"></div><div class="btn-row"><button class="btn ghost" type="button" data-av-fermer>Fermer</button></div></div></div>';
  document.body.appendChild(o);
  const z = o.querySelector(".av-jeu"); z.innerHTML = ori27Html(mois); z._h = z.innerHTML;
  const fermer = () => o.remove();
  o.addEventListener("click", async e => {
    if (e.target === o || (e.target.closest && e.target.closest(".av-x, [data-av-fermer]"))) { fermer(); return; }
    const te = e.target.closest && e.target.closest("[data-enq-essai]"); if (te) { enqEssai(mois, "ori"); return; }
    const b = e.target.closest && e.target.closest("[data-ori27-partir], [data-ori27-renvoyer]"); if (!b || b.disabled) return;
    const jeu = "ori" + mois;
    if (b.dataset.ori27Renvoyer !== undefined) { renvoyerOrientation(jeu, b); return; }
    const ap = ori27Apercu();
    if (!oriCourseLue(jeu) && !(ori27Vue(mois) && ori27Vue(mois).moi) && !(await ori27Confirmer())) return;
    lancerOrientation(jeu, b);
  });
  ori27Charger(true);
  return o;
}
/** 🔄 au démarrage, pendant les jours d'une course : l'état est lu (une course laissée en route se reprend depuis 🎮 Jeux) */
setTimeout(() => { try { const j = typeof jxJour === "function" ? jxJour() : 0, m = Math.floor(j / 100); if (ori27Def(m) && j >= ori27Ouvre(m) && j <= ori27Ferme(m)) ori27Charger(); } catch (e) { } }, 5000);
