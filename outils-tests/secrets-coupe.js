/* Les textes secrets de la Coupe (trésors, éclats) : jamais écrits en clair dans le dépôt public (audit 15/12/2026).
   Seulement leur empreinte SHA-256 (texte en minuscules, sans accents, espaces réduits à un seul) et leur longueur ;
   secretTrouve(texte) hache chaque morceau de cette longueur du texte et compare : même recherche qu'une expression /…/i (mot dans le mot compris).
   Utilisé par tcoupe.js et tvitrine-bulles.js. */
"use strict";
const cr = require("crypto");
const SECRETS = [[7, "3311063c3d681e3bb048ea56a5130a820bf6ddc606140ca2f2e3c692cdd61bbb"], [14, "4ca122413ed3ec5eba9a9a903a0681242f3de0048550ac7843245d9b6a8ea8d4"],
    [15, "10eba2d93187c4033496f2166be0da2ca1b57e2e6216b3477b88fba0baeab6af"], [21, "f2961cdc28aa5f5d7e679b8060c9873177009b6a5a07be9a3afac4ad59d27111"],
    [10, "988090ab5061b9f04f54d32fd4dbe13fa1927011e73001fc57f242e6db555f17"], [13, "5bf099bb56a37426a7d7d1dd1fc10ee5c4a712799cc457baf5bbce5f6826b684"]];
const norm = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ");
function secretTrouve(t) { t = norm(t); for (const [L, h] of SECRETS) for (let i = 0; i + L <= t.length; i++) if (cr.createHash("sha256").update(t.slice(i, i + L)).digest("hex") === h) return true; return false; }
/** seulement les deux premiers (les plus courts, utilisés par la vitrine) */
function secretTrouveCourt(t) { t = norm(t); for (const [L, h] of SECRETS.slice(0, 2)) for (let i = 0; i + L <= t.length; i++) if (cr.createHash("sha256").update(t.slice(i, i + L)).digest("hex") === h) return true; return false; }
module.exports = { secretTrouve, secretTrouveCourt };
