/* Versus · 🗺️ LES CARTES 2D DE 2028 (modèle, 08/12/2026 ; plan de Théo : de 2028 à 2030, chaque mois = la bourse + la carte 2D d'un nouvel univers).
   Ce fichier n'est PAS chargé au démarrage : seul l'aperçu admin (ouvrirCartes2028, js/4-grandprix.js) le charge, après sa double sécurité.
   Aucun joueur ne le télécharge, et rien ici ne touche aux circuits, au championnat ni au serveur de 2026-2027.

   POUR AJOUTER UNE CARTE (n° 3 et suivantes) :
     1. écrire son peintre ici, function peindreXxx(T, Z, def) { const K = kit(T, def, graine, "xx-") … return K.fin(fond, teinte, force) }
        (même boîte à outils que les cartes de 2027 : piste.js › kit ; carte de 1080 × 720 unités, 1 point du tracé = 3 unités) ;
        5 places à portrait : RES.portraits = [{ k: 0..4, x, y, r }] (contrôlées par outils-tests/tcartes-2028.js) ;
     2. remplir sa ligne dans CAL_2028 (mois, id unique finissant par « 28 », nom, drapeau, phrase, tracé, peintre) ;
     3. node outils-tests/cuire-cartes-2028.js (le fond devient une image WebP, img/cartes/<id>.webp) puis node outils-tests/tcartes-2028.js.
   Règles du dessin : une seule grande scène, tout dessiné par nous (aucun personnage, nom, logo ni dessin copié), lisible à 390 px,
   les petites animations seulement dans la couche « a » (jamais de flou ni d'ombre portée animés), rien d'animé si « réduire les animations ». */
