/* Test (05/12/2026) · 🔦 LE PETIT JEU D'AOÛT 2027 : LA LUEUR DANS LE NOIR (univers « Le monde à l'envers »), l'habillage du ✨ vif (js/pj/lueur.js). Le « moyen » du vif tient de 57 à 76 s selon la graine : tolérance 80 s.
   Un HABILLAGE (nouveau décor, MÊME moteur que le jeu d'origine) : tout le test est commun aux 4 habillages, dans outils-tests/pj-habillage.js.
   Fausses données uniquement : le serveur Google est intercepté et répond avec le VRAI code du serveur (app_scripts/versus).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tpj-aout.js   (PORT=…, SERVEUR=…, CAPTURES=…)
   Captures : /tmp/versus-captures/skins/lueur-*.png */
require("./pj-habillage.js")({ id: "lueur", base: "vif", mois: 202708, nom: "La lueur dans le noir", ico: "🔦", unite: "points", fin: /dans la lumière.*démogorgon/, moyMax: 80 }).then(n => process.exit(n ? 1 : 0)).catch(e => { console.error(e); process.exit(1); });
