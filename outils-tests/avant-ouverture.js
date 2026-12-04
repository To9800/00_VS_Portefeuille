/* Outil de test (04/12/2026, v22.09) · l'appli « d'avant le 4/12 » : 🎮 Jeux et 🗄️ Vitrine réservés à l'admin, la Plaque et les Badges dans l'Écurie.
   Pour les anciens tests de l'Écurie (plaque, badges, vestiaire, nouveaux objets) : ils vérifient toujours l'Écurie elle-même.
   Le monde ouvert à tous (Vitrine, Butin, Jeux) est vérifié par touverture-jeux.js, tjoueur-drapeaux.js et tvitrine-perso.js.
   Usage, avant p.goto : await require("./avant-ouverture.js")(p); */
const fs = require("fs"), path = require("path");
const lit = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
module.exports = async p => {
  const R = { "**/js/18-jeux.js*": lit("js/18-jeux.js").replace(/JX_POUR_TOUS = \d{8}/, "JX_POUR_TOUS = 99991231"),
    "**/js/19-vitrine.js*": lit("js/19-vitrine.js").replace("const VIT_ADMIN_SEUL = false", "const VIT_ADMIN_SEUL = true"),
    "**/js/3-podium.js*": lit("js/3-podium.js").replace("const ECU_FIL_ADMIN_SEUL = false", "const ECU_FIL_ADMIN_SEUL = true") };
  for (const [m, corps] of Object.entries(R)) await p.route(m, r => r.fulfill({ contentType: "text/javascript", body: corps }));
};
