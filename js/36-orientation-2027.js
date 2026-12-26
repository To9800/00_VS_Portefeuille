/* ============================================================
   Versus · 🧭 LA COURSE D'ORIENTATION DE 2027 (Théo, 10/12/2026)
   ------------------------------------------------------------
   CHAQUE MOIS (Théo, 25/12/2026 ; avant : les mois pairs), du 16 au dernier jour du mois (Théo, 26/12/2026 : « au minimum 15 jours pour finir les jeux » ; février : dès le 14 ; avant : le 22), sur la carte 3D du circuit du mois
   (Nico : « pas au même endroit », « une autre map que celle de Noël »). Même jeu que Noël (js/orientation.js : 6 balises dans l'ordre,
   visibles seulement de près, indices au bout d'1 et 2 minutes, ⏸ pause comptée par le serveur, « Voici une balise », vue qui se penche).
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
/** 🔎 les personnages et lieux de chaque carte 3D [nom, x, z, handicap] (Théo, 26/12/2026 : « chercher à côté de tel personnage ou tel endroit ») : relevés à l'œil sur les cartes, AUCUN lien avec les balises (secrètes).
    La phrase est calculée sur le téléphone, une fois la course lancée (oriLieu, js/orientation.js). Test : outils-tests/tlieux.js */
