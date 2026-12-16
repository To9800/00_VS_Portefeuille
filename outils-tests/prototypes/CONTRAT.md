# Contrat d'un prototype (un fichier = un jeu)
Fichier : protos/<id>.js, JavaScript pur (aucune librairie, aucune image externe, aucun son obligatoire), < 40 Ko, enveloppé dans `{ ... }` ou une IIFE.
Il déclare :
  window.PROTOS = window.PROTOS || {};
  PROTOS["<id>"] = function (canvas) { ...; return { stop() { /* annule requestAnimationFrame + retire TOUS les écouteurs */ } }; };
- La page fixe canvas.width = 360*dpr, canvas.height = 600*dpr (dpr = devicePixelRatio, max 2). Taille LOGIQUE = 360 × 600 : fais `const dpr = canvas.width/360; ctx.setTransform(dpr,0,0,dpr,0,0)` et dessine en coordonnées 360×600.
- Pointeur : écoute pointerdown/pointermove/pointerup/pointercancel SUR LE CANVAS ; convertis avec getBoundingClientRect : x = (e.clientX-r.left)*360/r.width, y = (e.clientY-r.top)*600/r.height. La page met `touch-action:none` sur le canvas. Clavier optionnel (flèches/espace) via window, retiré dans stop().
- Tout est DANS le canvas : écran d'accueil (titre, 1 phrase de règle, « Touche pour jouer »), le jeu, le score, les vies, l'écran de fin (« Touche pour rejouer »). Textes en français, en « tu », police system-ui, lisibles (≥ 14 px logiques).
- L'interaction entre joueurs est SIMULÉE avec des joueurs inventés : Léa, Max, Sam, Inès (jamais de vrais prénoms).
- Durée d'une partie 1 à 3 min, prise en main en 10-15 s, difficulté qui monte. Prototype = l'idée doit se sentir, pas de finition parfaite ; mais 0 erreur JS, fluide (60 i/s), jouable au doigt sur téléphone ET à la souris.
- Dessin original (formes simples, couleurs franches, un peu de caractère), aucun personnage, logo ou nom de marque copié d'un film.
Test : protos/banc.html charge un fichier : `banc.html?j=<id>` (serveur python3 -m http.server dans protos/). Vérifie avec Playwright (chromium, 390×844, hasTouch) : 0 erreur console, une partie jouée par clics/glissés simulés, captures dans protos/captures/<id>-*.png (regarde-les), puis appelle stop() et vérifie qu'aucune boucle ne tourne plus.
