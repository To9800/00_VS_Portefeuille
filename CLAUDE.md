# Versus : fiche commune pour Claude

Fiche courte, lue automatiquement. Carte du code par partie : `CARTE.md`. **Ce dépôt est public : les fiches, idées, règles détaillées, la liste des choses à faire et les agents sont dans le dépôt privé `To9800/app_scripts` (dossier `versus/docs/`, agents dans `.claude/agents/`), rangés là le 16/12/2026 (grand rangement, Théo).** Une session Versus a toujours les deux dépôts côte à côte. Ce dépôt contient **deux applis**, suivies dans **une seule conversation « Perso · Versus »** (choix de Théo, 24/11), un chantier à la fois, avec `/clear` entre un chantier du jeu et un chantier de Moi :
- **le jeu** (championnat entre amis) → pour un chantier du jeu, lire **`../app_scripts/versus/docs/jeu/FICHE_JEU.md`** ; idées dans `../app_scripts/versus/docs/jeu/IDEES_JEU.md` ; agents `jeu-*`.
- **Moi** (le suivi privé du portefeuille) → pour un chantier de Moi, lire **`../app_scripts/versus/docs/moi/FICHE_MOI.md`** ; idées dans `../app_scripts/versus/docs/moi/IDEES_MOI.md` ; agents `moi-*`.

