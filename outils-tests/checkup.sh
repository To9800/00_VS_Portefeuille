#!/bin/sh
# Le robot des 12 mois (Théo, 28/12/2026 : « relance le robot avant chaque mise en ligne »). 3 à 15 min selon la machine, 3 mois à la fois.
#   sh outils-tests/checkup.sh        code 0 = tout est OUI, on peut publier ; sinon les NON sont affichés
cd "$(dirname "$0")/.." || exit 1
D=$(mktemp -d); export PORT="${PORT:-8779}"
python3 -m http.server "$PORT" >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
sleep 1; export D
# 02/01/2027 : un ancien serveur resté ouvert sur ce port avait fait tester la version d'AVANT (488 OUI pour rien) → refus net
J="temoin-$$-$(date +%s).txt"; echo ok > "$J"; V=$(python3 -c "import urllib.request as u;print(u.urlopen('http://localhost:$PORT/$J').read().decode().strip())" 2>/dev/null); rm -f "$J"
kill -0 $SRV 2>/dev/null && [ "$V" = ok ] || { echo "NON le port $PORT sert un autre dossier : ferme l'ancien serveur, ou PORT=…"; exit 1; }
echo "Version testée : $(head -1 version.js)"
printf '%s\n' 12 01 02 03 04 05 06 07 08 09 10 11 | xargs -P 3 -I{} sh -c 'SEUL=2027{} timeout 900 node outils-tests/tcheckup-mois.js > "$D/{}.txt" 2>&1 && echo ok > "$D/{}.ok"'
grep -h "^NON" "$D"/*.txt
N=$(ls "$D"/*.ok 2>/dev/null | wc -l); echo "$(cat "$D"/*.txt | grep -c '^OUI') OUI · $N mois sur 12 sans défaut · détails : $D"
[ "$N" -eq 12 ]
