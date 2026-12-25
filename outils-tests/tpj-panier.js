/* Test (25/12/2026) · 🥕 LE PANIER DU CHEF, PETIT JEU EN RÉSERVE (univers « Petit Chef »), un jeu à lui (js/pj/panier.js), né du vote de Noël ;
   EN RÉSERVE depuis le 25/12/2026 (juillet = 🎂 « La pièce montée », tpj-juillet.js) : ce test ne passe qu'avec le panier remis au calendrier (SEM_JEUX et VS_SEM_JEUX).
   Les mêmes contrôles que les autres petits jeux (outils-tests/pj-habillage.js) ; le moteur et la difficulté : app_scripts/outils/tester-pj-panier.js.
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tpj-panier.js   (PORT=…, SERVEUR=…, CAPTURES=…)
   Captures : /tmp/versus-captures/skins/panier-*.png */
require("./pj-habillage.js")({ id: "panier", base: "panier", mois: 202707, nom: "Le panier du chef", ico: "🥕", unite: "points", fin: /attrapés?.*du chef.*d'affilée/, rythme: [28, 55, 50, 95, 90, 180] }).then(n => process.exit(n ? 1 : 0)).catch(e => { console.error(e); process.exit(1); });
