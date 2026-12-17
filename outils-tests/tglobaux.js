/* Contrôle : aucun nom déclaré deux fois au niveau global entre les fichiers de l'appli (js/*.js, js/pj/*.js, version.js, piste.js ; moi.js est une autre page).
   Les petits jeux se chargent dans la même page : un « const X » en double casse le 2e jeu ouvert (bug du 05/12/2026 : PJC dans cartes.js et courants.js).
   Usage : node outils-tests/tglobaux.js */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, "..");
const fichiers = [].concat(
  fs.readdirSync(path.join(R, "js")).filter(f => f.endsWith(".js")).map(f => "js/" + f),
  fs.readdirSync(path.join(R, "js/pj")).filter(f => f.endsWith(".js")).map(f => "js/pj/" + f),
  ["version.js", "piste.js"].filter(f => fs.existsSync(path.join(R, f))));
const vu = {}; let ko = 0;
/* 17/12/2026 (check-up de Moi) : ce qui est déclaré dans une fonction fermée « (function () { … })(); » écrite sans retrait (ex. js/moi-recap.js)
   n'est pas global : on ne le compte pas (fausses alertes « finMois », « jjmm ») */
for (const f of fichiers) { let ferme = false; for (const l of fs.readFileSync(path.join(R, f), "utf8").split("\n")) {
  if (/^\((?:async\s+)?(?:function\b|\(\)\s*=>)/.test(l) && !/\}\)\(\);?\s*$/.test(l)) { ferme = true; continue; }
  if (ferme) { if (/^\}\)\(\);?\s*$/.test(l)) ferme = false; continue; }
  const m = /^(?:const|let|class|function\*?|async function)\s+([A-Za-z_$][\w$]*)/.exec(l); if (!m) continue;
  if (vu[m[1]] && vu[m[1]] !== f) { console.log("NON « " + m[1] + " » déclaré dans " + vu[m[1]] + " ET " + f); ko++; } else vu[m[1]] = f;
} }
console.log(ko ? ko + " NON" : "Tout est OUI (" + fichiers.length + " fichiers, " + Object.keys(vu).length + " noms globaux)"); process.exit(ko ? 1 : 0);
