/* Test (05/12/2026) · 🎂 LE PETIT JEU DE JUILLET 2027 : LA PIÈCE MONTÉE (univers « Petit Chef »), l'habillage du 🃏 château de cartes (js/pj/piecemontee.js).
   Un HABILLAGE (nouveau décor, MÊME moteur que le jeu d'origine) : tout le test est commun aux 4 habillages, dans outils-tests/pj-habillage.js.
   Fausses données uniquement : le serveur Google est intercepté et répond avec le VRAI code du serveur (app_scripts/versus).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tpj-juillet.js   (PORT=…, SERVEUR=…, CAPTURES=…)
   Captures : /tmp/versus-captures/skins/piecemontee-*.png */
require("./pj-habillage.js")({ id: "piecemontee", base: "cartes", mois: 202707, nom: "La pièce montée", ico: "🎂", unite: "étages", fin: /étages? posés?.*du chef/ }).then(n => process.exit(n ? 1 : 0)).catch(e => { console.error(e); process.exit(1); });