"use strict";
(function () {
  if (!window.Piste || !window.Piste.atelier) return;
  const { kit, polyg, COULEURS_5, NOMS_5, mixHex } = window.Piste.atelier, PI = Math.PI, TAU = 2 * PI;
  /** une étoile à 5 branches centrée en 0 (R : pointe, q : creux) */
  const etoile5 = (R, q) => { let d = ""; for (let i = 0; i < 10; i++) { const t = -PI / 2 + i * PI / 5, l = i % 2 ? R * q : R; d += (i ? "L" : "M") + (Math.cos(t) * l).toFixed(1) + " " + (Math.sin(t) * l).toFixed(1); } return d + "Z"; };

  /* =====================================================================
     Janvier 2028 · LE ROYAUME DES CHAMPIGNONS (ambiance jeu de plateformes, vue de côté, plein jour)
     Une seule scène : le ciel et ses nuages, des collines rondes, deux champignons géants à gauche, des blocs « ? » et des briques
     qui flottent, cinq tuyaux verts d'où sortent les cinq pilotes (leurs portraits), l'escalier de blocs et le château sur sa colline.
     La piste en pavés crème fait des marches comme un niveau de plateformes. Vivant : nuages qui glissent, pièces qui tournent,
     l'étoile qui rebondit, le drapeau du château, les « ? » qui brillent.
     ===================================================================== */
  function peindreRoyaume(T, Z, def) {
    const K = kit(T, def, 2801, "rc-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#2A1608";
    const SOL = 560;   // la ligne d'herbe
    s.push(`<linearGradient id="rc-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F9BEF"/><stop offset=".55" stop-color="#7FD0FF"/><stop offset="1" stop-color="#D6F3FF"/></linearGradient>`);
    s.push(`<linearGradient id="rc-tuyau" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0D5A1E"/><stop offset=".22" stop-color="#36C24A"/><stop offset=".38" stop-color="#A8F58A"/><stop offset=".55" stop-color="#2DB042"/><stop offset="1" stop-color="#0A4416"/></linearGradient>`);
    s.push(`<linearGradient id="rc-q" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD85A"/><stop offset=".55" stop-color="#F7AE1E"/><stop offset="1" stop-color="#D9800A"/></linearGradient>`);
    s.push(`<radialGradient id="rc-chap" cx="40%" cy="25%" r="80%"><stop offset="0" stop-color="#FF7A6A"/><stop offset=".5" stop-color="#E8302A"/><stop offset="1" stop-color="#A3141A"/></radialGradient>`);
    s.push(`<radialGradient id="rc-chap2" cx="40%" cy="25%" r="80%"><stop offset="0" stop-color="#6FF0C8"/><stop offset=".5" stop-color="#1FB08C"/><stop offset="1" stop-color="#0C6E5A"/></radialGradient>`);
    s.push(`<linearGradient id="rc-pied" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E8CFA6"/><stop offset=".35" stop-color="#FFF5E2"/><stop offset="1" stop-color="#D2B184"/></linearGradient>`);
    s.push(`<linearGradient id="rc-pierre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFF4E0"/><stop offset=".6" stop-color="#EAD9BE"/><stop offset="1" stop-color="#C8B394"/></linearGradient>`);
    s.push(`<pattern id="rc-bloc" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#A3552A"/><path d="M0 1.5H38.5M1.5 0V38.5" stroke="#D8874E" stroke-width="3"/><path d="M0 39H40M39 0V40" stroke="#5E2A10" stroke-width="2.4"/><circle cx="11" cy="12" r="2" fill="#7A3A18"/><circle cx="28" cy="27" r="2" fill="#7A3A18"/></pattern>`);
    // ---- 1. le soleil (en haut à gauche) et les nuages lointains
    K.halo(150, 40, 260, "#FFF8C8", .75);
    const nuage = (x, y, k, op) => { const C = [[-46, 8, 26], [-18, -8, 34], [16, -14, 38], [48, 2, 28], [0, 10, 30]];
      return `<g transform="translate(${f(x)} ${f(y)}) scale(${k})" opacity="${op || 1}"><ellipse cx="4" cy="30" rx="78" ry="10" fill="#5AA8DA" opacity=".25"/>` +
        C.map(([u, v, R]) => `<circle cx="${u}" cy="${v + 3}" r="${R}" fill="#BFE3F7"/>`).join("") + C.map(([u, v, R]) => `<circle cx="${u}" cy="${v}" r="${R}" fill="#FFFFFF"/>`).join("") +
        `<ellipse cx="-14" cy="-22" rx="18" ry="8" fill="#FFFFFF"/><path d="M-60 22H66" stroke="#BFE3F7" stroke-width="5" stroke-linecap="round"/></g>`; };
    s.push(nuage(300, 62, .7, .9), nuage(700, 96, .6, .85), nuage(200, 40, .5, .8), nuage(1010, 210, .5, .8));
    // ---- 2. les montagnes bleutées au loin (profondeur), puis les collines rondes (deux plans), semées de points
    s.push(`<path d="M-10 ${SOL - 160}Q60 ${SOL - 330} 150 ${SOL - 270}T330 ${SOL - 300}T520 ${SOL - 250}T720 ${SOL - 310}T930 ${SOL - 260}T1090 ${SOL - 300}V${SOL}H-10Z" fill="#9ED0EA" stroke="#78B4D6" stroke-width="3"/>`);
    for (let k = 0; k < 6; k++) { const x = 90 + k * 180 + r() * 40, y = SOL - 270 - r() * 25; s.push(`<path d="M${f(x - 24)} ${f(y + 14)}Q${f(x)} ${f(y - 8)} ${f(x + 24)} ${f(y + 14)}" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".7"/>`); }
    const colline = (x, w, h, c1, c2, base) => { s.push(`<path d="M${f(x - w)} ${base}C${f(x - w)} ${f(base - h * 1.25)} ${f(x + w)} ${f(base - h * 1.25)} ${f(x + w)} ${base}Z" fill="${c1}" stroke="${c2}" stroke-width="3"/>`);
      for (let k = 0; k < 7; k++) { const u = x + (r() - .5) * w * 1.2, v = base - r() * h * .8; s.push(`<ellipse cx="${f(u)}" cy="${f(v)}" rx="4" ry="8" fill="${c2}" opacity=".45"/>`); } };
    [[190, 150, 170], [520, 190, 210], [860, 170, 160]].forEach(([x, w, h]) => colline(x, w, h, "#A6E894", "#6DBE5C", SOL));
    [[60, 110, 110], [380, 120, 120], [700, 130, 130]].forEach(([x, w, h]) => colline(x, w, h, "#5FCB4E", "#2F8E2C", SOL));
    // ---- 3. la colline du château (à droite) et le château
    s.push(`<path d="M748 ${SOL + 30}C760 470 790 404 880 398L1090 392V${H + 10}H748Z" fill="#4DB33E" stroke="#1E6A1E" stroke-width="4"/><path d="M790 430C820 408 850 402 880 400" fill="none" stroke="#9AE57E" stroke-width="5" stroke-linecap="round" opacity=".7"/>`);
    for (let k = 0; k < 16; k++) s.push(`<ellipse cx="${f(800 + r() * 270)}" cy="${f(430 + r() * 120)}" rx="4" ry="9" fill="#1E6A1E" opacity=".35"/>`);
    { const cx = 900, B = 400, PIERRE = "url(#rc-pierre)";
      const tour = (x, y0, w, toit) => { s.push(`<rect x="${x - w / 2}" y="${y0}" width="${w}" height="${B - y0}" fill="${PIERRE}" stroke="${INK}" stroke-width="3"/>`);
        for (let y = y0 + 16; y < B; y += 16) s.push(`<path d="M${x - w / 2} ${y}h${w}" stroke="#B89E7A" stroke-width="1.4"/>`);
        s.push(`<path d="M${x - w / 2 - 6} ${y0}L${x} ${toit}L${x + w / 2 + 6} ${y0}Z" fill="#E8302A" stroke="${INK}" stroke-width="3"/><path d="M${x - w / 2 + 2} ${y0}L${x} ${toit + 8}" stroke="#FF8A7A" stroke-width="4" opacity=".7"/>`);
        s.push(`<path d="M${x - 6} ${y0 + 26}v-6a6 6 0 0 1 12 0v6z" fill="#3A2412"/><path d="M${x - 4} ${y0 + 26}v-5a4 4 0 0 1 8 0v5z" fill="#FFD86B"/>`); };
      s.push(`<rect x="${cx - 66}" y="262" width="132" height="${B - 262}" fill="${PIERRE}" stroke="${INK}" stroke-width="3"/>`);
      for (let y = 278, j = 0; y < B; y += 16, j++) { s.push(`<path d="M${cx - 66} ${y}h132" stroke="#B89E7A" stroke-width="1.4"/>`); for (let x = cx - 66 + (j % 2 ? 11 : 0); x < cx + 66; x += 22) s.push(`<path d="M${x} ${y - 16}v16" stroke="#C9B08C" stroke-width="1.2"/>`); }
      for (let k = 0; k < 6; k++) s.push(`<rect x="${cx - 66 + k * 24}" y="248" width="14" height="16" fill="${PIERRE}" stroke="${INK}" stroke-width="2.4"/>`);
      tour(cx - 74, 232, 34, 176); tour(cx + 74, 232, 34, 176); tour(cx, 196, 46, 124);
      s.push(`<path d="M${cx - 22} ${B}v-46a22 22 0 0 1 44 0v46z" fill="#4A2A14" stroke="${INK}" stroke-width="3"/><path d="M${cx} ${B - 68}v68M${cx - 22} ${B - 30}h44" stroke="#2A1608" stroke-width="2"/><circle cx="${cx + 8}" cy="${B - 30}" r="2.5" fill="#F7C531"/>`);
      [[-40, 300], [40, 300]].forEach(([dx, y]) => s.push(`<path d="M${cx + dx - 9} ${y + 22}v-13a9 9 0 0 1 18 0v13z" fill="#3A2412"/><path d="M${cx + dx - 6} ${y + 22}v-12a6 6 0 0 1 12 0v12z" fill="#FFD86B"/>`));
      s.push(`<g transform="translate(${cx} 330)"><circle r="17" fill="#F7C531" stroke="${INK}" stroke-width="2.5"/><path d="${etoile5(11, .45)}" fill="#FFF6D0"/></g>`);   // l'emblème du royaume : une étoile
      s.push(`<path d="M${cx} 124V84" stroke="${INK}" stroke-width="3"/><circle cx="${cx}" cy="82" r="4" fill="#F7C531" stroke="${INK}" stroke-width="1.5"/>`);
      K.halo(cx, 300, 150, "#FFE9A8", .35); }
    // ---- 4. la tige géante (bord gauche) qui monte jusqu'aux nuages
    { let d = "M86 " + (SOL + 10); for (let y = SOL; y > 40; y -= 40) d += `Q${f(86 + (y / 40 % 2 ? 20 : -20))} ${y - 20} 86 ${y - 40}`; s.push(`<path d="${d}" fill="none" stroke="#1E7A26" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#5FD25A" stroke-width="5" stroke-linecap="round"/>`);
      for (let y = SOL - 30, k = 0; y > 70; y -= 46, k++) { const sd = k % 2 ? 1 : -1; s.push(`<g transform="translate(${86 + sd * 8} ${y}) rotate(${sd * 35})"><ellipse cx="${sd * 18}" rx="20" ry="9" fill="#3FBF45" stroke="#1E6A1E" stroke-width="2"/><path d="M0 0H${sd * 34}" stroke="#1E6A1E" stroke-width="1.5"/></g>`); } }
    // ---- 5. les deux champignons géants (à gauche) et une touffe de petits
    const champignon = (x, y, w, h, haut, chap, pois) => {   // y = bas du chapeau, haut = hauteur du pied
      s.push(`<ellipse cx="${x + 10}" cy="${SOL + 2}" rx="${f(w * .45)}" ry="8" fill="#000" opacity=".18"/>`);
      s.push(`<path d="M${f(x - w * .2)} ${SOL}C${f(x - w * .16)} ${f(SOL - haut * .5)} ${f(x - w * .12)} ${f(y + 10)} ${f(x - w * .1)} ${y}H${f(x + w * .1)}C${f(x + w * .12)} ${f(y + 10)} ${f(x + w * .16)} ${f(SOL - haut * .5)} ${f(x + w * .2)} ${SOL}Z" fill="url(#rc-pied)" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<ellipse cx="${x}" cy="${f(y + 4)}" rx="${f(w * .42)}" ry="${f(h * .16)}" fill="#F2DDB6" stroke="${INK}" stroke-width="2.5"/>`);
      for (let k = -6; k <= 6; k++) s.push(`<path d="M${f(x + k * w * .055)} ${f(y + 4 - h * .1)}L${f(x + k * w * .065)} ${f(y + 4 + h * .1)}" stroke="#C9A877" stroke-width="1.5"/>`);
      const cap = `M${f(x - w / 2)} ${y}C${f(x - w / 2)} ${f(y - h * 1.28)} ${f(x + w / 2)} ${f(y - h * 1.28)} ${f(x + w / 2)} ${y}Q${x} ${f(y + h * .16)} ${f(x - w / 2)} ${y}Z`, id = "rc-cc" + Math.round(x);
      s.push(`<clipPath id="${id}"><path d="${cap}"/></clipPath><path d="${cap}" fill="url(#${chap})" stroke="${INK}" stroke-width="3.5"/>`);
      s.push(`<g clip-path="url(#${id})">` + pois.map(([u, v, R]) => `<ellipse cx="${f(x + u * w)}" cy="${f(y - v * h)}" rx="${f(R * w)}" ry="${f(R * w * .82)}" fill="#FFF8EC" stroke="${INK}" stroke-width="2"/>`).join("") + `</g>`);
      s.push(`<path d="M${f(x - w * .36)} ${f(y - h * .5)}Q${f(x - w * .26)} ${f(y - h * .86)} ${f(x - w * .02)} ${f(y - h * .92)}" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".45"/>`); };
    champignon(272, 330, 226, 92, SOL - 330, "rc-chap", [[0, .78, .1], [-.3, .45, .08], [.3, .48, .085], [-.5, .08, .07], [.5, .1, .065], [.1, .25, .05]]);
    champignon(392, 452, 118, 50, SOL - 452, "rc-chap2", [[0, .72, .12], [-.3, .3, .1], [.32, .32, .09]]);
    [[176, 22], [204, 16], [228, 12]].forEach(([x, k]) => { s.push(`<rect x="${x - k * .22}" y="${SOL - k * .9}" width="${k * .44}" height="${k * .9}" rx="3" fill="#FFF2DA" stroke="${INK}" stroke-width="2"/><path d="M${x - k * .6} ${SOL - k * .8}a${k * .6} ${k * .55} 0 0 1 ${k * 1.2} 0z" fill="#E8302A" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="${SOL - k * 1.05}" r="${k * .14}" fill="#FFF8EC"/>`); });
    // ---- 6. les blocs « ? » et les briques qui flottent
    const brique = (x, y, w) => { s.push(`<rect x="${x + 3}" y="${y + 5}" width="${w}" height="40" fill="#000" opacity=".2"/><rect x="${x}" y="${y}" width="${w}" height="40" fill="#C9632A" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<path d="M${x} ${y + 13}h${w}M${x} ${y + 27}h${w}" stroke="#5E2A10" stroke-width="2"/>` + [0, 1, 2].map(j => { let d = ""; for (let u = x + (j % 2 ? 10 : 20); u < x + w; u += 20) d += `M${u} ${y + j * 13.5}v13`; return `<path d="${d}" stroke="#5E2A10" stroke-width="2"/>`; }).join("") + `<path d="M${x + 3} ${y + 3}h${w - 6}" stroke="#F29A5E" stroke-width="2.5"/>`); };
    const QB = [];
    const blocQ = (x, y, c) => { c = c || 40; QB.push([x + c / 2, y + c / 2]); s.push(`<rect x="${x + 3}" y="${y + 5}" width="${c}" height="${c}" rx="5" fill="#000" opacity=".2"/><rect x="${x}" y="${y}" width="${c}" height="${c}" rx="5" fill="url(#rc-q)" stroke="${INK}" stroke-width="3"/>`);
      [[5, 5], [c - 5, 5], [5, c - 5], [c - 5, c - 5]].forEach(([u, v]) => s.push(`<circle cx="${x + u}" cy="${y + v}" r="2.2" fill="#8A4A0A"/>`));
      s.push(`<text x="${x + c / 2 + 1.5}" y="${y + c * .76 + 1.5}" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="${c * .74}" fill="#8A4A0A">?</text><text x="${x + c / 2}" y="${y + c * .76}" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="${c * .74}" fill="#FFF7DC">?</text>`); };
    blocQ(459, 196); brique(499, 196, 40); blocQ(539, 196);
    brique(332, 156, 40); brique(372, 156, 40);
    brique(632, 286, 40); blocQ(672, 286); brique(712, 286, 40);
    // ---- 7. l'escalier de blocs (en bas à droite), un petit fanion au sommet
    for (let c = 0; c < 3; c++) for (let l = 0; l <= c; l++) { const x = 812 + c * 30, y = SOL - 30 - l * 30; s.push(`<rect x="${x}" y="${y}" width="30" height="30" fill="#B9733E" stroke="${INK}" stroke-width="2.4"/><path d="M${x + 3} ${y + 27}L${x + 3} ${y + 3}L${x + 27} ${y + 3}" fill="none" stroke="#E8A46A" stroke-width="2.5"/><path d="M${x + 27} ${y + 3}V${y + 27}H${x + 3}" fill="none" stroke="#6E3816" stroke-width="2.5"/>`); }
    // ---- 8. le sol : l'herbe festonnée et la terre en blocs ; des buissons
    s.push(`<rect x="-10" y="${SOL + 14}" width="${W + 20}" height="${H - SOL}" fill="url(#rc-bloc)"/><rect x="-10" y="${SOL}" width="${W + 20}" height="18" fill="#3FBF3A" stroke="#17601A" stroke-width="3"/>`);
    { let d = ""; for (let x = -10; x < W + 20; x += 22) d += `M${x} ${SOL + 16}a11 9 0 0 0 22 0`; s.push(`<path d="${d}" fill="#3FBF3A" stroke="#17601A" stroke-width="2.5"/><path d="M-10 ${SOL + 4}H${W + 10}" stroke="#8EEA78" stroke-width="4" opacity=".8"/>`); }
    const buisson = (x, k) => s.push(`<g transform="translate(${x} ${SOL + 2}) scale(${k})"><path d="M-40 0a20 20 0 0 1 22 -22a24 24 0 0 1 40 -4a18 18 0 0 1 20 26z" fill="#2FA83A" stroke="#14501A" stroke-width="3"/><path d="M-26 -14a14 14 0 0 1 16 -10" fill="none" stroke="#8EEA78" stroke-width="3" stroke-linecap="round"/></g>`);
    buisson(150, .9); buisson(330, .7); buisson(775, .8);
    // les fleurs de la prairie (marguerites), la coccinelle sur le grand chapeau, l'escargot au pied du petit champignon
    [[188, 0], [300, 1], [430, 0], [452, 1], [770, 0], [796, 1]].forEach(([x, c]) => { s.push(`<path d="M${x} ${SOL + 2}v-18" stroke="#1E7A26" stroke-width="2.5"/>`);
      for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; s.push(`<ellipse cx="${f(x + Math.cos(t) * 6)}" cy="${f(SOL - 20 + Math.sin(t) * 6)}" rx="4.5" ry="3" transform="rotate(${f(t * 57.3)} ${f(x + Math.cos(t) * 6)} ${f(SOL - 20 + Math.sin(t) * 6)})" fill="${c ? "#FFE36A" : "#FFFFFF"}" stroke="${INK}" stroke-width="1"/>`); }
      s.push(`<circle cx="${x}" cy="${SOL - 20}" r="3.6" fill="${c ? "#E8302A" : "#F7B733"}" stroke="${INK}" stroke-width="1"/>`); });
    s.push(`<g transform="translate(330 262) rotate(28)"><ellipse rx="11" ry="9" fill="#E8302A" stroke="${INK}" stroke-width="2"/><path d="M0 -9V9" stroke="${INK}" stroke-width="1.6"/><circle cx="-4" cy="-2" r="2.2" fill="${INK}"/><circle cx="5" cy="3" r="2" fill="${INK}"/><circle cx="12" cy="0" r="4.5" fill="${INK}"/></g>`);
    s.push(`<g transform="translate(436 ${SOL - 2})"><path d="M-16 0h30q4 0 2 -4l-6 -2" fill="#C8B49A" stroke="${INK}" stroke-width="1.8"/><circle cx="-2" cy="-10" r="10" fill="#E2A24A" stroke="${INK}" stroke-width="2"/><path d="M-2 -10m-5 0a5 5 0 1 0 5 -5" fill="none" stroke="#8A5A1A" stroke-width="2"/><path d="M12 -6l2 -8M15 -6l4 -7" stroke="${INK}" stroke-width="1.4"/></g>`);
    // ---- 9. les cinq tuyaux verts : chaque pilote sort de son tuyau (son portrait) ; son nom sur le tuyau
    const PORTR = [], TX = [470, 534, 598, 662, 726], TH = [478, 446, 414, 446, 478];
    COULEURS_5.forEach((c, k) => { const x = TX[k], y = TH[k];
      s.push(`<ellipse cx="${x + 6}" cy="${SOL + 4}" rx="30" ry="6" fill="#000" opacity=".2"/>`);
      s.push(`<rect x="${x - 25}" y="${y + 22}" width="50" height="${SOL - y - 20}" fill="url(#rc-tuyau)" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<ellipse cx="${x}" cy="${y + 4}" rx="22" ry="6" fill="#06280C"/>`);   // l'ouverture
      s.push(`<path d="M${x - 17} ${y + 6}C${x - 17} ${y - 18} ${x + 17} ${y - 18} ${x + 17} ${y + 6}Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><path d="M${x - 10} ${y - 4}q10 -8 20 0" fill="none" stroke="#FFFFFF" stroke-width="2" opacity=".5"/>`);   // les épaules du pilote, à sa couleur
      s.push(`<rect x="${x - 30}" y="${y}" width="60" height="24" rx="3" fill="url(#rc-tuyau)" stroke="${INK}" stroke-width="3"/><path d="M${x - 24} ${y + 5}h18" stroke="#D8FFC0" stroke-width="3" stroke-linecap="round" opacity=".8"/>`);
      const nom = NOMS_5[k]; s.push(`<text x="${x}" y="${y + 58}" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="13"${nom.length > 6 ? ' textLength="44" lengthAdjust="spacingAndGlyphs"' : ""} fill="#FFFFFF" stroke="#0A3A12" stroke-width="3" paint-order="stroke">${nom}</text>`);
      s.push(`<circle cx="${x}" cy="${y - 30}" r="27" fill="#FFF8E6" stroke="${c}" stroke-width="4"/>`);
      PORTR.push({ k, x, y: y - 30, r: 23 }); });
    // ---- 10. la piste : pavés crème bordés de brun, joints réguliers, comme un sentier de niveau
    K.route([[INK, 40, ` opacity=".3" filter="url(#rc-flou)"`], ["#4A2610", 33], ["#FFE7AE", 25], ["#E2AC58", 25, ` stroke-dasharray="2.4 13"`], ["#FFF8E2", 2.2, ` stroke-dasharray="9 13" opacity=".9"`]]);
    K.depart();
    // ---- 11. la lumière du matin (douce, par-dessus tout le décor)
    s.push(`<radialGradient id="rc-lum" cx=".12" cy="0" r="1"><stop offset="0" stop-color="#FFF6C8" stop-opacity=".35"/><stop offset=".55" stop-color="#FFF6C8" stop-opacity=".05"/><stop offset="1" stop-color="#FFF6C8" stop-opacity="0"/></radialGradient>`);
    s.push(`<rect width="${W}" height="${H}" fill="url(#rc-lum)"/>`);
    // ---- LA COUCHE VIVANTE (légère : une vingtaine d'éléments, rien de flou)
    // deux nuages qui glissent lentement
    [[516, 96, .5, 38], [700, 122, .5, 46]].forEach(([x, y, k, d], q) => a.push(`<g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;${q ? -40 : 36} 0;0 0" dur="${d}s" repeatCount="indefinite"/>`)}${nuage(x, y, k, .95)}</g>`));
    // les pièces qui tournent (en arc au-dessus des blocs, au-dessus de l'escalier, près du château)
    const piece = (x, y, d) => `<g transform="translate(${x} ${y})"><g>${an(`<animateTransform attributeName="transform" type="scale" values="1 1;.14 1;1 1" dur="1.5s" begin="-${d}s" repeatCount="indefinite"/>`)}<ellipse rx="11" ry="15" fill="#F7C531" stroke="#7A4A06" stroke-width="2.4"/><ellipse rx="7" ry="10.5" fill="none" stroke="#FFE680" stroke-width="1.6"/><rect x="-2" y="-7" width="4" height="14" rx="2" fill="#C98E12"/></g></g>`;
    [[480, 154], [519, 140], [558, 154], [652, 244], [692, 230], [732, 244]].forEach(([x, y], k) => a.push(piece(x, y, (k * .19).toFixed(2))));
    // l'étoile qui rebondit au-dessus du grand champignon
    a.push(`<g transform="translate(272 196)"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 6;0 -16;0 6" keyTimes="0;.5;1" calcMode="spline" keySplines=".3 0 .6 1;.4 0 .7 1" dur="1.3s" repeatCount="indefinite"/>`)}<path d="${etoile5(25, .46)}" fill="#FFD43B" stroke="#A35E00" stroke-width="3" stroke-linejoin="round"/><path d="${etoile5(13, .46)}" fill="#FFF3B0" opacity=".8"/></g></g>`);
    // le drapeau du château qui flotte
    a.push(`<path d="M902 86L944 94L902 104Z" fill="#E8302A" stroke="${INK}" stroke-width="2">${an(`<animate attributeName="d" values="M902 86Q924 82 944 94Q924 98 902 104Z;M902 86Q922 94 944 90Q922 106 902 104Z;M902 86Q924 82 944 94Q924 98 902 104Z" dur="1.6s" repeatCount="indefinite"/>`)}</path>`);
    // les « ? » qui brillent l'un après l'autre
    QB.forEach(([x, y], k) => a.push(`<rect x="${x - 17}" y="${y - 17}" width="34" height="34" rx="4" fill="#FFFFFF" opacity="0">${an(`<animate attributeName="opacity" values="0;.45;0;0" keyTimes="0;.1;.25;1" dur="3.2s" begin="${(k * .8).toFixed(1)}s" repeatCount="indefinite"/>`)}</rect>`));
    // deux papillons qui volettent au-dessus de la prairie
    [[200, 470, "#FF8AC8", 0], [800, 500, "#7FD0FF", 1]].forEach(([x, y, c, q]) => { const ailes = `<g>${an(`<animateTransform attributeName="transform" type="scale" values="1 1;.25 1;1 1" dur=".35s" repeatCount="indefinite"/>`)}<ellipse cx="-6" cy="-4" rx="7" ry="5" fill="${c}" stroke="${INK}" stroke-width="1.2"/><ellipse cx="6" cy="-4" rx="7" ry="5" fill="${c}" stroke="${INK}" stroke-width="1.2"/><ellipse cx="-4" cy="4" rx="4.5" ry="3.5" fill="${c}" stroke="${INK}" stroke-width="1.2"/><ellipse cx="4" cy="4" rx="4.5" ry="3.5" fill="${c}" stroke="${INK}" stroke-width="1.2"/></g><path d="M0 -6V7" stroke="${INK}" stroke-width="2"/>`;
      a.push(`<g transform="translate(${x} ${y})"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;${q ? -30 : 34} -22;${q ? -10 : 60} 6;0 0" dur="${q ? 9 : 11}s" repeatCount="indefinite"/>`)}${ailes}</g></g>`); });
    K.particules(14, "#FFF6B0", 2.4, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#rc-ciel)"/>`, "#FFE2A0", .05); RES.portraits = PORTR; RES.couleur = "#7FD0FF"; return RES;
  }

  /* =====================================================================
     Février 2028 · L'ÉGYPTE DES PHARAONS (vue de côté, fin d'après-midi dorée)
     Une seule scène : la piste fait le tour de la Grande Pyramide (elle en suit les deux arêtes) ; sur sa face, les cinq cartouches
     dorés des pilotes (leurs portraits) sous une frise de hiéroglyphes inventés ; à droite le Sphinx couché, à gauche le soleil,
     deux petites pyramides, un obélisque et des palmiers ; en bas, le Nil, ses felouques et ses papyrus.
     Vivant : les rayons du soleil tournent très lentement, les felouques glissent, des ibis passent, le sommet d'or scintille.
     ===================================================================== */
  /** les hiéroglyphes, INVENTÉS pour le Versus (aucun signe réel recopié) : 10 petits dessins dans un carré de 20 */
  const GLYPHES = ["M2 14q4 -6 8 0t8 0", "M10 2v16M4 8h12", "M3 17L10 3L17 17Z", "M10 10m-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M10 10h0.1", "M3 4h14M3 10h14M3 16h14",
    "M4 18V8q6 -8 12 0v10", "M3 12q3 -9 7 -2t7 -2M10 12v6", "M4 4l12 12M16 4L4 16", "M10 2l3 8h-6zM10 10v8M6 18h8", "M3 16q0 -12 7 -12t7 12"];
  const frise = (x, y, n, t, c, r) => { let d = ""; for (let i = 0; i < n; i++) d += `<path d="${GLYPHES[Math.floor(r() * GLYPHES.length)]}" transform="translate(${(x + i * t * 1.15).toFixed(1)} ${y}) scale(${(t / 20).toFixed(2)})" fill="none" stroke="${c}" stroke-width="${(2.2 * 20 / t).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`; return d; };
  function peindreEgypte(T, Z, def) {
    const K = kit(T, def, 2802, "eg-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#3A220C";
    s.push(`<linearGradient id="eg-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E6FBF"/><stop offset=".45" stop-color="#6DBBE6"/><stop offset=".72" stop-color="#FFE3A6"/><stop offset="1" stop-color="#FFC27A"/></linearGradient>`);
    s.push(`<linearGradient id="eg-lit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE7B0"/><stop offset="1" stop-color="#E9B66A"/></linearGradient>`);
    s.push(`<linearGradient id="eg-ombre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C98A48"/><stop offset="1" stop-color="#9A6030"/></linearGradient>`);
    s.push(`<linearGradient id="eg-nil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3DA6D8"/><stop offset=".5" stop-color="#1F7DB6"/><stop offset="1" stop-color="#155C8E"/></linearGradient>`);
    s.push(`<linearGradient id="eg-or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0B0"/><stop offset=".45" stop-color="#F2BE3A"/><stop offset="1" stop-color="#A8700E"/></linearGradient>`);
    s.push(`<linearGradient id="eg-dune" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6CF86"/><stop offset="1" stop-color="#E2A85E"/></linearGradient>`);
    // ---- 1. le soleil (à gauche) et son halo ; les rayons sont dans la couche vivante
    K.halo(232, 176, 300, "#FFF2B8", .8); s.push(`<circle cx="232" cy="176" r="54" fill="#FFE27A" stroke="#F2A81E" stroke-width="5"/><circle cx="220" cy="162" r="30" fill="#FFF6CC" opacity=".7"/>`);
    // ---- 2. les dunes lointaines (deux plans) sur toute la largeur
    s.push(`<path d="M-10 470C120 400 240 430 360 410S620 380 760 420S980 400 1090 430V${H}H-10Z" fill="#F4D196" opacity=".9"/>`);
    s.push(`<path d="M-10 500C140 450 300 480 460 460S760 440 900 470S1040 460 1090 480V${H}H-10Z" fill="url(#eg-dune)"/><path d="M-10 500C140 450 300 480 460 460S760 440 900 470S1040 460 1090 480" fill="none" stroke="#FFF0C8" stroke-width="3" opacity=".7"/>`);
    // ---- 3. pyramides : face au soleil (gauche) claire, l'autre dans l'ombre, assises de pierre
    const pyramide = (x, ap, demi, base, rangs, sommetOr) => {
      s.push(`<path d="M${x} ${ap}L${x + demi} ${base}L${x + demi + 40} ${base}L${x} ${ap}Z" fill="#9A6030" opacity=".25"/>`);   // l'ombre au sol (vers la droite)
      s.push(`<path d="M${x} ${ap}L${x - demi} ${base}H${x + demi * .18}Z" fill="url(#eg-lit)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${x} ${ap}L${x + demi * .18} ${base}H${x + demi}Z" fill="url(#eg-ombre)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
      let d = ""; for (let i = 1; i < rangs; i++) { const y = ap + (base - ap) * i / rangs, k = (y - ap) / (base - ap); d += `M${f(x - demi * k)} ${f(y)}L${f(x + demi * .18 * k)} ${f(y)}L${f(x + demi * k)} ${f(y)}`; }
      s.push(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="1" opacity=".28"/>`);
      if (sommetOr) { const h = (base - ap) * .09, k = h / (base - ap); s.push(`<path d="M${x} ${ap}L${f(x - demi * k)} ${f(ap + h)}H${f(x + demi * k)}Z" fill="url(#eg-or)" stroke="${INK}" stroke-width="2"/>`); } };
    pyramide(150, 300, 92, 440, 9); pyramide(236, 360, 58, 440, 6);
    // ---- 4. l'obélisque couvert de signes (entre les petites pyramides et la piste)
    { const x = 268, b = 438, h = 190; s.push(`<path d="M${x - 12} ${b}L${x - 8} ${b - h}L${x} ${b - h - 16}L${x + 8} ${b - h}L${x + 12} ${b}Z" fill="url(#eg-lit)" stroke="${INK}" stroke-width="2.5"/><path d="M${x + 2} ${b}L${x + 3} ${b - h}L${x + 8} ${b - h}L${x + 12} ${b}Z" fill="#C98A48" opacity=".6"/><path d="M${x - 8} ${b - h}L${x} ${b - h - 16}L${x + 8} ${b - h}Z" fill="url(#eg-or)" stroke="${INK}" stroke-width="2"/>`);
      for (let i = 0; i < 9; i++) s.push(`<path d="${GLYPHES[Math.floor(r() * 10)]}" transform="translate(${x - 6} ${b - h + 10 + i * 20}) scale(.6)" fill="none" stroke="#7A4A16" stroke-width="3" stroke-linecap="round"/>`); }
    // ---- 5. les palmiers (devant les petites pyramides, près du Sphinx)
    const palmier = (x, b, h, k) => { const top = [x + h * .12, b - h]; s.push(`<path d="M${x} ${b}Q${f(x + h * .02)} ${f(b - h * .5)} ${f(top[0])} ${f(top[1])}" fill="none" stroke="#7A4E22" stroke-width="${f(8 * k)}" stroke-linecap="round"/>`);
      let anneaux = ""; for (let i = 1; i < 8; i++) { const t = i / 8, px = x + (top[0] - x) * t * t, py = b - h * t; anneaux += `M${f(px - 4 * k)} ${f(py)}h${f(8 * k)}`; } s.push(`<path d="${anneaux}" stroke="#4E3014" stroke-width="1.6"/>`);
      [-150, -115, -70, -35, 0, 40].forEach((ang, i) => { const t = ang * PI / 180, L = h * (.48 + (i % 2) * .1), ex = top[0] + Math.cos(t) * L, ey = top[1] + Math.sin(t) * L * .5 + L * .25;
        s.push(`<path d="M${f(top[0])} ${f(top[1])}Q${f(top[0] + Math.cos(t) * L * .5)} ${f(top[1] + Math.sin(t) * L * .5 - 18 * k)} ${f(ex)} ${f(ey)}" fill="none" stroke="#1F6A2A" stroke-width="${f(9 * k)}" stroke-linecap="round"/><path d="M${f(top[0])} ${f(top[1])}Q${f(top[0] + Math.cos(t) * L * .5)} ${f(top[1] + Math.sin(t) * L * .5 - 18 * k)} ${f(ex)} ${f(ey)}" fill="none" stroke="#4FB04A" stroke-width="${f(3 * k)}" stroke-linecap="round"/>`); });
      s.push(`<circle cx="${f(top[0] - 3)}" cy="${f(top[1] + 6)}" r="${f(5 * k)}" fill="#7A3A12"/><circle cx="${f(top[0] + 4)}" cy="${f(top[1] + 8)}" r="${f(5 * k)}" fill="#8A4A16"/>`); };
    palmier(84, 440, 124, 1); palmier(190, 442, 92, .8); palmier(1012, 438, 118, .95);
    // ---- 6. LE SPHINX couché (à droite), la tête vers la pyramide : long corps de lion, pattes allongées, coiffe rayée bleu et or
    { const B = 432, PIERRE = "url(#eg-lit)";
      s.push(`<ellipse cx="910" cy="${B + 3}" rx="130" ry="9" fill="#9A6030" opacity=".3"/>`);
      s.push(`<path d="M1004 ${B - 6}q30 -2 26 -26q-2 -10 -9 -7" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`);   // la queue
      s.push(`<path d="M846 ${B}C838 ${B - 40} 858 ${B - 64} 892 ${B - 62}L948 ${B - 56}C996 ${B - 56} 1016 ${B - 32} 1012 ${B}Z" fill="${PIERRE}" stroke="${INK}" stroke-width="3"/>`);   // le corps du lion, d'un seul trait
      s.push(`<path d="M952 ${B - 54}C930 ${B - 44} 934 ${B - 12} 966 ${B - 4}" fill="none" stroke="${INK}" stroke-width="2.4" opacity=".55"/><path d="M944 ${B - 2}h40" stroke="${INK}" stroke-width="2" opacity=".5"/>`);   // la cuisse et la patte arrière repliée
      s.push(`<path d="M880 ${B - 44}h50M876 ${B - 30}h48M874 ${B - 16}h50" stroke="#B8823E" stroke-width="1.6" opacity=".6"/><path d="M900 ${B - 58}C930 ${B - 60} 960 ${B - 58} 990 ${B - 44}" fill="none" stroke="#FFF2C8" stroke-width="4" stroke-linecap="round" opacity=".6"/>`);   // les assises, la lumière sur le dos
      s.push(`<path d="M790 ${B}V${B - 12}Q790 ${B - 20} 800 ${B - 20}H866V${B}Z" fill="#E2AE68" stroke="${INK}" stroke-width="2.6"/>`);   // patte du fond
      s.push(`<path d="M786 ${B + 4}V${B - 8}Q786 ${B - 16} 796 ${B - 16}H872V${B + 4}Z" fill="${PIERRE}" stroke="${INK}" stroke-width="2.8"/><path d="M794 ${B - 2}v6M802 ${B - 2}v6M810 ${B - 2}v6" stroke="${INK}" stroke-width="1.6"/>`);   // patte avant
      s.push(`<path d="M836 ${B - 14}C830 ${B - 50} 840 ${B - 66} 862 ${B - 70}L880 ${B - 10}Z" fill="${PIERRE}" stroke="${INK}" stroke-width="3"/>`);   // le poitrail
      // la tête : coiffe rayée qui tombe sur les épaules, visage de pierre, petite barbe
      const hx = 852, hy = B - 96;
      s.push(`<path d="M${hx - 30} ${hy + 64}L${hx - 26} ${hy + 4}Q${hx} ${hy - 26} ${hx + 26} ${hy + 4}L${hx + 30} ${hy + 64}Q${hx} ${hy + 72} ${hx - 30} ${hy + 64}Z" fill="#F2BE3A" stroke="${INK}" stroke-width="3"/>`);
      for (let i = 0; i < 6; i++) s.push(`<path d="M${f(hx - 27 + i * .5)} ${f(hy + 14 + i * 9.5)}Q${hx} ${f(hy + 9 + i * 9.5)} ${f(hx + 27 - i * .5)} ${f(hy + 14 + i * 9.5)}" fill="none" stroke="#2A4A9A" stroke-width="4.2"/>`);
      s.push(`<path d="M${hx - 15} ${hy + 6}Q${hx} ${hy - 10} ${hx + 15} ${hy + 6}V${hy + 38}Q${hx} ${hy + 52} ${hx - 15} ${hy + 38}Z" fill="#E0A862" stroke="${INK}" stroke-width="2.5"/>`);
      s.push(`<path d="M${hx - 11} ${hy + 16}h8M${hx + 3} ${hy + 16}h8" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M${hx} ${hy + 19}v9l-3 2" fill="none" stroke="${INK}" stroke-width="1.6"/><path d="M${hx - 5} ${hy + 36}q5 3 10 0" fill="none" stroke="${INK}" stroke-width="2"/>`);
      s.push(`<path d="M${hx - 4} ${hy + 46}h8l-1 14h-6z" fill="#2A4A9A" stroke="${INK}" stroke-width="1.6"/><path d="M${hx - 4} ${hy - 4}q4 -10 8 0" fill="#F2BE3A" stroke="${INK}" stroke-width="2"/>`);
      s.push(frise(900, B - 30, 4, 12, "#9A6030", r)); }
    // ---- 7. LA GRANDE PYRAMIDE (dans la boucle de la piste) : la frise de hiéroglyphes et les cinq cartouches dorés des pilotes
    const AP = [540, 150], BASE = 456, DEMI = 210;
    pyramide(AP[0], AP[1], DEMI, BASE, 14, true);
    { const y0 = 330, k = (y0 - AP[1]) / (BASE - AP[1]), x0 = AP[0] - DEMI * k + 18, x1 = AP[0] + DEMI * k - 18;
      s.push(`<path d="M${f(x0)} ${y0}H${f(x1)}M${f(x0 - 4)} ${y0 + 24}H${f(x1 + 4)}" stroke="#7A4A16" stroke-width="2.4"/>`);
      s.push(frise(x0 + 6, y0 + 3, Math.floor((x1 - x0 - 8) / 20.7), 18, "#6A3A10", r)); }
    const PORTR = [], CX = [424, 482, 540, 598, 656];
    COULEURS_5.forEach((c, k) => { const x = CX[k], y = 398;
      s.push(`<rect x="${x - 24}" y="${y - 40}" width="48" height="84" rx="24" fill="#5A3410" opacity=".35" transform="translate(3 4)"/>`);
      s.push(`<rect x="${x - 24}" y="${y - 40}" width="48" height="84" rx="24" fill="url(#eg-or)" stroke="${INK}" stroke-width="2.6"/><rect x="${x - 19}" y="${y - 35}" width="38" height="74" rx="19" fill="none" stroke="#FFF3C0" stroke-width="1.6" opacity=".8"/>`);
      s.push(`<path d="M${x - 22} ${y + 48}h44" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${x - 21} ${y + 48}h42" stroke="#F2BE3A" stroke-width="2.4" stroke-linecap="round"/>`);   // la barre du cartouche
      s.push(`<circle cx="${x}" cy="${y - 13}" r="22" fill="#FFF8E6" stroke="${c}" stroke-width="3.4"/>`);
      const nom = NOMS_5[k]; s.push(`<text x="${x}" y="${y + 27}" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="12"${nom.length > 5 ? ' textLength="40" lengthAdjust="spacingAndGlyphs"' : ""} fill="#4A2A08">${nom}</text>`);
      PORTR.push({ k, x, y: y - 13, r: 19 }); });
    // ---- 8. LE NIL (dans le bas de la boucle) : les rives de sable, les papyrus, une felouque amarrée, un crocodile qui fait la planche
    s.push(`<path d="M-10 486C200 478 400 492 560 486S900 476 1090 488V${H}H-10Z" fill="#E9C27E"/>`);
    s.push(`<path d="M-10 512C220 502 420 518 600 508S920 500 1090 514V586C900 596 700 584 540 592S180 598 -10 588Z" fill="url(#eg-nil)" stroke="#0F4A72" stroke-width="2.5"/>`);
    for (let i = 0; i < 22; i++) { const x = r() * W, y = 522 + r() * 58; s.push(`<path d="M${f(x)} ${f(y)}h${f(14 + r() * 22)}" stroke="#BFE8FF" stroke-width="2" stroke-linecap="round" opacity="${f(.3 + r() * .4)}"/>`); }
    const papyrus = (x, y, n) => { for (let i = 0; i < n; i++) { const dx = (i - n / 2) * 7, h = 34 + (i % 3) * 10, tx = x + dx + (i - n / 2) * 2;
      s.push(`<path d="M${x + dx} ${y}Q${x + dx} ${y - h * .6} ${tx} ${y - h}" fill="none" stroke="#2F7A2A" stroke-width="2.4"/><path d="M${tx} ${y - h}l-9 -8M${tx} ${y - h}l-4 -11M${tx} ${y - h}l3 -11M${tx} ${y - h}l9 -8" stroke="#5FB04A" stroke-width="2.4" stroke-linecap="round"/>`); } };
    papyrus(150, 516, 6); papyrus(330, 514, 5); papyrus(780, 512, 5); papyrus(920, 516, 6); papyrus(240, 596, 5); papyrus(700, 594, 6);
    const felouque = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-40 0Q0 14 42 -2L36 6Q0 16 -34 8Z" fill="#7A4A1E" stroke="${INK}" stroke-width="2.4"/><path d="M-6 2V-70" stroke="${INK}" stroke-width="3"/><path d="M-4 -68Q34 -40 40 -6L-4 -4Z" fill="${c}" stroke="${INK}" stroke-width="2.4"/><path d="M-6 -66L-44 -20" stroke="${INK}" stroke-width="2"/></g>`;
    s.push(felouque(860, 546, .62, "#FFF6E0"));
    // une petite caravane de chameaux sur la rive (vers le Sphinx) ; elle avance dans la couche vivante
    const chameau = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-20 0v-16q-2 -10 6 -14q6 -10 12 -2q6 -9 12 0q6 2 6 8l8 -12q4 -6 10 -4l2 4h-6l-6 14v22h-4v-16h-20v16h-4v-16h-10v16z" fill="#7A4A22" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M-6 -26h14v6h-14z" fill="#C8302A"/></g>`;
    const CARAVANE = chameau(0, 0, 1) + chameau(-44, 2, .92) + chameau(-84, 1, .88) + `<g transform="translate(26 0)"><path d="M0 0v-12m4 12v-12" stroke="${INK}" stroke-width="2.6"/><path d="M-3 -12h10l-1 -14h-8z" fill="#F4EEE0" stroke="${INK}" stroke-width="1.4"/><circle cx="2" cy="-30" r="4.5" fill="#B8783E" stroke="${INK}" stroke-width="1.2"/><path d="M-3 -32h10" stroke="#F4EEE0" stroke-width="3"/></g>`;
    s.push(`<g transform="translate(470 560)"><path d="M-36 0q8 -8 18 -4q10 -6 20 -2q12 -6 22 0q8 -3 14 2" fill="#3E6A2A" stroke="${INK}" stroke-width="2"/><circle cx="-30" cy="-5" r="3.4" fill="#D8E86A" stroke="${INK}" stroke-width="1.2"/><circle cx="-22" cy="-6" r="3.4" fill="#D8E86A" stroke="${INK}" stroke-width="1.2"/></g>`);
    // ---- 9. la piste : dalles de calcaire bordées de brun, joints réguliers
    K.route([[INK, 40, ` opacity=".3" filter="url(#eg-flou)"`], ["#5A3814", 33], ["#F8EACB", 25], ["#D8B678", 25, ` stroke-dasharray="2.4 12"`], ["#B8862E", 2, ` stroke-dasharray="9 11" opacity=".8"`]]);
    K.depart();
    // ---- 10. la lumière dorée qui vient du soleil (à gauche)
    s.push(`<radialGradient id="eg-lum" cx=".2" cy=".22" r=".95"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".32"/><stop offset=".6" stop-color="#FFB060" stop-opacity=".06"/><stop offset="1" stop-color="#7A3A10" stop-opacity=".12"/></radialGradient>`);
    s.push(`<rect width="${W}" height="${H}" fill="url(#eg-lum)"/>`);
    // ---- LA COUCHE VIVANTE
    { let rayons = ""; for (let i = 0; i < 16; i++) { const t = i / 16 * TAU, l = i % 2 ? 92 : 118; rayons += `<path d="M${f(Math.cos(t - .05) * 64)} ${f(Math.sin(t - .05) * 64)}L${f(Math.cos(t) * l)} ${f(Math.sin(t) * l)}L${f(Math.cos(t + .05) * 64)} ${f(Math.sin(t + .05) * 64)}Z" fill="#FFD24A" opacity=".55"/>`; }
      a.push(`<g transform="translate(232 176)"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="0;360" dur="90s" repeatCount="indefinite"/>`)}${rayons}</g></g>`); }
    // le sommet d'or de la Grande Pyramide scintille
    a.push(`<g transform="translate(${AP[0]} ${AP[1] + 8})" opacity="${K.anime ? 0 : .8}">${an(`<animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.12;.3;1" dur="4s" repeatCount="indefinite"/>`)}<path d="M0 -20L3 -3L20 0L3 3L0 20L-3 3L-20 0L-3 -3Z" fill="#FFFBE0"/></g>`);
    // deux felouques qui descendent le Nil (aller-retour très lent)
    [[300, 548, .8, "#FFFFFF", 70, 26], [660, 566, .7, "#F6E2C0", -60, 32]].forEach(([x, y, k, c, dx, d]) => a.push(`<g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;${dx} 0;0 0" dur="${d}s" repeatCount="indefinite"/>`)}${felouque(x, y, k, c)}</g>`));
    a.push(`<g transform="translate(430 506)"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;230 0" dur="70s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.06;.92;1" dur="70s" repeatCount="indefinite"/>`)}${CARAVANE}</g></g>`);
    // les reflets du fleuve qui clignent
    for (let i = 0; i < 6; i++) { const x = 160 + i * 140 + r() * 40, y = 530 + r() * 44; a.push(`<path d="M${f(x)} ${f(y)}h22" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".2">${an(`<animate attributeName="opacity" values=".1;.75;.1" dur="${(2.4 + i * .3).toFixed(1)}s" begin="${(i * .5).toFixed(1)}s" repeatCount="indefinite"/>`)}</path>`); }
    // trois ibis qui traversent le ciel
    { const ibis = (x, y) => `<path d="M${x - 12} ${y}q6 -6 12 0q6 -6 12 0" fill="none" stroke="#2A1A10" stroke-width="2.6" stroke-linecap="round"/>`;
      a.push(K.anime ? `<g><animateTransform attributeName="transform" type="translate" values="-160 30;1240 -20" dur="34s" repeatCount="indefinite"/>${ibis(0, 90)}${ibis(30, 76)}${ibis(52, 96)}</g>` : `<g>${ibis(640, 90)}${ibis(670, 76)}${ibis(692, 96)}</g>`); }
    K.particules(16, "#FFE27A", 2.2, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#eg-ciel)"/>`, "#FFB05A", .06); RES.portraits = PORTR; RES.couleur = "#6DBBE6"; return RES;
  }

  /* =====================================================================
     LE CALENDRIER 2028 : un univers par mois (id = clé du circuit ET du dessin). peindre: null = carte pas encore dessinée.
     Les tracés sont propres à chaque carte (1 point = 3 unités de la carte ; plan de 360 × 240).
     ===================================================================== */
  const CAL_2028 = [
    { mois: 1, id: "royaume28", nom: "Le royaume des champignons", drap: "🍄", txt: "Tuyaux verts, blocs « ? » et champignons géants : la piste saute de plateforme en plateforme jusqu'au château.",
      pts: polyg([[44, 206], [316, 206], [316, 150], [262, 150], [262, 60], [200, 60], [200, 104], [146, 104], [146, 40], [44, 40]], 14), peindre: peindreRoyaume },
    { mois: 2, id: "egypte28", nom: "L'Égypte des pharaons", drap: "🏺", txt: "Le tour de la Grande Pyramide, entre le Sphinx et le Nil : cinq cartouches d'or attendent leurs pharaons.",
      pts: polyg([[36, 206], [324, 206], [324, 152], [262, 152], [180, 40], [98, 152], [36, 152]], 16), peindre: peindreEgypte }
  ];
  const MOIS_2028 = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  CAL_2028.forEach(c => window.Piste.atelier.ajouter(c.id, { pts: c.pts, decor: "parc", heure: "jour", peint: c.id, an: 2028, reperes: [] }, c.peindre));
  /** les 12 mois de 2028 : { mois, nom du mois, et, si la carte existe : id, nom, drapeau, phrase } */
  window.CARTES_2028 = MOIS_2028.map((m, i) => Object.assign({ mois: i + 1, moisNom: m }, (({ id, nom, drap, txt }) => ({ id, nom, drap, txt }))(CAL_2028.find(c => c.mois === i + 1) || {})));
})();
