# ⚖️ Équilibre de la compète des grands jeux 2027 (16/12/2026)

A_FAIRE, point 5 (« en compète, classement étalé, pas tout le monde à égalité »). La coop était déjà faite (règle B, v23.61).
Branche `claude/compete` (appli + serveur). Rien de publié.

## Comment on a mesuré
- Pour chaque grand jeu, les robots du jeu (les mêmes que pour la difficulté) jouent des centaines de parties à 4 niveaux : débutant, moyen, bon, très bon (plus « humain parfait » pour voir le plafond).
- Puis on simule 3 000 mois de compète : chacun garde sa meilleure partie du mois, places et points 5 · 3 · 2 · 1 exactement comme le serveur (à égalité de score : mêmes points, la place suivante sautée).
- Trois groupes :
  - **mixte** : un débutant (6 parties), un moyen (12), un bon (20), un très bon (25) et un moyen qui joue beaucoup (60 parties) ;
  - **serré** : 5 bons joueurs, 20 parties chacun ;
  - **élite** : 2 très bons (30 parties chacun), un bon, un moyen, un débutant.
- On compte les mois avec une égalité en tête (deux « 1ers », 5 points chacun), les mois avec au moins une égalité quelque part, et si le classement suit bien le niveau.
- Outil : `outils-tests/equilibre-compete/` (mode d'emploi en tête de `monte.js`). Tests seulement, rien dans l'appli.

## Le tableau, jeu par jeu

| Mois · jeu | Problème trouvé | Réglage | Écart avant → après |
|---|---|---|---|
| Janvier · 🪱 ver | Chrono au dixième : les bons se tiennent au dixième près | Chrono **au centième** (même calcul appli et serveur) | serré : égalité en tête 23 % → 0 %, une égalité 45 % → 0,3 % ; élite : égalité en tête 99 % → 27 % (voir « Reste à trancher ») |
| Février · 🦉 hibou | Points en petits nombres, parcours le même pour tous : beaucoup de tournées finissent pile au même score | **Départage au temps** : à points égaux, la tournée qui les a livrés le plus tôt passe devant (l'heure de la dernière livraison, lue dans le carnet de livraisons revérifié par le serveur) | serré : égalité en tête 23 % → 0 %, une égalité 33 % → 0,1 % ; élite : 26 % → 7 % ; mixte : 9 % → 1,5 % (ce qui reste = parties de robots identiques au pas près, impossible pour un humain) |
| Mars · 🦩 croquet | Rien de cassé | — | serré : 0 % en tête, 0,9 % une égalité ; élite : 0 % |
| Avril · 💍 Anneau invisible | Mètres entiers, dangers aux mêmes endroits : on tombe souvent au même mètre | **Départage au millimètre** : à mètres égaux, la marche allée le plus loin passe devant (distance exacte de la marche rejouée par le serveur ; jamais à 0 m). D'abord construit au temps, corrigé à la relecture : le temps de toute la marche pouvait classer à l'envers (376,1 m en 1 800 pas devant 376,9 m en 1 804) | serré : égalité en tête 13 % → 0 %, une égalité 30 % → 0,3 % ; élite : 5 % → 0 % (une égalité 0,3 %) ; mixte : une égalité 13 % → 0,1 % |
| Mai · ⛰️ montagnes | Rien de cassé | — | serré : 0 % en tête, 2,9 % une égalité ; élite : 3,5 % |
| Juin · 🚀 croiseur | Rien de cassé | — | 0 % partout |
| Juillet · 🔥 coup de feu | Rien de cassé | — | 0 % partout |
| Août · 🏃 fuite | Rien de cassé | — | serré : 0,5 % en tête, 7 % une égalité ; élite : 0,2 % |
| Septembre · ⛵ traversée | Score en îles (11 à 40) : presque tous les mois serrés ont une égalité | **Départage à l'avancée** : à îles égales, la galère allée le plus loin vers l'île suivante passe devant (le temps ne départage pas : voile hissée, tout le monde file à la même vitesse) | serré : une égalité 90 % → 0 %, égalité en tête 3 % → 0 % ; élite : 23 % → 0 % ; mixte : une égalité 6 % → 0 % |
| Octobre · 🍫 chocolaterie | Égalités assez rares, surtout aux 2e-4e places | — (proposition plus bas) | serré : 1 % en tête, 20 % une égalité ; élite : 3 % |
| Novembre · 🪝 grappin | Rien de cassé | — | serré : 0 % en tête, 7 % une égalité ; élite : 0,9 % |

Ce qui va bien partout : le classement suit le niveau (le très bon finit seul 1er dans 97 à 100 % des mois « mixtes » ; 90 % au croquet et 60 % au hibou, où les robots « bon » et « très bon » jouent presque pareil), et jouer beaucoup ne remplace pas le niveau (le moyen à 60 parties passe devant le bon à 20 parties : 0 % des mois, 13 % au hibou).

## Ce que voit le joueur
- Le score ne change pas (le même nombre de points, d'îles, de mètres). Le départage n'apparaît que quand il sert : « 30 points · ⏱️ 12 s », « 376 m · 📏 376,13 m » (au millimètre seulement si le centimètre ne suffit pas ; temps au dixième ou au centième seulement si la seconde ne suffit pas), « 9 îles · 🌊 87 % vers la 10e ».
- Même score mais plus rapide (ou plus loin) = nouveau record : « Autant de points, plus vite (en 12 s) : nouveau record ! », « Même nombre de mètres, mais un peu plus loin (376,13 m) : nouveau record ! ».
- Le ver : chronos au centième (« 59,63 s ») ; pendant la course, le chrono reste au dixième.
- Les règles des 4 jeux le disent en une phrase ; la fenêtre « 🏆 classement » d'un jeu dit son départage, seulement si le jeu en place ce mois-là est bien l'un des 4 (si Théo remet un autre jeu, « mêmes points »).
- Les points du championnat (5 · 3 · 2 · 1, victoires, départage de la saison) ne changent pas : seule l'égalité de score, quand elle n'en est pas une, est tranchée.

## Reste à trancher (pas construit)
1. **Ver, élite : 27 % d'égalité en tête au centième.** Le désert est le même pour tous : les très bons finissent tous près du meilleur chrono possible (≈ 59,5 s), le chrono plafonne. Pour l'étaler il faudrait changer le jeu (ex. un peu plus d'Épice ou de proies à gagner, ou un bonus de frénésie qui rapporte plus) : à proposer à Théo, l'esprit du jeu change.
2. **Chocolaterie : 20 % de mois serrés avec une égalité (2e-4e place surtout).** Le même départage au temps que le hibou serait possible ; pas fait car ce n'est pas « clairement cassé ».
3. **Avent de Noël et Failles 2027** : leurs classements départagent déjà « le premier arrivé ». Les jeux plafonnés (« sur 5 », « 8 paires ») sont le chantier « Jeux à score plafonné » (A_FAIRE 6, rennes et gobelets déjà passés en sans fin) ; l'Avent 2026 est en cours, on n'y touche pas.