Ne lire que la fiche de la partie du chantier en cours. Ancienne fiche (jusqu'au 24/11/2026) : `../app_scripts/versus/docs/archives/`, à ne lire que si Théo le demande.

## Règles de travail (communes)
- Théo est **non technique** : Claude fait tout, en français simple, sans jargon.
- Claude propose → Théo valide → Claude construit, teste, publie. Une idée **nouvelle** de Claude se propose avant d'être construite.
- **Mise en ligne : pour tout le monde, par défaut (Théo, 12/12/2026, remplace la règle « admin seul d'abord » du 03/12)** : tout ce qui est fini et testé se publie pour tout le monde, sans drapeau « admin seul ». Mais **rien ne s'affiche avant sa date** : chaque nouveauté liée au calendrier s'ouvre au bon jour pour les joueurs, et seul le mode admin (« Tout afficher », date simulée) permet de la voir en avance. Captures toujours envoyées à Théo (écran, texte, bouton, cosmétique, animation), sans attendre son OK pour publier ; il réagit après. Exceptions qui attendent Théo : une idée vraiment nouvelle de Claude (se propose avant d'être construite) et toute opération destructive sur un Google Sheet.
- Une chose à la fois, étape par étape. Une version publiée par lot terminé (pas de rafale).
- **Idées** : toute idée non finalisée va dans le fichier d'idées de sa partie (jamais dans les fiches). Ne le lire que si Théo le demande.
- **Demandes validées par Théo** (Théo, 12/12/2026 : « ne le mets pas uniquement dans la conversation ») : chaque demande validée mais pas encore construite s'écrit tout de suite dans `../app_scripts/versus/docs/jeu/A_FAIRE.md` (jeu) avec sa date ; à lire au début de chaque chantier du jeu ; cocher ✅ avec la version une fois publiée.
- Pas de tâche programmée sans demande explicite de Théo, une seule à la fois.
- GitHub (Théo, 24/11) : Claude fusionne lui-même ses demandes de fusion (PR) une fois les tests passés, sans demander à Théo à chaque fois.
- Toujours finir par : ce qui est en ligne, **pour qui** (« pour tout le monde » ou qui exactement : Théo seul, Kévin…, sans que Théo ait à le demander ; Théo, 27/11), tests passés, explication courte, et quels agents ont relu et pourquoi.

- **Google AI Studio : abandonné (Théo, 07/12/2026, « c'est une catastrophe »)** : son Podium 2028 a été retiré de l'appli (v22.26). 2028 se fera avec Claude, en code, après 2026 et 2027, à partir d'un plan fait ensemble. La branche `2028/grand-rallye` reste sur GitHub (archive, non utilisée).

## Règles à ne jamais enfreindre
1. **Chiffres des amis (Clément, Devlin, Kévin, Nicolas)** : règle « Théo ne doit jamais les voir » levée par Théo le 27/12/2026 (« dis-les-moi directement ») : Claude lit leur fichier quand la demande le nécessite et donne à Théo les chiffres utiles, dans la conversation seulement. Toujours **jamais** dans un dépôt, une capture de test ou l'appli d'un autre joueur.
2. **Aucun identifiant, jeton ou secret** dans GitHub (`~/.clasprc.json` reste sur la machine). Le dépôt est **public**.
3. Opération destructive sur un Google Sheet : seulement sur instruction explicite de Théo.
4. Ne pas toucher aux autres applis (budgets, Compagnie de l'Aube, carnets). Dans `app_scripts`, ne modifier **que** `versus/`, `portefeuille-epargne/` et, si besoin, `outils/` (jamais `carnet-t3/`, `carnet-t4-carla/`, `compagnie-de-l-aube/`). À la fin de chaque version, lister à Théo les fichiers modifiés, dépôt par dépôt.
5. `app_scripts` (serveur, privé) est partagé : toujours `git pull --rebase` avant de pousser. Toujours récupérer `main` avant de commencer et avant de pousser.
6. Tests : jamais les vraies données ; intercepter `https://script.google.com/**` avec de fausses données.

## Où est quoi
| Fichier | Partie |
|---|---|
| `index.html`, `css/versus.css`, `sw.js`, `manifest.webmanifest` | communs |
| `version.js` (`app` + `date`) : **seul endroit à changer** à chaque mise en ligne (sert aussi au cache hors connexion). Version actuelle : **25.04** (⚠️ depuis la v24.94 l'appli s'ouvre depuis la copie de l'appareil : un fichier changé SANS monter la version n'arrive jamais chez les joueurs) ; `serveur` (même fichier) = version du serveur attendue (`VS_VERSION`, `app_scripts/versus/API.js`) : **à monter dès que le serveur change**, sinon l'alerte « serveur en retard » de l'admin ne sert à rien | commun |
| `js/1-base.js` … `js/8-eredor-demarrage.js`, `js/icones.js`, `js/sons.js`, `piste.js`, `img/cartes/` | jeu |
| `js/mouchard.js` (chargé juste après `version.js`) : 🩺 le mouchard, envoie tout seul au serveur les erreurs, lenteurs d'animation et ouvertures lentes (jamais un montant) ; lu par l'admin dans Réglages › 🩺 Santé de l'appli ; test `outils-tests/tmouchard.js` | commun |
| `js/memoire.js` (+ serveur `versus/Memoire.js`) : 🧠 la même mémoire sur tous les appareils d'un joueur (« vu une fois = vu partout », le dernier réglage changé gagne ; thème, couleur, aides, affichage de Moi ; jamais un montant, ni animations/vibrations) ; test `outils-tests/tmemoire.js` | commun |
| `js/google.js`, `connexion.html` (+ serveur `versus/ConnexionGoogle.js`) : 🔑 connexion Google : un seul appui ouvre le jeu ET Moi (une clé par appareil et par serveur) et « Mes appareils », Théo seul pour l'instant, les codes marchent toujours ; test `outils-tests/tgoogle.js` | commun |
| `js/ordi.js` + bloc « VERSION ORDINATEUR » en fin de `css/versus.css` : affichage ordinateur (≥ 1100 px + souris : menu latéral, colonnes, raccourcis 1-4/N/Échap), téléphone inchangé ; test `outils-tests/tordi.js` | commun |
| `moi.js`, `moteur.js` (calculs) | Moi |
| `outils-tests/` | tests (harness, scènes 3D, captures) ; `outils-tests/prototypes/` = prototypes jouables des grands jeux validés par Théo |
| `../app_scripts/versus/docs/jeu/` (privé) | fiche, idées, à faire, règles du championnat (`REGLES_PODIUM.md`), équilibre, plan des grands jeux 2027 |
| `../app_scripts/versus/docs/moi/` (privé) | fiche et idées de Moi |
| `../app_scripts/versus/docs/transferts/` (privé) | transfert des fichiers de Clément et Devlin |
| Serveur : dépôt privé `To9800/app_scripts` (compte renommé de theoperion le 11/12/2026 ; appli : https://to9800.github.io/00_VS_Portefeuille/) (`versus/` = serveur du jeu ; `portefeuille-epargne/<nom>` = scripts perso) | — |

## Tester et publier
- Serveur local `python3 -m http.server 8771` depuis ce dépôt ; Playwright + Chromium. Théo est sur **Chrome**, ordinateur et téléphone (02/01/2027, avant : Firefox Android) ; l'appli doit aussi marcher sur Firefox et iPhone (amis).
- Après chaque version : 0 erreur JS, lisible à 390 px en clair et en sombre, fluide.
- **Avant chaque mise en ligne : le robot des 12 mois** (Théo, 28/12/2026) : `sh outils-tests/checkup.sh` (3 à 15 min selon la machine, à lancer en arrière-plan). Il joue à tout, mois par mois ; un seul NON = on corrige avant de publier. Un nouveau jeu ou une nouvelle fenêtre s'ajoute dans `outils-tests/tcheckup-mois.js`. Seule exception : un changement de fiches, sans code de l'appli. **Petite retouche** (couleur, texte, image décalée ; Théo, 30/12/2026 : « passe au robot court ») : `sh outils-tests/checkup-court.sh <test de ce qu'on a touché> …` (2 à 3 min : le mois en cours, le suivant et ces tests) ; il refuse seul si un jeu, la mémoire ou plus de 80 lignes ont changé → robot complet. Finir toutes les corrections AVANT de lancer un robot.
- Publier : changer `version.js`, commit « vX.Y : … », push sur `main`. Une ligne par version suffit dans le message de commit (plus de journal séparé).
- Serveur Apps Script : prérequis `npx -y @google/clasp@3.4.1 login` (compte de Théo). Versus : `sh outils/mettre-en-ligne-versus.sh "VNN : …"` depuis `app_scripts`. Scripts perso : `clasp push --force` puis `python3 ../../outils/deployer.py "…"` (adresses inchangées). Outil Sheets : `outils/gs.py`.
- Validation (Théo, 21/11) : contrôles oui/non prouvés par test ou capture, pas de notes sur 10. Un seul NON → corriger et revérifier.

## Agents
Dans le dépôt privé : `../app_scripts/.claude/agents/`, préfixés `moi-` ou `jeu-` (chargés automatiquement quand `app_scripts` est dans la session). Plus de limite de 4 (Théo, 05/12/2026) : on en crée d'autres si c'est judicieux, et on ne les lance que pour un vrai chantier. Les constructeurs travaillent en parallèle ; Théo valide sur captures sans attendre la fin de chaque étape. Méthode (comme le Budget) : besoin réel → rôle en une phrase → points de contrôle validés par Théo → essai avec une erreur cachée.

| Agent | Rôle | État |
|---|---|---|
| `moi-patrimoine` | chaque chiffre de Moi juste, partout pareil, fidèle aux règles et aux documents officiels | ✅ essai réussi (24/11) |
| `moi-code-donnees` | rien ne casse, saisie jamais perdue, jamais le chiffre d'un autre joueur, rien de personnel dans le dépôt public | ✅ essai réussi (24/11) |
| `moi-utilisateur` | une personne au téléphone comprend tout du premier coup | ✅ essai réussi (24/11) |
| `moi-avocat-du-diable` | conteste chaque idée ou gros changement | ✅ essai réussi (24/11) |
| `jeu-arbitre` | chaque point du championnat donné selon les règles, appli et serveur d'accord | ✅ essai réussi (24/11) |
| `jeu-code-donnees` | rien ne casse, fluide, jamais un montant (seulement des %), aucun secret qui fuit | ✅ essai réussi (24/11) |
| `jeu-joueur` | une personne au téléphone comprend tout, rien ne se recouvre | ✅ essai réussi (24/11) |
| `jeu-avocat-du-diable` | conteste chaque idée ou gros changement | ✅ essai réussi (24/11) |
| `jeu-petit-jeu` | construit un petit jeu (ou un habillage) complet : jeu, serveur anti-triche, robots, image floutée, captures | créé (05/12) |
| `jeu-grand-jeu` | construit un grand jeu complet : objectif commun, paliers, fantômes, difficulté, image des Awards | créé (05/12) |
| `jeu-directeur-artistique` | rend un décor ou un écran beau et lisible sans ralentir ni toucher aux règles | créé (05/12) |
| `jeu-calendrier` | fait défiler l'appli date par date, vérifie ouvertures et secrets, prépare la page de captures à valider | créé (05/12) |

### Renforts prévus (seulement au démarrage du chantier, puis retirés)
- ~~Teasers vidéo~~ : abandonnés (Théo, 05/12/2026).
- Copilote (Moi) : équipe allocation d'actifs, tendance/levier, test sur l'historique, fiscalité, avocat du diable.

## Rangé (16/12/2026, grand rangement validé par Théo)
- Fiches, idées, à faire, règles, fiche de transfert, ancienne fiche et agents : sortis du dépôt public vers `app_scripts` (privé).
- Historique public purgé le 16/12/2026 : ancien mode d'emploi, chiffres d'un ami, adresse e-mail, identifiants Google, mots et empreintes de la Coupe.
