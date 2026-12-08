/* Versus · 🚀 l'assaut du croiseur (grand jeu de juin 2027, 08/12/2026). Chargé à la demande (js/10-avent.js, chargerJeuCroiseur) : pour tout le monde le mois où
   le serveur en fait le mini-jeu, et pour l'administrateur dans l'aperçu des mini-jeux (rien n'est envoyé : window.__CROISEUR_SANS_ENVOI).
   Canvas 2D seulement, vu de dessus : un chasseur seul sous un croiseur géant, dans l'espace du Côté obscur ; tout est dessiné ici, par nous (aucun nom,
   aucun logo, aucune silhouette de film : « le croiseur », « les chasseurs », « le commandant masqué »).
   Un seul geste : glisser le doigt n'importe où (le chasseur suit le mouvement du doigt, sans être caché par lui) ; il tire tout seul.
   La partie est LA MÊME POUR TOUS : une partition écrite à la main (l'éditeur de vagues, dans le moteur), une arme nouvelle toutes les 22 s, puis la
   surcharge qui accélère sans fin. Le moteur (sans dessin) est la copie EXACTE de celui du serveur (versus/Croiseur.js) : le serveur rejoue chaque partie
   à partir des seuls gestes (l'endroit visé par le doigt) et trouve le même score (contrôlé par les tests).
   Fluidité : décor, croiseur et tirs dessinés une fois puis recopiés (aucun flou ni ombre de canvas), définition qui baisse toute seule si l'appareil peine.
   Immersion (commandant masqué, respiration, musique qui monte à chaque blindage) et incursion de la semaine 4 (les vers des sables) : derrière les drapeaux
   CR_IMMERSION et CR_INCURSION, éteints tant que Théo ne les a pas validés (l'aperçu admin peut les essayer).
   Aucun texte de règle du serveur ici (il arrive par MJ.courant.contenu). Aucun montant, aucun point au championnat. */
