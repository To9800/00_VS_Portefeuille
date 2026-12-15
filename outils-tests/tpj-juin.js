/* Test (05/12/2026) · ⚔️ LE PETIT JEU DE JUIN 2027 : LE SABRE LANCÉ (univers « Les Étoiles », le Côté obscur), l'habillage de 🗡️ l'embuscade (js/pj/sabrelance.js).
   Un HABILLAGE (nouveau décor, MÊME moteur que le jeu d'origine) : tout le test est commun aux 4 habillages, dans outils-tests/pj-habillage.js.
   Fausses données uniquement : le serveur Google est intercepté et répond avec le VRAI code du serveur (app_scripts/versus).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tpj-juin.js   (PORT=…, SERVEUR=…, CAPTURES=…)
   Captures : /tmp/versus-captures/skins/sabrelance-*.png */
require("./pj-habillage.js")({ id: "sabrelance", base: "embuscade", mois: 202706, nom: "Le sabre lancé", ico: "⚔️", unite: "points", fin: /chasseurs? abattus?.*plein cœur/, dessins: { cible: "sabreTie", couteau: "sabreLame" }, mots: { cible: "chasseur", couteau: "sabre" }, rythme: [28, 50, 55, 80, 110, 160] }).then(n => process.exit(n ? 1 : 0)).catch(e => { console.error(e); process.exit(1); });
