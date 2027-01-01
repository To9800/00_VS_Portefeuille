/* v24.78 · pour les tests qui lisent les CARTES de 🎮 Jouer (grand jeu, petit jeu, fouille…) sans passer par les cases : elles restent toutes affichées,
   comme avant les cases (js/47-cases-jeux.js ; marche seulement sous un navigateur de test). Les cases elles-mêmes : tcases-jeux.js et le robot des 12 mois.
   Usage : require("./cartes.js") en première ligne du test. */
const { chromium } = require("playwright"), launch = chromium.launch.bind(chromium);
chromium.launch = async (...a) => { const b = await launch(...a), nc = b.newContext.bind(b); b.newContext = async (...x) => { const c = await nc(...x); await c.addInitScript(() => { window.__SANS_CASES = true; }); return c; }; return b; };