(function () {
  "use strict";
/* 🚀 <<MOTEUR-CROISEUR · copie EXACTE dans js/26-croiseur.js (appli) et versus/Croiseur.js (serveur), contrôlée par les tests des deux côtés.
   Le jeu lui-même, sans aucun dessin : le téléphone joue avec, le serveur REJOUE la partie avec (mêmes gestes → même score, au point près).
   Que des nombres ENTIERS (positions en 1/16 de pixel, temps en pas de 1/60 s) : aucun sinus, aucun hasard, le même calcul partout.
   La partie est la même pour tous : une PARTITION écrite à la main (l'éditeur de vagues, plus bas), puis la surcharge qui accélère sans fin. */
function vsCrMoteur_() {
  const PAS = 1 / 60, F = 16, W = 360, H = 640, VIES = 3, VJ = 13 * F, RJ = 4 * F, RG = 18 * F, CADENCE = 6, VT = 15 * F, INVUL = 100, RETOUR = 600, NETTOIE = 70 * F;
  const XMIN = 14 * F, XMAX = 346 * F, YMIN = 250 * F, YMAX = 616 * F, X0 = 180 * F, Y0 = 560 * F, COQUE = 118 * F, TRACE = 12, TRACE_MAX = 4 * 60 * 60;
  const PTS = { coque: 1, tourelle: 25, mine: 6, chasseur: 10, frole: 2 };
  /* les 4 tourelles (destructibles : elles reviennent 10 s plus tard, plus solides) et le canon du milieu (indestructible) : x, y en pixels */
  const SOURCES = [[42, 106], [112, 112], [248, 112], [318, 106], [180, 126]];
  /* cos d'un quart de tour en 129 pas (× 1024) : une direction = un entier de 0 à 511 (128 = droit vers le bas) */
  const COS = [1024,1024,1024,1023,1023,1022,1021,1020,1019,1018,1016,1015,1013,1011,1009,1007,1004,1002,999,996,993,990,987,983,980,976,972,968,964,960,955,951,946,941,936,931,926,920,915,909,903,897,891,885,878,872,865,858,851,844,837,830,822,815,807,799,792,784,775,767,759,750,742,733,724,715,706,697,688,678,669,659,650,640,630,620,610,600,590,579,569,558,548,537,526,516,505,494,483,472,460,449,438,426,415,403,392,380,369,357,345,333,321,309,297,285,273,261,249,237,224,212,200,187,175,163,150,138,125,113,100,88,75,63,50,38,25,13,0];
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const cosA = a => { a = ((a % 512) + 512) % 512; return a <= 128 ? COS[a] : a <= 256 ? -COS[256 - a] : a <= 384 ? -COS[a - 256] : COS[512 - a]; };
  const sinA = a => cosA(a - 128);
  const tr = x => Math.trunc(x);
  const vit = (v, a) => [tr(cosA(a) * v * F / 61440), tr(sinA(a) * v * F / 61440)];   // v en pixels/s → (vx, vy) en 1/16 px par pas
  /** la direction (0..511) qui va le mieux de (x, y) vers (X, Y) : la plus grande projection (entiers seulement) */
  function versA(x, y, X, Y) { const dx = X - x, dy = Y - y; let best = 128, bs = -Infinity; for (let a = 0; a < 512; a += 2) { const s = cosA(a) * dx + sinA(a) * dy; if (s > bs) { bs = s; best = a; } } return best; }

  /* ================= L'ÉDITEUR DE VAGUES : la partition, écrite à la main =================
     Une ligne = « seconde  arme  réglages » (le reste après # est un commentaire). Réglages communs : rep=N (répété N fois), tous=S (toutes les S secondes).
       phase    n=… (le numéro de la phase : la bulle « nouvelle arme » de l'appli)
       eventail src=0..4 (tourelle 0 à 3, 4 = canon du milieu) n=tirs ecart=… (entre deux tirs, en 512es de tour) v=px/s [trou=i large=k : le couloir, k tirs manquants à partir du i-ème]
                [tp=… : le couloir avance de tp à chaque répétition] [rot=… : l'éventail tourne à chaque répétition] [dec=… : décalé] [vise=1 : centré sur le chasseur] [r=rayon px]
       bombe    x= y= (px ; -1 = là où est le chasseur) r=rayon duree=s (le cercle se remplit, puis explose)
       laser    x=départ a=arrivée w=largeur alerte=s duree=s (rayon vertical qui balaie de x à a, annoncé par une ligne)
       laserh   y=départ a=arrivée trou=x du passage (-1 : là où est le chasseur) tw=largeur du passage w=épaisseur alerte=s duree=s (rayon horizontal qui descend)
       mine     x= v=px/s amp=px per=s hp= (mine qui dérive en zigzag ; on peut la détruire)
       essaim   forme=1 (en V) 2 (en ligne) x= n= v=px/s vx=px/s tir=y px (chacun tire une fois en passant cette hauteur ; 0 = jamais) vt=vitesse du tir
     La surcharge : après la dernière ligne, le bloc qui commence à « boucle » se rejoue sans fin, un peu plus vite à chaque tour. */
  const PARTITION = `
  # --- 1. les tourelles s'éveillent (0 à 22 s) : des éventails lents, toujours un grand couloir
  0.0 phase n=1
  1.0 eventail src=4 n=5 ecart=24 v=130
  3.0 eventail src=1 n=5 ecart=20 v=140
  4.4 eventail src=2 n=5 ecart=20 v=140
  6.0 eventail src=4 n=9 ecart=14 trou=2 large=3 v=140
  8.0 eventail src=0 n=6 ecart=14 v=150 dec=-10
  8.6 eventail src=3 n=6 ecart=14 v=150 dec=10
  10.4 eventail src=4 n=3 ecart=12 v=170 vise=1 rep=2 tous=0.5
  12.2 eventail src=1 n=9 ecart=12 trou=5 large=3 v=150
  12.8 eventail src=2 n=9 ecart=12 trou=1 large=3 v=150
  14.6 eventail src=4 n=13 ecart=9 trou=4 large=3 tp=1 v=150 rep=3 tous=0.6
  17.0 eventail src=0 n=5 ecart=12 v=180 vise=1 rep=2 tous=0.5
  17.4 eventail src=3 n=5 ecart=12 v=180 vise=1 rep=2 tous=0.5
  19.0 eventail src=4 n=16 ecart=7 trou=6 large=3 v=140 rot=6 rep=4 tous=0.35
  21.0 eventail src=1 n=7 ecart=10 v=200 vise=1 rep=2 tous=0.4
  21.4 eventail src=2 n=7 ecart=10 v=200 vise=1 rep=2 tous=0.4
  # --- 2. les bombes à retardement (22 à 44 s)
  22.0 phase n=2
  22.4 bombe x=110 y=470 r=62 duree=1.8
  22.4 bombe x=250 y=470 r=62 duree=1.8
  24.6 bombe x=-1 y=-1 r=58 duree=1.5
  25.0 eventail src=4 n=11 ecart=9 trou=4 large=3 v=170
  26.8 bombe x=-1 y=-1 r=58 duree=1.4 rep=3 tous=0.9
  27.0 eventail src=0 n=7 ecart=12 v=190 dec=-8 rep=2 tous=0.8
  27.4 eventail src=3 n=7 ecart=12 v=190 dec=8 rep=2 tous=0.8
  30.4 bombe x=70 y=420 r=66 duree=1.5
  30.4 bombe x=180 y=520 r=66 duree=1.5
  30.4 bombe x=290 y=420 r=66 duree=1.5
  31.2 eventail src=4 n=15 ecart=7 trou=5 large=3 tp=2 v=180 rep=3 tous=0.45
  33.4 bombe x=-1 y=-1 r=60 duree=1.3 rep=4 tous=0.75
  33.6 eventail src=1 n=5 ecart=12 v=230 vise=1 rep=4 tous=0.75
  36.8 eventail src=4 n=20 ecart=6 trou=8 large=3 v=160 rot=-7 rep=6 tous=0.28
  38.8 bombe x=180 y=330 r=90 duree=1.6
  39.0 eventail src=0 n=9 ecart=10 v=200 rep=3 tous=0.5 dec=-12
  39.2 eventail src=3 n=9 ecart=10 v=200 rep=3 tous=0.5 dec=12
  41.2 bombe x=-1 y=-1 r=62 duree=1.2 rep=3 tous=0.8
  41.4 eventail src=4 n=7 ecart=8 v=240 vise=1 rep=3 tous=0.8
  # --- 3. les lasers qui balaient (44 à 66 s) : une ligne d'avertissement d'abord
  44.0 phase n=3
  44.4 laser x=40 a=160 w=26 alerte=1.4 duree=1.6
  46.6 laser x=320 a=200 w=26 alerte=1.3 duree=1.5
  46.8 eventail src=4 n=9 ecart=12 trou=3 large=3 v=170
  48.8 laserh y=200 a=630 trou=-1 tw=90 w=18 alerte=1.4 duree=2.2
  49.2 eventail src=1 n=5 ecart=14 v=180
  49.6 eventail src=2 n=5 ecart=14 v=180
  52.0 laser x=20 a=140 w=28 alerte=1.2 duree=1.4
  52.0 laser x=340 a=220 w=28 alerte=1.2 duree=1.4
  54.0 eventail src=4 n=15 ecart=7 trou=5 large=3 tp=-2 v=190 rep=4 tous=0.4
  55.6 laserh y=200 a=630 trou=90 tw=84 w=18 alerte=1.3 duree=2
  56.2 eventail src=0 n=5 ecart=10 v=220 vise=1 rep=2 tous=0.5
  56.4 eventail src=3 n=5 ecart=10 v=220 vise=1 rep=2 tous=0.5
  58.6 laser x=180 a=40 w=26 alerte=1.1 duree=1.3
  59.0 bombe x=290 y=480 r=70 duree=1.6
  60.0 laserh y=200 a=630 trou=270 tw=84 w=18 alerte=1.2 duree=1.9
  60.6 eventail src=4 n=18 ecart=6 trou=7 large=3 v=170 rot=7 rep=5 tous=0.3
  63.0 laser x=60 a=300 w=24 alerte=1.1 duree=2
  63.4 bombe x=-1 y=-1 r=56 duree=1.3 rep=2 tous=1
  # --- 4. les mines qui dérivent (66 à 88 s) : on peut les détruire
  66.0 phase n=4
  66.2 mine x=90 v=70 amp=40 per=3
  66.2 mine x=270 v=70 amp=40 per=3
  67.4 mine x=180 v=80 amp=60 per=2.6
  68.0 eventail src=4 n=11 ecart=9 trou=4 large=3 v=180 rep=2 tous=0.6
  69.6 mine x=50 v=90 amp=30 per=2 rep=3 tous=0.5
  69.8 mine x=310 v=90 amp=30 per=2 rep=3 tous=0.5
  71.0 eventail src=1 n=7 ecart=10 v=210 vise=1 rep=2 tous=0.6
  71.2 eventail src=2 n=7 ecart=10 v=210 vise=1 rep=2 tous=0.6
  73.4 laserh y=200 a=630 trou=-1 tw=84 w=18 alerte=1.2 duree=2
  73.6 mine x=130 v=100 amp=50 per=2.2
  73.6 mine x=230 v=100 amp=50 per=2.2
  75.6 eventail src=4 n=20 ecart=6 trou=4 large=3 tp=2 v=170 rep=4 tous=0.4
  77.2 mine x=180 v=110 amp=110 per=3 rep=3 tous=0.7
  78.4 bombe x=-1 y=-1 r=60 duree=1.3 rep=2 tous=0.9
  80.0 laser x=30 a=150 w=26 alerte=1 duree=1.2
  80.0 laser x=330 a=210 w=26 alerte=1 duree=1.2
  80.4 mine x=180 v=120 amp=20 per=2
  82.2 eventail src=0 n=9 ecart=9 v=210 rep=3 tous=0.45 dec=-10
  82.4 eventail src=3 n=9 ecart=9 v=210 rep=3 tous=0.45 dec=10
  84.2 mine x=70 v=110 amp=50 per=2 rep=3 tous=0.6
  84.4 mine x=290 v=110 amp=50 per=2 rep=3 tous=0.6
  85.4 eventail src=4 n=5 ecart=9 v=260 vise=1 rep=4 tous=0.5
  # --- 5. les essaims de chasseurs (88 à 110 s)
  88.0 phase n=5
  88.4 essaim forme=1 x=180 n=5 v=170 vx=0 tir=330 vt=260
  90.4 essaim forme=2 x=40 n=6 v=150 vx=80 tir=300 vt=260
  91.0 eventail src=4 n=11 ecart=9 trou=4 large=3 v=180
  92.6 essaim forme=2 x=320 n=6 v=150 vx=-80 tir=300 vt=260
  93.4 eventail src=1 n=7 ecart=11 v=200 rep=2 tous=0.6
  93.6 eventail src=2 n=7 ecart=11 v=200 rep=2 tous=0.6
  95.0 essaim forme=1 x=110 n=5 v=190 vx=20 tir=300 vt=280
  95.4 essaim forme=1 x=250 n=5 v=190 vx=-20 tir=300 vt=280
  97.2 bombe x=-1 y=-1 r=58 duree=1.3 rep=2 tous=0.9
  97.4 mine x=180 v=100 amp=80 per=2.4 rep=2 tous=0.8
  99.0 essaim forme=3 x=90 n=5 v=220 vx=0 tir=280 vt=300
  99.6 essaim forme=3 x=270 n=5 v=220 vx=0 tir=280 vt=300
  101.0 laserh y=200 a=630 trou=-1 tw=80 w=18 alerte=1.1 duree=1.8
  102.4 eventail src=4 n=20 ecart=6 trou=8 large=3 v=180 rot=-7 rep=5 tous=0.3
  104.4 essaim forme=2 x=20 n=7 v=170 vx=100 tir=320 vt=280
  104.4 essaim forme=2 x=340 n=7 v=170 vx=-100 tir=360 vt=280
  106.6 laser x=180 a=70 w=26 alerte=1 duree=1.2
  106.6 laser x=180 a=290 w=26 alerte=1 duree=1.2
  108.0 eventail src=0 n=5 ecart=9 v=250 vise=1 rep=3 tous=0.5
  108.2 eventail src=3 n=5 ecart=9 v=250 vise=1 rep=3 tous=0.5
  # --- 6. tout mélangé (110 à 175 s), puis la surcharge : ce bloc se rejoue sans fin, un peu plus vite à chaque tour
  110.0 phase n=6
  110.4 eventail src=4 n=16 ecart=7 trou=6 large=3 tp=1 v=190 rep=4 tous=0.35
  111.8 bombe x=-1 y=-1 r=60 duree=1.3
  112.4 essaim forme=1 x=180 n=7 v=200 vx=0 tir=320 vt=280
  113.6 laser x=40 a=170 w=26 alerte=1 duree=1.3
  113.6 mine x=300 v=110 amp=40 per=2
  115.0 eventail src=1 n=7 ecart=10 v=220 vise=1 rep=3 tous=0.4
  115.2 eventail src=2 n=7 ecart=10 v=220 vise=1 rep=3 tous=0.4
  116.8 laserh y=200 a=630 trou=-1 tw=80 w=18 alerte=1.1 duree=1.7
  117.2 mine x=60 v=120 amp=40 per=2 rep=2 tous=0.6
  118.6 eventail src=4 n=22 ecart=6 trou=9 large=3 v=180 rot=8 rep=6 tous=0.26
  120.0 bombe x=-1 y=-1 r=58 duree=1.2 rep=2 tous=0.8
  121.4 essaim forme=2 x=30 n=7 v=180 vx=90 tir=320 vt=300
  122.0 eventail src=0 n=9 ecart=9 v=220 rep=3 tous=0.45 dec=-10
  122.2 eventail src=3 n=9 ecart=9 v=220 rep=3 tous=0.45 dec=10
  124.0 laser x=330 a=190 w=26 alerte=1 duree=1.2
  124.4 bombe x=110 y=430 r=64 duree=1.4
  125.6 eventail src=4 n=5 ecart=8 v=270 vise=1 rep=4 tous=0.4
  127.4 essaim forme=3 x=180 n=6 v=240 vx=0 tir=300 vt=300
  128.0 mine x=100 v=120 amp=70 per=2.2
  128.0 mine x=260 v=120 amp=70 per=2.2
  129.4 laserh y=200 a=630 trou=-1 tw=78 w=18 alerte=1 duree=1.6
  131.2 eventail src=4 n=18 ecart=7 trou=5 large=3 tp=-2 v=200 rep=4 tous=0.35
  132.0 boucle
  132.6 eventail src=1 n=9 ecart=9 v=210 rep=2 tous=0.5
  132.8 eventail src=2 n=9 ecart=9 v=210 rep=2 tous=0.5
  134.0 bombe x=-1 y=-1 r=60 duree=1.2 rep=3 tous=0.7
  134.2 essaim forme=1 x=120 n=5 v=210 vx=30 tir=320 vt=300
  134.2 essaim forme=1 x=240 n=5 v=210 vx=-30 tir=320 vt=300
  136.6 laser x=40 a=150 w=26 alerte=1 duree=1.3
  136.6 laser x=320 a=210 w=26 alerte=1 duree=1.3
  138.4 eventail src=4 n=24 ecart=6 trou=10 large=3 v=190 rot=-8 rep=6 tous=0.25
  140.0 mine x=180 v=130 amp=120 per=2.6 rep=3 tous=0.6
  141.4 eventail src=0 n=5 ecart=9 v=260 vise=1 rep=3 tous=0.45
  141.6 eventail src=3 n=5 ecart=9 v=260 vise=1 rep=3 tous=0.45
  143.4 laserh y=200 a=630 trou=-1 tw=76 w=18 alerte=1 duree=1.5
  144.0 bombe x=70 y=440 r=64 duree=1.3
  144.0 bombe x=290 y=440 r=64 duree=1.3
  145.4 essaim forme=2 x=340 n=8 v=190 vx=-100 tir=320 vt=300
  146.0 eventail src=4 n=16 ecart=7 trou=6 large=3 tp=2 v=210 rep=5 tous=0.3
  148.2 laser x=180 a=70 w=26 alerte=0.9 duree=1.1
  148.2 laser x=180 a=290 w=26 alerte=0.9 duree=1.1
  149.6 mine x=60 v=130 amp=40 per=2 rep=3 tous=0.5
  149.6 mine x=300 v=130 amp=40 per=2 rep=3 tous=0.5
  151.0 eventail src=1 n=7 ecart=9 v=250 vise=1 rep=3 tous=0.4
  151.2 eventail src=2 n=7 ecart=9 v=250 vise=1 rep=3 tous=0.4
  152.8 bombe x=-1 y=-1 r=60 duree=1.1 rep=3 tous=0.7
  153.0 essaim forme=3 x=100 n=6 v=250 vx=0 tir=300 vt=320
  153.6 essaim forme=3 x=260 n=6 v=250 vx=0 tir=300 vt=320
  155.4 eventail src=4 n=26 ecart=5 trou=10 large=4 v=190 rot=8 rep=6 tous=0.25
  157.4 laserh y=200 a=630 trou=-1 tw=74 w=18 alerte=0.9 duree=1.4
  159.0 fin
  `;
  const TEMPS = { tous: 1, duree: 1, alerte: 1, per: 1 };
  /** la partition lue : une liste d'événements { t (pas), type, réglages…, i (numéro de la répétition) } triée par instant ; boucle = l'instant du bloc qui se rejoue */
  function lirePartition(txt) {
    const L = []; let boucle = 0, fin = 0;
    txt.split('\n').forEach(l => {
      l = l.replace(/#.*/, '').trim(); if (!l) return;
      const m = l.split(/\s+/), t = Math.round(Number(m[0]) * 60), o = { t: t, type: m[1], i: 0 };
      for (let k = 2; k < m.length; k++) { const kv = m[k].split('='); const v = Number(kv[1]); o[kv[0]] = TEMPS[kv[0]] ? Math.round(v * 60) : v; }
      if (o.type === 'boucle') { boucle = t; return; }
      if (o.type === 'fin') { fin = t; return; }
      const n = o.rep || 1;
      for (let k = 0; k < n; k++) L.push(Object.assign({}, o, { t: t + k * (o.tous || 0), i: k }));
    });
    L.sort((a, b) => a.t - b.t);
    return { L: L, boucle: boucle, fin: fin || (L.length ? L[L.length - 1].t + 60 : 60) };
  }
  const P = lirePartition(PARTITION);
  const SURCHARGE = 14;   // à chaque tour de la surcharge : 14 % de vitesse en plus, annonces plus courtes, rayons plus larges et passages plus étroits (5 px) : même le meilleur finit par tomber

  function nouvelle(o) {
    o = o || {};
    const S = { t: 0, x: X0, y: Y0, tx: X0, ty: Y0, vies: VIES, pts: 0, fin: false, inv: 0, ip: 0, tour: 0, base: 0, phase: 0, acc: 100, var: o.variante ? 1 : 0,
      b: [], p: [], bo: [], la: [], mi: [], ch: [], ve: [], tu: SOURCES.map((s, i) => ({ x: s[0] * F, y: s[1] * F, hp: i < 4 ? 14 : 0, max: i < 4 ? 14 : 0, niv: 0, mort: -1, fixe: i === 4 })),
      tourelles: 0, mines: 0, chasseurs: 0, frole: 0, touche: 0, coque: 0, ev: [], tr: [], anv: [], leger: false, rj: RJ, nid: 0 };
    return S;
  }
  /** une copie pour essayer un geste sans toucher à la vraie partie */
  function copie(S) {
    const c = a => a.map(o => Object.assign({}, o));
    return Object.assign({}, S, { b: c(S.b), p: c(S.p), bo: c(S.bo), la: c(S.la), mi: c(S.mi), ch: c(S.ch), ve: c(S.ve), tu: c(S.tu), anv: S.anv.slice(), ev: [], tr: [] });
  }
  const borne = (x, a, b) => x < a ? a : x > b ? b : x;
  /** la vitesse d'un réglage en tenant compte de la surcharge (entiers) */
  const accV = (S, v) => tr(v * S.acc / 100), accT = (S, d) => Math.max(1, tr(d * 100 / S.acc));
  function tir(S, x, y, a, v, r) { const V = vit(accV(S, v), a); S.b.push({ x: x, y: y, vx: V[0], vy: V[1], r: (r || 5) * F, n: S.t, g: 0, id: ++S.nid }); }
  function evenement(S, e) {
    const ty = e.type;
    if (ty === 'phase') { S.phase = e.n; S.ev.push('phase'); return; }
    if (ty === 'eventail') {
      const s = S.tu[e.src | 0]; if (!s || (!s.fixe && s.hp <= 0)) return;   // une tourelle détruite ne tire plus
      const n = e.n || 1, ec = e.ecart || 8, a0 = e.vise ? versA(s.x, s.y, S.x, S.y) : 128 + (e.dec || 0) + (e.rot || 0) * e.i;
      const t0 = e.trou === undefined ? -99 : ((e.trou + (e.tp || 0) * e.i) % n + n) % n, lg = e.large || 0;
      for (let j = 0; j < n; j++) { if (j >= t0 && j < t0 + lg) continue; tir(S, s.x, s.y + 10 * F, a0 + tr((2 * j - (n - 1)) * ec / 2), e.v || 160, e.r); }
      S.ev.push('salve'); return;
    }
    if (ty === 'bombe') { const x = e.x < 0 ? S.x : e.x * F, y = e.y < 0 ? S.y : e.y * F; S.bo.push({ x: borne(x, 30 * F, 330 * F), y: borne(y, 200 * F, 610 * F), R: (e.r || 60) * F, n: S.t, te: S.t + accT(S, e.duree || 90), id: ++S.nid }); S.ev.push('bombe'); return; }
    if (ty === 'laser') { const al = accT(S, e.alerte || 60); S.la.push({ h: 0, a: e.x * F, b: e.a * F, w: ((e.w || 26) + 3 * S.tour) * F, n: S.t, ta: S.t + al, tf: S.t + al + accT(S, e.duree || 60), id: ++S.nid }); S.ev.push('laser'); return; }
    if (ty === 'laserh') { const al = accT(S, e.alerte || 60), g = e.trou < 0 ? borne(S.x, 60 * F, 300 * F) : e.trou * F;
      S.la.push({ h: 1, a: e.y * F, b: e.a * F, w: (e.w || 18) * F, g: g, gw: Math.max(6, (e.tw || 80) - 5 * S.tour) * F, n: S.t, ta: S.t + al, tf: S.t + al + accT(S, e.duree || 90), id: ++S.nid }); S.ev.push('laser'); return; }
    if (ty === 'mine') { S.mi.push({ x0: e.x * F, x: e.x * F, y: -14 * F, vy: tr(accV(S, e.v || 80) * F / 60), amp: (e.amp || 0) * F, per: Math.max(2, accT(S, e.per || 120)), hp: e.hp || 4, n: S.t, id: ++S.nid }); S.ev.push('mine'); return; }
    if (ty === 'essaim') {
      const n = e.n || 5, vy = tr(accV(S, e.v || 160) * F / 60), vx = tr(accV(S, e.vx || 0) * F / 60);
      for (let k = 0; k < n; k++) {
        let dx = 0, dy = 0; const c = k - (n - 1) / 2;
        if (e.forme === 1) { dx = tr(c * 34); dy = -Math.abs(tr(c * 2)) * 16; }        // en V
        else if (e.forme === 2) { dx = -k * (vx > 0 ? 30 : vx < 0 ? -30 : 0); dy = -k * 34; }   // en ligne, l'un derrière l'autre
        else { dy = -k * 40; }                                                       // en colonne
        S.ch.push({ x: (e.x + dx) * F, y: (-20 + dy) * F, vx: vx, vy: vy, hp: 2, tir: e.tir ? e.tir * F : 0, vt: e.vt || 260, fait: 0, n: S.t, id: ++S.nid });
      }
      S.ev.push('essaim'); return;
    }
  }
  /** le prochain événement de la partition, puis la surcharge : le bloc « boucle » rejoué sans fin, SURCHARGE % plus vite à chaque tour */
  const DEBUT_BOUCLE = Math.max(0, P.L.findIndex(x => x.t >= P.boucle)), LG_BOUCLE = Math.max(60, P.fin - P.boucle);
  function partition(S) {
    if (S.t >= S.base + (S.tour ? LG_BOUCLE : P.fin)) { S.base = S.tour ? S.base + LG_BOUCLE : P.fin; S.tour++; S.acc = 100 + SURCHARGE * S.tour; S.ip = DEBUT_BOUCLE; S.ev.push('surcharge'); }
    while (S.ip < P.L.length) { const e = P.L[S.ip], t = S.tour ? S.base + e.t - P.boucle : e.t; if (t > S.t) return; evenement(S, e); S.ip++; }
  }
  function toucher(S, cause) {
    if (S.inv > 0 || S.fin) return;
    S.vies--; S.touche++; S.inv = INVUL; S.ev.push('touche:' + cause);
    S.b = S.b.filter(b => { const dx = b.x - S.x, dy = b.y - S.y; return dx * dx + dy * dy > NETTOIE * NETTOIE; });   // les tirs tout près s'éteignent (jamais deux coups d'un coup)
    if (S.vies <= 0) { S.fin = true; S.ev.push('fin'); }
  }
  const tri = (u, per, amp) => { u = u % per; const q = tr(4 * amp * u / per); return u * 4 < per ? q : u * 4 < 3 * per ? 2 * amp - q : q - 4 * amp; };
  /** un pas de temps (1/60 s) ; (tx, ty) = l'endroit visé par le doigt, en pixels */
  function pas(S, tx, ty) {
    if (S.fin) return;
    S.t++;
    if (!S.leger) partition(S);
    // le chasseur file vers le doigt (vitesse bornée)
    S.tx = borne(tx * F, XMIN, XMAX); S.ty = borne(ty * F, YMIN, YMAX);
    const dx = S.tx - S.x, dy = S.ty - S.y;
    S.x += dx > VJ ? VJ : dx < -VJ ? -VJ : dx; S.y += dy > VJ ? VJ : dy < -VJ ? -VJ : dy;
    if (S.inv > 0) S.inv--;
    const rj = S.rj, R2 = (r, m) => (r + m) * (r + m);
    // les tirs ennemis
    const garde = [];
    for (let k = 0; k < S.b.length; k++) {
      const b = S.b[k]; b.x += b.vx; b.y += b.vy;
      if (b.y > (H + 20) * F || b.y < -40 * F || b.x < -20 * F || b.x > (W + 20) * F) continue;
      const ex = b.x - S.x, ey = b.y - S.y, d2 = ex * ex + ey * ey;
      if (d2 <= R2(b.r, rj)) { if (S.inv <= 0) { toucher(S, 'tir'); continue; } }
      else if (!b.g && d2 <= R2(b.r, RG) && !S.leger) { b.g = 1; S.frole++; S.pts += PTS.frole; S.ev.push('frole'); }
      garde.push(b);
    }
    S.b = garde;
    // les bombes : le cercle se remplit, puis explose (8 pas)
    for (let k = S.bo.length - 1; k >= 0; k--) { const o = S.bo[k];
      if (S.t >= o.te && S.t < o.te + 8) { const ex = S.x - o.x, ey = S.y - o.y; if (ex * ex + ey * ey <= R2(o.R, rj - 2 * F)) toucher(S, 'bombe'); if (S.t === o.te && !S.leger) S.ev.push('boum'); }
      if (S.t >= o.te + 24) S.bo.splice(k, 1); }
    // les lasers : actifs entre ta et tf, ils balaient de a à b
    for (let k = S.la.length - 1; k >= 0; k--) { const o = S.la[k];
      if (S.t >= o.ta && S.t <= o.tf) { const p = o.a + tr((o.b - o.a) * (S.t - o.ta) / Math.max(1, o.tf - o.ta));
        if (!o.h) { if (Math.abs(S.x - p) <= tr(o.w / 2) + rj) toucher(S, 'laser'); }
        else if (Math.abs(S.y - p) <= tr(o.w / 2) + rj && Math.abs(S.x - o.g) > tr(o.gw / 2) - rj) toucher(S, 'laser'); }
      if (S.t > o.tf + 6) S.la.splice(k, 1); }
    // les mines qui dérivent
    for (let k = S.mi.length - 1; k >= 0; k--) { const o = S.mi[k]; o.y += o.vy; o.x = o.x0 + tri(S.t - o.n, o.per, o.amp);
      if (o.y > (H + 30) * F) { S.mi.splice(k, 1); continue; }
      const ex = S.x - o.x, ey = S.y - o.y; if (ex * ex + ey * ey <= R2(12 * F, rj)) toucher(S, 'mine'); }
    // les chasseurs ennemis, en formation ; chacun tire une fois
    for (let k = S.ch.length - 1; k >= 0; k--) { const o = S.ch[k]; o.x += o.vx; o.y += o.vy;
      if (o.y > (H + 30) * F || o.x < -60 * F || o.x > (W + 60) * F) { S.ch.splice(k, 1); continue; }
      if (o.tir && !o.fait && o.y >= o.tir) { o.fait = 1; tir(S, o.x, o.y + 8 * F, 128, o.vt, 5); }
      const ex = S.x - o.x, ey = S.y - o.y; if (ex * ex + ey * ey <= R2(11 * F, rj)) toucher(S, 'chasseur'); }
    // 🪱 l'incursion (semaine 4, si elle est allumée) : des vers géants jaillissent des dunes et avalent tous les tirs qui les touchent
    if (S.var) vers(S);
    if (S.leger) return;
    // les tourelles reviennent, plus solides
    for (let k = 0; k < 4; k++) { const o = S.tu[k]; if (o.hp <= 0 && o.mort >= 0 && S.t >= o.mort + RETOUR) { o.niv++; o.max = 14 + 8 * o.niv; o.hp = o.max; o.mort = -1; S.ev.push('retour:' + k); } }
    // les tirs du chasseur (tout seuls, 10 par seconde, tant qu'il vole)
    if (S.t % CADENCE === 0) S.p.push({ x: S.x, y: S.y - 16 * F });
    const gp = [];
    for (let k = 0; k < S.p.length; k++) {
      const p = S.p[k]; p.y -= VT; let pris = false;
      for (let q = 0; q < 4 && !pris; q++) { const o = S.tu[q]; if (o.hp > 0 && Math.abs(p.x - o.x) <= 17 * F && Math.abs(p.y - o.y) <= 16 * F) { pris = true; o.hp--; S.pts += PTS.coque;
        if (o.hp <= 0) { o.mort = S.t; S.tourelles++; S.pts += PTS.tourelle; S.ev.push('tourelle:' + q); } } }
      for (let q = S.mi.length - 1; q >= 0 && !pris; q--) { const o = S.mi[q], ex = p.x - o.x, ey = p.y - o.y; if (ex * ex + ey * ey <= 15 * 15 * F * F) { pris = true; S.pts += PTS.coque; if (--o.hp <= 0) { S.mi.splice(q, 1); S.mines++; S.pts += PTS.mine; S.ev.push('mine-x'); } } }
      for (let q = S.ch.length - 1; q >= 0 && !pris; q--) { const o = S.ch[q], ex = p.x - o.x, ey = p.y - o.y; if (ex * ex + ey * ey <= 14 * 14 * F * F) { pris = true; S.pts += PTS.coque; if (--o.hp <= 0) { S.ch.splice(q, 1); S.chasseurs++; S.pts += PTS.chasseur; S.ev.push('chasseur-x'); } } }
      if (!pris && S.var && avale(S, p.x, p.y)) pris = true;
      if (!pris && p.y <= COQUE) { pris = true; S.coque++; S.pts += PTS.coque; }
      if (!pris) gp.push(p);
    }
    S.p = gp;
    if (S.t % TRACE === 0 && S.t <= TRACE_MAX) S.tr.push(tr(S.x / F / 4), tr(S.y / F / 4));
  }
  /* 🪱 les vers des dunes (incursion de la semaine 4) : toutes les 12 s, un ver jaillit du bas, décrit une grande arche et replonge ; son corps (14 anneaux) avale les tirs */
  const VER_T = 720, VER_D = 260, VER_N = 14, VER_R = 24 * F;
  function teteVer(o, u) { return { x: o.x + tr(o.vx * u), y: (H + 40) * F - tr(o.vy * u) + tr(o.g * u * u / 2) }; }
  function vers(S) {
    if (S.t % VER_T === 240) { const k = tr(S.t / VER_T); S.ve.push({ x: (k % 2 ? 330 : 30) * F, vx: (k % 2 ? -1 : 1) * 20, vy: 128, g: 1, n: S.t, id: ++S.nid }); S.ev.push('ver'); }
    for (let k = S.ve.length - 1; k >= 0; k--) { if (S.t - S.ve[k].n > VER_D + VER_N * 4) S.ve.splice(k, 1); }
    S.anv = []; for (const o of S.ve) for (const a of anneaux(S, o)) S.anv.push(a);
    if (S.anv.length) S.b = S.b.filter(b => !avale(S, b.x, b.y));
  }
  function anneaux(S, o) { const L = []; for (let j = 0; j < VER_N; j++) { const u = S.t - o.n - j * 4; if (u >= 0 && u <= VER_D) L.push(teteVer(o, u)); } return L; }
  function avale(S, x, y) { const A = S.anv || []; for (let k = 0; k < A.length; k++) { const ex = x - A[k].x, ey = y - A[k].y; if (ex * ex + ey * ey <= VER_R * VER_R) return true; } return false; }

  /* codage compact des gestes : des entiers, 5 bits par caractère (le 6e dit « la suite continue ») ; les écarts sont repliés (0, -1, 1, -2… → 0, 1, 2, 3…) */
  function coder(L) { let s = ''; for (let j = 0; j < L.length; j++) { let n = Math.max(0, Math.floor(L[j])); do { let q = n % 32; n = Math.floor(n / 32); if (n > 0) q += 32; s += B64[q]; } while (n > 0); } return s; }
  function lire(s) { s = String(s || ''); const L = []; let n = 0, m = 1; for (let j = 0; j < s.length; j++) { const v = B64.indexOf(s[j]); if (v < 0 || m > 1e9) return null; n += (v % 32) * m; if (v >= 32) m *= 32; else { L.push(n); n = 0; m = 1; } } return m === 1 ? L : null; }
  const zz = d => d >= 0 ? 2 * d : -2 * d - 1, dz = n => n % 2 ? -(n + 1) / 2 : n / 2;
  /** les gestes d'une partie : [n pas, écart x, écart y, n pas, écart x, écart y, …] (l'endroit visé par le doigt, en pixels) */
  function coderGestes(runs) { const L = []; let px = 180, py = 560; for (const r of runs) { L.push(r[0], zz(r[1] - px), zz(r[2] - py)); px = r[1]; py = r[2]; } return coder(L); }
  function lireGestes(code) { const L = lire(code); if (!L || !L.length || L.length % 3 || L.length > 90000) return null; const R = []; let px = 180, py = 560;
    for (let j = 0; j < L.length; j += 3) { px += dz(L[j + 1]); py += dz(L[j + 2]); if (L[j] < 1 || px < -50 || px > 410 || py < -50 || py > 700) return null; R.push([L[j], px, py]); } return R; }
  /** la trace du fantôme : la position toutes les 0,2 s (en pas de 4 px), en écarts repliés */
  function coderTrace(T) { const L = []; let px = 45, py = 140; for (let j = 0; j < T.length; j += 2) { L.push(zz(T[j] - px), zz(T[j + 1] - py)); px = T[j]; py = T[j + 1]; } return coder(L); }
  function lireTrace(s) { const L = lire(s); if (!L || L.length % 2) return null; const o = []; let px = 45, py = 140; for (let j = 0; j < L.length; j += 2) { px += dz(L[j]); py += dz(L[j + 1]); o.push([px * 4, py * 4]); } return o; }
  /** une partie rejouée depuis ses gestes → { pts, … } ou null si elle est illisible ou continue après sa fin */
  function rejouer(code, maxPas, variante) {
    const R = lireGestes(code); if (!R) return null;
    let tot = 0; for (const r of R) tot += r[0]; if (tot < 1 || tot > maxPas) return null;
    const S = nouvelle({ variante: variante });
    for (const r of R) for (let q = 0; q < r[0]; q++) { if (S.fin) return null; pas(S, r[1], r[2]); S.ev.length = 0; }
    return bilan(S);
  }
  function bilan(S) { return { pts: S.pts, vies: S.vies, fin: S.fin, pas: S.t, duree: S.t * PAS, tourelles: S.tourelles, mines: S.mines, chasseurs: S.chasseurs, frole: S.frole, coque: S.coque, phase: S.phase, tour: S.tour, fant: coderTrace(S.tr) }; }
  return { PAS, F, W, H, VIES, VJ, RJ, RG, CADENCE, INVUL, RETOUR, SOURCES, PTS, XMIN, XMAX, YMIN, YMAX, COQUE, TRACE, VER_R, P, nouvelle, copie, pas, rejouer, bilan, coder, lire, coderGestes, lireGestes, coderTrace, lireTrace,
    cosA, sinA, versA, tri, anneaux, lirePartition };
}
/* MOTEUR-CROISEUR>> */

  const M = vsCrMoteur_(), F = M.F, PAS = M.PAS, VIES = M.VIES;
  /* drapeaux à valider par Théo sur captures (éteints) : 🎭 l'immersion (commandant masqué, respiration lourde, musique qui monte d'une note à chaque blindage)
     et 🪱 l'incursion de la semaine 4 (Dune × la galaxie : des vers géants jaillissent des dunes et avalent les tirs, à partir du 22) ; le serveur a les siens */
  const CR_IMMERSION = false, CR_INCURSION = false, CR_INCURSION_JOUR = 22;
  const IMG_MAX = .25, PAS_IMG = 15, LENT_MSG = "📵 Appareil trop lent : ferme d'autres applis puis reprends.";   // rattrapage : 0,25 s de jeu au plus par image (au-delà : pause)
  const MOIS_K = (() => { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; })();
  const CLE_RECORD = "versus.croiseurMeilleur." + MOIS_K;
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* privé */ } };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const esc2 = t => typeof esc === "function" ? esc(t) : String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const mille = n => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
  const duree = s => s < 60 ? Math.round(s) + " s" : Math.floor(s / 60) + " min " + String(Math.round(s % 60)).padStart(2, "0");
  /* les 6 phases de la partition : nom court (barre du haut) et la bulle qui présente l'arme nouvelle */
  const PHASES = [null,
    { ico: "🔫", nom: "Éventails", bulle: "🔫 Les tourelles tirent en éventail : passe dans le couloir entre les tirs" },
    { ico: "💣", nom: "Bombes", bulle: "💣 Bombes à retardement : sors du cercle avant qu'il soit plein" },
    { ico: "⚡", nom: "Lasers", bulle: "⚡ Lasers : la ligne en pointillés montre où le rayon va balayer" },
    { ico: "✴️", nom: "Mines", bulle: "✴️ Mines : elles dérivent en zigzag ; tire dessus pour les détruire" },
    { ico: "🛩️", nom: "Chasseurs", bulle: "🛩️ Chasseurs ennemis en formation : esquive-les ou abats-les" },
    { ico: "🔥", nom: "Tout à la fois", bulle: "🔥 Tout à la fois : le croiseur sort le grand jeu" }];
  /* 🎭 le commandant masqué (immersion) : une phrase à chaque phase */
  const COMMANDANT = [null, "Un chasseur, seul ? Tourelles, réveillez-vous.", "Il esquive… Larguez les bombes.", "Assez joué. Allumez les rayons.",
    "Semez les mines. Qu'il s'y perde.", "Escadrilles, en formation. Abattez-le.", "Tout ce qui tire, sur lui. Maintenant !"];
  /* 4 blindages (paliers communs) : la couleur du croiseur change pour tout le monde à chaque blindage tombé */
  const COULEURS = [{ coque: "#2B3142", fonce: "#141823", lum: "#FF3B3B" }, { coque: "#3A2F2B", fonce: "#1C1512", lum: "#FF8A2B" }, { coque: "#2F2742", fonce: "#151023", lum: "#C266FF" },
    { coque: "#3A3532", fonce: "#1B1816", lum: "#FFE81F" }, { coque: "#2A2A2E", fonce: "#121214", lum: "#7FE8FF" }];

  /* ---------- les pilotes automatiques (aperçu admin : fantômes inventés ; tests : réglage de la difficulté et « toujours un passage ») ----------
     Un pilote ne voit un danger que « lat » pas après son apparition (0,25 s pour le « parfait »), change de cible au plus tous les « pas » pas
     (0,18 s pour le « parfait ») et, à chaque décision, essaie quelques endroits où poser le doigt : il rejoue en pensée la suite (moteur léger,
     sans rien de neuf) et garde celui qui tient le plus longtemps sans être touché (avec « marge » px de prudence) ; les moins bons visent moins bien
     (bruit), regardent moins loin (h) et se trompent parfois (err). */
  const NIVEAUX = {
    exact: { lat: 0, pas: 6, h: 70, marge: 3, bruit: 0, err: 0 },
    parfait: { lat: 15, pas: 11, h: 66, marge: 3, bruit: 0, err: 0 },
    bon: { lat: 22, pas: 17, h: 48, marge: 0, bruit: 4, err: .03, vue: 104 },
    moyen: { lat: 28, pas: 24, h: 38, marge: 0, bruit: 7, err: .06, vue: 80 },
    debutant: { lat: 32, pas: 28, h: 34, marge: 0, bruit: 8, err: .07, vue: 72 } };
  function alea(s) { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const DX = [0, -28, 28, -60, 60, -100, 100, -160, 160], DY = [0, -45, 45, -100, 60];
  function pilote(niv, graine) {
    const N = typeof niv === "string" ? NIVEAUX[niv] : niv, r = alea(graine || 7), g = () => (r() + r() + r() + r() - 2) * 1.732;
    let cible = [180, 560], prochain = 0;
    function choisir(S) {
      const F = M.F, vu = S.t - N.lat, V = M.copie(S); V.leger = true; V.rj = M.RJ + N.marge * F; V.ev = [];
      const vue2 = N.vue ? N.vue * N.vue * F * F : 0, visible = o => o.n <= vu && (!vue2 || (o.x - S.x) * (o.x - S.x) + (o.y - S.y) * (o.y - S.y) <= vue2); V.b = V.b.filter(visible); V.bo = V.bo.filter(o => o.n <= vu); V.la = V.la.filter(o => o.n <= vu); V.mi = V.mi.filter(visible); V.ch = V.ch.filter(visible);
      const x0 = Math.round(S.x / F), y0 = Math.round(S.y / F), cands = [];
      for (const dx of DX) for (const dy of DY) cands.push([Math.max(14, Math.min(346, x0 + dx)), Math.max(250, Math.min(616, y0 + dy))]);
      cands.push([180, 560], [70, 560], [290, 560], [180, 420]);
      const vivantes = S.tu.filter((o, k) => k < 4 && o.hp > 0).map(o => o.x / F);
      const notes = cands.map(c => {
        const C = M.copie(V), t0 = C.touche; let k = 0;
        for (; k < N.h; k++) { M.pas(C, c[0], c[1]); if (C.touche > t0 || C.fin) break; }
        const loin = Math.abs(c[0] - x0) + Math.abs(c[1] - y0), vise = vivantes.some(x => Math.abs(x - c[0]) < 15) ? 160 : 0;
        return { c, k, s: k * 1000 - loin * 2 + (k >= N.h ? vise - Math.abs(c[0] - 180) * .6 - Math.abs(c[1] - 540) * .4 : 0) };
      }).sort((a, b) => b.s - a.s);
      let ch = notes[0];
      if (N.err && r() < N.err) { const ok = notes.filter(x => x.k >= notes[0].k * .6); ch = ok[Math.floor(r() * ok.length)] || ch; }   // une erreur : un endroit moins bon (jamais un suicide)
      if (!N.bruit) return ch.c;
      // la main tremble un peu (bruit), mais l'œil voit le tir tout près : un geste imprécis qui mène droit dans un tir visible est corrigé (3 essais)
      const tient = c => { const C = M.copie(V), t0 = C.touche; let k = 0; for (; k < N.h; k++) { M.pas(C, c[0], c[1]); if (C.touche > t0 || C.fin) break; } return k; };
      for (let e = 0; e < 3; e++) { const c = [Math.round(ch.c[0] + g() * N.bruit), Math.round(ch.c[1] + g() * N.bruit * .6)]; if (tient(c) >= ch.k) return c; }
      return ch.c;
    }
    const f = S => { if (S.t >= prochain) { prochain = S.t + N.pas; cible = choisir(S); } return cible; };
    return f;
  }
  /** une partie complète simulée (sans dessin) : { pts, duree, gestes (ce que l'appli enverrait), fant, pertes: [instant de chaque vie perdue, s] } */
  function simuler(niv, graine, maxS, variante) {
    const S = M.nouvelle({ variante }), p = pilote(niv, graine), runs = [], pertes = [], causes = []; let cur = null, n = 0;
    while (!S.fin && S.t < (maxS || 600) * 60) {
      const c = p(S); if (cur && c[0] === cur[0] && c[1] === cur[1]) n++; else { if (cur) runs.push([n, cur[0], cur[1]]); cur = c; n = 1; }
      const v = S.vies; M.pas(S, c[0], c[1]); if (S.vies < v) { pertes.push(+(S.t / 60).toFixed(2)); causes.push((S.ev.find(e => /^touche/.test(e)) || "").slice(7)); } S.ev.length = 0;
    }
    if (cur) runs.push([n, cur[0], cur[1]]);
    return Object.assign(M.bilan(S), { gestes: M.coderGestes(runs), pertes, causes });
  }

  /* ---------- les fantômes des amis : leur meilleure partie (une position toutes les 0,2 s, calculée par le serveur), en silhouette pâle ---------- */
  const moiNom = () => { try { return typeof moiVrai === "function" ? moiVrai() : (ETAT && ETAT.moi); } catch (e) { return ""; } };
  let FANT_SRV = [], MON_SRV = null, FANT_T = 0, MON_APERCU = null, FANT_APERCU = null;
  async function chargerFantomes(force) {
    if (window.__CROISEUR_SANS_ENVOI || (!force && Date.now() - FANT_T < 30000)) return; FANT_T = Date.now();
    try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "croiseur", op: "etat", fantomes: 1 }, 15000) : null;
      if (r && r.ok && Array.isArray(r.fantomes)) { FANT_SRV = r.fantomes; MON_SRV = r.monFantome && typeof r.monFantome.f === "string" ? r.monFantome : null; if (JEU && JEU.etat !== "jeu") JEU.amis = amisFantomes(); majChoixFant(); } } catch (e) { /* sans fantômes */ }
  }
  function fantomesApercu() {   // aperçu admin : trois pilotes INVENTÉS, joués par les pilotes automatiques (aucune vraie donnée), 70 s au plus (calcul court)
    if (!FANT_APERCU) FANT_APERCU = [["Pilote A", "bon", 11], ["Pilote B", "moyen", 23], ["Pilote C", "debutant", 5]].map(([nom, niv, g]) => { const s = simuler(niv, g, 70); return { nom, n: s.pts, d: Math.round(s.duree), f: s.fant }; });
    return FANT_APERCU;
  }
  const autresSrc = () => { const moi = moiNom(); return (window.__CROISEUR_SANS_ENVOI ? fantomesApercu() : FANT_SRV).filter(f => f && f.nom && f.nom !== moi && typeof f.f === "string"); };
  function amisFantomes(tous) {
    const prep = f => { const E = f && typeof f.f === "string" && M.lireTrace(f.f); return E && E.length ? { nom: String(f.nom || "toi"), n: +f.n || 0, d: +f.d || E.length * M.TRACE * PAS, E } : null; };
    const mien = prep(window.__CROISEUR_SANS_ENVOI ? MON_APERCU : MON_SRV), autres = autresSrc().map(prep).filter(Boolean);
    return (typeof mjFantomes === "function" ? mjFantomes(mien, autres, f => f.n, tous) : []).map(a => Object.assign(a, { hex: a.moi ? MJ_FANT_COUL.moi : MJ_FANT_COUL.or }));
  }
  function majChoixFant() { const J = JEU, z = J && J.o.querySelector(".cr-intro.on .mj-fant"); if (!z || typeof avFantChoix !== "function") return; try { avFantChoix(z, amisFantomes(true), majChoixFant); J.amis = amisFantomes(); } catch (e) { /* sans choix */ } }
  /** où est le fantôme au pas T : { x, y } en pixels du terrain, a (opacité : il s'efface à la fin de sa partie), ou null */
  function ouEstFantome(A, T) {
    const E = A.E, u = T / M.TRACE, i = Math.floor(u);
    if (i >= E.length - 1) { const k = (T - (E.length - 1) * M.TRACE) * PAS; return k < 1.2 && E.length ? { x: E[E.length - 1][0], y: E[E.length - 1][1], a: 1 - k / 1.2, fin: 1 } : null; }
    const f = u - i, p = E[i], q = E[i + 1]; return { x: p[0] + (q[0] - p[0]) * f, y: p[1] + (q[1] - p[1]) * f, a: 1 };
  }

  /* ---------- les dessins : l'espace du Côté obscur, le croiseur vu d'en dessous, les tirs (tout dessiné une fois puis recopié) ---------- */
  const PALIER = () => { try { const C = window.__CROISEUR_SANS_ENVOI ? window.__CROISEUR_C : (window.MJ || (typeof MJ !== "undefined" ? MJ : null) || {}).courant, s = C && C.etat && C.etat.scene; return clamp(+(s && s.palier) || 0, 0, 4); } catch (e) { return 0; } };
  function toile(w, h, k, f) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); f(x); return c; }
  /** une lueur ronde (cœur blanc, puis la couleur), dessinée une fois par couleur */
  function lueur(J, coul, coeur) { const cle = "l" + coul + (coeur || ""); if (J.lut[cle]) return J.lut[cle];
    return (J.lut[cle] = toile(32, 32, 2, x => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, coeur || "#FFFFFF"); g.addColorStop(.28, coeur || "#FFFFFF"); g.addColorStop(.4, coul); g.addColorStop(.7, coul + "55"); g.addColorStop(1, coul + "00"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); })); }
  /** le fond : nuit violette du Côté obscur, nébuleuse rouge, planète sombre au liseré, et (incursion) la planète de sable et ses dunes */
  function fond(J, inc) {
    return toile(J.W, J.H, J.dpr, x => {
      const W = J.W, H = J.H, g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#03040A"); g.addColorStop(.55, "#0B0716"); g.addColorStop(1, inc ? "#2A1A10" : "#14081A"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const r = alea(61); for (let i = 0; i < 5; i++) { const cx = W * (.1 + r() * .8), cy = H * (.25 + r() * .5), R = W * (.25 + r() * .3), n = x.createRadialGradient(cx, cy, 0, cx, cy, R);
        n.addColorStop(0, i % 2 ? "rgba(150,20,40,.20)" : "rgba(90,30,140,.18)"); n.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = n; x.fillRect(0, 0, W, H); }
      if (!inc) {   // une planète sombre en bas à droite, son liseré rouge
        const R = W * .55, px = W * 1.02, py = H * 1.05; x.fillStyle = "#07060C"; x.beginPath(); x.arc(px, py, R, 0, 6.283); x.fill();
        x.strokeStyle = "rgba(255,70,70,.35)"; x.lineWidth = 3; x.beginPath(); x.arc(px, py, R, 3.3, 4.75); x.stroke(); x.strokeStyle = "rgba(255,120,90,.12)"; x.lineWidth = 9; x.beginPath(); x.arc(px, py, R + 4, 3.35, 4.7); x.stroke();
      } else {   // la planète de sable : l'horizon courbe, les dunes en bas
        const R = W * 2.2, py = H + R - H * .2; const sg = x.createLinearGradient(0, H * .78, 0, H); sg.addColorStop(0, "#C98A4A"); sg.addColorStop(1, "#7A4A22");
        x.fillStyle = sg; x.beginPath(); x.arc(W / 2, py, R, 0, 6.283); x.fill(); x.strokeStyle = "rgba(255,210,150,.5)"; x.lineWidth = 2; x.beginPath(); x.arc(W / 2, py, R, 3.6, 5.8); x.stroke();
        x.strokeStyle = "rgba(90,50,20,.45)"; x.lineWidth = 1.5; for (let k = 0; k < 7; k++) { const y = H * (.84 + k * .025); x.beginPath(); x.moveTo(0, y); for (let i = 0; i <= 8; i++) x.quadraticCurveTo(W * (i + .5) / 8, y - 6 - (k % 3) * 2, W * (i + 1) / 8, y); x.stroke(); }
      }
    });
  }
  /** un champ d'étoiles (une tuile, recopiée en boucle : le chasseur monte vers le croiseur) */
  /** les étoiles d'une couche (0 : lointaines, 1 : proches, en traits) : une liste de petits rectangles, dessinés un à un (moins cher que deux images plein écran) */
  function etoiles(J, k) {
    const r = alea(k ? 913 : 377), L = [];
    for (let i = 0; i < (k ? 40 : 110); i++) { const a = k ? .5 + r() * .5 : .2 + r() * .5, c = (r() < .15 ? "rgba(255,190,190," : "rgba(225,235,255,") + a.toFixed(2) + ")", s = k ? 1.6 + r() * .8 : 1;
      L.push({ c, x: r() * J.W, y: r() * J.H, w: s, h: k ? s * 3 : s }); }
    return L;
  }
  /** le croiseur vu d'en dessous : une coque immense en arc, ses plaques de blindage, ses hublots, ses réacteurs et l'œil du canon ; abîmé à chaque blindage tombé */
  function croiseur(J, pal) {
    const C = COULEURS[pal], s = J.s;
    return toile(440 * s, 300 * s, J.dpr, x => {
      x.scale(s, s); x.translate(40, 170);   // repère du terrain : (0, 0) en haut à gauche du terrain ; la coque descend jusqu'à y = 120
      const bord = [[-40, 70], [0, 92], [60, 106], [120, 114], [180, 120], [240, 114], [300, 106], [360, 92], [400, 70]];
      const coque = () => { x.beginPath(); x.moveTo(-40, -170); x.lineTo(400, -170); for (let i = bord.length - 1; i >= 0; i--) x.lineTo(bord[i][0], bord[i][1]); x.closePath(); };
      const g = x.createLinearGradient(0, -170, 0, 120); g.addColorStop(0, C.fonce); g.addColorStop(.65, C.coque); g.addColorStop(1, C.fonce); x.fillStyle = g; coque(); x.fill();
      x.save(); coque(); x.clip();
      // les plaques de blindage (rangées décalées), une sur trois un peu plus claire
      const r = alea(7 + pal);
      for (let row = 0; row < 12; row++) { const y = -164 + row * 24, dec = row % 2 ? 18 : 0;
        for (let i = -1; i < 12; i++) { const px = -40 + dec + i * 38; x.fillStyle = r() < .3 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.12)"; x.fillRect(px + 1, y + 1, 36, 22);
          x.strokeStyle = "rgba(0,0,0,.45)"; x.lineWidth = 1; x.strokeRect(px + .5, y + .5, 37, 23); } }
      // deux grandes nervures et des rangées de hublots qui luisent
      x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(60, -170, 14, 280); x.fillRect(286, -170, 14, 280);
      for (let row = 0; row < 4; row++) for (let i = 0; i < 40; i++) { if (r() < .35) continue; x.fillStyle = C.lum + (r() < .3 ? "CC" : "55"); x.fillRect(-30 + i * 11, -120 + row * 34, 3, 2); }
      // les dégâts des blindages tombés : fissures (1), trous (2), brûlures (3), la coque fendue (4)
      if (pal >= 1) { x.strokeStyle = "rgba(10,6,4,.85)"; x.lineWidth = 2; for (let i = 0; i < 6 + pal * 3; i++) { let cx = -20 + r() * 400, cy = -40 + r() * 140; x.beginPath(); x.moveTo(cx, cy); for (let k = 0; k < 5; k++) { cx += (r() - .5) * 26; cy += (r() - .3) * 16; x.lineTo(cx, cy); } x.stroke(); } }
      if (pal >= 2) for (let i = 0; i < pal * 2; i++) { const cx = -10 + r() * 380, cy = -30 + r() * 120, R = 7 + r() * 10; x.fillStyle = "#050307"; x.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, rr = R * (.6 + r() * .5); x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill();
        x.strokeStyle = C.lum + "AA"; x.lineWidth = 1.5; x.stroke(); }
      if (pal >= 3) for (let i = 0; i < 8; i++) { const cx = r() * 360, cy = -20 + r() * 120, sg = x.createRadialGradient(cx, cy, 0, cx, cy, 30); sg.addColorStop(0, "rgba(0,0,0,.55)"); sg.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = sg; x.fillRect(cx - 30, cy - 30, 60, 60); }
      if (pal >= 4) { x.strokeStyle = "#7FE8FF"; x.lineWidth = 3; x.beginPath(); x.moveTo(150, -170); x.lineTo(170, -60); x.lineTo(150, 10); x.lineTo(190, 120); x.stroke(); }
      x.restore();
      // le liseré du bas (là où les tirs du chasseur frappent la coque) et les deux réacteurs des côtés
      x.strokeStyle = C.lum + "99"; x.lineWidth = 2.5; x.beginPath(); bord.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
      x.strokeStyle = "rgba(255,255,255,.12)"; x.lineWidth = 1; x.beginPath(); bord.forEach((p, i) => i ? x.lineTo(p[0], p[1] - 4) : x.moveTo(p[0], p[1] - 4)); x.stroke();
      for (const ex of [-6, 366]) { x.fillStyle = C.fonce; x.beginPath(); x.ellipse(ex, 30, 22, 44, 0, 0, 6.283); x.fill(); x.strokeStyle = C.lum + "88"; x.lineWidth = 2; x.stroke(); }
      // l'œil du canon (indestructible) : anneaux sombres autour d'un cœur rougeoyant
      x.fillStyle = C.fonce; x.beginPath(); x.arc(180, 112, 30, 0, 6.283); x.fill(); x.strokeStyle = "rgba(0,0,0,.6)"; x.lineWidth = 4; x.beginPath(); x.arc(180, 112, 22, 0, 6.283); x.stroke();
      x.strokeStyle = C.lum + "66"; x.lineWidth = 1.5; x.beginPath(); x.arc(180, 112, 30, 0, 6.283); x.stroke();
    });
  }
  /** le chasseur du joueur (une flèche argentée aux ailes en flèche, réacteur bleu) ; son cœur blanc = la seule zone qui compte */
  function chasseur(g, X, Y, s, t, alpha, coul) {
    g.save(); g.translate(X, Y); g.scale(s, s); g.globalAlpha = alpha;
    const fant = !!coul;
    if (!fant) { const fl = 6 + Math.sin(t * 40) * 2; g.fillStyle = "rgba(120,220,255,.85)"; g.beginPath(); g.moveTo(-4, 11); g.lineTo(0, 12 + fl); g.lineTo(4, 11); g.fill(); g.fillStyle = "#FFFFFF"; g.beginPath(); g.moveTo(-2, 11); g.lineTo(0, 13 + fl * .5); g.lineTo(2, 11); g.fill(); }
    g.fillStyle = fant ? coul : "#D9E2F2"; g.strokeStyle = fant ? coul : "#5D6B85"; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, -20); g.lineTo(5, -5); g.lineTo(18, 8); g.lineTo(17, 11); g.lineTo(6, 7); g.lineTo(4, 12); g.lineTo(-4, 12); g.lineTo(-6, 7); g.lineTo(-17, 11); g.lineTo(-18, 8); g.lineTo(-5, -5); g.closePath(); g.fill(); if (!fant) g.stroke();
    if (!fant) { g.fillStyle = "#3BB8FF"; g.beginPath(); g.moveTo(0, -13); g.lineTo(2.6, -5); g.lineTo(-2.6, -5); g.fill(); g.fillStyle = "#FF3B3B"; g.fillRect(15, 7, 3, 2); g.fillRect(-18, 7, 3, 2); }
    g.restore();
  }
  /** une tourelle sous la coque : dôme, canon tourné vers le bas, anneaux dorés selon sa solidité (elle revient plus solide) ; détruite : une épave qui fume */
  function tourelle(g, J, o, k, X, Y, s, t, C) {
    if (k === 4) { const p = .6 + .4 * Math.sin(t * 5); g.globalAlpha = p; g.drawImage(lueur(J, C.lum), X - 22 * s, Y - 22 * s, 44 * s, 44 * s); g.globalAlpha = 1; g.fillStyle = "#FFF4E0"; g.beginPath(); g.arc(X, Y, 4 * s, 0, 6.283); g.fill(); return; }
    if (o.hp <= 0) { g.fillStyle = "#1A1416"; g.beginPath(); g.arc(X, Y, 12 * s, 0, 6.283); g.fill(); g.strokeStyle = "rgba(255,140,60,.6)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X - 8 * s, Y - 3 * s); g.lineTo(X + 2 * s, Y + 4 * s); g.lineTo(X + 9 * s, Y - 5 * s); g.stroke();
      const reste = o.mort >= 0 ? clamp(1 - (J.S.t - o.mort) / M.RETOUR, 0, 1) : 0; g.strokeStyle = "rgba(255,200,120,.55)"; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, 16 * s, -1.571, -1.571 + 6.283 * (1 - reste)); g.stroke(); return; }
    g.fillStyle = "#0E1016"; g.fillRect(X - 3 * s, Y, 6 * s, 16 * s);
    const dg = g.createRadialGradient(X - 4 * s, Y - 4 * s, 1, X, Y, 15 * s); dg.addColorStop(0, "#8D96AA"); dg.addColorStop(1, "#2A2F3C"); g.fillStyle = dg; g.beginPath(); g.arc(X, Y, 14 * s, 0, 6.283); g.fill();
    g.strokeStyle = C.lum; g.lineWidth = 1.5; g.beginPath(); g.arc(X, Y, 14 * s, 0, 6.283); g.stroke();
    for (let i = 0; i < Math.min(3, o.niv); i++) { g.strokeStyle = "#F7CF55"; g.lineWidth = 1.4; g.beginPath(); g.arc(X, Y, (17 + i * 3) * s, 0, 6.283); g.stroke(); }
    g.fillStyle = C.lum; g.beginPath(); g.arc(X, Y + 2 * s, 3.2 * s, 0, 6.283); g.fill();
    if (o.hp < o.max) { const w = 26 * s; g.fillStyle = "rgba(0,0,0,.7)"; g.fillRect(X - w / 2, Y - 22 * s, w, 4 * s); g.fillStyle = o.hp / o.max > .4 ? "#7CFFB0" : "#FF6B6B"; g.fillRect(X - w / 2, Y - 22 * s, w * o.hp / o.max, 4 * s); }
  }
  /** une mine qui dérive : boule hérissée, cœur qui pulse ; ses points = les coups qu'il lui reste */
  function mine(g, X, Y, s, t, hp) {
    g.save(); g.translate(X, Y); g.rotate(t * 1.4); g.fillStyle = "#3A1418"; g.strokeStyle = "#FF6A4A"; g.lineWidth = 1.2;
    g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, rr = (i % 2 ? 9 : 14) * s; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke(); g.restore();
    g.fillStyle = "rgba(255,90,60," + (.6 + .4 * Math.sin(t * 8)).toFixed(2) + ")"; g.beginPath(); g.arc(X, Y, 4.5 * s, 0, 6.283); g.fill();
    g.fillStyle = "#FFE0C0"; for (let i = 0; i < hp; i++) g.fillRect(X - (hp * 4 - 2) * s / 2 + i * 4 * s, Y + 17 * s, 2.4 * s, 2.4 * s);
  }
  /** un chasseur ennemi : flèche sombre tournée vers le bas, deux réacteurs rouges */
  function ennemi(g, X, Y, s, vx) {
    g.save(); g.translate(X, Y); g.rotate(-vx / 400); g.scale(s, s);
    g.fillStyle = "#2A1A24"; g.strokeStyle = "#FF4A5A"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 13); g.lineTo(5, 2); g.lineTo(13, -6); g.lineTo(11, -10); g.lineTo(3, -6); g.lineTo(0, -11); g.lineTo(-3, -6); g.lineTo(-11, -10); g.lineTo(-13, -6); g.lineTo(-5, 2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#FF5A4A"; g.fillRect(-6, -12, 3, 3); g.fillRect(3, -12, 3, 3); g.fillStyle = "#FFD0C0"; g.beginPath(); g.arc(0, 2, 2, 0, 6.283); g.fill(); g.restore();
  }

  /* ---------- les sons : synthétisés, discrets (aucune musique de film) ; respiration et musique seulement avec l'immersion ---------- */
  function sonCroiseur() {
    let ac = null; try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); } catch (e) { return null; }
    let bruit = null; try { bruit = ac.createBuffer(1, ac.sampleRate * .6, ac.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { bruit = null; }
    const souffle = (t0, d, f, q, vol, f2) => { if (!bruit) return; try { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + t0; s.buffer = bruit; s.loop = d > .55; b.type = "bandpass"; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.4, d * .35)); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(ac.destination); s.start(t); s.stop(t + d + .05); } catch (e) { /* muet */ } };
    const note = (f1, f2, d, type, vol, t0) => { try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (t0 || 0); o.type = type || "sine"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d + .05); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .08); } catch (e) { /* muet */ } };
    let drone = null, droneG = null, dernierFrole = 0;
    return {
      salve() { note(220, 160, .12, "square", .012); },
      frole() { const n = ac.currentTime; if (n - dernierFrole < .08) return; dernierFrole = n; note(1800, 2400, .06, "sine", .02); },
      touche() { souffle(0, .5, 900, .7, .35, 200); note(180, 60, .5, "sawtooth", .05); },
      tourelle() { souffle(0, .7, 400, .6, .4, 90); note(140, 50, .6, "square", .04); },
      petit() { souffle(0, .2, 1400, 1, .12, 500); },
      boum() { souffle(0, .5, 300, .7, .3, 70); },
      laser() { note(300, 1200, .9, "sawtooth", .018); },
      alarme() { note(660, 660, .16, "square", .025); note(495, 495, .2, "square", .025, .2); },
      respire() { souffle(0, 1.3, 420, 2.2, .10, 300); souffle(1.4, 1.6, 300, 2.2, .08, 520); },   // 🎭 la respiration lourde (deux souffles filtrés)
      musique(pal) { try { if (!drone) { drone = ac.createOscillator(); droneG = ac.createGain(); drone.type = "triangle"; droneG.gain.value = .0001; drone.connect(droneG); droneG.connect(ac.destination); drone.start(); }
        drone.frequency.setTargetAtTime(73.42 * Math.pow(2, [0, 2, 3, 5, 7][clamp(pal, 0, 4)] / 12), ac.currentTime, .3); droneG.gain.setTargetAtTime(.022, ac.currentTime, .5); } catch (e) { /* muet */ } },   // une note de plus par blindage tombé
      silence() { try { if (droneG) droneG.gain.setTargetAtTime(.0001, ac.currentTime, .2); } catch (e) { /* muet */ } },
      pause() { try { ac.suspend(); } catch (e) { } }, reprise() { try { ac.resume(); } catch (e) { } },
      fin() { try { if (drone) drone.stop(); ac.close(); } catch (e) { } }
    };
  }

  /* ---------- le jeu à l'écran ---------- */
  let JEU = null;
  const casque = '<svg class="cr-masque" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3C10 3 6 11 6 20c0 7 3 13 7 16h14c4-3 7-9 7-16C34 11 30 3 20 3Z" fill="#14121A" stroke="#4A4458"/><path d="M10 18h20" stroke="#FF3B3B" stroke-width="3" stroke-linecap="round"/><path d="M15 27h10M15 30h10M15 33h10" stroke="#3A3546" stroke-width="1.5"/></svg>';
  function ouvrirCroiseur() {
    if (JEU) return;
    styleCroiseur(); chargerFantomes();
    const o = document.createElement("div"); o.className = "cr-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "L'assaut du croiseur");
    o.innerHTML = '<canvas class="cr-cv" aria-hidden="true"></canvas>' +
      '<div class="cr-hud"><span class="cr-p" aria-live="polite">💥 0</span><span class="cr-ph">🔫 1/6</span><span class="cr-v" aria-label="Boucliers">❤️❤️❤️</span><button type="button" class="cr-x" aria-label="Fermer">✕</button></div>' +
      '<div class="cr-prog" aria-hidden="true"><i></i>' + [1, 2, 3, 4, 5].map(k => '<b style="left:' + (100 * M.P.L.find(e => e.type === "phase" && e.n === k + 1).t / M.P.fin).toFixed(1) + '%"></b>').join("") + '</div>' +
      '<div class="cr-msg" aria-live="polite"></div><div class="cr-intro"></div><div class="cr-tourne" role="status">📱 Tourne ton téléphone en hauteur</div>';
    document.body.appendChild(o); document.body.classList.add("cr-ouvert");
    const cv = o.querySelector("canvas"), g = cv.getContext("2d", { alpha: false });
    const J = JEU = { o, cv, g, S: null, raf: 0, dernier: 0, acc: 0, W: 1, H: 1, dpr: 1, s: 1, ox: 0, oy: 0, etat: "intro", pause: false, msgT: 0, flash: 0, secousse: 0,
      parts: new Array(90), qual: 1, qn: 0, qs: 0, son: window.CR_SON_OFF || lire("versus.son") === "0" ? null : sonCroiseur(), amis: [], moisDepart: MOIS_K, palier: PALIER(),
      lut: {}, couches: {}, runs: [], cible: [180, 560], voulue: [180, 560], doigt: null, nRun: 0, envoye: false, cout: 0, imm: CR_IMMERSION, inc: false, clav: {} };
    for (let i = 0; i < J.parts.length; i++) J.parts[i] = { x: 0, y: 0, vx: 0, vy: 0, v: 0, c: "#fff", r: 1 };
    try { J.reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduit"); } catch (e) { J.reduit = false; }
    const taille = () => { const r = o.getBoundingClientRect(), memes = r.width === J.W && r.height === J.H; J.dpr = Math.min(1.5, window.devicePixelRatio || 1) * J.qual; J.W = r.width; J.H = r.height; cv.width = Math.round(J.W * J.dpr); cv.height = Math.round(J.H * J.dpr);
      const haut = 92, s = Math.min(J.W / 360, (J.H - haut - 6) / 640); J.ox = (J.W - 360 * s) / 2; J.oy = J.H - 6 - 640 * s; if (Math.abs(s - J.s) > .001) J.lut = {}; J.s = s; if (!memes) J.couches = {}; };   // (la définition qui baisse ne redessine pas le décor : il est juste recopié plus petit)
    taille(); J.taille = taille; addEventListener("resize", taille);
    // le doigt : le chasseur suit son MOUVEMENT (posé n'importe où, il ne cache jamais le chasseur)
    J.bas = e => { if (e.target.closest("button, .cr-intro, .cr-msg.fin, details")) return; if (J.etat !== "jeu") return; e.preventDefault(); repartir(J);
      J.doigt = { id: e.pointerId, fx: e.clientX, fy: e.clientY, bx: J.voulue[0], by: J.voulue[1] }; try { o.setPointerCapture(e.pointerId); } catch (x) { /* */ } };
    J.bouge = e => { const d = J.doigt; if (!d || d.id !== e.pointerId || J.etat !== "jeu") return; e.preventDefault();
      const vx = d.bx + (e.clientX - d.fx) / J.s, vy = d.by + (e.clientY - d.fy) / J.s, cx = clamp(vx, 14, 346), cy = clamp(vy, 250, 616);
      if (cx !== vx) d.bx += cx - vx; if (cy !== vy) d.by += cy - vy;   // au bord, le doigt ne « s'enfonce » pas : il repart tout de suite dans l'autre sens
      J.voulue = [Math.round(cx), Math.round(cy)]; };
    J.haut = e => { if (J.doigt && (!e || e.pointerId === J.doigt.id)) J.doigt = null; };
    o.addEventListener("pointerdown", J.bas); o.addEventListener("pointermove", J.bouge); addEventListener("pointerup", J.haut); addEventListener("pointercancel", J.haut);
    J.clavier = e => { if (e.key === "Escape" && e.type === "keydown") { fermerCroiseur(); return; }
      const k = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1 }[e.key]; if (k && J.etat === "jeu") { e.preventDefault(); J.clav[e.key] = e.type === "keydown"; if (e.type === "keydown") repartir(J); } };
    document.addEventListener("keydown", J.clavier); document.addEventListener("keyup", J.clavier);
    J.visib = () => { if (document.visibilityState === "hidden") { if (J.etat === "jeu") pauseCr(J); J.doigt = null; if (J.son) J.son.pause(); } else if (J.son) J.son.reprise(); }; document.addEventListener("visibilitychange", J.visib);
    o.querySelector(".cr-x").addEventListener("click", () => fermerCroiseur());
    intro();
    J.raf = requestAnimationFrame(boucle);
  }
  function intro() {
    const J = JEU, C = (window.MJ && MJ.courant && MJ.courant.type === "croiseur" && MJ.courant) || window.__CROISEUR_C || null, K = (C && C.contenu) || {}, ap = !!window.__CROISEUR_SANS_ENVOI;
    const rec = +lire(CLE_RECORD) || 0, el = J.o.querySelector(".cr-intro"), pal = PALIER();
    el.innerHTML = '<div class="cr-carte"><b class="cr-titre">' + esc2((K.ico || "🚀") + " " + (K.titre || "")) + "</b>" + (K.accroche ? "<p>" + esc2(K.accroche) + "</p>" : "") +
      '<p class="cr-geste">👆 Glisse le doigt n\'importe où : ton chasseur suit ton geste et tire tout seul.</p>' +
      '<p class="cr-base">⚪ Seul le petit cœur blanc du chasseur compte : les tirs peuvent frôler les ailes (✨ +2 par frôlé).</p>' +
      '<p class="cr-base">💥 Chaque tir qui touche rapporte 1 point ; une tourelle détruite +25 (elle revient, plus solide).</p>' +
      '<p class="cr-base">❤️ 3 boucliers. Une nouvelle arme toutes les 22 secondes, puis tout à la fois. La partie est la même pour tous : apprends-la !</p>' +
      (pal ? '<p class="cr-pal">🛡️ ' + (pal >= 4 ? "Le croiseur est tombé : bravo à tous ! Il revient pour l'honneur." : pal + " blindage" + (pal > 1 ? "s" : "") + " sur 4 déjà tombé" + (pal > 1 ? "s" : "") + " : le croiseur a changé de couleur.") + "</p>" : "") +
      (K.regle && K.regle.length ? "<details class=\"cr-plus\"><summary>La règle complète</summary><ul>" + K.regle.map(l => "<li>" + esc2(l) + "</li>").join("") + "</ul></details>" : "") +
      (ap ? '<div class="cr-essais"><small>🧪 Aperçu (à valider) :</small><label><input type="checkbox" data-cr-imm' + (J.imm ? " checked" : "") + '> 🎭 commandant masqué</label><label><input type="checkbox" data-cr-inc' + (J.inc ? " checked" : "") + '> 🪱 vers des sables</label></div>' : "") +
      '<div class="avj-fant mj-fant" hidden></div>' +
      '<small>' + (rec ? "🏆 Ton record du mois : " + mille(rec) + " point" + (rec > 1 ? "s" : "") : "Première partie du mois") + (ap ? " · aperçu : rien n'est envoyé" : "") + "</small>" +
      '<button type="button" class="cr-go">🚀 Décoller</button></div>';
    el.classList.add("on"); J.etat = "intro"; majChoixFant();
    const ci = el.querySelector("[data-cr-imm]"), cn = el.querySelector("[data-cr-inc]");
    if (ci) ci.addEventListener("change", () => { J.imm = ci.checked; }); if (cn) cn.addEventListener("change", () => { J.inc = cn.checked; J.couches = {}; });
    el.querySelector(".cr-go").addEventListener("click", () => { el.classList.remove("on"); demarrer(); });
  }
  function moisCourant() { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; }
  /** l'incursion de la semaine 4 : seulement si le drapeau est allumé et à partir du 22 (ou essayée dans l'aperçu admin) */
  function variante(J) { if (window.__CROISEUR_SANS_ENVOI) return J.inc ? 1 : 0; try { return CR_INCURSION && new Date().getDate() >= CR_INCURSION_JOUR ? 1 : 0; } catch (e) { return 0; } }
  function demarrer() {
    const J = JEU; J.palier = PALIER(); J.couches = {}; J.var = variante(J); J.S = M.nouvelle({ variante: J.var }); J.etat = "jeu"; J.acc = 0; J.dernier = 0; J.gR = J.gJ = 0; J.pause = false; J.attendDoigt = false; J.o.classList.remove("en-pause");
    J.moisDepart = moisCourant(); J.S.mois = J.moisDepart; J.amis = amisFantomes(); J.envoye = false; J.runs = []; J.nRun = 0; J.cible = [180, 560]; J.voulue = [180, 560]; J.doigt = null; J.test = false; J.vus = {}; J.flash = 0; J.secousse = 0;
    for (const p of J.parts) p.v = 0;
    maj(true);   // la première bulle (le geste + la 1re arme) vient avec la phase 1, au premier pas
    if (J.son && J.imm) J.son.musique(J.palier);
    if (!window.__CROISEUR_SANS_ENVOI) { const S = J.S;   // le jeton de départ : le serveur note SON heure maintenant (une partie sans départ noté, ou envoyée trop vite, ne compte pas)
      S.depart = (async () => { try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "croiseur", op: "debut", variante: J.var }, 15000) : null; return r && r.ok && r.jeton ? { ok: true, jeton: r.jeton } : { ok: false, message: r && r.erreur !== "reseau" && r.message || "" }; } catch (e) { return { ok: false, message: "" }; } })();
      S.depart.then(d => { if (!d.ok && JEU === J && J.S === S && J.etat === "jeu") message("⚠️ " + (d.message ? esc2(d.message) + " Cette partie se joue, mais elle ne comptera pas." : "Le départ n'a pas pu être noté (pas de réseau ?) : cette partie se joue, mais elle ne comptera pas."), 4); }); }
  }
  function codeGestes(J) { return M.coderGestes(J.runs.concat(J.nRun ? [[J.nRun, J.cible[0], J.cible[1]]] : [])); }
  function fermerCroiseur() {
    const J = JEU; if (!J) { window.__CROISEUR_SANS_ENVOI = false; return; }
    if (J.etat === "jeu" && J.S && J.S.t > 60 && !J.S.fin && !J.envoye && !J.test) {   // partie arrêtée en cours : elle compte telle quelle (record local et serveur)
      const S = J.S, n = S.pts, ancien = +lire(CLE_RECORD) || 0; if (n > ancien) ecrire(CLE_RECORD, String(n));
      try { if (typeof toast === "function") toast("🏁 Partie arrêtée : tes " + mille(n) + " point" + (n > 1 ? "s" : "") + " comptent"); } catch (e) { /* hors appli */ }
      envoyer(S, codeGestes(J)); }
    window.__CROISEUR_SANS_ENVOI = false; cancelAnimationFrame(J.raf);
    removeEventListener("resize", J.taille); removeEventListener("pointerup", J.haut); removeEventListener("pointercancel", J.haut);
    document.removeEventListener("keydown", J.clavier); document.removeEventListener("keyup", J.clavier); document.removeEventListener("visibilitychange", J.visib);
    if (J.son) J.son.fin(); J.o.remove(); document.body.classList.remove("cr-ouvert"); JEU = null;
  }
  function message(html, duree, fin) { const J = JEU; if (!J) return; const m = J.o.querySelector(".cr-msg"); m.className = "cr-msg" + (html ? " on" : "") + (fin ? " fin" : ""); m.innerHTML = "<span>" + html + "</span>"; J.msgT = duree || 1.4; }
  function boucle(now) {
    const J = JEU; if (!J) return; const t0 = performance.now();
    if (!J.dernier) J.grace = 6; else if (J.grace > 0) J.grace--;   // 6 images de grâce après un départ ou une reprise
    const brut = J.dernier ? (now - J.dernier) / 1000 : 1 / 60, dt = Math.min(IMG_MAX, brut); J.dernier = now;
    if (J.msgT > 0 && J.msgT < 90 && (J.msgT -= dt) <= 0) J.o.querySelector(".cr-msg").classList.remove("on");
    const tourne = J.tourneQ || (J.tourneQ = (() => { try { return matchMedia("(orientation: landscape) and (pointer: coarse) and (max-height: 560px)"); } catch (e) { return { matches: false }; } })());
    if (J.etat === "jeu" && !J.pause && !tourne.matches && brut > IMG_MAX && !(J.grace > 0)) pauseCr(J);   // l'appareil a figé plus de 0,25 s : pause (jamais de jeu au ralenti)
    else if (J.etat === "jeu" && !J.pause && !tourne.matches) {
      J.acc += dt; let n = 0; const S = J.S;
      if (J.clav.ArrowLeft || J.clav.ArrowRight || J.clav.ArrowUp || J.clav.ArrowDown) { const v = 420 * dt; J.voulue = [Math.round(clamp(J.voulue[0] + ((J.clav.ArrowRight ? v : 0) - (J.clav.ArrowLeft ? v : 0)), 14, 346)), Math.round(clamp(J.voulue[1] + ((J.clav.ArrowDown ? v : 0) - (J.clav.ArrowUp ? v : 0)), 250, 616))]; }
      // le temps n'est jamais jeté : jusqu'à 0,25 s de pas fixes rattrapés par image ; la cible du doigt n'est relue qu'un pas sur deux (le serveur rejoue les mêmes pas)
      while (J.acc >= PAS && n < PAS_IMG) {
        if (J.auto) J.voulue = J.auto(S);
        if (S.t % 2 === 0 || J.auto) { const c = J.voulue; if (c[0] !== J.cible[0] || c[1] !== J.cible[1]) { if (J.nRun) J.runs.push([J.nRun, J.cible[0], J.cible[1]]); J.cible = [c[0], c[1]]; J.nRun = 0; } }
        J.nRun++; M.pas(S, J.cible[0], J.cible[1]); J.acc -= PAS; n++; lireEv(J, S);
        if (S.fin) { finir(); break; } }
      if (J.etat === "jeu" && !J.sansGarde && tropLent(J, brut, n * PAS)) pauseCr(J, LENT_MSG);   // (sansGarde : seulement sous un pilote automatique de test, qui calcule beaucoup)
      maj();
      J.qn++; J.qs += dt; if (J.qn >= 60) { if (J.qs / J.qn > 1 / 40 && J.qual > .56) { J.qual = Math.max(.55, J.qual - .15); J.taille(); } J.qn = 0; J.qs = 0; }   // définition adaptative
    }
    particules(J, dt); if (J.flash > 0) J.flash -= dt * 2.5; if (J.secousse > 0) J.secousse -= dt * 3;
    dessiner(J, now / 1000, dt);
    const c = performance.now() - t0; J.cout = J.cout ? J.cout * .95 + c * .05 : c;
    J.raf = requestAnimationFrame(boucle);
  }
  /** la garde : si le jeu avance de moins de 85 % du temps réel pendant 3 s, l'appareil est trop lent : pause */
  function tropLent(J, reel, jeu) { J.gR = (J.gR || 0) + reel; J.gJ = (J.gJ || 0) + jeu; if (J.gR < 3) return false; const lent = J.gJ < .85 * J.gR; J.gR = J.gJ = 0; return lent; }
  function pauseCr(J, pourquoi) {
    J.pause = true; J.attendDoigt = false; J.doigt = null; J.o.classList.add("en-pause");
    message("⏸ " + (pourquoi || "En pause") + '<small><button type="button" class="cr-rep">▶ Reprendre</button></small>', 999, true);
    const b = J.o.querySelector(".cr-rep"); if (b) b.addEventListener("click", () => { J.o.classList.remove("en-pause"); J.attendDoigt = true; message("👆 Pose le doigt pour repartir", 999); });
  }
  function repartir(J) { if (!J.attendDoigt) return; J.attendDoigt = false; J.pause = false; J.dernier = 0; J.acc = 0; J.gR = J.gJ = 0; message("", 0); }
  function vibrer(p) { try { if (window.SONS && SONS.vibrer) SONS.vibrer(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* sans vibreur */ } }
  /** des éclats (en pixels du terrain) */
  function eclats(J, x, y, c, n, v) { if (J.reduit) n = Math.min(n, 5); for (let i = 0; i < n; i++) { const p = J.parts.find(q => q.v <= 0) || J.parts[i % J.parts.length], a = Math.random() * 6.283, sp = (v || 120) * (.3 + Math.random());
    p.x = x; p.y = y; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp; p.v = .6 + Math.random() * .5; p.c = c; p.r = 1 + Math.random() * 1.8; } }
  function particules(J, dt) { for (let i = 0; i < J.parts.length; i++) { const p = J.parts[i]; if (p.v <= 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .96; p.vy *= .96; p.v -= dt * 1.4; } }
  function lireEv(J, S) {
    const E = S.ev, C = COULEURS[J.palier];
    for (let i = 0; i < E.length; i++) {
      const k = E[i];
      if (k === "phase") { const P = PHASES[S.phase]; if (!P) continue; if (S.phase > 1 && J.son) J.son.alarme();
        if (J.imm && COMMANDANT[S.phase]) { message('<span class="cr-cmd">' + casque + "<em>« " + esc2(COMMANDANT[S.phase]) + " »</em></span>" + esc2(P.bulle), 3.4); if (J.son) J.son.respire(); }
        else if (S.phase === 1) message("👆 Glisse le doigt pour piloter : ton chasseur tire tout seul<small>" + esc2(P.bulle) + "</small>", 3.4);
        else message(esc2(P.bulle), 2.8);
        maj(true); }
      else if (k === "surcharge") { message("⚠️ Surcharge " + S.tour + " : le croiseur tire de plus en plus vite !", 2.4); if (J.son) J.son.alarme(); maj(true); }
      else if (k.indexOf("touche") === 0) { if (J.son) J.son.touche(); vibrer([60, 40, 90]); if (!J.reduit) { J.flash = 1; J.secousse = 1; } eclats(J, S.x / F, S.y / F, "#7FE8FF", 16, 160);
        const cause = k.slice(7); message((cause === "bombe" ? "💣 La bombe t'a eu" : cause === "laser" ? "⚡ Le laser t'a touché" : cause === "mine" ? "✴️ Une mine t'a touché" : cause === "chasseur" ? "🛩️ Un chasseur t'a percuté" : cause === "tir" ? "🔴 Un tir t'a touché" : "💥 Touché") + " · −1 ❤️" + (S.vies === 1 ? " · dernier bouclier !" : ""), 1.6); maj(true); }
      else if (k === "frole") { if (J.son) J.son.frole(); eclats(J, S.x / F, S.y / F - 4, "#FFF6B0", 3, 60); }
      else if (k.indexOf("tourelle:") === 0) { const o = S.tu[+k.slice(9)]; if (J.son) J.son.tourelle(); vibrer(30); eclats(J, o.x / F, o.y / F, C.lum, 26, 200); eclats(J, o.x / F, o.y / F, "#FFE6B0", 12, 120); if (!J.reduit) J.secousse = .6;
        if (!J.vus.tourelle) { J.vus.tourelle = 1; message("🎯 Tourelle détruite ! +25 · elle reviendra plus solide", 1.8); } }
      else if (k.indexOf("retour:") === 0) { const o = S.tu[+k.slice(7)]; eclats(J, o.x / F, o.y / F, "#F7CF55", 10, 90); }
      else if (k === "mine-x" || k === "chasseur-x") { if (J.son) J.son.petit(); }
      else if (k === "boum") { if (J.son) J.son.boum(); }
      else if (k === "laser") { if (J.son) J.son.laser(); }
      else if (k === "salve") { if (J.son && Math.random() < .5) J.son.salve(); }
      else if (k === "fin") { if (J.son) J.son.silence(); eclats(J, S.x / F, S.y / F, "#FFB070", 30, 220); }
    }
    E.length = 0;
  }
  let HUD_K = "";
  function maj(force) {
    const J = JEU, S = J.S; if (!S) return;
    const k = S.pts + "|" + S.vies + "|" + S.phase + "|" + S.tour + "|" + Math.floor(S.t / 30); if (k === HUD_K && !force) return; HUD_K = k;
    const q = s => J.o.querySelector(s), P = PHASES[S.phase] || PHASES[1];
    q(".cr-p").textContent = "💥 " + mille(S.pts); q(".cr-v").textContent = "❤️".repeat(Math.max(0, S.vies)) + "🤍".repeat(Math.max(0, VIES - Math.max(0, S.vies)));
    q(".cr-ph").textContent = S.tour ? "⚠️ Surcharge " + S.tour : P.ico + " " + Math.max(1, S.phase) + "/6";
    q(".cr-prog i").style.transform = "scaleX(" + Math.min(1, S.t / M.P.fin).toFixed(3) + ")"; J.o.querySelector(".cr-prog").classList.toggle("sur", S.tour > 0);
  }
  function finir() {
    const J = JEU, S = J.S; J.etat = "fin"; J.doigt = null; if (J.son) J.son.silence();
    const n = S.pts, ancien = +lire(CLE_RECORD) || 0, record = n > ancien; if (record && !J.test) ecrire(CLE_RECORD, String(n));
    const passe = autresSrc().filter(a => +a.n < n).map(a => a.nom), apercu = !!window.__CROISEUR_SANS_ENVOI;
    if (apercu && !J.test && n > 0 && (!MON_APERCU || n > MON_APERCU.n)) MON_APERCU = { n, d: Math.round(S.t * PAS), f: M.coderTrace(S.tr) };   // aperçu : « mon record » le temps de l'aperçu (jamais gardé)
    const ph = S.tour ? "surcharge " + S.tour : "phase " + Math.max(1, S.phase) + " sur 6";
    message('<span class="cr-k">' + (S.fin ? "❤️ Plus de boucliers" : "🏁 Partie arrêtée") + '</span><b class="cr-n">💥 ' + mille(n) + "</b><span>point" + (n > 1 ? "s" : "") + " · ⏱ " + duree(S.t * PAS) + " · " + ph + "</span>" +
      "<span>🎯 " + S.tourelles + " tourelle" + (S.tourelles > 1 ? "s" : "") + " · ✨ " + S.frole + " frôlé" + (S.frole > 1 ? "s" : "") + (S.chasseurs ? " · 🛩️ " + S.chasseurs : "") + (S.mines ? " · ✴️ " + S.mines : "") + "</span>" +
      "<span>" + (record ? (ancien ? "🏆 Nouveau record ! (avant : " + mille(ancien) + ")" : "🏁 Ta première partie") : "Record du mois : " + mille(ancien) + " points") + "</span>" +
      (passe.length ? "<small>🚀 Tu passes devant " + passe.map(esc2).join(", ") + "</small>" : "") +
      '<small class="cr-env">' + (apercu ? "Aperçu : cette partie n'est envoyée nulle part." : "⏳ Envoi de ta partie…") + "</small>" +
      '<span class="cr-bts"><button type="button" class="cr-rejouer">↻ Rejouer</button><button type="button" class="cr-fermer">Fermer</button></span>', 999, true);
    J.o.querySelector(".cr-rejouer").addEventListener("click", () => { message("", 0); demarrer(); });
    J.o.querySelector(".cr-fermer").addEventListener("click", () => fermerCroiseur());
    if (!J.test) envoyer(S, codeGestes(J));
  }
  async function envoyer(S, gestes) {
    const J = JEU; if (J) J.envoye = true;
    if (window.__CROISEUR_SANS_ENVOI || S.t < 60) return;   // aperçu admin : la partie ne part jamais au serveur
    const el = () => JEU && JEU.S === S ? document.querySelector(".cr-msg.fin .cr-env") : null;
    const dire = txt => { const e0 = el(); if (e0) e0.textContent = txt; else if (JEU && JEU.etat === "jeu") message("Partie précédente : " + esc2(txt), 3.5); else { try { if (typeof toast === "function") toast("Partie précédente : " + txt); } catch (x) { /* hors appli */ } } };
    const d = S.depart ? await S.depart : null;
    if (!d || !d.ok) { dire("⚠️ " + (d && d.message ? d.message + " Elle ne compte pas." : "Le départ de cette partie n'a pas été noté (pas de réseau) : elle ne compte pas. Rejoue avec du réseau.")); return; }
    let r = null;
    try { r = typeof posterAdmin === "function" ? await posterAdmin({ action: "croiseur", op: "partie", points: S.pts, mois: S.mois || MOIS_K, jeton: d.jeton, gestes, variante: S.var, app: typeof appareilJeu === "function" ? appareilJeu() : "" }, 25000) : null; } catch (e) { r = null; }
    if (r && r.ok) { if (r.record) chargerFantomes(true);
      dire("✅ " + (r.message || "Partie enregistrée.") + (typeof r.total === "number" && Array.isArray(r.paliers) ? " · coque : " + mille(r.total) + " / " + mille(r.paliers[r.paliers.length - 1]) : "") + (r.manque ? " · " + r.manque : "") + (r.mesEssais > 0 ? " · ✋ " + (typeof texteEssais === "function" ? texteEssais(r.mesEssais) : r.mesEssais + " essais") + " ce mois-ci" : ""));
      FANT_T = 0; try { if (typeof chargerMJ === "function") chargerMJ(true); } catch (x) { /* plus tard */ } }
    else dire("⚠️ " + (r && r.erreur === "reseau" ? "Pas de réseau : cette partie n'est pas partie. Rejoue quand le réseau revient." : (r && r.message) || "Le serveur n'a pas reçu cette partie : rejoue."));
  }

  /* ---------- le dessin d'une image ---------- */
  function couche(J, cle, f) { let c = J.couches[cle]; if (!c) c = J.couches[cle] = f(); return c; }
  function dessiner(J, ts, dt) {
    const g = J.g, S = J.S, dpr = J.dpr, W = J.W, H = J.H, s = J.s, pal = J.palier, C = COULEURS[pal], inc = S ? S.var : J.inc;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sh = J.secousse > 0 && !J.reduit ? J.secousse * 5 : 0, ox = J.ox + (sh ? (Math.random() - .5) * sh : 0), oy = J.oy + (sh ? (Math.random() - .5) * sh : 0);
    const X = x => ox + x * s, Y = y => oy + y * s, T = S ? S.t : ts * 60, t = T * PAS;
    g.drawImage(couche(J, "fond" + (inc ? 1 : 0), () => fond(J, inc)), 0, 0, W, H);
    // les étoiles défilent (deux vitesses) : on fonce vers le croiseur
    for (const [k, v] of [[0, 18], [1, 70]]) { const E = couche(J, "et" + k, () => etoiles(J, k)), off = ((J.reduit ? 0 : t * v) % H + H) % H;
      for (let i = 0; i < E.length; i++) { const e = E[i]; let y = e.y + off; if (y >= H) y -= H; g.fillStyle = e.c; g.fillRect(e.x, y, e.w, e.h); } }
    // le croiseur
    const CR = couche(J, "cr" + pal, () => croiseur(J, pal)); g.drawImage(CR, ox - 40 * s, oy - 170 * s, 440 * s, 300 * s);
    // ses lumières qui clignotent et, aux derniers blindages, ses incendies
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 6; i++) { const a = .3 + .7 * Math.max(0, Math.sin(ts * 2.2 + i * 1.7)); g.globalAlpha = a; const lx = [-10, 70, 150, 210, 290, 370][i], ly = 60 + (i % 2) * 20; g.drawImage(lueur(J, C.lum), X(lx) - 8 * s, Y(ly) - 8 * s, 16 * s, 16 * s); }
    if (pal >= 3) for (let i = 0; i < 5; i++) { g.globalAlpha = .5 + .5 * Math.random(); const fx = [40, 120, 200, 260, 330][i], fy = [40, 80, 30, 90, 60][i]; g.drawImage(lueur(J, "#FF7A1A", "#FFE6A0"), X(fx) - 10 * s, Y(fy) - 12 * s, 20 * s, 24 * s); }
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    if (!S) return;
    // les tourelles et le canon
    for (let k = 0; k < 5; k++) { const o = S.tu[k]; tourelle(g, J, o, k, X(o.x / F), Y(o.y / F), s, ts, C); }
    // 🪱 les vers des sables (incursion)
    if (S.var) for (const o of S.ve) { const A = M.anneaux(S, o); for (let j = A.length - 1; j >= 0; j--) { const a = A[j], R = M.VER_R / F * (j === 0 ? 1.15 : 1 - j * .025);
        g.fillStyle = j % 2 ? "#B9864A" : "#A8743C"; g.beginPath(); g.arc(X(a.x / F), Y(a.y / F), R * s, 0, 6.283); g.fill(); g.strokeStyle = "rgba(70,40,15,.6)"; g.lineWidth = 2; g.stroke();
        if (j === 0) { g.fillStyle = "#3A1A0A"; g.beginPath(); g.arc(X(a.x / F), Y(a.y / F), R * .62 * s, 0, 6.283); g.fill(); g.strokeStyle = "#F2E2C0"; g.lineWidth = 1.4; g.setLineDash([2 * s, 3 * s]); g.beginPath(); g.arc(X(a.x / F), Y(a.y / F), R * .55 * s, 0, 6.283); g.stroke(); g.setLineDash([]); } } }
    // les lasers : la ligne d'avertissement (pointillés + la zone balayée), puis le rayon
    for (const o of S.la) {
      const p = T < o.ta ? o.a : T > o.tf ? o.b : o.a + (o.b - o.a) * (T - o.ta) / Math.max(1, o.tf - o.ta), w = o.w / F * s;
      if (T < o.ta) { const u = (T - o.n) / Math.max(1, o.ta - o.n), cl = "rgba(255,80,80," + (.45 + .4 * Math.abs(Math.sin(ts * 9))).toFixed(2) + ")";
        g.fillStyle = "rgba(255,60,60,.10)"; g.strokeStyle = cl; g.lineWidth = 2; g.setLineDash([8 * s, 6 * s]);
        if (!o.h) { const a = Math.min(o.a, o.b) / F, b = Math.max(o.a, o.b) / F; g.fillRect(X(a) - w / 2, Y(130), (b - a) * s + w, 510 * s); g.beginPath(); g.moveTo(X(o.a / F), Y(130)); g.lineTo(X(o.a / F), Y(640)); g.stroke();
          const dir = o.b > o.a ? 1 : -1, ym = Y(380); g.setLineDash([]); g.beginPath(); g.moveTo(X(o.a / F) + dir * 10 * s, ym); g.lineTo(X(o.a / F) + dir * 34 * s, ym); g.lineTo(X(o.a / F) + dir * 26 * s, ym - 7 * s); g.moveTo(X(o.a / F) + dir * 34 * s, ym); g.lineTo(X(o.a / F) + dir * 26 * s, ym + 7 * s); g.stroke(); }
        else { const gx1 = (o.g - o.gw / 2) / F, gx2 = (o.g + o.gw / 2) / F; g.fillRect(X(0), Y(o.a / F) - w / 2, gx1 * s, (o.b - o.a) / F * s + w); g.fillRect(X(gx2), Y(o.a / F) - w / 2, (360 - gx2) * s, (o.b - o.a) / F * s + w);
          g.beginPath(); g.moveTo(X(0), Y(o.a / F)); g.lineTo(X(gx1), Y(o.a / F)); g.moveTo(X(gx2), Y(o.a / F)); g.lineTo(X(360), Y(o.a / F)); g.stroke(); g.setLineDash([]);
          g.strokeStyle = "#7CFFB0"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(gx1), Y(o.a / F) - 10 * s); g.lineTo(X(gx1), Y(640)); g.moveTo(X(gx2), Y(o.a / F) - 10 * s); g.lineTo(X(gx2), Y(640)); g.stroke(); }
        g.setLineDash([]); g.globalAlpha = 1; continue; }
      if (T > o.tf) continue;
      g.globalCompositeOperation = "lighter";
      if (!o.h) { const x = X(p / F); g.fillStyle = C.lum + "55"; g.fillRect(x - w, Y(120), w * 2, 520 * s); g.fillStyle = C.lum; g.fillRect(x - w / 2, Y(120), w, 520 * s); g.fillStyle = "#FFFFFF"; g.fillRect(x - w / 6, Y(120), w / 3, 520 * s); }
      else { const y = Y(p / F), gx1 = X((o.g - o.gw / 2) / F), gx2 = X((o.g + o.gw / 2) / F);
        for (const [a, b] of [[X(0), gx1], [gx2, X(360)]]) { g.fillStyle = C.lum + "55"; g.fillRect(a, y - w, b - a, w * 2); g.fillStyle = C.lum; g.fillRect(a, y - w / 2, b - a, w); g.fillStyle = "#FFFFFF"; g.fillRect(a, y - w / 6, b - a, w / 3); } }
      g.globalCompositeOperation = "source-over";
    }
    // les bombes : le cercle se remplit, puis explose
    for (const o of S.bo) { const x = X(o.x / F), y = Y(o.y / F), R = o.R / F * s;
      if (T < o.te) { const u = clamp((T - o.n) / Math.max(1, o.te - o.n), 0, 1); g.fillStyle = "rgba(255,60,60," + (.10 + .22 * u).toFixed(2) + ")"; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R, -1.571, -1.571 + 6.283 * u); g.closePath(); g.fill();
        g.strokeStyle = "rgba(255,90,90,.9)"; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, R, 0, 6.283); g.stroke(); g.fillStyle = "#2A0C10"; g.beginPath(); g.arc(x, y, 7 * s, 0, 6.283); g.fill();
        g.fillStyle = Math.sin(ts * (8 + 20 * u)) > 0 ? "#FF4040" : "#5A1010"; g.beginPath(); g.arc(x, y, 3 * s, 0, 6.283); g.fill(); }
      else { const u = (T - o.te) / 24; g.globalCompositeOperation = "lighter"; g.globalAlpha = Math.max(0, 1 - u); g.fillStyle = "rgba(255,170,80,.55)"; g.beginPath(); g.arc(x, y, R * (.8 + u * .3), 0, 6.283); g.fill();
        g.strokeStyle = "#FFF0C0"; g.lineWidth = 4; g.stroke(); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; } }
    // les mines et les chasseurs ennemis
    for (const o of S.mi) mine(g, X(o.x / F), Y(o.y / F), s, ts, o.hp);
    for (const o of S.ch) ennemi(g, X(o.x / F), Y(o.y / F), s, o.vx);
    // les tirs ennemis (lueurs recopiées) puis ceux du chasseur
    g.globalCompositeOperation = "lighter";
    const L5 = lueur(J, "#FF4A3A", "#FFF2E0");
    for (const b of S.b) { const r = b.r / F * s * 2.1; g.drawImage(L5, X(b.x / F) - r, Y(b.y / F) - r, 2 * r, 2 * r); }
    g.fillStyle = "#7FE8FF"; for (const p of S.p) g.fillRect(X(p.x / F) - 1.5 * s, Y(p.y / F) - 7 * s, 3 * s, 12 * s);
    g.globalCompositeOperation = "source-over";
    // les fantômes des amis
    // (leur nom sous la silhouette, ou au-dessus près du bas de l'écran ; deux silhouettes proches : un nom dessous, l'autre dessus, jamais l'un sur l'autre)
    const vus = [];
    for (const A of J.amis) { const P = ouEstFantome(A, T); if (!P) continue; chasseur(g, X(P.x), Y(P.y), s, ts, .34 * P.a, A.hex);
      let haut = P.y > 585; if (vus.some(q => Math.abs(q.x - P.x) < 70 && Math.abs(q.y - P.y) < 40 && q.haut === haut)) haut = !haut; vus.push({ x: P.x, y: P.y, haut });
      g.font = "700 " + Math.round(10 * s + 1) + "px system-ui,sans-serif"; g.textAlign = "center"; g.fillStyle = "rgba(233,228,255," + (.7 * P.a).toFixed(2) + ")"; g.fillText((A.lab || A.nom) + (P.fin ? " 💥" : ""), X(P.x), Y(P.y) + (haut ? -22 : 30) * s); }
    // le chasseur du joueur (il clignote quand il vient d'être touché) et son cœur blanc : la seule zone qui compte
    if (!S.fin) { const a = S.inv > 0 && Math.floor(T / 6) % 2 ? .35 : 1, x = X(S.x / F), y = Y(S.y / F); chasseur(g, x, y, s, ts, a, null);
      g.fillStyle = "rgba(127,232,255,.45)"; g.beginPath(); g.arc(x, y, (M.RJ / F + 2.5) * s, 0, 6.283); g.fill(); g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(x, y, M.RJ / F * s, 0, 6.283); g.fill(); }
    // éclats
    g.globalCompositeOperation = "lighter";
    for (const p of J.parts) { if (p.v <= 0) continue; g.globalAlpha = Math.min(1, p.v * 1.5); g.fillStyle = p.c; g.fillRect(X(p.x) - p.r * s, Y(p.y) - p.r * s, 2 * p.r * s, 2 * p.r * s); }
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    if (J.flash > 0) { g.fillStyle = "rgba(255,60,60," + (Math.max(0, J.flash) * .25).toFixed(3) + ")"; g.fillRect(0, 0, W, H); }
  }
  function styleCroiseur() {
    if (document.getElementById("cr-style")) return;
    const s = document.createElement("style"); s.id = "cr-style";
    s.textContent = ".cr-ov{position:fixed;inset:0;z-index:9000;background:#03040A;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;color:#F2F4FF;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
      ".cr-cv{position:absolute;inset:0;width:100%;height:100%;display:block}.cr-ov.en-pause .cr-cv{visibility:hidden}.cr-rep{margin-top:8px;padding:10px 16px;border-radius:12px;border:0;background:#FFE81F;color:#1A1405;font:800 15px system-ui,sans-serif}" +
      ".cr-hud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:10px;right:10px;display:flex;align-items:center;gap:6px;pointer-events:none;font:800 14px/1 system-ui,sans-serif;z-index:3}" +
      ".cr-hud span{background:rgba(6,6,14,.85);border:1px solid #3A3350;color:#F2F4FF;padding:7px 9px;border-radius:999px;font-variant-numeric:tabular-nums;white-space:nowrap}.cr-p{color:#FFE81F!important}.cr-v{margin-left:auto}" +
      ".cr-x{pointer-events:auto;width:38px;height:38px;flex:none;border-radius:50%;border:1px solid #3A3350;background:rgba(6,6,14,.88);color:#F2F4FF;font-size:15px}" +
      ".cr-prog{position:absolute;top:calc(env(safe-area-inset-top,0px) + 54px);left:14px;right:14px;height:5px;border-radius:3px;background:rgba(255,255,255,.14);z-index:3;pointer-events:none}" +
      ".cr-prog i{position:absolute;inset:0;border-radius:3px;background:#FFE81F;transform-origin:left;transform:scaleX(0)}.cr-prog b{position:absolute;top:-2px;width:2px;height:9px;background:#F2F4FF;opacity:.7}.cr-prog.sur i{background:#FF4A4A}" +
      ".cr-msg{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 68px);transform:translate(-50%,0) scale(.92);opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;z-index:4;text-align:center;width:min(92vw,380px);" +
      "font:700 15px/1.3 system-ui,sans-serif;color:#F2F4FF;background:rgba(10,8,20,.93);border:1px solid #5A3A5A;border-radius:14px;padding:9px 12px}" +
      ".cr-msg.on{opacity:1;transform:translate(-50%,0) scale(1)}.cr-msg:not(.on){visibility:hidden}" +
      ".cr-msg.fin{top:50%;transform:translate(-50%,-50%)!important;pointer-events:auto;padding:18px 16px;max-height:calc(100% - 80px);overflow-y:auto}.cr-msg.fin>span{display:flex;flex-direction:column;gap:7px;align-items:center}" +
      ".cr-msg small{display:block;font:600 13px/1.35 system-ui,sans-serif;color:#C9C2E0}.cr-cmd{display:flex;align-items:center;gap:8px;text-align:left;margin-bottom:4px}.cr-cmd em{font-style:italic;color:#FFB0B0;font-weight:700}.cr-masque{width:38px;height:38px;flex:none}" +
      ".cr-k{font:700 12px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#FF8A8A}.cr-n{font:800 50px/1 system-ui,sans-serif;color:#FFE81F}" +
      ".cr-bts{display:flex!important;flex-direction:row!important;gap:10px;margin-top:6px}.cr-bts button,.cr-go{min-width:110px;min-height:44px;padding:12px 16px;border-radius:12px;border:1px solid #5A4A70;background:#1A1428;color:#F2F4FF;font:800 15px system-ui,sans-serif}" +
      ".cr-bts .cr-rejouer,.cr-go{background:#FFE81F;border-color:#C9B000;color:#1A1405}" +
      ".cr-intro{position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(3,4,10,.6)}.cr-intro.on{display:flex}" +
      ".cr-carte{display:flex;flex-direction:column;gap:10px;align-items:center;max-width:360px;max-height:100%;overflow-y:auto;background:rgba(12,10,24,.97);border:1px solid #5A3A5A;border-radius:16px;padding:20px 18px;text-align:center}" +
      ".cr-titre{font:800 23px/1.2 system-ui,sans-serif;color:#FFE81F}.cr-carte p{margin:0;color:#DCD6F0;font:500 14px/1.4 system-ui,sans-serif}.cr-carte ul{margin:0;padding:0 0 0 18px;text-align:left;display:grid;gap:6px;font:500 13.5px/1.4 system-ui,sans-serif;color:#DCD6F0}" +
      ".cr-base{font:600 13.5px/1.4 system-ui,sans-serif!important;color:#F2F4FF!important}.cr-pal{font:700 13.5px/1.4 system-ui,sans-serif!important;color:#FFC56B!important}.cr-plus{text-align:left;color:#DCD6F0;font:500 13px/1.4 system-ui,sans-serif}.cr-plus summary{cursor:pointer;font-weight:700;min-height:28px}" +
      ".cr-carte small{color:#C9C2E0;font:600 12.5px/1.35 system-ui,sans-serif}.cr-geste{font:700 14px/1.4 system-ui,sans-serif!important;color:#FF9B9B!important}" +
      ".cr-essais{display:flex;flex-wrap:wrap;gap:6px 12px;justify-content:center;align-items:center;font:600 13px system-ui,sans-serif;color:#DCD6F0;border:1px dashed #5A4A70;border-radius:10px;padding:8px}.cr-essais label{display:flex;gap:6px;align-items:center;min-height:32px}" +
      ".cr-tourne{position:absolute;inset:0;z-index:8;display:none;align-items:center;justify-content:center;text-align:center;padding:20px;background:rgba(3,4,10,.95);font:800 20px/1.3 system-ui,sans-serif;color:#F2F4FF}" +
      "@media (orientation:landscape) and (pointer:coarse) and (max-height:560px){.cr-tourne{display:flex}}" +
      "@media (max-width:374px){.cr-hud{gap:4px;font-size:12.5px}.cr-hud span{padding:6px 6px}}body.cr-ouvert>*:not(.cr-ov){visibility:hidden;content-visibility:hidden}@media (prefers-reduced-motion:reduce){.cr-msg{transition:none}}";
    document.head.appendChild(s);
  }

  window.ouvrirCroiseur = ouvrirCroiseur; window.fermerCroiseur = fermerCroiseur;
  // accès de test : seulement sous un navigateur de test (navigator.webdriver) ; jamais chez un joueur
  if (!(typeof navigator !== "undefined" && navigator.webdriver)) return;
  window.__CR = () => JEU;
  window.__CR_MOTEUR = M;
  window.__CR_SIM = (niv, graine, maxS, v) => simuler(niv, graine, maxS, v);
  window.__CR_PILOTE = (niv, graine) => { if (JEU) { JEU.auto = niv ? pilote(niv, graine) : null; JEU.sansGarde = !!niv; } };
  window.__CR_NIVEAUX = NIVEAUX;
  window.__CR_ALLER = sec => { const J = JEU, S = J && J.S; if (!S) return; J.test = true; const p = pilote("exact", 3); while (S.t < sec * 60 && !S.fin) { const c = p(S); M.pas(S, c[0], c[1]); S.ev.length = 0; } S.vies = VIES; S.inv = 0; J.cible = J.voulue = [Math.round(S.x / F), Math.round(S.y / F)]; J.dernier = 0; J.acc = 0; maj(true); };
  window.__CR_FANT = { amis: () => FANT_SRV, montres: () => (JEU && JEU.amis || []).map(a => ({ lab: a.lab, moi: a.moi, or: a.or, nom: a.nom })), ouEst: ouEstFantome };
  window.__CR_DRAPEAUX = { CR_IMMERSION, CR_INCURSION };
  window.__CR_IMM = (imm, inc) => { if (JEU) { JEU.imm = !!imm; JEU.inc = !!inc; JEU.couches = {}; } };
})();
