# Carte du code : où est quoi (grand rangement, 16/12/2026)

Porte d'entrée : `CLAUDE.md`. Documents et agents (privés) : dépôt `app_scripts`, `versus/docs/` et `.claude/agents/`.
Les fichiers `js/` gardent leur nom (le numéro = l'ordre de chargement dans `index.html`, liste `JS` de `sw.js`) : ils sont rangés ici par partie.

## Commun (tout le monde, toute l'année)
| Fichier | Rôle |
|---|---|
| `index.html`, `css/versus.css`, `sw.js`, `manifest.webmanifest`, `version.js` | la page, le style, le hors connexion, la version (seul endroit à changer à chaque mise en ligne) |
| `js/1-base.js` | socle : réglages, stockage, chargement, classement, mois, vitrines |
| `js/2-jeu.js` | verdict du mois, positions, confettis |
| `js/5-plateau.js` | règles, tutoriel, saisie |
| `js/7-bilan.js` | bilan de l'année, réglages, saisie du relevé |
| `js/8-eredor-demarrage.js` | démarrage de l'appli |
| `js/11-regles.js` | 📖 règles en tuiles et « ? » d'aide |
| `js/26-file-du-1er.js`, `js/35-annonces.js`, `js/38-ouvre-auj.js` | ce qui s'affiche le 1er, l'annonce du 20, « ça s'ouvre aujourd'hui » |
| `js/47-cases-jeux.js` | 🎮 Jouer en cases (2027) : une case par jeu du mois, comme un calendrier de l'Avent ; le jeu s'ouvre en fenêtre |
| `js/40-ton-annee.js` | 🎞️ « Ton année », chaque mois de janvier (dès le 5) |
| `js/44-annees.js` | 🔗 2028 → 2050 : charge les cartes 2D de l'année (rien avant 2028), leurs accessoires 🎭, la plaque « Titre AAAA », « 📜 Souvenirs 2027 » dans 🎮 Jeux › Jouer ; calendrier des cartes : `CARTES_ANS_CAL` / `carteDuMoisK` (js/4-grandprix.js) ; Bourse simple dès 2028 : `BOURSE_SIMPLE_DES` (js/5-plateau.js) ; test `outils-tests/t2028.js` |
| `js/etat-connu.js` | dernier état connu, affiché tout de suite |
| `js/memoire.js`, `js/mouchard.js`, `js/repos.js`, `js/ordi.js`, `js/signaler.js` | mémoire entre appareils, 🩺 santé, 🔋 batterie, version ordinateur, « un souci ? » |
| `js/icones.js`, `js/sons.js` | icônes et sons maison |

## 🏁 La Bourse (le championnat)
| Fichier | Rôle |
|---|---|
| `js/3-podium.js` | saison, cartes, écurie, défis, exclusifs, points |
| `js/4-grandprix.js` | circuits du mois, course, stand, pronostic, classement de la course |
| `js/plaques-email.js`, `js/19-vitrine.js`, `js/22-awards.js` | plaques, vitrine, Awards |
| `js/6-voiture3d.js`, `piste.js` | la voiture et les circuits en 3D |
| `moteur.js` | calculs (aussi utilisé par le serveur) |

## 🎮 Les jeux
| Fichier | Rôle |
|---|---|
| `js/9-minijeux.js`, `js/18-jeux.js`, `js/20-saison-jeux.js`, `js/37-classement-jeux.js`, `js/39-par-jeu.js` | moteur des grands jeux, interrupteur Bourse/Jeux, classements |
| `js/10-avent.js`, `js/25-vote-noel.js` | 🎄 Avent et vote de Noël 2026 |
| `js/12-ver.js` … `js/31-grappin.js` (ver, hibou, croquet, anneau, montagnes, croiseur, coup de feu, fuite, chocolaterie, traversée, grappin) | les 11 grands jeux 2027 (chargés le mois venu) |
| `js/17-semaine.js`, `js/23-pj.js`, `js/pj/*.js` | le petit jeu du mois et sa base commune |
| `js/42-incursions.js`, `js/incursions/*.js` | 🌀 les incursions de la 4e semaine (du 22 à la fin du mois, décor seulement) : dates et accueil ; le décor de chaque mois, chargé à partir du 22 |
| `js/21-petits-jeux.js` | réserve des anciens petits jeux (désactivée) |
| `js/24-enquete.js`, `js/28-coffre.js`, `js/orientation.js`, `js/36-orientation-2027.js`, `js/photo.js` | enquête, coffre de la Coupe, course d'orientation, concours photo |
| `js/46-vote-mi27.js` | 🗳️ les votes des jeux : 15 → 30/06/2027 (janvier à juin) et 15 → 30/11/2027 (juillet à novembre), avec les rendez-vous du mois (les cartes se jugent aux Awards de décembre) ; test `tvote-mi27.js` |
| `js/29-failles.js`, `js/30-failles-evts.js`, `js/32-vote-avent27.js`, `js/33-failles-finale.js`, `js/34-failles-entree.js`, `js/41-fleau-essai.js` (essai admin de la finale contre 3 robots) | 🌀 l'Avent 2027 « La guerre des Failles » et la finale du Fléau ; variantes des jeux (après 20 s) : `FA_VARIANTE` / `FA_VARS` dans js/29-failles.js, tests `tfailles-variantes.js`, `tfailles-equilibre.js` |
| `js/cartes-2028.js`, `js/cartes-2029.js`, `js/cartes-2030.js` | cartes 2D des années suivantes |
| `js/preparation.js` | fabriqué par `outils-tests/preparation.js` (ne pas modifier à la main) |

## 👤 Moi (privé à chacun)
| Fichier | Rôle |
|---|---|
| `moi.js` | le module Moi |
| `js/moi-recap.js`, `js/reglages.js` | récap annuel, mon relevé du mois |

## 🛠️ Admin (Théo seul)
| Fichier | Rôle |
|---|---|
| `js/admin.js`, `js/admin-echeancier.js`, `js/journal.js` | bloc admin, feuille de route et échéancier, journal |

## Tests
`outils-tests/` : un test par sujet (`t*.js`, fausses données, `script.google.com` intercepté), `outils-tests/prototypes/` (prototypes des grands jeux validés par Théo).