const ORI27_LIEUX = {
  silverstone: [["le grand ver des sables", 446, 235], ["la tente noire", 240, 395], ["les vaisseaux aux longues ailes", 90, 335], ["le rond de sable clair", 130, 397], ["l'arche de pierre", 185, 285], ["le palais au dôme doré", 196, 20], ["les remparts de la ville", 190, 88], ["les remparts de la ville", 310, 70], ["le squelette géant", 410, 480], ["la grosse machine à épice", 635, 330], ["la grande arche de roche", 570, 225], ["le petit ver", 500, 150], ["le ver du grand virage", 730, 225], ["la tribune du départ", 390, 140], ["la dune double", 265, 305], ["les champignons de pierre", 600, 65], ["les trois rochers en champignon", 560, 440], ["la dune pointue du sud", 650, 450], ["la dune pointue du milieu", 555, 285]],
  djeddah: [["le milieu du terrain de balais", 150, 350], ["les anneaux de but", 122, 250], ["les anneaux de but", 130, 445], ["une tribune rouge", 85, 325], ["une tribune rouge", 190, 400], ["une tribune jaune", 190, 310], ["une tribune jaune", 85, 400], ["une tribune bleue", 155, 240], ["une tribune bleue", 95, 465], ["la tribune verte", 130, 470], ["la petite cabane rouge", 168, 465], ["les parasols rayés", 222, 455], ["le pont de bois", 235, 340], ["les pierres levées", 212, 365], ["l'arbre tordu", 245, 280], ["l'échiquier géant", 302, 290], ["la cour carrée du château", 325, 350], ["la tour au bord du lac", 290, 470], ["la Grande Salle aux bougies", 385, 370], ["le donjon", 405, 295], ["la fontaine ronde", 535, 350], ["la serre turquoise", 550, 410], ["la serre turquoise", 308, 398], ["la hutte aux citrouilles", 680, 350], ["les tentacules du lac", 590, 455], ["les gradins au bord du lac", 430, 490], ["la petite tour isolée", 155, 150], ["la haute tour au drapeau rouge", 230, 105], ["la volière aux hiboux", 275, 215], ["la tour au drapeau jaune", 570, 130], ["la tour toute seule", 480, 90], ["la plus haute tour", 525, 290], ["la forêt interdite", 775, 250]],
  melbourne: [["le chapeau géant", 185, 205], ["la théière rose", 130, 305], ["la pile de tasses", 180, 375], ["la théière bleue", 290, 205], ["la rondelle de citron", 340, 312], ["le jet de thé", 350, 250], ["la théière rouge", 435, 200], ["la montre à gousset", 510, 170], ["le gâteau rose", 650, 262], ["la tasse bleue", 255, 440], ["la tasse verte", 320, 455], ["la tasse rose", 375, 460], ["la tasse orange", 430, 455], ["la tasse vert citron", 480, 440], ["le grand biscuit aux petits gâteaux", 550, 412], ["la fiole bleue", 592, 415], ["les fleurs géantes", 240, 70], ["la passerelle violette", 310, 110], ["la tribune du départ", 385, 145], ["la rangée de soldats-cartes", 660, 90], ["la petite tasse oubliée", 595, 345], ["la petite cuillère", 315, 385]],
  suzuka: [["la colline aux ruines", 155, 250], ["le grand arbre de la fête", 170, 395], ["le chapiteau rouge et blanc", 245, 402], ["les feux d'artifice", 165, 450], ["le dragon de feu", 112, 440], ["le petit pont de pierre", 320, 265], ["le moulin et sa mare", 435, 305], ["les pierres levées", 262, 185], ["les portes rondes de la colline", 505, 455], ["l'arbre de la colline", 510, 405], ["la ferme", 600, 298], ["l'enclos des moutons", 622, 322], ["le potager", 575, 320], ["les trois arbres alignés", 685, 300], ["la tribune du départ", 405, 455], ["la fissure de lave", 230, 85], ["la fissure de lave", 630, 90], ["les arbres morts", 445, 185], ["le bosquet au pied de la colline", 570, 395]],
  miami: [["le rocher dressé", 215, 265], ["les champignons violets", 155, 190], ["les champignons violets", 240, 130], ["les champignons violets", 165, 300], ["les champignons violets", 130, 485], ["la rangée de champignons violets", 560, 292], ["l'arbre aux filaments violets", 390, 425], ["l'étang au milieu du pré", 530, 357], ["l'étang du virage", 600, 165], ["le grand tronc couché", 530, 465], ["le grand tronc couché", 570, 410], ["le grand tronc couché", 640, 345], ["le rocher volant", 540, 185], ["la tribune du départ", 385, 150], ["les chevaux bleus", 370, 170], ["une fleur en étoile", 460, 130], ["une fleur en étoile", 475, 285], ["une fleur en étoile", 550, 468], ["la grande forêt", 130, 390], ["la grande forêt", 100, 310], ["la grande forêt", 100, 220], ["la grande forêt", 220, 95], ["le gros arbre rond", 270, 355], ["l'arbre isolé près de la piste", 640, 315]],
  montreal: [["le grand puits de lumière", 200, 395], ["le mur de lasers rouges", 130, 280], ["le mur de lasers rouges", 200, 285], ["le mur de lasers rouges", 260, 280], ["le gros canon bleu", 190, 195], ["la table à hologramme", 388, 205], ["une tour de contrôle", 305, 140], ["une tour de contrôle", 460, 150], ["le grand disque violet", 570, 195], ["le vaisseau rond garé", 385, 435], ["le trône aux éclairs", 560, 315], ["le tapis rouge", 590, 390], ["un garde rouge", 530, 465], ["un garde rouge", 620, 445], ["une tourelle rouge", 490, 437], ["une tourelle rouge", 640, 230], ["une tourelle rouge", 190, 490], ["une tourelle rouge", 120, 350], ["une tourelle rouge", 300, 290], ["une tourelle rouge", 535, 115], ["le rayon vert", 540, 30]],
  bahrein: [["l'étagère à épices", 195, 180], ["la table aux légumes", 215, 315], ["le comptoir aux assiettes", 290, 185], ["le comptoir aux assiettes", 350, 185], ["la marmite de soupe", 155, 385], ["la poubelle", 115, 440], ["le livre de recettes", 235, 440], ["une cagette de légumes", 315, 430], ["une cagette de légumes", 385, 240], ["une cagette de légumes", 650, 265], ["la cocotte de ratatouille", 370, 320], ["le cuisinier", 385, 375], ["le couvercle rouge", 405, 305], ["le feu bleu", 428, 290], ["la casserole de crème", 310, 270], ["la grande marmite en cuivre", 445, 215], ["le grand réfrigérateur", 580, 235], ["le grand casier à bouteilles", 590, 290], ["les sacs de farine", 500, 385], ["la tribune du départ", 435, 455], ["la baguette de pain", 140, 215], ["le seau et le balai", 145, 335], ["les immeubles", 310, 20]],
  spa: [["le monstre à tête de fleur", 400, 280], ["la faille rouge", 160, 305, 35], ["la faille rouge", 205, 302, 35], ["la faille rouge", 300, 302, 35], ["la faille rouge", 415, 308, 35], ["la faille rouge", 495, 303, 35], ["la faille rouge", 595, 305, 35], ["la faille rouge", 680, 325, 35], ["la rue abandonnée", 200, 445], ["la rue abandonnée", 260, 440], ["la rue abandonnée", 330, 435], ["la rue abandonnée", 395, 440], ["les maisons aux guirlandes", 220, 180], ["les maisons aux guirlandes", 300, 165], ["les maisons aux guirlandes", 385, 160], ["les maisons aux guirlandes", 460, 165], ["les maisons aux guirlandes", 550, 170], ["la maison à la lumière violette", 550, 262], ["la lumière bleue", 595, 215], ["le bâtiment au toit rouge", 635, 265], ["la tribune du départ", 480, 440], ["les boutiques éclairées", 250, 262], ["les boutiques éclairées", 300, 275], ["les boutiques éclairées", 450, 265], ["la maison noire", 555, 350], ["les racines qui enjambent la piste", 70, 385], ["les racines qui enjambent la piste", 95, 440], ["les racines qui enjambent la piste", 145, 490]],
  lasvegas: [["la cité en flammes", 205, 430], ["le cheval de bois", 295, 460], ["la petite île", 240, 185], ["Poséidon", 390, 300], ["le trident", 440, 285], ["la grande vague", 330, 235], ["la grande vague", 400, 205], ["la grande vague", 470, 195], ["la grande vague", 530, 240], ["la tribune du départ", 400, 435], ["les stands", 450, 490], ["le virage bleu et blanc", 735, 260], ["le tourbillon", 790, 215], ["le monstre aux têtes vertes", 670, 95], ["l'île du temple", 350, 10], ["la grande île verte", 650, 455]],
  singapour: [["l'arbre à sucettes", 205, 362], ["un gros champignon rouge", 105, 415], ["un gros champignon rouge", 240, 400], ["un gros champignon rouge", 95, 270], ["un gros champignon rouge", 510, 405], ["le bonbon rouge", 160, 255], ["la myrtille géante", 285, 245], ["la cascade de chocolat", 380, 155], ["le croisement des deux pistes", 375, 310], ["la rivière de chocolat", 410, 400], ["la rivière de chocolat", 420, 460], ["la rivière de chocolat", 440, 520], ["le bas du tuyau de verre", 545, 340], ["le tuyau de verre", 565, 240], ["le tuyau de verre", 600, 140], ["le bonbon orange", 510, 335], ["les petits sucres d'orge", 650, 308], ["la sucette rose couchée", 635, 420], ["la sucette bleue", 690, 395], ["la sucette orange", 585, 425], ["les arches en sucre d'orge", 740, 185], ["les arches en sucre d'orge", 750, 240], ["la tribune du départ", 660, 165], ["l'ascenseur jaune", 685, 110], ["les bonbons empilés", 705, 350], ["la falaise de chocolat", 215, 75], ["la falaise de chocolat", 520, 85]],
  interlagos: [["les tours de la porte", 105, 350], ["les maisons aux toits rouges", 80, 420], ["les maisons aux toits rouges", 95, 490], ["les champs dorés", 220, 375, 25], ["les champs dorés", 265, 365, 25], ["les champs dorés", 275, 335, 25], ["les champs dorés", 240, 440, 25], ["les champs dorés", 290, 430, 25], ["les champs dorés", 420, 340, 25], ["la tour ronde dans les champs", 310, 345], ["la ferme isolée", 365, 325], ["la ferme près de la porte", 165, 380], ["le village en ruines", 280, 215], ["le Titan colossal", 430, 265], ["le mur écroulé", 625, 375], ["la tribune du départ", 425, 145], ["la grange", 624, 446], ["la maison à la porte orange", 490, 360], ["la maison écroulée", 590, 375]],
  monza: [["la grande tour bleue", 195, 285], ["le gratte-ciel pointu", 240, 245], ["le gant géant", 285, 190], ["le château aux toits verts", 400, 240], ["la statue verte et noire", 390, 300], ["le cristal violet", 235, 190], ["un cratère en feu", 190, 410], ["un cratère en feu", 255, 420], ["un portail rose", 180, 360], ["un portail rose", 310, 385], ["un portail rose", 465, 355], ["un portail rose", 470, 110], ["un portail rose", 705, 210], ["le grand cercle magique", 390, 445], ["une colonne noire", 560, 405], ["une colonne noire", 655, 290], ["le feu de camp", 560, 235], ["l'étincelle orange", 510, 230], ["l'arc-en-ciel", 580, 75], ["la montagne noire", 650, 440], ["les gradins verts", 430, 130], ["les atomes colorés", 90, 490], ["les atomes colorés", 170, 490]]
};
/** balises d'EXEMPLE (aperçu admin et tests) : inventées, loin des vraies (qui restent sur le serveur), vérifiées par le robot (10 et 25/12/2026) */
const ORI27_EXEMPLE = {
  djeddah: [[215, 1.3, 380], [470, 1.3, 300], [620, 1.3, 430], [380, 1.3, 130], [255, 1.3, 180], [560, 1.3, 210]],
  suzuka: [[187, 1.9, 297], [295, 3.3, 90], [313, 2.3, 225], [637, 2.6, 144], [736, 2.1, 279], [610, 1.4, 459]],
  montreal: [[218, 16.3, 108], [317, 16.3, 270], [551, 16.3, 306], [578, 16.3, 450], [677, 16.3, 252], [425, 1.3, 360]],
  spa: [[140, 1.3, 108], [302, 1.3, 180], [572, 1.3, 153], [734, 1.3, 108], [680, 1.3, 234], [266, 1.3, 468]],
  singapour: [[108, 1.3, 480], [117, 1.3, 246], [279, 1.3, 273], [549, 1.3, 264], [675, 1.3, 129], [702, 1.3, 309]],
  silverstone: [[505, 1.2, 295], [144, 1.5, 342], [141, 5.2, 215], [627, 2, 299], [348, 2, 212], [317, 12.3, 459]],
  melbourne: [[273, 5, 204], [350, 18.3, 467], [724, -0.5, 135], [522, 9.6, 421], [527, 1.4, 141], [383, 14.8, 85]],
  miami: [[500, -5, 200], [184, -6.2, 108], [557, 10.5, 427], [659, 1.8, 126], [134, 4, 261], [388, 14.8, 110]],
  bahrein: [[360, 16.2, 421], [333, 3.5, 150], [389, -5.2, 296], [227, 2.4, 282], [187, -6.2, 159], [478, 14.8, 463]],
  lasvegas: [[263, 4.3, 376], [361, 11.6, 223], [700, 13.3, 472], [491, 5.6, 392], [751, -3.5, 249], [536, 15.8, 183]],
  interlagos: [[328, 2.1, 444], [203, -5.5, 146], [270, 1.2, 329], [140, 14.6, 345], [483, 2.3, 409], [568, -6.2, 132]],
  monza: [[262, 1.2, 162], [497, 1.2, 380], [608, 1.2, 490], [268, 1.2, 441], [750, 1.2, 125], [743, 1.2, 333]]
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
