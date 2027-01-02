#!/bin/sh
# Le robot COURT (Théo, 30/12/2026 : « passe au robot court pour les petites retouches »). 2 à 3 min.
#   sh outils-tests/checkup-court.sh tcosmetique-place tvoiture-noel      le mois en cours, le mois suivant, et les tests de ce qu'on a touché (au moins un)
# Petite retouche = couleur, texte, image ou bouton décalé. Un jeu, des points, des dates, une sauvegarde ou un gros lot : checkup.sh (les 12 mois).
# Il refuse tout seul si le changement est trop gros. code 0 = tout est OUI, on peut publier.
cd "$(dirname "$0")/.." || exit 1
[ $# -gt 0 ] || { echo "NON : donner au moins un test de ce qui a changé"; exit 1; }
git fetch -q origin main 2>/dev/null; B=$(git merge-base HEAD origin/main) || exit 1
F=$(git diff --name-only "$B" -- . ':!outils-tests' ':!*.md' ':!version.js')
G=$(echo "$F" | grep -E '^(js/pj/|js/(1[2-6]|2[0-9]|3[0-4]|4[1-3])-|js/(memoire|orientation|photo|9-minijeux|10-avent)|moteur\.js|sw\.js)')
N=$(git diff --numstat "$B" -- . ':!outils-tests' ':!*.md' ':!version.js' | awk '{s+=$1+$2} END {print s+0}')
if [ -n "$G" ] || [ "$N" -gt 80 ]; then echo "NON : ce n'est pas une petite retouche ($N lignes) $G → sh outils-tests/checkup.sh"; exit 1; fi
D=$(mktemp -d); export PORT="${PORT:-8778}"
python3 -m http.server "$PORT" >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
sleep 1; M=$(TZ=Europe/Paris date +%m); S=$(printf '%02d' $(( ${M#0} % 12 + 1 ))); export D
J="temoin-$$-$(date +%s).txt"; echo ok > "$J"; W=$(python3 -c "import urllib.request as u;print(u.urlopen('http://localhost:$PORT/$J').read().decode().strip())" 2>/dev/null); rm -f "$J"   # jamais un ancien serveur d'un autre dossier (02/01/2027)
kill -0 $SRV 2>/dev/null && [ "$W" = ok ] || { echo "NON le port $PORT sert un autre dossier : ferme l'ancien serveur, ou PORT=…"; exit 1; }
{ for m in "$M" "$S"; do echo "mois $m"; done; for t in "$@"; do echo "test $t"; done; } | xargs -P 3 -L 1 sh -c '
  if [ "$0" = mois ]; then SEUL=2027$1 timeout 900 node outils-tests/tcheckup-mois.js; else timeout 600 node "outils-tests/$1.js"; fi > "$D/$1.txt" 2>&1 && echo ok > "$D/$1.ok"'
grep -H "^NON" "$D"/*.txt
A=$(( $# + 2 )); N=$(ls "$D"/*.ok 2>/dev/null | wc -l); echo "$(cat "$D"/*.txt | grep -c '^OUI') OUI · $N contrôles sur $A sans défaut (mois $M et $S) · détails : $D"
[ "$N" -eq "$A" ]
