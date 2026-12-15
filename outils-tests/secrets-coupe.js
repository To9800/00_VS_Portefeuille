/* Les textes secrets de la Coupe (trésors, éclats) : jamais écrits en clair dans le dépôt public (audit 15/12/2026).
   Seulement leur empreinte SHA-256 (texte en minuscules, sans accents, espaces réduits à un seul) et leur longueur ;
   secretTrouve(texte) hache chaque morceau de cette longueur du texte et compare : même recherche qu'une expression /…/i (mot dans le mot compris).
   Utilisé par tcoupe.js et tvitrine-bulles.js. */
"use strict";
const cr = require("crypto");
const SECRETS = [[7, "[empreinte retirée]"], [14, "[empreinte retirée]"],
    [15, "[empreinte retirée]"], [21, "[empreinte retirée]"],
    [10, "[empreinte retirée]"], [13, "[empreinte retirée]"]];
const norm = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ");
function secretTrouve(t) { t = norm(t); for (const [L, h] of SECRETS) for (let i = 0; i + L <= t.length; i++) if (cr.createHash("sha256").update(t.slice(i, i + L)).digest("hex") === h) return true; return false; }
/** seulement les deux premiers (les plus courts, utilisés par la vitrine) */
function secretTrouveCourt(t) { t = norm(t); for (const [L, h] of SECRETS.slice(0, 2)) for (let i = 0; i + L <= t.length; i++) if (cr.createHash("sha256").update(t.slice(i, i + L)).digest("hex") === h) return true; return false; }
module.exports = { secretTrouve, secretTrouveCourt };
