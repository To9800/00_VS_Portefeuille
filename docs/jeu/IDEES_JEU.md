# Idées pour le jeu Versus (non finalisées)

Ce fichier n'est **pas** lu automatiquement : seulement quand Théo le demande. Rien ici n'est validé.

## Badges (ce qui ne tiendra pas dans la refonte d'avant janvier)
- ~20 familles de badges, paliers facile → légendaire (un seul détenteur, cérémonie plein écran) ; badges qui se remplissent (gant aux 6 pierres : victoire, 3 mois devant le S&P, carte gagnante, gagner un Pari contre celui qui a le plus de pierres, 3 mois sans être dernier, dernier puis vainqueur) ; badges qu'on se vole (Couronne de cœur, Casque noir, Anneau sans pâleur : objet qui brille dès le 3ᵉ mois en tête, Corne d'abondance).
- Famille « Chercheur » (trésors : vitrine bronze/argent/or + badge volé « Le Flair » à points 3/2/1 ; à égalité, il reste au détenteur).
- Réserve cachée : Œuf de dragon, Némésis, Communauté, Increvable, rareté affichée (écran masqué : retirer `false &&` dans `js/3-podium.js`).
- Titre de Moi sous son nom au Classement (sans chiffre) ; fiche-vitrine (codée en v17.56, cachée jusqu'au 1/1).

## Réserve 2028 (refonte des badges, 24/11)
- 11 exclusifs gardés dans le code (`saison: 2028` dans `EXCLUSIFS`, js/3-podium.js ; ni affichés ni comptés, objets retirés de l'écurie) : 🎯 Dans le mille (klaxon Dans le mille), 🤝 Fidèle au poste (plaque), 🔢 Pointeur (plaque), 🏆 Trentenaire (klaxon Pluie de trophées), 💎 Inarrêtable (finition Diamant), 🧊 Sang-glacé (casque Glace), 🎺 Soixante (klaxon Fanfare royale), 🪐 Le mur des 25 % (livrée Galaxie), 🌈 Marathonien (traînée Arc-en-ciel), 🌹 Le mur des 50 % (livrée Or rose), 🦅 Empereur (casque Empereur).
- Les 16 anciens défis et les 5 anciens secrets (Photo finish, Contre-attaque, Le casse, Tortue, Remontada) restent aussi dans le code (`DEFIS`, `SECRETS_ANCIENS`), sans affichage : Photo finish ferait un bon secret 2028.
- Univers sans objet vraiment à leur image (à dessiner) : Chocolaterie, Mur des titans, Petit Chef, Merveilles (pas de théière ni de chapeau).

## Décors 3D et course (en pause depuis le 23/11, à ne reprendre qu'avec le feu vert de Théo)
- Décors 3D des circuits un par un (ordre : Dune → Ratatouille → Odyssée → Envers → Titans → Pandora → Anneau → Chocolaterie), avec leurs événements de course et les accessoires des pilotes en 3D. Méthode rapide : 1 modeleur → 1 contrôleur oui/non → 1 retouche → publication.
- Visite / Hélico plus fluides.
- Voiture de course 3D refaite (carrosserie, roues, ailerons, numéro, ombre).

## Idées de Théo du 24/11 (à classer avec lui)
- **Badges des secrets** : un badge par objet secret trouvé, version prestigieuse pour le 1er découvreur, versions plus simples du 2e au 5e (selon le nombre de joueurs). Le badge est lié à l'objet (aucune utilité à Noël). Dès janvier, chaque objet raconte une histoire sur toute l'année, peut-être différente pour les premiers découvreurs (modalités à définir). Recoupe la famille « Chercheur » ci-dessus : à fusionner.
- **Course au jour le jour** : faire avancer les voitures chaque jour selon la Bourse, plutôt qu'une fois par mois. À trancher : contredit la décision « résultat du mois caché jusqu'à la course » ; n'est faisable que pour les joueurs dont le patrimoine est relié automatiquement (pas avec des relevés mensuels saisis à la main). **Choix de Théo (24/11, à creuser)** : pendant le mois, une « séance d'essais » chaque soir après la clôture (météo, ambiance, vitesse de la piste selon la Bourse), les voitures roulant dans l'ordre du classement du mois d'avant, sans position du mois en cours ; la vraie course garde le résultat de fin de mois et son suspense.
- **Teasers ↔ carte des chantiers** (validée par Théo) : chaque épisode « VERSUS · ÉPISODE N » révèle une branche ; la carte privée de Théo montre ce qui a déjà été dévoilé aux joueurs.

## Autres
- Ranger le code en dossiers `jeu/` et `moi/` (plus lisible) : seulement avec des tests, au moment d'un nettoyage du code (adresses de chargement et copie hors connexion à adapter).
- Course plus longue et plus grandiose (sans réforme des points).
- Après janvier, si l'envie d'échanger revient : 3 ou 4 réactions en émojis sur le résultat du mois (une par joueur, sans texte). Le chat en direct est écarté (24/11).
- Mode photo ; décor qui réagit au classement ; un trésor sur **tous** les circuits.
- Objets de collection : reliques 2D illustrées avec effet holographique et montée en puissance par paliers, à la place des cartes actuelles.
- Tickets d'or : « tablette du mois » à déballer ; tirages par graine fixée au 1er janvier (empreinte affichée).
- **Versus multijoueur à grande échelle** (ligues d'amis qui comparent des %, jamais des montants ; saisons, défis) : ne pas pousser au risque, récompenser régularité et patience, jamais de conseil en investissement.
- **Vidéos tuto mensuelles (Théo, 26/11, à la toute fin)** : une fois toutes les règles, cosmétiques, trophées et mini-jeux validés et sans bug, préparer à l'avance une vidéo par mois/circuit 2027 qui explique en détail ce qu'il y a à faire ce mois-là (mini-jeu, trésor, règle spéciale…). Théo l'envoie juste avant le 1er de chaque mois. Méthode : plan validé par Théo avant chaque vidéo, style tuto-teaser clair et épique. Pas avant que tout soit terminé.
- **Écurie, plus tard (Théo, 26/11)** : mini-voiture collée en haut quand on descend dans les étagères (voir chaque essai sans remonter) ; aperçu « avant / après » au doigt appuyé sur un objet.
- **Visite guidée de 30 s au 1er janvier** (gardée en tête, pas pour l'instant : les vidéos expliquent déjà).
- **Garder les accessoires des mois passés (Théo, 26/11, décisions prises)** : l'accessoire d'un mois (bonnet de Noël 2026, puis celui de chaque univers en 2027) est gagné **en couleur par le 1er du mois**, et **en version « argent » par ceux qui réussissent le défi du mois** (filet de sécurité validé le 26/11), gardé pour toujours. Exception pour le tour de chauffe seulement : le bonnet de Noël de décembre 2026 est un souvenir offert à tous ; la vraie règle démarre avec janvier 2027, et il faudra l'annoncer clairement. On le choisit dans l'Écurie, au même niveau que les fonds. La version or reste réservée au leader du championnat. La vitrine d'un pilote montre l'étagère de ses accessoires gagnés.
- **Mon profil pareil partout (Théo, 26/11)** : ce qu'on choisit dans l'Écurie (fond, casque) s'affiche aussi sur l'onglet Podium, comme au Classement ; en course, chacun garde son visage (règle du 25/11).
- **Livrées Bicolore et Flammes (26/11)** : poser la livrée sur le nom seul (Bicolore coupé au même endroit partout), halo des Flammes plus fin ; une ligne dans l'Écurie « ce que les autres voient au classement ».
- ⭐ **PRIORITÉ 1 de la semaine prochaine** (Théo, 27/11) · **Chercher l'éclat en mode photo** : lancer la recherche, puis passer en plein écran sans icônes (seulement la 3D libre) ; un toucher met la recherche en pause (chrono arrêté, énigme cachée comme aujourd'hui). À trancher : où montrer discrètement le chrono et l'indice.
- **Le vainqueur du tour de chauffe garde une trace en 2027** (Théo, 27/11) : sa voiture sur la carte 2D reste à la couleur du 1er toute la saison 2027, même si la chauffe ne compte pas aux points (seul lien officiel : la grille de départ de janvier). À vérifier d'abord si c'est déjà le cas ; ne pas le confondre avec le leader du championnat 2027.

## Validé par Théo le 02/12 (à construire)
- **Chasse au trésor chaque semaine** : 4 chasses par mois, chacune donne un quart de fragment ; 3 quarts sur 4 suffisent pour le fragment du mois (4/4 = version brillante) ; toujours 12 fragments dans l'année.
  - Aides : l'énigme, puis le 2ᵉ indice, puis directement le chaud-froid (plus de 3ᵉ indice).
  - Difficulté de l'énigme : **3 à 4 minutes de réflexion au moins** (l'énigme des cadeaux de Noël trouvée en 1 min 20 par Kévin = trop facile) ; un joueur bloqué doit passer au 2ᵉ indice, nettement plus clair **mais qui ne donne jamais la réponse** (il resserre la zone ou éclaire le sens de l'énigme, il reste à chercher : Théo, 02/12) ; ensuite le chaud-froid.
  - Premier livrable demandé par Théo : un **exemple fictif dans l'appli, en aperçu admin, sur la carte de Noël** (énigme, 2ᵉ indice, chaud-froid, quart de fragment), à faire avant les vraies énigmes.
  - Claude rédige les énigmes, Théo ne les voit jamais (il joue) : relues par un agent renfort « énigmes » (difficile mais juste, 2ᵉ indice clair, lieu qui existe). Théo juge après chaque semaine.
  - Compétition : mini-classement chaque semaine (moins d'aides, puis temps) → points 5/3/2/1 (1 = trouvé) ; classement du mois = les 3 meilleures semaines ; tout le monde peut avoir le fragment, sa couleur (or/argent/bronze) dépend du classement du mois.
- **Ver de janvier en 2D** (prototype outils hors dépôt) : vue du dessus, sans couloirs (le doigt guide la tête), course au chrono (un choc = +1,5 s), le Baron reste ; fantôme de son record, moins d'Épice placée parfois près d'un rocher, secousse quand il va vite, le ver mange des proies et grossit. Noms de Dune gardés (choix de Théo).

## Décision et idée du 02/12 (Théo, Clément)
- **Décision de Théo : désormais, les mini-jeux sont UNIQUEMENT en 2D** (le ver 3D, trop lourd et bogué, a été refait en 2D).
- **Idée de Clément, à trancher avec Théo** :
  - 3 classements : 💰 bourse (comme aujourd'hui), 🎮 mini-jeux, 🏆 général. Proposition de Claude : général = ⅔ bourse + ⅓ mini-jeux.
  - Un mini-jeu chaque semaine, rejouable à l'infini pendant sa semaine seulement, dont une course et d'autres types de jeu.
  - Contre-proposition de Claude : un jeu par mois avec 4 défis différents par semaine (parcours, règle ou obstacle nouveaux), mini-classement de la semaine en points 5/3/2/1. **Clément n'aime pas trop cette version** : à garder en tête, rien de décidé.

## Validé par Théo le 02/12 (soir) : la formule des mini-jeux 2027 (à construire pour janvier)
- **Chaque mois : 1 grand jeu + 3 petits jeux.**
  - Grand jeu (ver, hibou, croquet…) : bien produit, jouable tout le mois, avec objectif commun et fantômes.
  - 3 petits jeux, un par semaine (semaines 2, 3 et 4), dans le style des jeux de Noël : 3 vies, même parcours, classement en direct, essais ; rejouables à l'infini mais seulement pendant leur semaine.
- Les petits jeux réutilisent le moteur de l'Avent et ses mécaniques, rhabillées à l'univers du mois. **Un sur trois est une vraie mécanique nouvelle** chaque mois.
- Tout en 2D.
- Points proposés : grand jeu 10/6/4/2, petit jeu 5/3/2/1 → classement 🎮 mini-jeux → classement 🏆 général (proposé : ⅔ bourse + ⅓ mini-jeux, à confirmer avec Théo).
- **Mode admin réorganisé** (maquette validée) : un seul bloc 🛠️ Admin dans les Réglages (Santé, Aperçus en grille des 12 mois, Outils, Accès, Archives), chaque aperçu avec sa propre date de fin.

## Validé par Théo le 02/12 (soir) : version simplifiée après l'avocat du diable (à construire pour janvier)
- **Deux classements séparés, sans classement général** : 💰 bourse (inchangé) et 🎮 mini-jeux, chacun avec son champion de saison.
  - Le classement 🎮 est calculé hors de PodiumCommun.js, et ne touche ni aux cartes, ni au rival, ni à la régularité.
  - MINI_JEUX.md (« aucun point au championnat ») est à réécrire en conséquence.
  - Légende **« Le Doublé »** (plaque exclusive et cérémonie le 31/12, sans 👑) si la même personne gagne les deux.
  - Égalité au classement 🎮 : le plus de victoires, puis le meilleur total au grand jeu.
- **Points** :
  - grand jeu du mois 10/6/4/2 ;
  - petits jeux 5/3/2/1, mais **seuls les 2 meilleurs petits jeux sur 3 du mois comptent**.
- **Semaines** (communes à la chasse et aux petits jeux, heure de Paris, côté serveur) : 1-7, 8-14, 15-21, puis du 22 à la fin du mois. Nouveautés décalées : la chasse ouvre le lundi, le petit jeu le jeudi.
- **Janvier allégé** : 3 jeux de Noël rhabillés à l'univers Dune ; la récolte d'eau attend février. **Une seule vraie nouvelle mécanique par trimestre.**
- **Ordre de construction** :
  1. moteur de semaine générique (le moteur de l'Avent rendu réutilisable) avec anti-triche : jeton de départ et durée réelle ;
  2. petits jeux de janvier ;
  3. classement 🎮 et Le Doublé ;
  4. chasse chaque semaine.

## Validé par Théo le 03/12 : la chasse au trésor compte au classement 🎮 (à construire pour janvier, avec le classement 🎮)
- La chasse rapporte **5/3/2/1** (comme un petit jeu, moins que le grand jeu 10/6/4/2), dans l'ordre de son classement actuel : palier d'aides, puis temps (calculé par le serveur). Pas trouvé = 0.
- Le titre 🔍 Flair reste un titre sans points (pas de double comptage).
- Anti-triche : pas de chantier exprès (Théo : « mes copains ne trichent pas forcément ») ; on garde la protection actuelle (chrono serveur, position seulement pendant la recherche).
- **Tranché (Théo, 03/12) : points sur le MOIS ENTIER dès janvier** : une seule fois 5/3/2/1 par mois pour la chasse (si elle devient hebdomadaire : classement du mois sur l'ensemble des chasses du mois), pour qu'aucune règle ne change en cours de saison.

## Idée à proposer en détail (03/12, Théo) : cosmétiques liés aux deux classements 2027
- Des cosmétiques gagnés côté 🏁 Bourse ET côté 🎮 Jeux (aujourd'hui presque tout vient de la bourse), pour que les deux classements donnent envie.
- Piste de Claude : une « famille Jeux » dans l'Écurie (ex. traînée ou klaxon du champion 🎮 du mois, plaque par grand jeu gagné, livrée de saison du champion 🎮), symétrique de la bourse ; « Le Doublé » (déjà validé) en sommet commun.
- À proposer avec maquette au moment du chantier classement 🎮 (janvier) ; ne pas multiplier les objets (avocat du diable).

## Idée validée sur le principe (03/12) : « événements » quand une mécanique revient
- Quand un petit jeu réutilise une mécanique déjà jouée (ex. les cadeaux de Noël → l'Épice de janvier → un autre skin en mars), seul l'ordre des chutes change (graine propre au jeu et à la semaine) ; vitesse et accélération restent les mêmes, donc la sensation est identique.
- Piste : donner à chaque reprise sa variante de rythme (plus dense, plus rapide, du vent qui pousse…) pour que le jeu paraisse vraiment neuf. Aussi possible pour un grand jeu du mois réutilisé. Théo (03/12, 2e avis) : « très très bonne idée », **à construire** : chaque mois, les mini-jeux qui reviennent ont un événement différent (vent, densité, vitesse…) pour que les joueurs doivent s'adapter. À faire avant que les mécaniques commencent à revenir (janvier). À proposer en détail (liste des événements par jeu, maquette) avant de construire ; garder chaque parcours faisable (contrôle automatique des parcours).

## Idée gardée (Théo, 03/12) : héberger le serveur du jeu ailleurs que Google
- Google Apps Script : 1 à 3 s par appel (plus au réveil), un seul envoi à la fois (« serveur occupé »), petites pannes passagères.
- Piste : en janvier, avec 3-4 semaines de mesures (🩺 Santé : durée et échecs de chaque appel, lancée le 03/12), déménager **seulement le jeu** (scores, jetons, classements) vers un hébergeur rapide (Cloudflare, Supabase…), les portefeuilles restant dans Google. Jamais en plein championnat.

## Médaillons de plaque gardés, à réutiliser pour une future récompense (Théo, 03/12)
- Dessinés pour la plaque Chercheur de Noël (Théo a choisi B, la boussole) ; Théo aime aussi les deux autres : **A « carte au trésor »** (loupe d'argent sur parchemin, chemin en pointillés, croix rouge, émail vert sapin) et **C « sceau de cire »** (cachet coulé, étoile en relief, rubans, émail rouge), chacun en argent et en or. Dans le code, nommés et non attribués : `chA`, `chAor`, `chC`, `chCor` de `PE_DEF` (js/plaques-email.js). Aussi gardé : le médaillon `chevrons` (ancienne plaque Recrue).

## Mini-jeux d'octobre et de décembre (décision de Théo, 03/12 ; à construire)
- Octobre · la Chocolaterie : un toboggan (ou une cascade) de chocolat à descendre ; plaque « Meilleur d'octobre » déjà dessinée (émail cacao, la coulée en S et la tablette dans sa feuille d'or).
- Décembre · le Multivers, la finale, plus ambitieux : un « calendrier de l'Avent » façon multivers (chaque jour, une porte ouvre sur un autre univers) ; plaque « Meilleur de décembre » déjà dessinée (le portail en tunnel cyan, magenta, or et l'émail fendu).
- Deux classements séparés, sans concurrence entre eux : la bourse d'un côté, les mini-jeux de l'autre.

## Décidé et construit (Théo, 04/12) : Butin, Ma vitrine, Trophées (v22.07, admin seul)
- En haut du Podium : **🏁 Bourse · 🎮 Jeux · 🗄️ Ma vitrine**. Un mot par chose : 🏆 **Trophées** (Bourse : Succès, Gant, Légendes de la Bourse, Titres), 🎖️ **Butin** (Jeux : objets, 🗺️ 12 Mondes, 💎 Légendes des jeux = 🎫 Ticket d'or et 🎅 Roi de Noël), 🗄️ **Ma vitrine** (tout réuni pour montrer).
- Ma vitrine : 👀 Ma vitrine (pièce maîtresse, ma ligne du Classement, 3 badges, plaque, médaillon à montrer ou cacher) + 🗄️ Collection (Tout / Bourse / Jeux). Chaque choix s'enregistre tout de suite (serveur V135 : `maitre`, `medaillon`).
- Étape 4 : la plaque et les badges quittent l'Écurie (qui ne sert plus qu'à habiller la voiture).
- ✨ Bulle « Nouveau » une seule fois par objet gagné (Équiper / Voir), ✨ sur Vitrine et Butin.
- 👉 Glisser du doigt sur toutes les rangées d'onglets du Podium ; au bout d'une rangée, on passe à la voisine du dessus.
- Reste : avis de Théo sur les captures, puis ouverture aux joueurs (`VIT_ADMIN_SEUL`, avec `JX_ADMIN_SEUL`).

## Chantier proposé (Théo, 04/12) : séparer les objets 🏁 Bourse / 🎮 Jeux et créer une vraie « Vitrine » (à valider avec Théo)
- Constat de Théo : on est perdu et noyé. L'Écurie (139 objets, 8 emplacements + badges + pilote + numéro) mélange tout, et les objets des mini-jeux arrivent en 2027.
- Avis de Claude : séparer les objets **par origine** (onglet, filtre, étiquette) mais garder **un seul endroit pour s'équiper** (une seule voiture, une seule tête : deux inventaires feraient perdre « qu'est-ce que je porte ? »).
- Plan en 4 étapes (à valider) :
  1. Étiquette d'origine sur chaque objet (🏁 Bourse · 🎮 Jeux · 🎄 Événements · ⭐ Départ) + filtre dans l'Écurie (~1 séance).
  2. Jeux : sous-onglet « 🎁 Objets » à la place d'Archives (Archives devient un petit lien « 📜 mois passés » dans Classement) : objets à gagner aux mini-jeux, ceux déjà gagnés, comment les avoir, bouton « Équiper » (~1 à 2 séances).
  3. « Ma vitrine » (toucher sa tête, n'importe où) avec un mode « Modifier » : aperçu « ce que les autres voient de toi » (ligne du Classement, Grand Prix, fiche), pièce maîtresse, 3 badges, plaque, interrupteur « montrer ma plaque au Classement » (~2 à 3 séances).
  4. L'Écurie redevient l'atelier de la voiture seulement ; tout en 2D d'abord (décision 2D seule en 2028).
- Calendrier proposé : 1 et 2 avant le 1/1/2027 (les objets des mini-jeux arrivent en janvier, avec le classement 🎮) ; 3 en janvier ; 4 ensuite.
- Moi (emblèmes privés) reste à part : jamais mélangé avec le jeu.

## Décidé par Théo le 04/12 : 2027 « peu, mais bien » (à appliquer au chantier de janvier)
- La 3D reste telle qu'elle est en 2027 (fouille dans les décors existants) ; rien de neuf en 3D ; 2D seule à partir de 2028.
- **Une seule chasse par mois, ouverte le 8** (avec le premier petit jeu ; Théo, 04/12 : le 8 et non plus le 10) (et non plus chaque semaine) : 1er indice très flou, 2e indice disponible si on le veut, puis le chaud-froid (comme aujourd'hui). Remplace « la chasse ouvre le lundi » du 02/12.
- **Un mini-jeu par semaine, pas plus** : le grand jeu du mois ouvre le 1er ; un petit jeu le 8, le 15 et le 22 (3 petits jeux, dont les 2 meilleurs comptent).
- Stats des jeux : on attend encore avant de les ouvrir à tous (« que tout soit nickel » ; Théo le redit le 04/12).
- **Vidéo globale « Vitrine Bourse + Jeux »** (Théo, 04/12) : une seule vidéo pour présenter la vitrine, le Butin et les Trophées, à construire quand tout sera nickel (après l'ouverture aux joueurs).
- Cosmétiques : priorité absolue à la clarté (où je les gagne, où je les équipe, je suis prévenu quand j'en gagne un). Maquette « Ma vitrine » A (une page) / B (3 onglets) + bulle « ✨ Nouveau » envoyées le 04/12 ; le nom « 🎁 Objets » est à revoir (pistes : 🎖️ Récompenses, ✨ Cosmétiques, 🧳 Butin).
- **Épisode 7 à adapter (Théo, 04/12)** : la version « les règles » (01/12, `teasers/ep7-regles`) montre l'ancien « 4e onglet » (Mondes · Succès · Gant · Légendes) et « aucun point, que de la gloire » pour les mini-jeux. À refaire avec : 🏁 Bourse · 🎮 Jeux · 🗄️ Vitrine ; deux classements séparés (🏁 championnat, 🎮 jeux : grand jeu 10·6·4·2, 2 meilleurs petits jeux 5·3·2·1, chasse le 8) ; 🎖️ Butin (Mondes, Ticket d'or, roi de Noël) et 🏆 Trophées (Succès, Gant, Légendes) ; ta vitrine (pièce maîtresse, plaque, médaillon). Attention : elle nomme les univers de janvier et février : à garder seulement si elle sort après la révélation des univers.

## 💎 Nouvelles Légendes des jeux (pistes de Claude, 04/12/2026 — à valider par Théo)
Trophées uniques (un seul gagnant au monde, pour toujours), durs à aller chercher, rangés dans 🎮 Jeux › 🎖️ Butin › 💎 Légendes :
- **Le Grand Chelem** : le premier à gagner, le même mois, le grand jeu ET les 3 petits jeux.
- **Sans une égratignure** : le premier à faire le record d'une semaine sans perdre une seule vie.
- **Le Maître des variantes** : le premier à être 1er sur un jeu de chaque variante (⚡ vite, 🪞 miroir, 🙃 envers, 🌙 nuit, 🌬️ vent).
- **Le Touche-à-tout** : le premier sur le podium d'un petit jeu de chacune des 7 mécaniques (attraper, voler, taper, toucher, lâcher, éviter, trier).
- **La Remontada des jeux** : passer de dernier à premier du classement 🎮 en un seul mois.
- **Le Gardien de minuit** : le record de la semaine battu dans la dernière heure (23 h – 23 h 59 du dernier jour).

## 🗳️ Les « Versus Awards » du 25/12/2027 (date du 15 changée pour le 25 par Théo le 09/12/2026) (idée de Théo, 04/12/2026 ; CONSTRUIT en v22.14 pour l'admin, voir la fiche ; reste ci-dessous : récompense et catégories en plus)
- Le 25 décembre 2027, une annonce s'ouvre : vote pour **la plus belle carte 2D** et **la plus belle carte 3D** de l'année ; résultats dans les Stats après la clôture (le 31).
- Proposition de Claude : plutôt qu'une liste de 12 cartes (long, on vote pour la première qu'on voit), un **duel** : deux cartes côte à côte, on touche la préférée, 8 à 10 duels, et ça donne un vrai classement de toutes les cartes.
- Catégories en plus (3 au plus pour rester court) : 🎮 le petit jeu de l'année, 🏁 la course la plus folle, 🃏 la carte (objet) préférée.
- Le « plus détaillé » : une seule question libre à la fin (« ce que tu as préféré en 2027 »), en option.
- Une galerie 🎬 « Coulisses » : pour chaque carte, une image avant / après et une phrase sur la façon dont elle a été faite (le travail mis en avant).
- Récompense : la carte gagnante devient le décor du menu en 2028, ou le circuit de la première course de 2028.
- Ce qui reste à décider : le vote est-il anonyme (conseillé : oui, seuls les totaux en %), et l'admin vote-t-il ?

## 2028 (Théo, 05/12/2026)
- 24 petits jeux au plus (2 par mois), 2D seulement, même système (base `js/23-pj.js`).
- Équilibre : 12 jeux de **réflexion** (sans course contre la montre : on compte la justesse, pas la vitesse) et 12 de **rapidité**, ou une 3e famille « interactive ».
- Pistes « à plusieurs sans jouer en même temps » : plateau commun à la Mario Party, duel contre le fantôme d'un ami (trophées à la Clash Royale), boss commun du mois, duos tirés au sort.
- Se servir des votes du mois et des Awards 2027 pour choisir ce qu'on garde.
- Grands jeux de juin à novembre 2027 : à rediscuter avec Théo avant de les construire, avec plus d'interaction.
- **Piste préférée de Théo (05/12/2026) pour 2028 : UN seul grand jeu, de janvier à novembre** (décembre reste l'Avent), codé une fois, joué en plusieurs phases, coopératif ET compétitif, plateau à la Mario Party. Proposition de Claude : « Le plateau Versus » : un plateau par univers (même moteur, décor et événements qui changent), des lancers de dé par jour, des cases étoile, piège et duel (les 22 petits jeux 2027 deviennent les épreuves des cases), un boss commun du mois à battre ensemble (bonus pour tous), les étoiles classées 5·3·2·1. Tout se joue sans attendre les autres : on interagit par l'état du plateau (pièges posés, étoiles volées). Prototype à tester sur un mois en 2027 avant de tout lancer.
- **Suite (Théo, 05/12/2026) : le plateau pourrait REMPLACER la course de F1 et les cartes 2D/3D en 2028.** Proposition de Claude : un seul grand plateau pour l'année, 11 zones = 11 univers (illustrations 2D simples, plus de 3D ni de carte à cuire), on traverse une zone par mois. Le résultat bourse du mois fait avancer son pion (les points du championnat restent calculés comme aujourd'hui : le plateau les montre, il ne les change pas) ; les jeux et la fouille donnent des bonus sur le plateau ; un boss commun par zone (coopératif). But : moins de code, plus propre, une seule chose à soigner. À trancher après les Awards 2027 (les joueurs aiment-ils la course ?).
- **Cadre 2028 confirmé par Théo (05/12/2026)** : même structure qu'en 2027 (partie bourse aux règles inchangées + partie jeux avec son classement), mais plus simple à construire : une seule mise en scène de la bourse (plateau ou course 2D légère, sans 3D), un seul moteur de jeu réutilisé chaque mois, briques 2027 réutilisées. 2027 = découverte de l'IA, 2028 = version « pro ». Plan à écrire après les Awards 2027.
- **Piste « Le Grand Rallye » (Claude, 05/12/2026, suite aux remarques de Théo)** : garder les voitures et TOUS les cosmétiques F1 (casques, livrées, traînées, klaxons…), mais remplacer les 12 circuits en boucle par UNE longue route d'un bout à l'autre (type Dakar / Tour de France), 2D, 11 étapes = 11 univers. Chaque mois = une étape : la performance bourse fait avancer sa voiture, le vainqueur du mois gagne l'étape (cérémonie « arrivée d'étape », podium, pas de tour de circuit) ; maillot/plaque de leader au classement général. Cartes, pronostics, pole, rival : inchangés (ce sont des règles de bourse). Cases à la Mario Party le long de la route (bonus gagnés par les jeux, pièges entre amis, boss commun de l'étape).
- **Grand Rallye validé comme direction par Théo (05/12/2026), à partir du 1/1/2028, sans fin prévue (« endgame »)** : une seule route infinie, 1 mois = 1 univers (un univers peut revenir), voitures qui avancent avec la bourse au fil du mois (comme la course aujourd'hui). UN grand jeu par mois, coopératif/interactif, découpé en épreuves : quand la 1re voiture atteint une case épreuve, l'épreuve s'ouvre (pour tous). Seuls travaux récurrents : le jeu du mois et les cosmétiques. Précisions proposées par Claude : (1) la route continue mais le championnat repart chaque 1er janvier (champion de l'année, km cumulés comme record à vie) ; (2) une case s'ouvre pour tout le monde dès que la 1re voiture l'atteint, jamais seulement pour les premiers ; (3) garde-fou si la bourse baisse : la voiture n'avance jamais de moins de quelques cases par semaine, les épreuves s'ouvrent au plus tard les 8 et 16 ; (4) moteur à construire au 2e semestre 2027, prototype sur un mois avant le 1/1/2028.
- **Fin de mois 2028+ (Théo, 05/12/2026)** : plus de course finale de 25 s. Une cérémonie simple et identique chaque mois (petite animation + vainqueur de l'étape + classement), alimentée par les résultats du Versus. Toute la structure 2027 est réutilisée et ajustée pour durer. Plus tard (2029-2030) : liste d'univers qui tournent, idées de jeux préparées d'avance et construites petit à petit.
- **Classement unique en 2028 ? (Théo, 05/12/2026, à trancher)** : avis de Claude : ne pas fusionner (le cœur reste la bourse ; un bon joueur de jeux ne doit pas pouvoir gagner le championnat sans bien investir, et quelqu'un qui ne joue pas aux jeux ne doit pas être écrasé). À la place : le jeu du mois fait GAGNER DES CARTES (1er : une carte au choix, 2e-3e : une carte tirée au hasard, à jouer le mois suivant, toujours plafonnées à +4) → un seul classement à suivre (celui de la bourse), les jeux rebattent les cartes sans peser plus qu'une carte. Variante plus douce : +1 pt au vainqueur du jeu.
- **Décision de principe (Théo, 05/12/2026) : en 2028, PAS de classement des jeux séparé** (un seul jeu par mois). Le jeu donne un bonus dans la bourse : +1 point au vainqueur ou des cartes (à trancher). Le classement des jeux reste en 2027 (plusieurs jeux par mois). Le coopératif s'ajoute à part (à concevoir).
- **📸 Concours photo en 2027 (05/12/2026, prêt dans le moteur, pas au calendrier)** : chaque mois, photos du 16 au 24, vote du 25 à la fin du mois, résultat le 1er ; +2 au gagnant (à brancher au classement des jeux si Théo le veut) ; carte postale dans la vitrine. Pour l'ouvrir : ajouter le mois dans `VS_PHOTO_MOIS_2027` (app_scripts/versus/Photo.js).
- **🧭 Course d'orientation en 2027 (05/12/2026)** : le moteur est prêt (`js/orientation.js` : `ORI_PARCOURS`, un jeu = un circuit et ses balises ; serveur `versus/Orientation.js` : `VS_ORI_PARCOURS`, balises secrètes, contrôles des passages). Rien n'est au calendrier 2027 : jour, carte et nombre de balises à décider par Théo après le test de Noël (case 9). Pistes : une course par univers sur sa carte 3D, balises plus dures en fin d'année.

## 🎮 Classement des jeux de Noël : essais et temps de jeu (Théo, 06/12, prochain chantier)
- Dans « Le roi des jeux de Noël », à côté de chaque nom : le **nombre total d'essais** (tous les jeux de Noël) et le **temps de jeu cumulé** (en heures/minutes).
- En **petit et discret** (ex. « 🔁 412 · ⏱️ 3 h 10 » en gris sous le nom), sans alourdir la ligne. Les données existent déjà (essais, essaisT envoyés au serveur).
- Pareil dans « 🏆 Qui mène chaque jeu » (juste en dessous) : pour chaque jeu, à côté de chaque nom, ses essais et son temps sur CE jeu, en tout petit (ex. « 🔁 38 · ⏱️ 12 min » en gris sous le score), sans casser la grille à 2 colonnes.
- ✅ Validé (Théo, 06/12) : une petite 🔥 à côté du joueur le plus acharné (le plus d'essais sur tous les jeux de Noël) dans le classement du roi.
- ✅ Choisi (Théo, 06/12) : dans « Qui mène chaque jeu », un petit tiroir qui s'ouvre en touchant un jeu (essais et temps de chaque joueur sur ce jeu) ; rien de plus sur la page fermée.
- ✅ Aussi pour **2027** (Théo, 06/12) : même affichage (essais + temps sous les noms, 🔥 du plus acharné, tiroir par jeu) dans les classements des petits jeux et grands jeux de chaque mois, et sur l'année.
- ✅ Awards 2027 (Théo, 06/12) : titre « 🔥 L'acharné de l'année » (le plus de temps de jeu cumulé en 2027), + autres titres libres au choix de Claude (ex. 🎯 le plus régulier, 🧊 le roi du premier essai…).
- ✅ Théo, 06/12 : **pas besoin de captures ni de validation**, Claude valide seul et publie pour tous (chantier du lundi 22h05).

## 🏁 2028 (Théo, 07/12/2026) : à faire APRÈS 2026 et 2027, avec un plan fait ensemble
- Le prototype de Google AI Studio est retiré (« catastrophe »). Tout se refera en code par Claude.
- À réutiliser : l'essai de carte vivante (neige, aurore, feux, boss qui respire, voitures en éventail, 60 images/s) est dans l'historique Git, commit `f4dad16` (js/rallye2028.js), pour reprendre la technique sans repartir de zéro.

## 🏁 2028-2029 : version légère (Théo, 08/12/2026, remplace le Grand Rallye)
- **Décision** : on garde ce qui marche (onglets 🏁 Bourse et 🎮 Jeux, règles de la bourse inchangées). Chaque mois : la bourse + **une carte 2D d'un nouvel univers** choisi ensemble. **Pas de mini-jeux** (au pire plus tard, en reprenant des jeux déjà faits avec un autre habillage, si des idées peu coûteuses arrivent).
- **Noël 2028** : un « patchwork » des jeux de 2026 et 2027 (Avent fait de jeux déjà construits).
- **2029** : pareil, 12 univers choisis, carte 2D seulement.
- But : presque rien à construire, se concentrer sur le suivi de la bourse entre amis sur le long terme. Le Grand Rallye (route infinie, plateau) est abandonné pour l'instant.
- Avant tout ça : finir 2027 (grands jeux, chasse au coffre, la guerre des Failles), puis relecture complète de l'appli.

## 🗺️ 2028-2030 : les 36 cartes 2D (validé par Théo, 08/12/2026)
Chaque mois = la bourse (même moteur, même championnat) + la carte 2D d'un nouvel univers ; même qualité que les cartes 2026-2027 ; 3 paquets de 12 (2028 d'abord, validé sur captures). Modèle : `js/cartes-2028.js` (janvier et février faits, aperçu admin). Reste : brancher 2028 sur le championnat (`circuitDe`/`CAL_GP`, PodiumCommun, serveur, `sw.js`), accessoires de tête par univers. Noms évocateurs dans l'appli, sans personnage copié.
- 2028 : royaume des champignons · Égypte des pharaons · fabrique de monstres · île aux dinosaures · Japon des samouraïs · Coupe du monde de foot · Tour de France · pirates des Caraïbes · festival rock · chasseurs de fantômes à New York · monstres de poche · Vikings.
- 2029 : monde en cubes · chambre des jouets · labyrinthe des fantômes gloutons · savane du roi · JO de la Grèce antique · hérisson supersonique · premier pas sur la Lune · profondeurs de l'océan · disco des années 70 · fête foraine et cirque · Londres dans le brouillard · royaume des dragons et du mur de glace.
- 2030 : ville graffiti du rap · grand casse de la banque · forêt du héros vert · village gaulois · île des animaux · île du dernier survivant · Far West · machine à remonter le temps · années 80 au néon · labo du génie du mal · ville jaune · monde en briques.
- Réserve : pluie de blocs (devenue un jeu de l'Avent 2027, case 23), grande finale de la chanson, reporter à la houppe, petits imposteurs.
- Avent 2027 (« La guerre des Failles ») : taille complète ; ne compte PAS au classement des jeux 2027 (Théo, 09/12/2026 : course à part, le Roi des Failles) ; construit du plus simple au plus compliqué, en aperçu admin.

## 🎆 Chaque 1er janvier (2028, 2029, 2030) : « Nouvelle année, nouveau championnat » (Théo, 09/12/2026 : « pour chaque nouvelle année »)
- Même déroulé que le 1/1/2027 (file du 1er : bilan, affichette…), avec le championnat **remis à zéro**.
- En plus : une diapo/cinématique « Nouvelle année, nouveau championnat » (la carte 2027 se replie, la carte du royaume des champignons se déplie, pilotes avec leur accessoire de tête).
- Chaque année, la carte de l'année qui finit se replie et la carte de janvier de la nouvelle année se déplie. À faire au moment de brancher 2028 sur le vrai championnat (après les 12 cartes), de façon réutilisable pour 2029 et 2030.

## 🗳️ Vote des jeux préférés (Théo, 09/12/2026)
- Garder les petites images des jeux des Failles (`img/failles/`) ET des jeux de Noël 2026 (`img/noel/`) pour un futur vote des jeux préférés (même moteur de duels que le vote de Noël et les Awards). Ne jamais les supprimer.
- Événement du 12 décembre 2027 « Le Miroir » (une seconde chance sur une faille manquée) : à remplacer (tout le monde ouvre chaque jour, il ne servirait à rien). Proposition : un jeu déjà joué revient « en miroir » (écran retourné), seul le meilleur gagne un bonus.

## 🧩 Puzzle caché dans les cartes (Théo OK, 09/12/2026)
- Chaque année (2028, 2029, 2030), une pièce de puzzle discrète est cachée dans le décor de chaque carte du mois (12 pièces par an). Toucher la pièce la ramasse (une seule fois, comptée par le serveur).
- Ceux qui ont trouvé les 12 pièces de l'année gagnent un accessoire bonus en décembre (montré flouté « 🎁 À gagner » jusque-là). Le puzzle complet forme une image de l'année.
- À construire au moment de brancher les cartes sur le vrai championnat (pas avant), lisible à 390 px mais vraiment caché.

## 🧭 Course d'orientation : retours de Nico (Théo, 10/12/2026)
- Nico a aimé et en veut d'autres. Deux soucis : il ne savait pas à quoi ressemble une balise ; de près, il restait en vue d'en haut.
- Cause de la vue : de près (zoom < 0,75), un doigt déplace la carte et deux doigts zooment/tournent ; rien ne permet d'incliner. L'inclinaison ne se règle que de loin (glisser vers le haut / le bas).
- Pistes : image d'une balise dans la règle ; inclinaison de près (deux doigts glissés vers le haut / le bas, ou la vue qui se penche toute seule en zoomant) ; d'autres courses en 2027 sur d'autres cartes 3D (le moteur est prêt : ORI_PARCOURS, un circuit par course ; balises gardées au serveur).
- Théo (10/12/2026) : remettre aussi le 📸 concours photo (belles vues des cartes) et la course d'orientation pendant 2027. Proposition de Claude : photo chaque mois (simple, donne la carte postale du mois, +2 au classement des jeux du mois), orientation un mois sur trois sur la carte du mois (compte comme un petit jeu, 5·3·2·1). Jour et barème à valider par Théo.
- ✅ Choix de Théo (10/12/2026, à construire après la répétition générale) : 📸 concours photo CHAQUE MOIS le 8, avec le petit jeu (+2 au gagnant) ; 🧭 course d'orientation tous les 2 mois (février, avril, juin, août, octobre), du 22 à la fin du mois (8 jours, compte comme un petit jeu) ; annonce du 20 à compléter. Ensuite : les vidéos qui manquent.

## Jeux repris d'une année à l'autre : pas juste un nouvel habillage (Théo, 12/12/2026, pas prioritaire)
Pour l'Avent 2027 (et les jeux de 2028, 2029, 2030…) qui reprennent un moteur déjà joué : changer la piste ou le parcours et ajouter des **modificateurs** qui changent la façon de jouer, pas seulement le dessin. Exemples : miroir, vent qui pousse, gravité plus lourde, brouillard (on voit moins loin), sol glissant, obstacles qui bougent, écran qui tourne, objets plus petits, deux à la fois, nuit (seulement une lampe). Un modificateur par jeu et par an, annoncé avant la partie. À regarder pendant le check-up si on a le temps.
