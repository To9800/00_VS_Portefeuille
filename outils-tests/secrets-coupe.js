/* Les textes secrets de la Coupe (trésors, éclats) : jamais écrits dans le dépôt public, ni en clair (audit 15/12/2026) ni en empreinte
   (16/12/2026 : une empreinte SHA-256 sans sel d'un texte court se retrouve par essais ; elles sont sorties d'ici).
   La liste vit dans le dépôt PRIVÉ : <APP_SCRIPTS>/outils/secrets-coupe.json = { algo: "HMAC-SHA256", sel, secrets: [[longueur, empreinte], …] }
   (empreinte HMAC avec sel du texte en minuscules, sans accents, espaces réduits à un seul ; les 2 premières = les plus courtes, pour la vitrine).
   secretTrouve(texte) calcule l'empreinte de chaque morceau de cette longueur et compare : même recherche qu'une expression /…/i (mot dans le mot compris).
   Sans le dépôt privé (APP_SCRIPTS absent ou fichier introuvable) : le contrôle est IGNORÉ (dispo = false, les fonctions répondent « rien trouvé »),
   comme les autres tests qui dépendent du dépôt privé. Utilisé par tcoupe.js et tvitrine-bulles.js. */
"use strict";
const cr = require("crypto"), fs = require("fs"), path = require("path");
let SEL = "", SECRETS = [], dispo = false;
try {
  const f = path.join(process.env.APP_SCRIPTS || path.join(__dirname, "../../app_scripts"), "outils/secrets-coupe.json"), o = JSON.parse(fs.readFileSync(f, "utf8"));
  if (o && o.algo === "HMAC-SHA256" && typeof o.sel === "string" && o.sel.length >= 32 && Array.isArray(o.secrets) && o.secrets.length && o.secrets.every(s => Array.isArray(s) && s[0] > 0 && /^[0-9a-f]{64}$/.test(s[1]))) { SEL = o.sel; SECRETS = o.secrets; dispo = true; }
} catch (e) { dispo = false; }
if (!dispo) console.log("IGNORÉ : dépôt privé introuvable (APP_SCRIPTS), textes secrets de la Coupe non contrôlés");
const norm = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ");
function chercher(t, liste) { t = norm(t); for (const [L, h] of liste) for (let i = 0; i + L <= t.length; i++) if (cr.createHmac("sha256", SEL).update(t.slice(i, i + L)).digest("hex") === h) return true; return false; }
function secretTrouve(t) { return dispo && chercher(t, SECRETS); }
/** seulement les deux premiers (les plus courts, utilisés par la vitrine) */
function secretTrouveCourt(t) { return dispo && chercher(t, SECRETS.slice(0, 2)); }
module.exports = { secretTrouve, secretTrouveCourt, dispo };
