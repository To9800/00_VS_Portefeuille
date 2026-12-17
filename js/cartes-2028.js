/* Versus · 🗺️ LES CARTES 2D DE 2028 (modèle, 08/12/2026 ; plan de Théo : de 2028 à 2030, chaque mois = la bourse + la carte 2D d'un nouvel univers).
   Avant 2028, seul l'aperçu admin (ouvrirCartes2028, js/4-grandprix.js) le charge ; dès le 1/1/2028, js/44-annees.js le charge pour tous (carte du mois).
   Avant son année, aucun joueur ne le télécharge ; rien ici ne touche aux circuits, au championnat ni au serveur de 2026-2027.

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

  /* ---------- petits outils communs aux cartes de mars à décembre ---------- */
  /** le nom du pilote k (police des cartes, contour pour rester lisible sur tous les fonds) */
  const nomP = (k, x, y, coul, contour, taille) => { const nom = NOMS_5[k], t = taille || 13, lg = nom.length > 6 ? ` textLength="${Math.round(t * 3.4)}" lengthAdjust="spacingAndGlyphs"` : "";
    return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="${t}"${lg} fill="${coul}"${contour ? ` stroke="${contour}" stroke-width="3" paint-order="stroke"` : ""}>${nom}</text>`; };
  /** le rond clair où se pose le portrait (r = rayon du dessin ; le portrait fait r - 4) */
  const rondP = (x, y, R, c, ink) => `<circle cx="${x}" cy="${y}" r="${R}" fill="#FFF8E6" stroke="${c}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${R + 2.4}" fill="none" stroke="${ink}" stroke-width="1.6" opacity=".6"/>`;
  /** un engrenage centré en 0 (n dents, R rayon extérieur) */
  const engrenage = (n, R, c, ink) => { let d = ""; for (let i = 0; i < n * 2; i++) { const t0 = i / (n * 2) * TAU, t1 = (i + 1) / (n * 2) * TAU, l = i % 2 ? R * .8 : R; d += (i ? "L" : "M") + (Math.cos(t0 + .06) * l).toFixed(1) + " " + (Math.sin(t0 + .06) * l).toFixed(1) + "L" + (Math.cos(t1 - .06) * l).toFixed(1) + " " + (Math.sin(t1 - .06) * l).toFixed(1); }
    return `<path d="${d}Z" fill="${c}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><circle r="${(R * .42).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="2.5" opacity=".6"/><circle r="${(R * .16).toFixed(1)}" fill="${ink}"/>`; };
  /** un nuage tout rond (vue de côté) */
  const nuageR = (x, y, k, c1, c2, op) => { const C = [[-46, 8, 26], [-18, -8, 34], [16, -14, 38], [48, 2, 28], [0, 10, 30]];
    return `<g transform="translate(${x} ${y}) scale(${k})" opacity="${op || 1}">` + C.map(([u, v, R]) => `<circle cx="${u}" cy="${v + 4}" r="${R}" fill="${c2}"/>`).join("") + C.map(([u, v, R]) => `<circle cx="${u}" cy="${v}" r="${R}" fill="${c1}"/>`).join("") + `</g>`; };

  /* =====================================================================
     Mars 2028 · LA FABRIQUE DE MONSTRES (atelier farfelu, vue de côté, lumière violette et verte)
     Une seule scène : la grande machine à monstres au milieu, ses cinq cuves de potion verte où flottent les pilotes (leurs portraits),
     le tapis roulant des monstres tout neufs (inventés : boule violette à trois yeux, touffu orange, gelée verte), la cuve qui bouillonne
     d'où sort un tentacule, les tuyaux du plafond, la fenêtre et l'orage, les deux bobines à étincelles.
     Vivant : bulles dans les cuves, fumées colorées, engrenages qui tournent, éclairs, étincelles, monstres qui avancent, boutons qui clignent.
     ===================================================================== */
  function peindreMonstres(T, Z, def) {
    const K = kit(T, def, 2803, "mo-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#1E1030";
    const SOL = 548;   // le sol de l'atelier
    s.push(`<linearGradient id="mo-mur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A2F86"/><stop offset=".55" stop-color="#7A56C2"/><stop offset="1" stop-color="#A88AE0"/></linearGradient>`);
    s.push(`<linearGradient id="mo-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1F6E70"/><stop offset=".3" stop-color="#3FB5A8"/><stop offset=".45" stop-color="#9AF0DC"/><stop offset=".6" stop-color="#36A89C"/><stop offset="1" stop-color="#175A5C"/></linearGradient>`);
    s.push(`<linearGradient id="mo-cuivre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC58A"/><stop offset=".4" stop-color="#D9822F"/><stop offset="1" stop-color="#8A4614"/></linearGradient>`);
    s.push(`<linearGradient id="mo-cuivreV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A4614"/><stop offset=".4" stop-color="#FFC58A"/><stop offset=".6" stop-color="#D9822F"/><stop offset="1" stop-color="#8A4614"/></linearGradient>`);
    s.push(`<linearGradient id="mo-potion" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C8FF7A"/><stop offset=".5" stop-color="#5EDB4A"/><stop offset="1" stop-color="#1E8A3A"/></linearGradient>`);
    s.push(`<linearGradient id="mo-verre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".1"/><stop offset=".18" stop-color="#FFFFFF" stop-opacity=".65"/><stop offset=".3" stop-color="#FFFFFF" stop-opacity=".08"/><stop offset=".85" stop-color="#FFFFFF" stop-opacity=".05"/><stop offset="1" stop-color="#FFFFFF" stop-opacity=".3"/></linearGradient>`);
    s.push(`<linearGradient id="mo-nuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16123A"/><stop offset="1" stop-color="#3C2E7A"/></linearGradient>`);
    s.push(`<pattern id="mo-dalle" width="60" height="40" patternUnits="userSpaceOnUse"><rect width="60" height="40" fill="#5B3F9A"/><rect width="30" height="20" fill="#6E52B0"/><rect x="30" y="20" width="30" height="20" fill="#6E52B0"/><path d="M0 0.5H60M0.5 0V40" stroke="#3A2470" stroke-width="1.4"/></pattern>`);
    s.push(`<pattern id="mo-brique" width="64" height="32" patternUnits="userSpaceOnUse"><path d="M0 16H64M0 32H64M20 0V16M52 16V32" stroke="#3A2470" stroke-width="2" opacity=".35"/></pattern>`);
    // ---- 1. le mur de briques violettes, sa lumière
    s.push(`<rect width="${W}" height="${SOL}" fill="url(#mo-brique)"/>`);
    K.halo(540, 300, 420, "#D8C2FF", .45);
    // ---- 2. les deux fenêtres en arc (l'orage dehors) : en haut à gauche et en haut à droite
    const fenetre = (x, y, w, h) => { s.push(`<path d="M${x - w / 2 - 10} ${y + h + 10}V${y + w / 2}a${w / 2 + 10} ${w / 2 + 10} 0 0 1 ${w + 20} 0V${y + h + 10}Z" fill="#3A2470" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<path d="M${x - w / 2} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z" fill="url(#mo-nuit)"/>`);
      s.push(`<circle cx="${x + w * .2}" cy="${y + w * .45}" r="${w * .14}" fill="#FFF3C0" opacity=".9"/>`);
      s.push(nuageR(x - w * .1, y + h * .55, w / 260, "#5A4A9A", "#2A2058"));
      s.push(`<path d="M${x} ${y}V${y + h}M${x - w / 2} ${y + h * .58}H${x + w / 2}" stroke="#2A1A50" stroke-width="5"/><path d="M${x - w / 2} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z" fill="none" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<rect x="${x - w / 2 - 16}" y="${y + h + 8}" width="${w + 32}" height="12" rx="3" fill="#8A6AD0" stroke="${INK}" stroke-width="2.5"/>`); };
    fenetre(150, 150, 110, 160); fenetre(930, 150, 110, 160);
    // ---- 3. les tuyaux du plafond (cuivre et bleu-vert), leurs brides et un manomètre
    s.push(`<rect x="-10" y="92" width="${W + 20}" height="22" fill="url(#mo-cuivre)" stroke="${INK}" stroke-width="3"/><rect x="-10" y="124" width="${W + 20}" height="14" fill="#2E8C84" stroke="${INK}" stroke-width="2.5"/>`);
    for (let x = 40; x < W; x += 120) s.push(`<rect x="${x}" y="86" width="14" height="34" rx="3" fill="#B0601E" stroke="${INK}" stroke-width="2.4"/><circle cx="${x + 7}" cy="96" r="2" fill="${INK}"/><circle cx="${x + 7}" cy="110" r="2" fill="${INK}"/>`);
    // le tuyau qui descend dans la machine (sa vanne rouge)
    s.push(`<path d="M540 114V196" stroke="${INK}" stroke-width="30"/><path d="M540 114V196" stroke="url(#mo-cuivreV)" stroke-width="24"/><circle cx="540" cy="158" r="16" fill="#E8304A" stroke="${INK}" stroke-width="3"/><path d="M528 158H552M540 146V170" stroke="#FFB0B8" stroke-width="4" stroke-linecap="round"/>`);
    // ---- 4. LA GRANDE MACHINE (dans la boucle) : un gros corps rivé, l'entonnoir, les cadrans, les deux cheminées, les bobines
    const Y0 = 222;
    { const X0 = 300, X1 = 780, Y1 = SOL;
      s.push(`<rect x="${X0 + 8}" y="${Y0 + 10}" width="${X1 - X0}" height="${Y1 - Y0}" rx="26" fill="#000" opacity=".2"/>`);
      s.push(`<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" rx="26" fill="url(#mo-metal)" stroke="${INK}" stroke-width="4"/>`);
      s.push(`<rect x="${X0 + 18}" y="${Y0 + 7}" width="${X1 - X0 - 36}" height="8" rx="4" fill="#FFFFFF" opacity=".3"/>`);
      for (let x = X0 + 22; x < X1 - 10; x += 34) s.push(`<circle cx="${x}" cy="${Y0 + 24}" r="3.4" fill="#0F4446"/><circle cx="${x - 1}" cy="${Y0 + 23}" r="1.4" fill="#C8FFF0"/>`);
      // le bandeau du nom (inventé) et les deux cadrans
      s.push(`<rect x="${540 - 128}" y="${Y0 + 40}" width="256" height="40" rx="8" fill="#2A1A50" stroke="${INK}" stroke-width="3"/><text x="540" y="${Y0 + 67}" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="21" fill="#C8FF7A" letter-spacing="1">MONSTROMATIC</text>`);
      [[X0 + 56, Y0 + 62, "#FFD43B", .5], [X1 - 56, Y0 + 62, "#FF7AB8", 2.2]].forEach(([x, y, c, ai]) => { s.push(`<circle cx="${x}" cy="${y}" r="30" fill="#F4F0FF" stroke="${INK}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="23" fill="none" stroke="${c}" stroke-width="6" stroke-dasharray="26 10"/>`);
        for (let i = 0; i < 9; i++) { const t = PI * .8 + i / 8 * PI * 1.4; s.push(`<path d="M${f(x + Math.cos(t) * 16)} ${f(y + Math.sin(t) * 16)}L${f(x + Math.cos(t) * 21)} ${f(y + Math.sin(t) * 21)}" stroke="${INK}" stroke-width="2"/>`); }
        s.push(`<path d="M${x} ${y}L${f(x + Math.cos(PI + ai) * 18)} ${f(y + Math.sin(PI + ai) * 18)}" stroke="#E8304A" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="4" fill="${INK}"/>`); });
      // le socle des cuves
      s.push(`<rect x="356" y="${SOL - 40}" width="368" height="40" rx="6" fill="#2A1A50" stroke="${INK}" stroke-width="3"/>`);
      // l'entonnoir (au sommet) et les deux cheminées
      s.push(`<path d="M484 ${Y0 - 30}H596L570 ${Y0 + 4}H510Z" fill="url(#mo-cuivre)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M490 ${Y0 - 24}H590" stroke="#FFE2B8" stroke-width="3" opacity=".8"/>`);
      [[X0 + 40, 164], [X1 - 40, 164]].forEach(([x, y]) => s.push(`<rect x="${x - 15}" y="${y}" width="30" height="${Y0 - y + 6}" fill="url(#mo-cuivreV)" stroke="${INK}" stroke-width="3"/><rect x="${x - 20}" y="${y - 8}" width="40" height="14" rx="3" fill="#B0601E" stroke="${INK}" stroke-width="3"/>`));
      // les deux bobines à étincelles (boules sur colonnes)
      [[430, "#FF7AB8"], [650, "#7FD0FF"]].forEach(([x, c]) => { s.push(`<path d="M${x - 10} ${Y0}V${Y0 - 34}H${x + 10}V${Y0}Z" fill="#3A2470" stroke="${INK}" stroke-width="2.5"/>`);
        for (let y = Y0 - 6; y > Y0 - 34; y -= 6) s.push(`<path d="M${x - 12} ${y}h24" stroke="url(#mo-cuivre)" stroke-width="4"/>`);
        s.push(`<circle cx="${x}" cy="${Y0 - 46}" r="15" fill="${c}" stroke="${INK}" stroke-width="3"/><circle cx="${x - 5}" cy="${Y0 - 51}" r="5" fill="#FFFFFF" opacity=".7"/>`); });
    }
    const PORTR = [], CX = [396, 468, 540, 612, 684], CY = 418;
    COULEURS_5.forEach((c, k) => { const x = CX[k];
      s.push(`<rect x="${x - 31}" y="${CY - 66}" width="62" height="${SOL - 40 - CY + 66}" rx="10" fill="url(#mo-potion)" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<rect x="${x - 31}" y="${CY - 66}" width="62" height="16" rx="6" fill="#E8FFD0" opacity=".55"/>`);   // la surface de la potion
      s.push(rondP(x, CY, 26, c, INK));
      s.push(`<rect x="${x - 31}" y="${CY - 66}" width="62" height="${SOL - 40 - CY + 66}" rx="10" fill="url(#mo-verre)"/>`);
      s.push(`<rect x="${x - 35}" y="${CY - 78}" width="70" height="16" rx="5" fill="url(#mo-cuivre)" stroke="${INK}" stroke-width="3"/><rect x="${x - 35}" y="${SOL - 48}" width="70" height="14" rx="5" fill="url(#mo-cuivre)" stroke="${INK}" stroke-width="3"/>`);
      s.push(nomP(k, x, CY + 48, "#FFFFFF", "#0C3A14", 13));
      PORTR.push({ k, x, y: CY, r: 22 }); });
    // ---- 5. le sol de dalles (damier violet), la plinthe
    s.push(`<rect x="-10" y="${SOL}" width="${W + 20}" height="${H - SOL + 10}" fill="url(#mo-dalle)"/><rect x="-10" y="${SOL - 6}" width="${W + 20}" height="12" fill="#2A1A50"/><path d="M-10 ${SOL + 8}H${W + 10}" stroke="#B9A0F0" stroke-width="3" opacity=".6"/>`);
    s.push(`<rect x="-10" y="${SOL}" width="${W + 20}" height="${H - SOL + 10}" fill="url(#mo-nuit)" opacity=".25"/>`);
    // ---- 6. le tapis roulant (en bas à gauche, dans la boucle) : il sort de la machine
    { const y = 484; s.push(`<rect x="150" y="${y}" width="160" height="22" rx="11" fill="#2A2238" stroke="${INK}" stroke-width="3"/>`);
      for (let x = 162; x < 304; x += 22) s.push(`<circle cx="${x}" cy="${y + 11}" r="7" fill="#8A8AA0" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="${y + 11}" r="2" fill="${INK}"/>`);
      [[170, "#3A2470"], [290, "#3A2470"]].forEach(([x, c]) => s.push(`<path d="M${x - 6} ${y + 22}L${x - 12} ${SOL}H${x + 12}L${x + 6} ${y + 22}Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`)); }
    // ---- 7. la cuve qui bouillonne (à droite, dans la boucle) et son pupitre à levier
    { const x = 840, y = 470;
      s.push(`<path d="M${x - 70} ${y}Q${x - 74} ${SOL - 4} ${x - 40} ${SOL - 2}H${x + 40}Q${x + 74} ${SOL - 4} ${x + 70} ${y}Z" fill="#3A3A50" stroke="${INK}" stroke-width="3.5"/><ellipse cx="${x}" cy="${y}" rx="70" ry="14" fill="#8A3AE0" stroke="${INK}" stroke-width="3"/><ellipse cx="${x - 10}" cy="${y - 2}" rx="46" ry="7" fill="#C88AFF" opacity=".7"/>`);
      s.push(`<path d="M${x - 60} ${y + 26}Q${x} ${y + 34} ${x + 60} ${y + 26}" stroke="#6A6A84" stroke-width="5" fill="none"/>`); }
    { const x = 740, y = 470; s.push(`<path d="M${x - 30} ${SOL}V${y + 20}H${x + 24}L${x + 30} ${SOL}Z" fill="#2E8C84" stroke="${INK}" stroke-width="3"/><path d="M${x - 24} ${y + 20}L${x - 18} ${y}H${x + 16}L${x + 24} ${y + 20}Z" fill="#3FB5A8" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<path d="M${x + 4} ${y + 8}L${x + 22} ${y - 26}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="${x + 23}" cy="${y - 28}" r="8" fill="#E8304A" stroke="${INK}" stroke-width="2.5"/>`); }
    // ---- 8. les petits monstres (inventés) : sur le tapis, près de la cuve, à la fenêtre
    const monstre = (type, x, y, k) => { let m = "";
      if (type === 0) m = `<path d="M-22 0C-26 -30 -14 -42 0 -42S26 -30 22 0Z" fill="#9A5AF0" stroke="${INK}" stroke-width="2.6"/><path d="M-4 -40L0 -56L5 -40Z" fill="#FFE36A" stroke="${INK}" stroke-width="2"/>` +
        [[-9, -24], [0, -30], [9, -24]].map(([u, v]) => `<circle cx="${u}" cy="${v}" r="4.6" fill="#FFF"/><circle cx="${u + .8}" cy="${v + .6}" r="2.2" fill="${INK}"/>`).join("") + `<path d="M-8 -12Q0 -6 8 -12" stroke="${INK}" stroke-width="2" fill="#FF7AB8"/><path d="M-16 0v5M16 0v5" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
      else if (type === 1) { let poils = ""; for (let i = 0; i < 14; i++) { const t = i / 14 * TAU; poils += `${i ? "L" : "M"}${f(Math.cos(t) * 24)} ${f(-22 + Math.sin(t) * 22)}L${f(Math.cos(t + .22) * 18)} ${f(-22 + Math.sin(t + .22) * 17)}`; }
        m = `<path d="${poils}Z" fill="#FF9A3A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-6 -38L-10 -56M6 -38L10 -56" stroke="${INK}" stroke-width="2.4"/><circle cx="-10" cy="-58" r="6" fill="#FFF" stroke="${INK}" stroke-width="2"/><circle cx="10" cy="-58" r="6" fill="#FFF" stroke="${INK}" stroke-width="2"/><circle cx="-9" cy="-57" r="2.6" fill="${INK}"/><circle cx="11" cy="-57" r="2.6" fill="${INK}"/><path d="M-9 -16Q0 -8 9 -16Z" fill="${INK}"/><path d="M-5 -16v4M5 -16v4" stroke="#FFF" stroke-width="2.4"/>`; }
      else m = `<path d="M-24 0Q-28 -34 0 -36Q28 -34 24 0Q18 6 14 0Q10 8 6 0Q0 8 -6 0Q-12 8 -16 0Q-20 6 -24 0Z" fill="#4AD08A" stroke="${INK}" stroke-width="2.4"/><ellipse cx="-8" cy="-26" rx="6" ry="4" fill="#E8FFF0" opacity=".6"/><circle cx="-7" cy="-18" r="3.6" fill="${INK}"/><circle cx="7" cy="-18" r="3.6" fill="${INK}"/><circle cx="-6" cy="-19" r="1.2" fill="#FFF"/><circle cx="8" cy="-19" r="1.2" fill="#FFF"/><path d="M-6 -9Q0 -4 6 -9" stroke="${INK}" stroke-width="2" fill="none"/><path d="M2 -7q3 6 6 0" fill="#FF6A8A" stroke="${INK}" stroke-width="1.4"/>`;
      return `<g transform="translate(${x} ${y}) scale(${k})">${m}</g>`; };
    s.push(monstre(2, 232, SOL + 44, .72));   // la gelée verte devant le tapis
    s.push(monstre(1, 932, SOL - 2, .7));   // le touffu orange à côté de la cuve
    s.push(`<g transform="translate(930 316)">${monstre(0, 0, 0, .7)}</g>`);   // un petit violet sur le rebord de la fenêtre
    // ---- 9. la piste : une bande de tôle rivée, bords jaunes et noirs (comme les zones d'atelier)
    K.route([[INK, 40, ` opacity=".3" filter="url(#mo-flou)"`], [INK, 34], ["#FFD43B", 29], ["#22182E", 29, ` stroke-dasharray="11 11"`], ["#B8B4C8", 22], ["#8A86A0", 22, ` stroke-dasharray="2 14"`], ["#E8E4F4", 2, ` stroke-dasharray="10 12" opacity=".8"`]]);
    K.depart();
    // ---- 10. la lumière verte des cuves, par-dessus le décor
    s.push(`<radialGradient id="mo-lum" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#C8FF7A" stop-opacity=".18"/><stop offset="1" stop-color="#C8FF7A" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#mo-lum)"/>`);
    // ---- LA COUCHE VIVANTE
    // les bulles qui montent dans les cuves
    CX.forEach((x, k) => [k % 2].forEach(q => { const bx = x + (q ? 14 : -16), d = (2.2 + ((k + q) % 3) * .5).toFixed(1);
      a.push(`<circle cx="${bx}" cy="${SOL - 52}" r="${q ? 3.5 : 4.5}" fill="#F0FFE0" stroke="#1E8A3A" stroke-width="1" opacity=".85">${an(`<animate attributeName="cy" values="${SOL - 52};${CY - 56}" dur="${d}s" begin="-${(k * .4 + q).toFixed(1)}s" repeatCount="indefinite"/>`)}</circle>`); }));
    // les fumées colorées des deux cheminées
    [[340, "#FFB0E0"], [740, "#B0F0FF"]].forEach(([x, c], q) => [0].forEach(i => a.push(`<circle cx="${x}" cy="150" r="14" fill="${c}" opacity="0">${an(`<animate attributeName="cy" values="150;70" dur="3.4s" begin="${(i * 1.7 + q * .8).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="r" values="10;26" dur="3.4s" begin="${(i * 1.7 + q * .8).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.85;0" dur="3.4s" begin="${(i * 1.7 + q * .8).toFixed(1)}s" repeatCount="indefinite"/>`)}</circle>`)));
    // deux engrenages qui tournent (sur la machine, de part et d'autre du bandeau)
    [[330, 476, 24, 10, "#FFC58A", 1], [750, 476, 24, 10, "#FFC58A", -1]].forEach(([x, y, R, n, c, sens]) => a.push(`<g transform="translate(${x} ${y})"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="0;${sens * 360}" dur="9s" repeatCount="indefinite"/>`)}${engrenage(n, R, c, INK)}</g></g>`));
    // l'arc électrique entre les deux bobines (il clignote)
    a.push(`<path d="M445 176L470 164L492 182L520 158L548 180L574 162L602 180L626 166L635 176" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round" opacity="${K.anime ? 0 : .8}">${an(`<animate attributeName="opacity" values="0;1;0;1;0;0" keyTimes="0;.04;.08;.12;.16;1" dur="2.6s" repeatCount="indefinite"/>`)}</path>`);
    a.push(`<path d="M445 176L470 164L492 182L520 158L548 180L574 162L602 180L626 166L635 176" fill="none" stroke="#C8A0FF" stroke-width="9" stroke-linejoin="round" opacity="0">${an(`<animate attributeName="opacity" values="0;.5;0;.5;0;0" keyTimes="0;.04;.08;.12;.16;1" dur="2.6s" repeatCount="indefinite"/>`)}</path>`);
    // l'éclair dans les fenêtres
    [[150, 0], [930, 1.3]].forEach(([x, b]) => a.push(`<path d="M${x + 8} 200L${x - 12} 240H${x + 4}L${x - 14} 290" fill="none" stroke="#FFF6C0" stroke-width="4" opacity="0">${an(`<animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.03;.08;1" dur="5.2s" begin="${b}s" repeatCount="indefinite"/>`)}</path>`));
    // les monstres tout neufs qui avancent sur le tapis (ils sortent de la machine et tombent… dans le décor)
    [0, 1, 2].forEach(i => a.push(`<g transform="translate(296 484)"><g opacity="${K.anime ? 0 : 1}">${an(`<animateTransform attributeName="transform" type="translate" values="0 0;-140 0" dur="9s" begin="-${i * 3}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.08;.85;1" dur="9s" begin="-${i * 3}s" repeatCount="indefinite"/>`)}${monstre(i, 0, 0, .62)}</g></g>`));
    // le tentacule qui sort de la cuve en se balançant
    a.push(`<g transform="translate(860 470)"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="-10;12;-10" dur="3s" repeatCount="indefinite"/>`)}<path d="M-10 0C-14 -40 10 -60 -2 -84Q-4 -96 6 -92Q20 -70 10 -40Q6 -18 12 0Z" fill="#9A5AF0" stroke="${INK}" stroke-width="2.6"/>${[-20, -40, -60].map((y, i) => `<circle cx="${i % 2 ? 4 : 0}" cy="${y}" r="3.2" fill="#E0C0FF" stroke="${INK}" stroke-width="1"/>`).join("")}</g></g>`);
    // les bulles de la cuve violette
    [[820, 0], [856, .9], [880, 1.7]].forEach(([x, b]) => a.push(`<circle cx="${x}" cy="466" r="6" fill="#E0C0FF" stroke="${INK}" stroke-width="1.4" opacity="0">${an(`<animate attributeName="cy" values="468;440" dur="1.6s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="1.6s" begin="${b}s" repeatCount="indefinite"/>`)}</circle>`));
    // les boutons du pupitre qui clignent
    [["#FFD43B", 0], ["#FF7AB8", .5], ["#7FD0FF", 1]].forEach(([c, b], i) => a.push(`<circle cx="${724 + i * 14}" cy="480" r="4.5" fill="${c}" stroke="${INK}" stroke-width="1.4">${an(`<animate attributeName="opacity" values="1;.25;1" dur="1.5s" begin="${b}s" repeatCount="indefinite"/>`)}</circle>`));
    K.particules(6, "#C8FF7A", 2.4, "monte");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#mo-mur)"/>`, "#4A2F86", .06); RES.portraits = PORTR; RES.couleur = "#7A56C2"; return RES;
  }

  /* =====================================================================
     Avril 2028 · L'ÎLE AUX DINOSAURES (jungle préhistorique, vue de côté, matin chaud)
     Une seule scène : le volcan qui fume au fond, la jungle de fougères géantes, le grand cou-long qui broute à gauche, le tricératops
     à droite, et au milieu le grand nid de branches où cinq gros œufs tachetés gardent les pilotes (leurs portraits).
     La piste est un sentier de terre battue marqué d'empreintes. Vivant : fumée du volcan, lave qui rougeoie, œufs qui gigotent,
     ptérosaures qui traversent le ciel, libellules, lucioles.
     ===================================================================== */
  function peindreDinos(T, Z, def) {
    const K = kit(T, def, 2804, "di-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#22180C";
    const SOL = 566;
    s.push(`<linearGradient id="di-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3FA0D8"/><stop offset=".5" stop-color="#9AD8E8"/><stop offset=".8" stop-color="#FFE0A8"/><stop offset="1" stop-color="#FFC890"/></linearGradient>`);
    s.push(`<linearGradient id="di-volcan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A6A5A"/><stop offset=".45" stop-color="#6A4A40"/><stop offset="1" stop-color="#3E2A26"/></linearGradient>`);
    s.push(`<linearGradient id="di-lave" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE070"/><stop offset=".4" stop-color="#FF8A2A"/><stop offset="1" stop-color="#D8301A"/></linearGradient>`);
    s.push(`<radialGradient id="di-oeuf" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#F6EBD2"/><stop offset="1" stop-color="#D8C49A"/></radialGradient>`);
    s.push(`<linearGradient id="di-sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FBF3A"/><stop offset=".25" stop-color="#4E9A2C"/><stop offset="1" stop-color="#2F6A1E"/></linearGradient>`);
    s.push(`<linearGradient id="di-cou" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3E9A6A"/><stop offset=".5" stop-color="#6FD09A"/><stop offset="1" stop-color="#2E7A52"/></linearGradient>`);
    // ---- 1. le soleil et les nuages du matin
    K.halo(480, 262, 240, "#FFF2C0", .8); s.push(`<circle cx="480" cy="262" r="42" fill="#FFF0A8" stroke="#FFC84A" stroke-width="5"/>`);
    s.push(nuageR(300, 196, .55, "#FFFFFF", "#D8EEF8", .9), nuageR(990, 196, .45, "#FFFFFF", "#D8EEF8", .85), nuageR(600, 330, .4, "#FFFFFF", "#D8EEF8", .8));
    // ---- 2. le volcan au fond (à droite), sa lave et ses coulées
    s.push(`<path d="M520 ${SOL - 90}L700 200Q740 166 790 170Q840 166 880 200L1090 ${SOL - 120}V${SOL}H520Z" fill="url(#di-volcan)" stroke="#2A1A16" stroke-width="3"/>`);
    s.push(`<path d="M700 200Q740 166 790 170Q840 166 880 200Q840 214 790 210Q740 214 700 200Z" fill="url(#di-lave)" stroke="#2A1A16" stroke-width="3"/>`);
    s.push(`<path d="M760 208Q752 260 720 300Q706 330 712 360" fill="none" stroke="url(#di-lave)" stroke-width="12" stroke-linecap="round"/><path d="M820 210Q830 250 860 280Q880 300 870 340" fill="none" stroke="url(#di-lave)" stroke-width="9" stroke-linecap="round"/>`);
    s.push(`<path d="M720 230L760 216M840 216L870 236M640 320L700 260" stroke="#A88878" stroke-width="3" opacity=".5"/>`);
    K.halo(790, 190, 120, "#FF9A40", .5);
    // ---- 3. les collines de jungle (deux plans) et les palmiers-fougères
    s.push(`<path d="M-10 ${SOL - 120}Q120 ${SOL - 200} 260 ${SOL - 150}T540 ${SOL - 160}T820 ${SOL - 130}T1090 ${SOL - 160}V${SOL}H-10Z" fill="#5FAE5A" stroke="#2E6A2A" stroke-width="3"/>`);
    s.push(`<path d="M-10 ${SOL - 60}Q160 ${SOL - 120} 320 ${SOL - 80}T640 ${SOL - 90}T940 ${SOL - 70}T1090 ${SOL - 90}V${SOL}H-10Z" fill="#3E9440" stroke="#1E5A20" stroke-width="3"/>`);
    const cycas = (x, b, h, k) => { s.push(`<path d="M${x - 7 * k} ${b}L${x - 4 * k} ${b - h}H${x + 4 * k}L${x + 7 * k} ${b}Z" fill="#8A5A2A" stroke="${INK}" stroke-width="2.4"/>`);
      for (let y = b - 8; y > b - h; y -= 10 * k) s.push(`<path d="M${x - 6 * k} ${y}l${6 * k} -5l${6 * k} 5" fill="none" stroke="#5A3A16" stroke-width="2"/>`);
      [-160, -130, -100, -80, -50, -20].forEach((g, i) => { const t = g * PI / 180, L = (60 + (i % 2) * 14) * k, ex = x + Math.cos(t) * L, ey = b - h + Math.sin(t) * L * .4 + L * .32;
        s.push(`<path d="M${x} ${b - h}Q${f(x + Math.cos(t) * L * .5)} ${f(b - h + Math.sin(t) * L * .6 - 10 * k)} ${f(ex)} ${f(ey)}" fill="none" stroke="#1E6A2A" stroke-width="${f(12 * k)}" stroke-linecap="round"/><path d="M${x} ${b - h}Q${f(x + Math.cos(t) * L * .5)} ${f(b - h + Math.sin(t) * L * .6 - 10 * k)} ${f(ex)} ${f(ey)}" fill="none" stroke="#5ACB4A" stroke-width="${f(4 * k)}" stroke-dasharray="${f(3 * k)} ${f(3 * k)}"/>`); }); };
    cycas(60, SOL - 40, 150, 1); cycas(1010, SOL - 60, 130, .95); cycas(640, SOL - 110, 110, .7); cycas(390, SOL - 120, 90, .65);
    // ---- 4. LE GRAND COU-LONG (à gauche) : corps vert à taches, très long cou qui monte vers les feuilles
    { const bx = 220, by = SOL - 12;
      s.push(`<ellipse cx="${bx + 10}" cy="${SOL + 2}" rx="120" ry="10" fill="#000" opacity=".2"/>`);
      s.push(`<path d="M${bx + 100} ${by - 60}Q${bx + 170} ${by - 70} ${bx + 210} ${by - 20}Q${bx + 170} ${by - 40} ${bx + 110} ${by - 30}Z" fill="#3E9A6A" stroke="${INK}" stroke-width="3"/>`);   // la queue
      [[bx - 60, 1], [bx + 60, 1], [bx - 34, 0], [bx + 84, 0]].forEach(([x, q]) => s.push(`<rect x="${x - 15}" y="${by - 50}" width="30" height="${q ? 62 : 56}" rx="12" fill="${q ? "#4EB07A" : "#3A8A5E"}" stroke="${INK}" stroke-width="3"/>`));
      s.push(`<path d="M${bx - 100} ${by - 60}Q${bx - 96} ${by - 140} ${bx} ${by - 140}Q${bx + 110} ${by - 140} ${bx + 120} ${by - 50}Q${bx + 60} ${by - 30} ${bx} ${by - 34}Q${bx - 80} ${by - 30} ${bx - 100} ${by - 60}Z" fill="url(#di-cou)" stroke="${INK}" stroke-width="3.5"/>`);
      s.push(`<path d="M${bx - 84} ${by - 52}Q${bx} ${by - 22} ${bx + 104} ${by - 46}Q${bx} ${by - 40} ${bx - 84} ${by - 52}Z" fill="#CFEFB8" opacity=".75"/>`);   // le ventre clair
      [[bx - 60, 1], [bx + 60, 1]].forEach(([x]) => s.push(`<path d="M${x - 11} ${by + 10}v-4M${x} ${by + 11}v-4M${x + 11} ${by + 10}v-4" stroke="#FFF6E0" stroke-width="4" stroke-linecap="round"/>`));   // les ongles
      [[-40, -110, 12], [0, -120, 9], [40, -104, 11], [76, -86, 8], [-66, -84, 8]].forEach(([u, v, R]) => s.push(`<ellipse cx="${bx + u}" cy="${by + v}" rx="${R}" ry="${R * .7}" fill="#2E7A52" opacity=".7"/>`));
      // le cou (vers le haut à gauche) et la tête qui broute la cime
      s.push(`<path d="M${bx - 92} ${by - 96}C${bx - 120} ${by - 200} ${bx - 120} ${by - 300} ${bx - 70} ${by - 370}L${bx - 44} ${by - 360}C${bx - 84} ${by - 290} ${bx - 80} ${by - 200} ${bx - 48} ${by - 120}Z" fill="url(#di-cou)" stroke="${INK}" stroke-width="3.5"/>`);
      s.push(`<ellipse cx="${bx - 46}" cy="${by - 378}" rx="30" ry="18" fill="#4EB07A" stroke="${INK}" stroke-width="3" transform="rotate(-14 ${bx - 46} ${by - 378})"/><circle cx="${bx - 40}" cy="${by - 386}" r="4.5" fill="${INK}"/><circle cx="${bx - 38.5}" cy="${by - 387.5}" r="1.5" fill="#FFF"/><path d="M${bx - 26} ${by - 370}q8 2 12 -2" stroke="${INK}" stroke-width="2" fill="none"/><circle cx="${bx - 20}" cy="${by - 382}" r="1.6" fill="${INK}"/>`);
      s.push(`<path d="M${bx - 16} ${by - 372}l14 6l-4 -12z" fill="#5ACB4A" stroke="${INK}" stroke-width="1.6"/>`); }
    // ---- 5. LE TRICÉRATOPS (à droite) : collerette orange, trois cornes, il regarde le nid
    { const x = 860, y = SOL - 6;
      s.push(`<ellipse cx="${x}" cy="${SOL + 2}" rx="90" ry="9" fill="#000" opacity=".2"/>`);
      s.push(`<path d="M${x + 70} ${y - 50}Q${x + 120} ${y - 40} ${x + 130} ${y - 14}Q${x + 100} ${y - 30} ${x + 74} ${y - 24}Z" fill="#E88A3A" stroke="${INK}" stroke-width="3"/>`);
      [[x + 50, 1], [x - 20, 1], [x + 30, 0], [x - 40, 0]].forEach(([u, q]) => s.push(`<rect x="${u - 13}" y="${y - 40}" width="26" height="${q ? 42 : 38}" rx="10" fill="${q ? "#F29A4A" : "#D07A2A"}" stroke="${INK}" stroke-width="3"/>`));
      s.push(`<path d="M${x - 60} ${y - 54}Q${x - 50} ${y - 110} ${x + 10} ${y - 110}Q${x + 80} ${y - 108} ${x + 84} ${y - 40}Q${x + 30} ${y - 24} ${x - 30} ${y - 30}Z" fill="#F29A4A" stroke="${INK}" stroke-width="3.5"/>`);
      [[-10, -84, 10], [24, -90, 8], [50, -70, 9]].forEach(([u, v, R]) => s.push(`<circle cx="${x + u}" cy="${y + v}" r="${R}" fill="#D07A2A" opacity=".75"/>`));
      // la tête : collerette, trois cornes, bec
      s.push(`<path d="M${x - 50} ${y - 140}Q${x - 10} ${y - 150} ${x - 6} ${y - 100}Q${x - 14} ${y - 60} ${x - 50} ${y - 56}Z" fill="#FFB060" stroke="${INK}" stroke-width="3"/>`);
      for (let i = 0; i < 5; i++) { const t = -PI / 2 + i * .4 - .2; s.push(`<circle cx="${f(x - 32 + Math.cos(t) * 40)}" cy="${f(y - 100 + Math.sin(t) * 40)}" r="6" fill="#FFE0A0" stroke="${INK}" stroke-width="2"/>`); }
      s.push(`<path d="M${x - 40} ${y - 110}Q${x - 90} ${y - 112} ${x - 104} ${y - 74}L${x - 110} ${y - 58}Q${x - 80} ${y - 50} ${x - 40} ${y - 64}Z" fill="#F29A4A" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<path d="M${x - 62} ${y - 104}L${x - 102} ${y - 140}L${x - 70} ${y - 112}Z" fill="#FFF6E0" stroke="${INK}" stroke-width="2.4"/><path d="M${x - 44} ${y - 108}L${x - 74} ${y - 148}L${x - 52} ${y - 114}Z" fill="#FFF6E0" stroke="${INK}" stroke-width="2.4"/><path d="M${x - 98} ${y - 80}L${x - 112} ${y - 100}L${x - 92} ${y - 86}Z" fill="#FFF6E0" stroke="${INK}" stroke-width="2"/>`);
      s.push(`<circle cx="${x - 72}" cy="${y - 92}" r="5" fill="#FFF" stroke="${INK}" stroke-width="1.6"/><circle cx="${x - 73}" cy="${y - 92}" r="2.6" fill="${INK}"/><path d="M${x - 108} ${y - 62}q12 4 22 -2" stroke="${INK}" stroke-width="2" fill="none"/>`); }
    // ---- 6. le sol de la jungle, les fougères du premier plan
    s.push(`<path d="M-10 ${SOL}Q270 ${SOL - 10} 540 ${SOL}T1090 ${SOL}V${H + 10}H-10Z" fill="url(#di-sol)" stroke="#1E5A20" stroke-width="3"/>`);
    for (let i = 0; i < 40; i++) { const x = r() * W, y = SOL + 10 + r() * (H - SOL - 20); s.push(`<path d="M${f(x)} ${f(y)}l-4 -10M${f(x)} ${f(y)}l1 -12M${f(x)} ${f(y)}l5 -9" stroke="#2A6A1A" stroke-width="2" stroke-linecap="round" opacity=".6"/>`); }
    const fougere = (x, y, k, sd) => { for (let j = 0; j < 4; j++) { const t = (-150 + j * 30) * PI / 180 * sd + (sd < 0 ? PI : 0), L = (50 + j * 8) * k, ex = x + Math.cos(t) * L, ey = y + Math.sin(t) * L;
      let d = `M${x} ${y}Q${f(x + Math.cos(t) * L * .5)} ${f(y + Math.sin(t) * L * .5 - 16 * k)} ${f(ex)} ${f(ey)}`; s.push(`<path d="${d}" fill="none" stroke="#1E6A2A" stroke-width="${f(10 * k)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#6ED050" stroke-width="${f(5 * k)}" stroke-dasharray="${f(4 * k)} ${f(2 * k)}" stroke-linecap="round"/>`); } };
    fougere(330, SOL + 6, .9, 1); fougere(756, SOL + 6, .9, -1); fougere(1050, H - 30, 1, -1); fougere(40, H - 30, 1, 1);
    // ---- 7. LE GRAND NID (au milieu) : branches tressées, cinq œufs tachetés, chacun garde un pilote (son portrait)
    { const x = 540, y = 540;
      s.push(`<ellipse cx="${x}" cy="${y + 26}" rx="200" ry="16" fill="#000" opacity=".22"/>`);
      s.push(`<path d="M${x - 196} ${y - 20}Q${x - 200} ${y + 34} ${x - 120} ${y + 36}H${x + 120}Q${x + 200} ${y + 34} ${x + 196} ${y - 20}Q${x} ${y + 6} ${x - 196} ${y - 20}Z" fill="#8A5A2A" stroke="${INK}" stroke-width="3.5"/>`);
      for (let i = 0; i < 26; i++) { const u = x - 190 + r() * 380, v = y - 12 + r() * 40, l = 30 + r() * 40, t = (r() - .5) * .8; s.push(`<path d="M${f(u - Math.cos(t) * l / 2)} ${f(v - Math.sin(t) * l / 2)}L${f(u + Math.cos(t) * l / 2)} ${f(v + Math.sin(t) * l / 2)}" stroke="${i % 3 ? "#B07A3A" : "#5A3A16"}" stroke-width="${f(3 + r() * 2)}" stroke-linecap="round"/>`); } }
    const PORTR = [], EX = [412, 476, 540, 604, 668], EY = [466, 456, 450, 456, 466], OEUFS = [];
    COULEURS_5.forEach((c, k) => { const x = EX[k], y = EY[k];
      const oeuf = `<path d="M0 -50C26 -50 34 -14 34 8C34 30 20 42 0 42S-34 30 -34 8C-34 -14 -26 -50 0 -50Z" fill="url(#di-oeuf)" stroke="${INK}" stroke-width="3"/>` +
        [[-20, -24, 4], [22, -8, 5], [-24, 18, 5], [16, 28, 4], [6, -40, 3]].map(([u, v, R]) => `<ellipse cx="${u}" cy="${v}" rx="${R}" ry="${R * .8}" fill="${c}" opacity=".7"/>`).join("") +
        `<path d="M-18 -42l7 6l5 -7l6 7l6 -6l6 7" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
      OEUFS.push([x, y + 14, oeuf]);
      s.push(`<g transform="translate(${x} ${y + 14})">${oeuf}</g>`);
      s.push(rondP(x, y + 6, 25, c, INK));
      PORTR.push({ k, x, y: y + 6, r: 21 }); });
    COULEURS_5.forEach((c, k) => s.push(nomP(k, EX[k], EY[k] + 52, "#3A2410", "", 12)));
    // ---- 8. la piste : un sentier de terre battue, bordé de cailloux, marqué d'empreintes à trois doigts
    K.route([[INK, 40, ` opacity=".3" filter="url(#di-flou)"`], ["#5A3A1A", 34], ["#E8C088", 27], ["#C89A5A", 27, ` stroke-dasharray="3 9"`]]);
    { let d = ""; for (let i = 0; i < K.N; i += 9) { const p = K.P[i], [nx, ny, tx, ty] = K.nrm(i), sd = (i / 9) % 2 ? 5 : -5, cx = p[0] + nx * sd, cy = p[1] + ny * sd, A = Math.atan2(ty, tx);
      [-.5, 0, .5].forEach(g => d += `M${f(cx)} ${f(cy)}l${f(Math.cos(A + g) * 6)} ${f(Math.sin(A + g) * 6)}`); } s.push(`<path d="${d}" stroke="#8A5A2A" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>`); }
    K.depart();
    s.push(`<radialGradient id="di-lum" cx=".16" cy=".14" r="1"><stop offset="0" stop-color="#FFF2C0" stop-opacity=".3"/><stop offset=".6" stop-color="#FFF2C0" stop-opacity=".04"/><stop offset="1" stop-color="#3A2A10" stop-opacity=".12"/></radialGradient><rect width="${W}" height="${H}" fill="url(#di-lum)"/>`);
    // ---- LA COUCHE VIVANTE
    // la fumée du volcan
    [0, 1, 2].forEach(i => a.push(`<circle cx="790" cy="170" r="20" fill="#8A7A80" opacity="0">${an(`<animate attributeName="cy" values="170;40" dur="6s" begin="${i * 2}s" repeatCount="indefinite"/><animate attributeName="r" values="16;50" dur="6s" begin="${i * 2}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.7;0" dur="6s" begin="${i * 2}s" repeatCount="indefinite"/>`)}</circle>`));
    a.push(`<ellipse cx="790" cy="196" rx="80" ry="14" fill="#FFE070" opacity=".3">${an(`<animate attributeName="opacity" values=".15;.6;.15" dur="2.4s" repeatCount="indefinite"/>`)}</ellipse>`);
    // les œufs qui gigotent (l'un après l'autre)
    // un éclat brille sur la coquille de chaque œuf, l'un après l'autre
    OEUFS.forEach(([x, y], k) => a.push(`<path d="${etoile5(9, .35)}" transform="translate(${x + 20} ${y - 34})" fill="#FFFBE0" stroke="#C89A3A" stroke-width="1" opacity="${K.anime ? 0 : .9}">${an(`<animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.06;.14;1" dur="5s" begin="${k}s" repeatCount="indefinite"/>`)}</path>`));
    // deux ptérosaures qui traversent le ciel en battant des ailes
    const ptero = c => `<g><g>${an(`<animateTransform attributeName="transform" type="scale" values="1 1;1 -.4;1 1" dur=".9s" repeatCount="indefinite"/>`)}<path d="M0 0Q-20 -18 -44 -8Q-24 -4 -10 6ZM0 0Q20 -18 44 -8Q24 -4 10 6Z" fill="${c}" stroke="${INK}" stroke-width="2"/></g><path d="M-8 4Q0 -2 10 2L22 -2L12 6Q0 10 -8 4Z" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M10 0L4 -8" stroke="${INK}" stroke-width="2.4"/></g>`;
    [[-120, 150, 30, 0, "#C86A4A"], [1200, 230, 38, 10, "#8A5AA0"]].forEach(([x0, y, d, b, c], q) => a.push(K.anime ? `<g><animateTransform attributeName="transform" type="translate" values="${x0} ${y};${q ? -120 : 1200} ${y - 40}" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/><g transform="scale(${q ? -1 : 1} 1)">${ptero(c)}</g></g>` : `<g transform="translate(${q ? 640 : 400} ${y})"><g transform="scale(${q ? -1 : 1} 1)">${ptero(c)}</g></g>`));
    // deux libellules au-dessus des fougères
    [[300, 520, "#4AC8F0"], [780, 500, "#F04AA8"]].forEach(([x, y, c], q) => a.push(`<g transform="translate(${x} ${y})"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;${q ? -40 : 40} -24;${q ? -10 : 20} 8;0 0" dur="${q ? 7 : 8}s" repeatCount="indefinite"/>`)}<path d="M-12 0H12" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><ellipse cx="-2" cy="-6" rx="4" ry="9" fill="${c}" opacity=".7" transform="rotate(-30)"/><ellipse cx="4" cy="-6" rx="4" ry="9" fill="${c}" opacity=".7" transform="rotate(30)"/></g></g>`));
    K.particules(10, "#FFF6A0", 2.4, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#di-ciel)"/>`, "#FFC890", .06); RES.portraits = PORTR; RES.couleur = "#9AD8E8"; return RES;
  }

  /* =====================================================================
     Mai 2028 · LE JAPON DES SAMOURAÏS (printemps, fin d'après-midi rose)
     Une seule scène : le grand château à toits courbes au milieu de la boucle, la montagne enneigée derrière, le cerisier en fleurs
     à gauche, le portique rouge à droite ; devant le château, une corde tendue porte cinq lanternes de papier rouge (les portraits) ;
     en bas, l'étang aux carpes, que la piste franchit sur le pont rouge. Vivant : pétales qui tombent, lanternes qui luisent,
     carpes qui nagent, grues qui passent, reflets de l'eau.
     ===================================================================== */
  function peindreJapon(T, Z, def) {
    const K = kit(T, def, 2805, "jp-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#2A1418";
    const SOL = 540;
    s.push(`<linearGradient id="jp-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FA8DC"/><stop offset=".45" stop-color="#C8D8F0"/><stop offset=".75" stop-color="#FFD8D0"/><stop offset="1" stop-color="#FFC0B0"/></linearGradient>`);
    s.push(`<linearGradient id="jp-mont" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A9AC8"/><stop offset=".5" stop-color="#6A78B0"/><stop offset="1" stop-color="#4A5890"/></linearGradient>`);
    s.push(`<radialGradient id="jp-lant" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#FF8A6A"/><stop offset=".55" stop-color="#E0302A"/><stop offset="1" stop-color="#A0141A"/></radialGradient>`);
    s.push(`<linearGradient id="jp-toit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A5A78"/><stop offset="1" stop-color="#26324A"/></linearGradient>`);
    s.push(`<linearGradient id="jp-eau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5AC0D8"/><stop offset="1" stop-color="#2A7AA8"/></linearGradient>`);
    s.push(`<linearGradient id="jp-mur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#F2EEE6"/><stop offset="1" stop-color="#D8D0C4"/></linearGradient>`);
    // ---- 1. le grand soleil pâle (à droite) et des bandes de nuages
    K.halo(870, 250, 220, "#FFE8D8", .8); s.push(`<circle cx="870" cy="250" r="66" fill="#FF8A78" opacity=".85"/>`);
    [[180, 210, 160], [760, 300, 200], [520, 150, 140]].forEach(([x, y, w]) => s.push(`<path d="M${x - w / 2} ${y}h${w}q14 0 14 -8q0 -8 -14 -8h-${w * .6}" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity=".7"/>`));
    // ---- 2. la montagne enneigée (à gauche, derrière le château)
    s.push(`<path d="M-10 ${SOL - 60}L250 190Q290 168 330 190L640 ${SOL - 80}V${SOL}H-10Z" fill="url(#jp-mont)" stroke="#3A4878" stroke-width="3"/>`);
    s.push(`<path d="M250 190Q290 168 330 190L372 236L350 230L336 250L314 232L296 256L280 234L258 250L246 232L212 244Z" fill="#FFFFFF" stroke="#3A4878" stroke-width="2.5" stroke-linejoin="round"/>`);
    // les collines bleu-vert et les pins
    s.push(`<path d="M-10 ${SOL - 30}Q200 ${SOL - 110} 420 ${SOL - 60}T860 ${SOL - 70}T1090 ${SOL - 50}V${SOL}H-10Z" fill="#7AB08A" stroke="#3A6A4A" stroke-width="3"/>`);
    const pin = (x, y, k) => s.push(`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-3 0V-40M0 -30L18 -44M-2 -18L-20 -30" stroke="#4A2A1A" stroke-width="5" stroke-linecap="round"/><ellipse cx="20" cy="-48" rx="22" ry="9" fill="#2E6A4A"/><ellipse cx="-20" cy="-34" rx="18" ry="8" fill="#2E6A4A"/><ellipse cx="0" cy="-48" rx="16" ry="8" fill="#3A8058"/></g>`);
    pin(720, SOL - 50, 1); pin(990, SOL - 40, 1.1); pin(90, SOL - 60, .9);
    // ---- 3. LE CHÂTEAU (dans la boucle) : socle de pierre, trois étages blancs, toits courbes et ornements dorés
    { const cx = 540;
      s.push(`<path d="M${cx - 170} ${SOL - 70}L${cx - 140} ${SOL - 160}H${cx + 140}L${cx + 170} ${SOL - 70}Z" fill="#8A8478" stroke="${INK}" stroke-width="3"/>`);
      for (let y = SOL - 150, j = 0; y < SOL - 70; y += 16, j++) { const k = (y - (SOL - 160)) / 90, x0 = cx - 140 - k * 30, x1 = cx + 140 + k * 30; s.push(`<path d="M${f(x0)} ${y}H${f(x1)}" stroke="#5A5448" stroke-width="1.6"/>`); for (let x = x0 + (j % 2 ? 14 : 0); x < x1; x += 28) s.push(`<path d="M${f(x)} ${y - 16}v16" stroke="#6A6458" stroke-width="1.2"/>`); }
      const etage = (y, w, h, toitW) => { s.push(`<rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" fill="url(#jp-mur)" stroke="${INK}" stroke-width="3"/>`);
        for (let x = cx - w / 2 + 20; x < cx + w / 2 - 10; x += 34) s.push(`<rect x="${x}" y="${y + h * .3}" width="16" height="${h * .42}" fill="#3A2A2A" stroke="${INK}" stroke-width="1.5"/><path d="M${x + 8} ${y + h * .3}v${h * .42}" stroke="#8A6A5A" stroke-width="1.4"/>`);
        s.push(`<path d="M${cx - toitW / 2 - 16} ${y + 4}Q${cx - toitW / 2} ${y - 2} ${cx - toitW / 2 + 10} ${y - 18}H${cx + toitW / 2 - 10}Q${cx + toitW / 2} ${y - 2} ${cx + toitW / 2 + 16} ${y + 4}Q${cx} ${y - 6} ${cx - toitW / 2 - 16} ${y + 4}Z" fill="url(#jp-toit)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
        s.push(`<path d="M${cx - toitW / 2 + 14} ${y - 14}H${cx + toitW / 2 - 14}" stroke="#8A9AC0" stroke-width="2.4" opacity=".8"/>`); };
      etage(SOL - 214, 240, 54, 300); etage(SOL - 268, 180, 50, 236); etage(SOL - 318, 120, 46, 170);
      // le toit du sommet (à pignon) et ses deux poissons dorés
      s.push(`<path d="M${cx - 96} ${SOL - 316}Q${cx - 60} ${SOL - 330} ${cx - 40} ${SOL - 366}H${cx + 40}Q${cx + 60} ${SOL - 330} ${cx + 96} ${SOL - 316}Q${cx} ${SOL - 326} ${cx - 96} ${SOL - 316}Z" fill="url(#jp-toit)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
      s.push(`<path d="M${cx - 30} ${SOL - 350}L${cx} ${SOL - 366}L${cx + 30} ${SOL - 350}Z" fill="#F2F0EA" stroke="${INK}" stroke-width="2"/><circle cx="${cx}" cy="${SOL - 354}" r="5" fill="#E2B33C" stroke="${INK}" stroke-width="1.6"/>`);
      [-1, 1].forEach(sd => s.push(`<path d="M${cx + sd * 40} ${SOL - 366}q${sd * 4} -14 ${sd * 14} -16q${sd * -6} 6 ${sd * -2} 12q${sd * 6} -2 ${sd * 6} 6z" fill="#F2C43C" stroke="${INK}" stroke-width="1.8"/>`));
      // le grand portail du socle
      s.push(`<path d="M${cx - 30} ${SOL - 70}V${SOL - 120}H${cx + 30}V${SOL - 70}Z" fill="#3A2A2A" stroke="${INK}" stroke-width="3"/><path d="M${cx - 40} ${SOL - 120}H${cx + 40}" stroke="#6A3A2A" stroke-width="7"/>`);
      K.halo(cx, SOL - 220, 200, "#FFE8D8", .25); }
    // ---- 4. le cerisier en fleurs (à gauche) et le portique rouge (à droite)
    { const x = 220, b = SOL + 20; s.push(`<path d="M${x - 16} ${b}Q${x - 10} ${b - 80} ${x - 30} ${b - 140}M${x - 12} ${b - 90}Q${x + 30} ${b - 130} ${x + 70} ${b - 140}M${x - 26} ${b - 130}Q${x - 70} ${b - 160} ${x - 100} ${b - 150}" fill="none" stroke="#4A2A2A" stroke-width="14" stroke-linecap="round"/>`);
      s.push(`<path d="M${x - 16} ${b}Q${x - 10} ${b - 80} ${x - 30} ${b - 140}" fill="none" stroke="#7A4A3A" stroke-width="5" stroke-linecap="round" opacity=".6"/>`);
      [[x - 40, b - 170, 60], [x + 50, b - 160, 52], [x - 100, b - 160, 44], [x + 4, b - 200, 50], [x + 90, b - 140, 36], [x - 130, b - 130, 34]].forEach(([u, v, R]) => s.push(`<circle cx="${u + 4}" cy="${v + 6}" r="${R}" fill="#E07AA0"/>`));
      [[x - 40, b - 170, 60], [x + 50, b - 160, 52], [x - 100, b - 160, 44], [x + 4, b - 200, 50], [x + 90, b - 140, 36], [x - 130, b - 130, 34]].forEach(([u, v, R]) => s.push(`<circle cx="${u}" cy="${v}" r="${R}" fill="#FFB8D0"/>`));
      for (let i = 0; i < 40; i++) { const u = x - 160 + r() * 280, v = b - 240 + r() * 140; s.push(`<circle cx="${f(u)}" cy="${f(v)}" r="${f(3 + r() * 3)}" fill="${i % 3 ? "#FFFFFF" : "#F090B8"}" opacity=".85"/>`); } }
    { const x = 860, b = SOL + 10, w = 130; s.push(`<rect x="${x - w / 2 + 14}" y="${b - 150}" width="16" height="150" fill="#D8302A" stroke="${INK}" stroke-width="3"/><rect x="${x + w / 2 - 30}" y="${b - 150}" width="16" height="150" fill="#D8302A" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<path d="M${x - w / 2 - 14} ${b - 160}Q${x} ${b - 150} ${x + w / 2 + 14} ${b - 160}L${x + w / 2 + 6} ${b - 146}Q${x} ${b - 140} ${x - w / 2 - 6} ${b - 146}Z" fill="#2A1418" stroke="${INK}" stroke-width="2"/><path d="M${x - w / 2 - 6} ${b - 144}H${x + w / 2 + 6}V${b - 132}H${x - w / 2 - 6}Z" fill="#D8302A" stroke="${INK}" stroke-width="2.5"/>`);
      s.push(`<rect x="${x - w / 2 + 4}" y="${b - 118}" width="${w - 8}" height="12" fill="#D8302A" stroke="${INK}" stroke-width="2.5"/><rect x="${x - 10}" y="${b - 132}" width="20" height="16" fill="#2A1418"/>`); }
    // ---- 5. le sol (gravier clair), l'étang et ses nénuphars
    s.push(`<path d="M-10 ${SOL}H${W + 10}V${H + 10}H-10Z" fill="#E8DCC4"/><path d="M-10 ${SOL}H${W + 10}" stroke="#A89878" stroke-width="3"/>`);
    for (let i = 0; i < 14; i++) { const y = SOL + 10 + i * 12; s.push(`<path d="M-10 ${y}Q200 ${y - 4} 400 ${y}T800 ${y}T1100 ${y}" fill="none" stroke="#CDBE9C" stroke-width="1.6" opacity=".7"/>`); }   // le gravier ratissé
    s.push(`<path d="M300 ${SOL + 34}Q540 ${SOL + 10} 780 ${SOL + 34}Q860 ${SOL + 90} 780 ${H - 30}Q540 ${H + 10} 300 ${H - 30}Q220 ${SOL + 90} 300 ${SOL + 34}Z" fill="url(#jp-eau)" stroke="#5A5448" stroke-width="5"/>`);
    [[360, SOL + 70], [720, SOL + 62], [690, H - 50], [400, H - 46]].forEach(([x, y]) => s.push(`<path d="M${x} ${y}m-14 0a14 8 0 1 0 28 0a14 8 0 1 0 -28 0" fill="#4AA84A" stroke="#2A6A2A" stroke-width="2"/><path d="M${x} ${y}l14 -3" stroke="#2A6A2A" stroke-width="2"/>`));
    [[300, SOL + 40, 22], [790, SOL + 40, 18], [270, H - 40, 18], [810, H - 40, 20]].forEach(([x, y, R]) => s.push(`<ellipse cx="${x}" cy="${y}" rx="${R}" ry="${R * .6}" fill="#9A9488" stroke="${INK}" stroke-width="2.4"/><ellipse cx="${x - 4}" cy="${y - 3}" rx="${R * .5}" ry="${R * .25}" fill="#C8C2B4"/>`));
    // ---- 6. la corde des cinq lanternes (devant le château) : chaque pilote dans sa lanterne
    s.push(`<path d="M356 ${SOL}V400M724 ${SOL}V400" stroke="#5A3A2A" stroke-width="9" stroke-linecap="round"/><path d="M356 404Q540 444 724 404" fill="none" stroke="#2A1418" stroke-width="3"/>`);
    const PORTR = [], LX = [412, 476, 540, 604, 668], ly = x => 404 + 40 * (1 - ((x - 540) / 184) ** 2) - 0;
    COULEURS_5.forEach((c, k) => { const x = LX[k], y0 = ly(x), y = y0 + 52;
      s.push(`<path d="M${x} ${f(y0)}V${y - 42}" stroke="#2A1418" stroke-width="2"/>`);
      s.push(`<rect x="${x - 14}" y="${y - 46}" width="28" height="9" rx="2" fill="#2A1418"/><rect x="${x - 14}" y="${y + 37}" width="28" height="9" rx="2" fill="#2A1418"/>`);
      s.push(`<ellipse cx="${x}" cy="${y}" rx="31" ry="40" fill="url(#jp-lant)" stroke="${INK}" stroke-width="3"/>`);
      for (let i = -3; i <= 3; i++) { const yy = y + i * 10.5, w = 31 * Math.sqrt(Math.max(0, 1 - (i * 10.5 / 40) ** 2)); s.push(`<path d="M${f(x - w)} ${f(yy)}Q${x} ${f(yy + 3)} ${f(x + w)} ${f(yy)}" fill="none" stroke="#7A0A10" stroke-width="1.4" opacity=".6"/>`); }
      s.push(rondP(x, f(y), 24, c, INK));
      s.push(`<path d="M${x} ${y + 46}v8" stroke="#2A1418" stroke-width="2"/><rect x="${x - 26}" y="${y + 54}" width="52" height="18" rx="2" fill="#FFF8E6" stroke="${INK}" stroke-width="1.8"/>`);
      s.push(nomP(k, x, y + 67, "#2A1418", "", 12));
      PORTR.push({ k, x, y: +f(y), r: 20 }); });
    // ---- 7. la piste : des dalles de pierre grise ; sur l'étang, elle passe sur le pont rouge (rambardes par-dessus)
    K.route([[INK, 40, ` opacity=".3" filter="url(#jp-flou)"`], ["#4A4440", 34], ["#C8C2B4", 27], ["#9A9488", 27, ` stroke-dasharray="2.4 14"`]]);
    { const y = K.P.reduce((m, p) => p[1] > m ? p[1] : m, 0) - 4;   // le bas de la boucle (l'étang)
      [-21, 21].forEach(dy => { s.push(`<path d="M380 ${y + dy}Q540 ${y + dy - 8} 700 ${y + dy}" fill="none" stroke="${INK}" stroke-width="9"/><path d="M380 ${y + dy}Q540 ${y + dy - 8} 700 ${y + dy}" fill="none" stroke="#E0302A" stroke-width="5"/>`);
        for (let x = 380; x <= 700; x += 40) { const yy = y + dy - 8 * (1 - ((x - 540) / 160) ** 2); s.push(`<rect x="${x - 4}" y="${f(yy - 8)}" width="8" height="14" rx="1" fill="#E0302A" stroke="${INK}" stroke-width="1.8"/>`); } });
      [380, 700].forEach(x => [-21, 21].forEach(dy => s.push(`<circle cx="${x}" cy="${y + dy - 10}" r="6" fill="#E2B33C" stroke="${INK}" stroke-width="1.8"/>`))); }
    K.depart();
    s.push(`<radialGradient id="jp-lum" cx=".8" cy=".3" r="1"><stop offset="0" stop-color="#FFD8C8" stop-opacity=".3"/><stop offset=".6" stop-color="#FFD8C8" stop-opacity=".04"/><stop offset="1" stop-color="#3A1A30" stop-opacity=".12"/></radialGradient><rect width="${W}" height="${H}" fill="url(#jp-lum)"/>`);
    // ---- LA COUCHE VIVANTE
    // les pétales de cerisier qui tombent en tournoyant
    for (let i = 0; i < 12; i++) { const x = 60 + r() * 900, y = 120 + r() * 200, d = (7 + r() * 5).toFixed(1), b = (r() * 8).toFixed(1), p = `<path d="M0 -5Q5 -2 0 5Q-5 -2 0 -5Z" fill="${i % 3 ? "#FFC8DA" : "#FFFFFF"}" stroke="#E07AA0" stroke-width=".8"/>`;
      a.push(K.anime ? `<g><animateTransform attributeName="transform" type="translate" values="${f(x)} ${f(y)};${f(x + 60)} ${f(y + 160)};${f(x + 20)} ${f(y + 320)}" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/>${p}</g>` : `<g transform="translate(${f(x)} ${f(y + 100)})">${p}</g>`); }
    // les lanternes qui luisent
    LX.forEach((x, k) => a.push(`<ellipse cx="${x}" cy="${f(ly(x) + 52)}" rx="38" ry="46" fill="#FFB070" opacity=".12">${an(`<animate attributeName="opacity" values=".06;.22;.06" dur="${(2.4 + k * .3).toFixed(1)}s" repeatCount="indefinite"/>`)}</ellipse>`));
    // deux carpes (orange et blanche) qui font le tour de l'étang
    [["#FF7A2A", 0], ["#FFFFFF", 7]].forEach(([c, b]) => { const koi = `<g><path d="M-16 0Q-6 -8 10 -4Q18 0 10 4Q-6 8 -16 0Z" fill="${c}" stroke="${INK}" stroke-width="1.6"/><path d="M-16 0L-26 -7L-23 0L-26 7Z" fill="${c}" stroke="${INK}" stroke-width="1.4"/><circle cx="-2" cy="-1" r="3" fill="#E0302A" opacity=".8"/></g>`;
      a.push(K.anime ? `<g><animateMotion dur="16s" begin="-${b}s" repeatCount="indefinite" rotate="auto" path="M330,${SOL + 60} Q540,${SOL + 30} 760,${SOL + 60} Q820,${SOL + 110} 760,${H - 50} Q540,${H - 20} 330,${H - 50} Q260,${SOL + 110} 330,${SOL + 60}Z"/>${koi}</g>` : `<g transform="translate(${b ? 720 : 340} ${SOL + 64})">${koi}</g>`); });
    // les reflets de l'étang
    for (let i = 0; i < 4; i++) { const x = 330 + i * 110 + r() * 30, y = SOL + 50 + (i % 2) * 90; a.push(`<path d="M${f(x)} ${f(y)}h20" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".3">${an(`<animate attributeName="opacity" values=".1;.7;.1" dur="${(2.2 + i * .4).toFixed(1)}s" repeatCount="indefinite"/>`)}</path>`); }
    // trois grues qui passent devant le soleil
    { const grue = (x, y) => `<path d="M${x - 18} ${y}q9 -9 18 0q9 -9 18 0" fill="none" stroke="#2A1418" stroke-width="2.6" stroke-linecap="round"/>`;
      a.push(K.anime ? `<g><animateTransform attributeName="transform" type="translate" values="1240 -10;-200 30" dur="40s" repeatCount="indefinite"/>${grue(0, 200)}${grue(34, 186)}${grue(60, 210)}</g>` : `<g>${grue(800, 200)}${grue(834, 186)}${grue(860, 210)}</g>`); }
    K.particules(8, "#FFE8F0", 2.2, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#jp-ciel)"/>`, "#FFB0A0", .05); RES.portraits = PORTR; RES.couleur = "#C8D8F0"; return RES;
  }

  /* =====================================================================
     Juin 2028 · LA COUPE DU MONDE DE FOOT (le grand stade, soir de finale)
     Une seule scène : la piste rouge d'athlétisme fait le tour de la pelouse ; derrière, les tribunes pleines de supporters et
     leurs drapeaux (inventés), les deux pylônes d'éclairage ; au milieu, l'écran géant annonce l'équipe : les cinq pilotes (portraits) ;
     sur la pelouse, les deux buts et la coupe dorée sur son socle. Vivant : la ola, les flashs, le ballon qui roule, les confettis.
     ===================================================================== */
  function peindreFoot(T, Z, def) {
    const K = kit(T, def, 2806, "fo-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#141A24";
    const SOL = 400;   // le bord de la pelouse (pied des tribunes)
    s.push(`<linearGradient id="fo-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A2350"/><stop offset=".5" stop-color="#3A4A8A"/><stop offset="1" stop-color="#8A6AA8"/></linearGradient>`);
    s.push(`<linearGradient id="fo-trib" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A3050"/><stop offset="1" stop-color="#4A5478"/></linearGradient>`);
    s.push(`<linearGradient id="fo-herbe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3FA83A"/><stop offset="1" stop-color="#2A8A2E"/></linearGradient>`);
    s.push(`<linearGradient id="fo-or" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A8700E"/><stop offset=".35" stop-color="#FFF0A0"/><stop offset=".55" stop-color="#F2BE3A"/><stop offset="1" stop-color="#8A5A0A"/></linearGradient>`);
    s.push(`<linearGradient id="fo-ecran" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16204A"/><stop offset="1" stop-color="#0A1030"/></linearGradient>`);
    // ---- 1. le ciel du soir, quelques étoiles, le toit du stade
    for (let i = 0; i < 30; i++) s.push(`<circle cx="${f(r() * W)}" cy="${f(r() * 150)}" r="${f(.8 + r() * 1.4)}" fill="#FFFFFF" opacity="${f(.3 + r() * .5)}"/>`);
    s.push(`<path d="M-10 150Q540 96 1090 150V176Q540 124 -10 176Z" fill="#C8CCD8" stroke="${INK}" stroke-width="3"/>`);
    for (let x = 20; x < W; x += 60) s.push(`<path d="M${x} ${f(150 - 54 * (1 - ((x - 540) / 550) ** 2))}V${f(176 - 52 * (1 - ((x - 540) / 550) ** 2))}" stroke="#8A90A0" stroke-width="2"/>`);
    // ---- 2. les tribunes : trois anneaux de gradins, la foule en milliers de points de couleur, les drapeaux
    s.push(`<path d="M-10 172Q540 120 1090 172V${SOL}H-10Z" fill="url(#fo-trib)"/>`);
    const FOULE = ["#E8304A", "#FFD43B", "#4C9AFF", "#FFFFFF", "#2BB673", "#FF8A3A", "#B46CF0", "#FFFFFF"];
    for (let rang = 0; rang < 15; rang++) { const y0 = 184 + rang * 14; let d = "";
      s.push(`<path d="M-10 ${y0 + 10}Q540 ${y0 + 10 - 40 * (1 - rang / 15)} 1090 ${y0 + 10}" fill="none" stroke="#1A2038" stroke-width="2" opacity=".6"/>`);
      for (let x = -4 + (rang % 2) * 5; x < W + 10; x += 10) { const y = y0 + 4 - 40 * (1 - rang / 15) * (1 - ((x - 540) / 550) ** 2); if (r() < .08) continue; s.push(`<circle cx="${x}" cy="${f(y)}" r="3.6" fill="${FOULE[Math.floor(r() * FOULE.length)]}"/>`); }
      if (rang === 5 || rang === 10) s.push(`<path d="M-10 ${y0 + 12}Q540 ${y0 + 12 - 40 * (1 - rang / 15)} 1090 ${y0 + 12}" fill="none" stroke="#6A7498" stroke-width="5"/>`); }
    // les grands drapeaux tendus dans la foule (couleurs inventées : aucun pays)
    [[160, 250, ["#E8304A", "#FFFFFF"]], [330, 300, ["#4C9AFF", "#FFD43B"]], [760, 290, ["#2BB673", "#FFFFFF"]], [920, 240, ["#B46CF0", "#FFD43B"]]].forEach(([x, y, [c1, c2]]) => s.push(`<g transform="translate(${x} ${y}) rotate(-4)"><rect x="-44" y="-20" width="88" height="40" fill="${c1}" stroke="${INK}" stroke-width="2"/><path d="M-44 20L44 -20V20Z" fill="${c2}"/><path d="${etoile5(9, .45)}" transform="translate(-24 -6)" fill="${c2}"/><rect x="-44" y="-20" width="88" height="40" fill="none" stroke="${INK}" stroke-width="2"/></g>`));
    // la bande publicitaire (mots inventés) au pied des tribunes
    s.push(`<rect x="-10" y="${SOL - 26}" width="${W + 20}" height="26" fill="#0E1430" stroke="${INK}" stroke-width="2"/>`);
    ["VERSUS", "⚽ BUT !", "ALLEZ !", "VERSUS", "⚽ BUT !", "ALLEZ !"].forEach((m, i) => s.push(`<text x="${90 + i * 180}" y="${SOL - 7}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="17" fill="${["#FFD43B", "#7FF0FF", "#FF7AB8"][i % 3]}">${m}</text>`));
    // ---- 3. les deux pylônes d'éclairage (bords gauche et droit)
    [[96, 1], [984, -1]].forEach(([x, sd]) => { s.push(`<path d="M${x - 10} ${SOL}L${x - 4} 196H${x + 4}L${x + 10} ${SOL}Z" fill="#8A90A0" stroke="${INK}" stroke-width="2.5"/>`);
      for (let y = 210; y < SOL; y += 22) s.push(`<path d="M${x - 8} ${y}L${x + 8} ${y + 22}M${x + 8} ${y}L${x - 8} ${y + 22}" stroke="#5A6070" stroke-width="1.4"/>`);
      s.push(`<rect x="${x - 40}" y="150" width="80" height="48" rx="4" fill="#3A4050" stroke="${INK}" stroke-width="3"/>`);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) s.push(`<circle cx="${x - 28 + i * 19}" cy="${164 + j * 20}" r="7.5" fill="#FFFBE0" stroke="#C8B860" stroke-width="1.5"/>`);
      K.halo(x, 174, 150, "#FFF8D0", .7); });
    // ---- 4. la pelouse : bandes de tonte, lignes blanches, rond central, deux buts
    s.push(`<rect x="-10" y="${SOL}" width="${W + 20}" height="${H - SOL + 10}" fill="url(#fo-herbe)"/>`);
    for (let i = 0; i < 12; i++) s.push(`<path d="M${i * 96 - 60} ${SOL}L${i * 96 - 120} ${H + 10}H${i * 96 - 72}L${i * 96 - 12} ${SOL}Z" fill="#FFFFFF" opacity=".07"/>`);
    s.push(`<path d="M196 ${SOL + 34}H884L912 ${SOL + 166}H168Z" fill="none" stroke="#FFFFFF" stroke-width="4" opacity=".85"/><path d="M540 ${SOL + 34}V${SOL + 166}" stroke="#FFFFFF" stroke-width="4" opacity=".85"/><ellipse cx="540" cy="${SOL + 100}" rx="86" ry="30" fill="none" stroke="#FFFFFF" stroke-width="4" opacity=".85"/>`);
    s.push(`<path d="M190 ${SOL + 64}H262L266 ${SOL + 140}H182Z" fill="none" stroke="#FFFFFF" stroke-width="3.5" opacity=".8"/><path d="M890 ${SOL + 64}H818L814 ${SOL + 140}H898Z" fill="none" stroke="#FFFFFF" stroke-width="3.5" opacity=".8"/>`);
    const but = (x, sd) => { const y = SOL + 128; s.push(`<path d="M${x} ${y}V${y - 80}H${x + sd * 34}L${x + sd * 50} ${y - 64}V${y + 6}" fill="#FFFFFF" fill-opacity=".14" stroke="#FFFFFF" stroke-width="2"/>`);
      let d = ""; for (let i = 1; i < 8; i++) d += `M${x} ${y - i * 10}L${x + sd * 50} ${y - i * 10 + 6}`; for (let i = 1; i < 5; i++) d += `M${x + sd * i * 10} ${y - 80 + i * 3}V${y + i}`; s.push(`<path d="${d}" stroke="#FFFFFF" stroke-width="1" opacity=".55"/>`);
      s.push(`<path d="M${x} ${y + 2}V${y - 82}H${x + sd * 34}" fill="none" stroke="#F4F6F8" stroke-width="6" stroke-linejoin="round"/><path d="M${x} ${y + 2}V${y - 82}" stroke="${INK}" stroke-width="1.4" opacity=".5"/>`); };
    but(238, -1); but(842, 1);
    // ---- 5. LA COUPE DORÉE sur son socle (au centre de la pelouse)
    { const x = 540, y = SOL + 150;
      s.push(`<ellipse cx="${x}" cy="${y + 6}" rx="60" ry="10" fill="#000" opacity=".3"/><path d="M${x - 46} ${y + 4}L${x - 40} ${y - 18}H${x + 40}L${x + 46} ${y + 4}Z" fill="#2A2A38" stroke="${INK}" stroke-width="3"/><rect x="${x - 36}" y="${y - 12}" width="72" height="6" fill="#F2BE3A"/>`);
      s.push(`<path d="M${x - 22} ${y - 18}H${x + 22}L${x + 16} ${y - 32}H${x - 16}Z" fill="url(#fo-or)" stroke="${INK}" stroke-width="2.5"/><path d="M${x - 7} ${y - 32}V${y - 52}H${x + 7}V${y - 32}Z" fill="url(#fo-or)" stroke="${INK}" stroke-width="2.5"/>`);
      s.push(`<path d="M${x - 34} ${y - 120}H${x + 34}Q${x + 36} ${y - 60} ${x} ${y - 52}Q${x - 36} ${y - 60} ${x - 34} ${y - 120}Z" fill="url(#fo-or)" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<path d="M${x - 33} ${y - 108}Q${x - 62} ${y - 108} ${x - 54} ${y - 82}Q${x - 46} ${y - 66} ${x - 24} ${y - 70}" fill="none" stroke="${INK}" stroke-width="9"/><path d="M${x - 33} ${y - 108}Q${x - 62} ${y - 108} ${x - 54} ${y - 82}Q${x - 46} ${y - 66} ${x - 24} ${y - 70}" fill="none" stroke="#F2BE3A" stroke-width="5"/>`);
      s.push(`<path d="M${x + 33} ${y - 108}Q${x + 62} ${y - 108} ${x + 54} ${y - 82}Q${x + 46} ${y - 66} ${x + 24} ${y - 70}" fill="none" stroke="${INK}" stroke-width="9"/><path d="M${x + 33} ${y - 108}Q${x + 62} ${y - 108} ${x + 54} ${y - 82}Q${x + 46} ${y - 66} ${x + 24} ${y - 70}" fill="none" stroke="#F2BE3A" stroke-width="5"/>`);
      s.push(`<ellipse cx="${x}" cy="${y - 120}" rx="34" ry="7" fill="#C88A1A" stroke="${INK}" stroke-width="2.5"/><path d="M${x - 18} ${y - 108}Q${x - 18} ${y - 72} ${x - 4} ${y - 62}" fill="none" stroke="#FFF8D0" stroke-width="4" opacity=".7" stroke-linecap="round"/>`);
      s.push(`<path d="${etoile5(10, .45)}" transform="translate(${x} ${y - 92})" fill="#FFF8D0" stroke="#8A5A0A" stroke-width="1.4"/>`);
      K.halo(x, y - 90, 90, "#FFE8A0", .45); }
    // ---- 6. L'ÉCRAN GÉANT (en haut de la boucle) : « L'ÉQUIPE », les cinq pilotes, leur nom sur un maillot
    const PORTR = [], EX = [404, 472, 540, 608, 676], EYc = 258;
    s.push(`<rect x="358" y="196" width="364" height="138" rx="10" fill="#000" opacity=".3" transform="translate(4 6)"/><rect x="358" y="196" width="364" height="138" rx="10" fill="#2A2E3A" stroke="${INK}" stroke-width="3.5"/><rect x="368" y="206" width="344" height="118" rx="5" fill="url(#fo-ecran)"/>`);
    s.push(`<path d="M420 334V${SOL - 26}M660 334V${SOL - 26}" stroke="#5A6070" stroke-width="10"/><rect x="440" y="182" width="200" height="22" rx="4" fill="#FFD43B" stroke="${INK}" stroke-width="2.5"/><text x="540" y="199" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="16" fill="${INK}">⚽ L'ÉQUIPE ⚽</text>`);
    COULEURS_5.forEach((c, k) => { const x = EX[k];
      s.push(`<rect x="${x - 31}" y="${EYc - 40}" width="62" height="96" rx="4" fill="${c}" opacity=".25"/>`);
      s.push(rondP(x, EYc, 25, c, "#000"));
      s.push(`<path d="M${x - 22} ${EYc + 30}l8 -4h28l8 4l-4 10h-5v12h-26v-12h-5z" fill="${c}" stroke="#FFFFFF" stroke-width="1.4"/>`);   // le petit maillot
      s.push(nomP(k, x, EYc + 47, "#FFFFFF", "#000", 11));
      PORTR.push({ k, x, y: EYc, r: 21 }); });
    // ---- 7. la piste : la piste rouge d'athlétisme, ses couloirs blancs
    K.route([[INK, 42, ` opacity=".35" filter="url(#fo-flou)"`], ["#F4F6F8", 36], ["#C8402A", 32], ["#F4F6F8", 1.6, ` opacity=".75"`]]);
    { const P = K.P; [-8, 8].forEach(o => s.push(`<path d="M${P.map((p, i) => { const [nx, ny] = K.nrm(i); return f(p[0] + nx * o) + " " + f(p[1] + ny * o); }).join("L")}Z" fill="none" stroke="#F4F6F8" stroke-width="1.4" opacity=".75"/>`)); }
    K.depart();
    s.push(`<radialGradient id="fo-lum" cx=".5" cy=".7" r=".7"><stop offset="0" stop-color="#FFFBE0" stop-opacity=".16"/><stop offset="1" stop-color="#FFFBE0" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#fo-lum)"/>`);
    // ---- LA COUCHE VIVANTE
    // la ola : une vague claire qui traverse la foule
    a.push(`<g opacity="${K.anime ? 1 : 0}">${an(`<animateTransform attributeName="transform" type="translate" values="-200 0;1280 0" dur="7s" repeatCount="indefinite"/>`)}<path d="M-60 186H60V${SOL - 30}H-60Z" fill="#FFFFFF" opacity=".16"/><path d="M-30 186H30V${SOL - 30}H-30Z" fill="#FFFFFF" opacity=".16"/></g>`);
    // les flashs des appareils photo dans la foule
    for (let i = 0; i < 9; i++) { const x = 40 + r() * 1000, y = 200 + r() * 150; if (x > 340 && x < 740 && y > 180) continue; a.push(`<path d="M${f(x)} ${f(y - 7)}L${f(x + 2)} ${f(y - 2)}L${f(x + 7)} ${f(y)}L${f(x + 2)} ${f(y + 2)}L${f(x)} ${f(y + 7)}L${f(x - 2)} ${f(y + 2)}L${f(x - 7)} ${f(y)}L${f(x - 2)} ${f(y - 2)}Z" fill="#FFFFFF" opacity="0">${an(`<animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.03;.08;1" dur="${(2.4 + r() * 2.5).toFixed(1)}s" begin="${(r() * 3).toFixed(1)}s" repeatCount="indefinite"/>`)}</path>`); }
    // le ballon qui roule d'un but à l'autre
    const ballon = `<circle r="11" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/><path d="M0 -4L4 -1L2.5 4H-2.5L-4 -1Z" fill="${INK}"/><path d="M0 -4V-11M4 -1L10 -3M2.5 4L6 9M-2.5 4L-6 9M-4 -1L-10 -3" stroke="${INK}" stroke-width="1.4"/>`;
    a.push(K.anime ? `<g><animateTransform attributeName="transform" type="translate" values="260 ${SOL + 110};460 ${SOL + 70};800 ${SOL + 110};460 ${SOL + 140};260 ${SOL + 110}" dur="9s" repeatCount="indefinite"/><g><animateTransform attributeName="transform" type="rotate" values="0;360" dur="1.2s" repeatCount="indefinite"/>${ballon}</g></g>` : `<g transform="translate(330 ${SOL + 140})">${ballon}</g>`);
    // les projecteurs qui scintillent un peu
    [96, 984].forEach((x, i) => a.push(`<circle cx="${x}" cy="174" r="60" fill="#FFFBE0" opacity=".12">${an(`<animate attributeName="opacity" values=".08;.2;.08" dur="${(3 + i).toFixed(0)}s" repeatCount="indefinite"/>`)}</circle>`));
    // les confettis qui tombent sur la coupe
    for (let i = 0; i < 12; i++) { const x = 380 + r() * 320, c = ["#FFD43B", "#E8304A", "#4C9AFF", "#2BB673", "#FFFFFF"][i % 5], d = (3 + r() * 3).toFixed(1);
      a.push(`<rect x="${f(x)}" y="${SOL + 10}" width="6" height="9" fill="${c}" opacity="${K.anime ? .9 : 0}">${an(`<animateTransform attributeName="transform" type="translate" values="0 -20;${f((r() - .5) * 40)} 150" dur="${d}s" begin="-${(r() * 5).toFixed(1)}s" repeatCount="indefinite"/>`)}</rect>`); }
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#fo-ciel)"/>`, "#2A2A60", .05); RES.portraits = PORTR; RES.couleur = "#3A4A8A"; return RES;
  }

  /* =====================================================================
     Juillet 2028 · LA GRANDE BOUCLE (le tour de France à vélo, plein été)
     Une seule scène : la piste est une route de montagne qui grimpe au col en lacets, sous un grand sommet enneigé ; en bas, les
     champs de tournesols et de lavande, le village au clocher et aux toits orange ; au milieu, un fil tendu où sèchent cinq maillots
     (jaune, vert, à pois, blanc… et un à la couleur du pilote) : les portraits. « ALLEZ ! » peint sur la route.
     Vivant : deux coureurs qui grimpent le col du fond, l'hélicoptère de la télé, les drapeaux des supporters, les papillons.
     ===================================================================== */
  function peindreVelo(T, Z, def) {
    const K = kit(T, def, 2807, "ve-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#22201A";
    const SOL = 560;
    s.push(`<linearGradient id="ve-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E8FE0"/><stop offset=".6" stop-color="#8ED0F8"/><stop offset="1" stop-color="#E0F4FF"/></linearGradient>`);
    s.push(`<linearGradient id="ve-mont" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9AB0C8"/><stop offset=".5" stop-color="#7A90B0"/><stop offset="1" stop-color="#5A6E90"/></linearGradient>`);
    s.push(`<linearGradient id="ve-pre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9AD45A"/><stop offset="1" stop-color="#5AA83A"/></linearGradient>`);
    // ---- 1. le soleil d'été et deux nuages
    K.halo(940, 150, 220, "#FFF6C8", .8); s.push(`<circle cx="940" cy="150" r="40" fill="#FFF3A0" stroke="#FFD24A" stroke-width="5"/>`);
    s.push(nuageR(140, 170, .5, "#FFFFFF", "#D0E8F8", .9), nuageR(700, 120, .45, "#FFFFFF", "#D0E8F8", .85));
    // ---- 2. les montagnes : le grand sommet enneigé au milieu (le col passe sous lui), deux sommets voisins
    s.push(`<path d="M-10 ${SOL - 120}L180 260L300 330L420 200L540 90L660 190L760 140L900 300L1090 240V${SOL}H-10Z" fill="url(#ve-mont)" stroke="#4A5A78" stroke-width="3" stroke-linejoin="round"/>`);
    s.push(`<path d="M540 90L590 132L566 128L552 150L534 130L512 148L500 126L482 134Z" fill="#FFFFFF" stroke="#4A5A78" stroke-width="2" stroke-linejoin="round"/><path d="M760 140L790 166L772 166L760 180L748 164L730 168Z" fill="#FFFFFF" stroke="#4A5A78" stroke-width="2" stroke-linejoin="round"/><path d="M180 260L214 280L196 282L180 296L166 282L150 286Z" fill="#FFFFFF" stroke="#4A5A78" stroke-width="2" stroke-linejoin="round"/>`);
    s.push(`<path d="M540 90L580 200L560 320M760 140L780 240M420 200L450 300" fill="none" stroke="#5A6E90" stroke-width="3" opacity=".6"/>`);
    // la petite route du col voisin (au fond, à gauche) : ses lacets
    const LACETS = "M110 372L200 354L130 332L210 310L150 290L216 270";
    s.push(`<path d="${LACETS}" fill="none" stroke="#5A6070" stroke-width="7" stroke-linejoin="round" opacity=".8"/><path d="${LACETS}" fill="none" stroke="#C8CCD4" stroke-width="2" stroke-dasharray="4 4" opacity=".8"/>`);
    // ---- 3. les collines et leur damier de champs (prés, blé, lavande, vignes)
    s.push(`<path d="M-10 ${SOL - 140}Q200 ${SOL - 200} 420 ${SOL - 150}T820 ${SOL - 150}T1090 ${SOL - 170}V${SOL}H-10Z" fill="#B8D870" stroke="#6A9A3A" stroke-width="3"/>`);
    [[60, SOL - 150, 150, "#E8D070"], [260, SOL - 170, 130, "#8AC050"], [600, SOL - 140, 160, "#C8A0E0"], [820, SOL - 150, 140, "#E8D070"]].forEach(([x, y, w, c]) => { s.push(`<path d="M${x} ${y + 40}L${x + 20} ${y}H${x + w}L${x + w - 10} ${y + 40}Z" fill="${c}" stroke="#6A9A3A" stroke-width="2"/>`);
      let d = ""; for (let i = 1; i < 6; i++) d += `M${x + i * w / 6 + 10} ${y + 2}L${x + i * w / 6} ${y + 38}`; s.push(`<path d="${d}" stroke="#000" stroke-width="1.4" opacity=".15"/>`); });
    s.push(`<path d="M-10 ${SOL - 70}Q240 ${SOL - 130} 520 ${SOL - 80}T1090 ${SOL - 90}V${SOL}H-10Z" fill="url(#ve-pre)" stroke="#3A7A2A" stroke-width="3"/>`);
    // les arbres ronds
    const arbre = (x, y, k) => s.push(`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-3 0V-22H3V0Z" fill="#6A4A2A"/><circle cx="0" cy="-34" r="20" fill="#3A8A3A" stroke="#1E5A1E" stroke-width="2.4"/><circle cx="-6" cy="-40" r="8" fill="#6AC05A" opacity=".7"/></g>`);
    [[110, SOL - 60, 1], [150, SOL - 54, .8], [690, SOL - 70, .9], [740, SOL - 66, 1.1]].forEach(([x, y, k]) => arbre(x, y, k));
    // ---- 4. LE VILLAGE (à droite) : maisons aux toits orange, le clocher
    { const B = SOL + 10;
      const maison = (x, w, h, c) => { s.push(`<rect x="${x}" y="${B - h}" width="${w}" height="${h}" fill="${c}" stroke="${INK}" stroke-width="2.5"/><path d="M${x - 6} ${B - h}L${x + w / 2} ${B - h - w * .42}L${x + w + 6} ${B - h}Z" fill="#E0703A" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`);
        for (let i = 0; i < Math.floor(w / 26); i++) s.push(`<rect x="${x + 8 + i * 26}" y="${B - h + 12}" width="12" height="16" fill="#4A6A9A" stroke="${INK}" stroke-width="1.5"/><path d="M${x + 5 + i * 26} ${B - h + 12}h4v16h-4zM${x + 21 + i * 26} ${B - h + 12}h4v16h-4z" fill="#4A8A5A"/>`); };
      maison(770, 60, 56, "#FFF0D8"); maison(900, 64, 60, "#FFE8C8");
      // le clocher
      s.push(`<rect x="838" y="${B - 150}" width="46" height="150" fill="#F2E6CC" stroke="${INK}" stroke-width="3"/><path d="M832 ${B - 150}L861 ${B - 220}L890 ${B - 150}Z" fill="#5A6E90" stroke="${INK}" stroke-width="3"/><path d="M861 ${B - 220}V${B - 244}M853 ${B - 234}H869" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<circle cx="861" cy="${B - 118}" r="13" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5"/><path d="M861 ${B - 118}V${B - 127}M861 ${B - 118}L867 ${B - 114}" stroke="${INK}" stroke-width="2"/><path d="M851 ${B - 40}V${B - 70}a10 10 0 0 1 20 0V${B - 40}Z" fill="#6A4A2A" stroke="${INK}" stroke-width="2"/>`);
      // les fanions entre les maisons
      let d = ""; for (let x = 776; x < 960; x += 14) { const y = B - 76 + 8 * Math.sin((x - 776) / 184 * PI); d += `<path d="M${x} ${f(y)}l7 12l7 -12z" fill="${["#E8304A", "#FFD43B", "#4C9AFF", "#FFFFFF"][((x - 776) / 14) % 4]}" stroke="${INK}" stroke-width=".8"/>`; } s.push(d); }
    // ---- 5. le champ de tournesols (à gauche, dans la boucle)
    for (let i = 0; i < 26; i++) { const x = 140 + (i % 9) * 22 + (Math.floor(i / 9) % 2) * 11, y = SOL - 30 + Math.floor(i / 9) * 22;
      s.push(`<path d="M${x} ${y}V${y + 30}" stroke="#3A7A2A" stroke-width="3"/><path d="M${x} ${y + 16}q-9 -2 -12 -10q9 0 12 10z" fill="#4A9A3A"/>`);
      let pe = ""; for (let j = 0; j < 10; j++) { const t = j / 10 * TAU; pe += `<ellipse cx="${f(x + Math.cos(t) * 8)}" cy="${f(y + Math.sin(t) * 8)}" rx="5" ry="2.6" transform="rotate(${f(t * 57.3)} ${f(x + Math.cos(t) * 8)} ${f(y + Math.sin(t) * 8)})" fill="#FFD43B" stroke="#C8900A" stroke-width=".8"/>`; }
      s.push(pe + `<circle cx="${x}" cy="${y}" r="5.5" fill="#6A3A10" stroke="${INK}" stroke-width="1"/>`); }
    // ---- 6. le pré du premier plan et la lavande (en bas)
    s.push(`<rect x="-10" y="${SOL + 10}" width="${W + 20}" height="${H - SOL}" fill="#6ABA3A"/><path d="M-10 ${SOL + 10}H${W + 10}" stroke="#3A7A2A" stroke-width="3"/>`);
    for (let y = SOL + 74; y < H + 10; y += 18) { let d = ""; for (let x = -10; x < W + 10; x += 12) d += `M${x} ${y}q4 -9 8 0`; s.push(`<path d="${d}" fill="none" stroke="${y % 36 ? "#9A6AD0" : "#B48AE8"}" stroke-width="6" stroke-linecap="round"/>`); }
    // ---- 7. LE FIL À MAILLOTS (au milieu) : cinq maillots qui sèchent, chacun porte un pilote (portrait) et son nom
    s.push(`<path d="M350 ${SOL + 10}V410M730 ${SOL + 10}V410" stroke="#6A4A2A" stroke-width="9" stroke-linecap="round"/><path d="M350 414Q540 446 730 414" fill="none" stroke="${INK}" stroke-width="2.6"/>`);
    const PORTR = [], MX = [408, 474, 540, 606, 672], MAILLOTS = ["#FFD43B", "#3AB04A", "pois", "#FFFFFF", null];
    s.push(`<pattern id="ve-pois" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#FFFFFF"/><circle cx="4" cy="4" r="3.4" fill="#E8304A"/><circle cx="12" cy="12" r="3.4" fill="#E8304A"/></pattern>`);
    COULEURS_5.forEach((c, k) => { const x = MX[k], y = 414 + 32 * (1 - ((x - 540) / 190) ** 2), m = MAILLOTS[k] === "pois" ? "url(#ve-pois)" : MAILLOTS[k] || c;
      s.push(`<path d="M${x - 18} ${f(y)}L${x - 34} ${f(y + 6)}L${x - 44} ${f(y + 30)}L${x - 30} ${f(y + 36)}L${x - 26} ${f(y + 28)}V${f(y + 104)}H${x + 26}V${f(y + 28)}L${x + 30} ${f(y + 36)}L${x + 44} ${f(y + 30)}L${x + 34} ${f(y + 6)}L${x + 18} ${f(y)}Q${x} ${f(y + 10)} ${x - 18} ${f(y)}Z" fill="${m}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`);
      s.push(`<path d="M${x - 26} ${f(y + 90)}H${x + 26}" stroke="${INK}" stroke-width="1.6" opacity=".3"/><rect x="${x - 25}" y="${f(y - 4)}" width="7" height="12" rx="1" fill="#C8A060" stroke="${INK}" stroke-width="1.4"/><rect x="${x + 18}" y="${f(y - 4)}" width="7" height="12" rx="1" fill="#C8A060" stroke="${INK}" stroke-width="1.4"/>`);   // les pinces à linge
      s.push(rondP(x, f(y + 44), 24, c, INK));
      s.push(nomP(k, x, f(y + 87), "#FFFFFF", INK, 12));
      PORTR.push({ k, x, y: +f(y + 44), r: 20 }); });
    // ---- 8. la piste : la route goudronnée, ses bords blancs, « ALLEZ ! » peint
    K.route([[INK, 40, ` opacity=".3" filter="url(#ve-flou)"`], ["#F4F6F8", 34], ["#4A4E58", 30], ["#5A5E68", 24, ` stroke-dasharray="1 7" opacity=".6"`], ["#F4F6F8", 2, ` stroke-dasharray="12 12" opacity=".85"`]]);
    { const yb = K.P.reduce((m, p) => p[1] > m ? p[1] : m, 0); ["ALLEZ !", "ALLEZ !"].forEach((m, i) => s.push(`<text x="${i ? 760 : 300}" y="${f(yb + 5)}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="15" fill="#FFFFFF" opacity=".75" letter-spacing="3">${m}</text>`)); }
    K.depart();
    // les supporters au bord de la route (en bas), drapeaux inventés
    const supp = (x, y, c, dr) => `<g transform="translate(${x} ${y})"><path d="M-8 0V-22Q0 -28 8 -22V0Z" fill="${c}" stroke="${INK}" stroke-width="1.8"/><circle cy="-30" r="7" fill="#F2C8A0" stroke="${INK}" stroke-width="1.6"/>${dr || ""}</g>`;
    const SUP = [[120, 690, "#E8304A"], [190, 694, "#4C9AFF"], [880, 690, "#FFD43B"], [950, 694, "#2BB673"]];
    SUP.forEach(([x, y, c]) => s.push(supp(x, y, c)));
    s.push(`<radialGradient id="ve-lum" cx=".86" cy=".2" r="1"><stop offset="0" stop-color="#FFF6C8" stop-opacity=".3"/><stop offset=".6" stop-color="#FFF6C8" stop-opacity=".04"/><stop offset="1" stop-color="#1A3A10" stop-opacity=".1"/></radialGradient><rect width="${W}" height="${H}" fill="url(#ve-lum)"/>`);
    // ---- LA COUCHE VIVANTE
    // deux coureurs qui grimpent les lacets du col voisin
    const velo = c => `<g transform="scale(.9)"><circle cx="-6" cy="0" r="5" fill="none" stroke="${INK}" stroke-width="1.6"/><circle cx="6" cy="0" r="5" fill="none" stroke="${INK}" stroke-width="1.6"/><path d="M-6 0L0 -6L6 0M0 -6L-2 -12" stroke="${INK}" stroke-width="1.6" fill="none"/><circle cx="1" cy="-15" r="3" fill="${c}" stroke="${INK}" stroke-width="1"/></g>`;
    [["#FFD43B", 0], ["#E8304A", 6]].forEach(([c, b]) => a.push(K.anime ? `<g><animateMotion dur="14s" begin="-${b}s" repeatCount="indefinite" path="${LACETS.replace(/([\d.]+) ([\d.]+)/g, "$1,$2")}"/>${velo(c)}</g>` : `<g transform="translate(${b ? 170 : 150} ${b ? 322 : 364})">${velo(c)}</g>`));
    // l'hélicoptère de la télévision
    const helico = `<g><ellipse cx="0" cy="0" rx="20" ry="10" fill="#E8E8F0" stroke="${INK}" stroke-width="2"/><path d="M-8 -4h14v6h-14z" fill="#7FD0FF"/><path d="M-20 -2L-44 -6V0L-20 4Z" fill="#E8E8F0" stroke="${INK}" stroke-width="2"/><path d="M-6 10V14M6 10V14M-12 14H12" stroke="${INK}" stroke-width="2"/><path d="M0 -10V-14" stroke="${INK}" stroke-width="2"/><g>${an(`<animateTransform attributeName="transform" type="scale" values="1 1;-1 1;1 1" dur=".18s" repeatCount="indefinite"/>`)}<path d="M-34 -15H34" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g></g>`;
    a.push(`<g transform="translate(300 160)"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;140 20;260 -10;140 -20;0 0" dur="24s" repeatCount="indefinite"/>`)}${helico}</g></g>`);
    // les drapeaux des supporters qui s'agitent
    SUP.forEach(([x, y, c], i) => a.push(`<g transform="translate(${x + 6} ${y - 22})"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="-20;25;-20" dur="${(1 + i * .15).toFixed(2)}s" repeatCount="indefinite"/>`)}<path d="M0 0V-34" stroke="${INK}" stroke-width="2"/><path d="M0 -34H22V-20H0Z" fill="${["#FFD43B", "#E8304A", "#2BB673", "#4C9AFF"][i]}" stroke="${INK}" stroke-width="1.4"/></g></g>`));
    // deux papillons au-dessus des tournesols et de la lavande
    [[220, 500, "#FF8AC8"], [600, 650, "#FFFFFF"]].forEach(([x, y, c], q) => a.push(`<g transform="translate(${x} ${y})"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;${q ? -40 : 30} -18;${q ? -10 : 50} 6;0 0" dur="${q ? 9 : 11}s" repeatCount="indefinite"/>`)}<g>${an(`<animateTransform attributeName="transform" type="scale" values="1 1;.25 1;1 1" dur=".35s" repeatCount="indefinite"/>`)}<ellipse cx="-6" cy="-3" rx="6" ry="4.5" fill="${c}" stroke="${INK}" stroke-width="1"/><ellipse cx="6" cy="-3" rx="6" ry="4.5" fill="${c}" stroke="${INK}" stroke-width="1"/></g></g></g>`));
    // deux nuages qui glissent
    [[420, 210, .35, 60], [820, 230, .3, 70]].forEach(([x, y, k, d], q) => a.push(`<g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;${q ? -50 : 50} 0;0 0" dur="${d}s" repeatCount="indefinite"/>`)}${nuageR(x, y, k, "#FFFFFF", "#D0E8F8", .9)}</g>`));
    K.particules(8, "#FFF6B0", 2.2, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#ve-ciel)"/>`, "#FFE0A0", .05); RES.portraits = PORTR; RES.couleur = "#8ED0F8"; return RES;
  }

  /* =====================================================================
     Août 2028 · LES PIRATES DES CARAÏBES (mer turquoise, plein soleil)
     Une seule scène : le grand trois-mâts au milieu de la boucle, voiles gonflées, drapeau noir à tête de mort ; sur sa coque,
     cinq hublots de cuivre où se montrent les pilotes (portraits) ; l'île aux palmiers au loin, la plage au coffre au trésor
     (à gauche), le ponton aux tonneaux et son perroquet (à droite). La piste est un ponton de planches tenu par des cordes.
     Vivant : vagues, drapeau qui claque, mouettes, dauphin qui saute, perroquet, crabe, l'or du coffre qui brille.
     ===================================================================== */
  function peindrePirates(T, Z, def) {
    const K = kit(T, def, 2808, "pi-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#20140C";
    const MER = 300;   // l'horizon
    s.push(`<linearGradient id="pi-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E90E0"/><stop offset=".7" stop-color="#8ED8F8"/><stop offset="1" stop-color="#D8F6FF"/></linearGradient>`);
    s.push(`<linearGradient id="pi-mer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A8AC8"/><stop offset=".45" stop-color="#22B8C8"/><stop offset="1" stop-color="#5AE0D0"/></linearGradient>`);
    s.push(`<linearGradient id="pi-coque" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A4A22"/><stop offset=".5" stop-color="#6A3414"/><stop offset="1" stop-color="#40200C"/></linearGradient>`);
    s.push(`<linearGradient id="pi-voile" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E8DCC0"/><stop offset=".5" stop-color="#FFF8E8"/><stop offset="1" stop-color="#D8C8A8"/></linearGradient>`);
    s.push(`<linearGradient id="pi-sable" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE8B0"/><stop offset="1" stop-color="#F0C880"/></linearGradient>`);
    s.push(`<radialGradient id="pi-cuivre" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#FFE0A0"/><stop offset=".5" stop-color="#D89A3A"/><stop offset="1" stop-color="#8A5A1A"/></radialGradient>`);
    // ---- 1. le soleil, les nuages, la mer jusqu'à l'horizon
    K.halo(880, 150, 220, "#FFF8D0", .8); s.push(`<circle cx="880" cy="150" r="42" fill="#FFF6B0" stroke="#FFD24A" stroke-width="5"/>`);
    s.push(nuageR(200, 170, .55, "#FFFFFF", "#CFE8F6", .9), nuageR(640, 140, .4, "#FFFFFF", "#CFE8F6", .85));
    s.push(`<rect x="-10" y="${MER}" width="${W + 20}" height="${H - MER + 10}" fill="url(#pi-mer)"/><path d="M-10 ${MER}H${W + 10}" stroke="#E8FFFF" stroke-width="3" opacity=".7"/>`);
    for (let i = 0; i < 40; i++) { const x = r() * W, y = MER + 10 + r() * 280; s.push(`<path d="M${f(x)} ${f(y)}q6 -5 12 0q6 -5 12 0" fill="none" stroke="#E8FFFF" stroke-width="2" stroke-linecap="round" opacity="${f(.25 + r() * .4)}"/>`); }
    // ---- 2. l'île aux palmiers au loin (à gauche sur l'horizon), un fort minuscule à droite
    s.push(`<path d="M60 ${MER + 4}Q150 ${MER - 46} 260 ${MER - 30}Q330 ${MER - 20} 360 ${MER + 4}Z" fill="#5AB05A" stroke="#2A6A2A" stroke-width="2.5"/><path d="M50 ${MER + 4}Q200 ${MER - 8} 370 ${MER + 4}Z" fill="#FFE8B0"/>`);
    const palmier = (x, b, h, k) => { const tx = x + h * .15, ty = b - h; s.push(`<path d="M${x} ${b}Q${f(x + h * .02)} ${f(b - h * .5)} ${f(tx)} ${f(ty)}" fill="none" stroke="#8A5A2A" stroke-width="${f(7 * k)}" stroke-linecap="round"/>`);
      [-160, -120, -70, -30, 10].forEach((g, i) => { const t = g * PI / 180, L = h * (.5 + (i % 2) * .1), ex = tx + Math.cos(t) * L, ey = ty + Math.sin(t) * L * .4 + L * .3;
        s.push(`<path d="M${f(tx)} ${f(ty)}Q${f(tx + Math.cos(t) * L * .5)} ${f(ty + Math.sin(t) * L * .5 - 14 * k)} ${f(ex)} ${f(ey)}" fill="none" stroke="#1E7A2A" stroke-width="${f(9 * k)}" stroke-linecap="round"/><path d="M${f(tx)} ${f(ty)}Q${f(tx + Math.cos(t) * L * .5)} ${f(ty + Math.sin(t) * L * .5 - 14 * k)} ${f(ex)} ${f(ey)}" fill="none" stroke="#5ACB4A" stroke-width="${f(3 * k)}" stroke-linecap="round"/>`); });
      s.push(`<circle cx="${f(tx - 3)}" cy="${f(ty + 5)}" r="${f(5 * k)}" fill="#6A3A12"/><circle cx="${f(tx + 4)}" cy="${f(ty + 7)}" r="${f(5 * k)}" fill="#7A4A16"/>`); };
    palmier(150, MER - 16, 70, .7); palmier(220, MER - 20, 58, .6);
    s.push(`<path d="M900 ${MER + 2}V${MER - 24}H960V${MER + 2}Z" fill="#C8B898" stroke="#6A5A4A" stroke-width="2"/><path d="M900 ${MER - 24}h8v-6h8v6h12v-6h8v6h12v-6h8v6h4" fill="none" stroke="#6A5A4A" stroke-width="2"/><path d="M930 ${MER - 30}V${MER - 52}L944 ${MER - 46}L930 ${MER - 40}" fill="#E8304A" stroke="#6A5A4A" stroke-width="1.5"/>`);
    // ---- 3. LE TROIS-MÂTS (dans la boucle) : coque, château arrière, beaupré, mâts, voiles, cordages ; cinq hublots = cinq pilotes
    const B = 470;   // la ligne de flottaison
    { s.push(`<ellipse cx="540" cy="${B + 8}" rx="250" ry="16" fill="#0A5A7A" opacity=".35"/>`);
      // les cordages (derrière les voiles)
      s.push(`<path d="M250 ${B - 110}L430 170M250 ${B - 110}L560 160M760 ${B - 90}L680 180M760 ${B - 90}L560 160" stroke="${INK}" stroke-width="1.6" opacity=".7"/>`);
      // les mâts
      [[430, 176], [560, 160], [680, 186]].forEach(([x, y]) => s.push(`<rect x="${x - 6}" y="${y}" width="12" height="${B - 60 - y}" fill="#6A3A16" stroke="${INK}" stroke-width="2.5"/><rect x="${x - 12}" y="${y + 30}" width="24" height="10" rx="2" fill="#4A2A10" stroke="${INK}" stroke-width="2"/>`));
      // les voiles gonflées (deux étages par mât)
      const voile = (x, y, w, h) => { s.push(`<path d="M${x - w / 2} ${y}Q${x} ${y + 10} ${x + w / 2} ${y}Q${x + w / 2 + 12} ${y + h / 2} ${x + w / 2} ${y + h}Q${x} ${y + h + 14} ${x - w / 2} ${y + h}Q${x - w / 2 - 12} ${y + h / 2} ${x - w / 2} ${y}Z" fill="url(#pi-voile)" stroke="${INK}" stroke-width="2.6"/>`);
        s.push(`<path d="M${x - w / 6} ${y + 6}Q${x - w / 6 - 4} ${y + h / 2} ${x - w / 6} ${y + h + 8}M${x + w / 6} ${y + 6}Q${x + w / 6 + 4} ${y + h / 2} ${x + w / 6} ${y + h + 8}" fill="none" stroke="#C8B898" stroke-width="1.6"/><path d="M${x - w / 2 - 6} ${y - 2}H${x + w / 2 + 6}" stroke="#4A2A10" stroke-width="5" stroke-linecap="round"/>`); };
      voile(430, 220, 104, 72); voile(430, 304, 120, 80); voile(560, 204, 116, 80); voile(560, 296, 136, 90); voile(680, 226, 100, 70); voile(680, 306, 112, 74);
      // l'emblème sur la grande voile : une tête de mort et deux os croisés (dessin à nous)
      s.push(`<g transform="translate(560 336)"><path d="M-26 20L26 -14M-26 -14L26 20" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M-26 20L26 -14M-26 -14L26 20" stroke="#FFF8E8" stroke-width="3.4" stroke-linecap="round"/><path d="M-16 -4C-18 -26 18 -26 16 -4Q16 6 9 8V14H-9V8Q-16 6 -16 -4Z" fill="${INK}"/><circle cx="-7" cy="-6" r="4.4" fill="#FFF8E8"/><circle cx="7" cy="-6" r="4.4" fill="#FFF8E8"/><path d="M-1.6 2L0 -1L1.6 2Z" fill="#FFF8E8"/><path d="M-5 14V9M0 14V9M5 14V9" stroke="#FFF8E8" stroke-width="1.6"/></g>`);
      // la coque : le beaupré (à gauche), le château arrière (à droite), les bordages et la bande dorée
      s.push(`<path d="M318 ${B - 92}L230 ${B - 120}" stroke="#6A3A16" stroke-width="9" stroke-linecap="round"/><path d="M318 ${B - 92}L230 ${B - 120}" stroke="${INK}" stroke-width="1.5" opacity=".5"/>`);
      s.push(`<path d="M300 ${B - 96}L790 ${B - 96}L800 ${B - 150}H700V${B - 96}" fill="none"/>`);
      s.push(`<path d="M690 ${B - 96}V${B - 140}H800L808 ${B - 96}Z" fill="url(#pi-coque)" stroke="${INK}" stroke-width="3"/><path d="M700 ${B - 128}H796" stroke="#E2B33C" stroke-width="3"/><rect x="716" y="${B - 136}" width="14" height="14" fill="#FFE08A" stroke="${INK}" stroke-width="1.6"/><rect x="744" y="${B - 136}" width="14" height="14" fill="#FFE08A" stroke="${INK}" stroke-width="1.6"/><rect x="772" y="${B - 136}" width="14" height="14" fill="#FFE08A" stroke="${INK}" stroke-width="1.6"/>`);
      s.push(`<path d="M300 ${B - 100}Q340 ${B - 96} 380 ${B - 96}H808Q820 ${B - 40} 770 ${B + 10}H380Q330 ${B + 4} 300 ${B - 100}Z" fill="url(#pi-coque)" stroke="${INK}" stroke-width="3.5"/>`);
      for (let i = 1; i < 6; i++) s.push(`<path d="M${310 + i * 6} ${B - 96 + i * 18}H${f(806 - i * i * 1.6)}" stroke="#40200C" stroke-width="1.6" opacity=".7"/>`);
      s.push(`<path d="M306 ${B - 84}Q340 ${B - 82} 380 ${B - 82}H810" fill="none" stroke="#E2B33C" stroke-width="5"/><path d="M300 ${B - 100}L304 ${B - 112}H808V${B - 100}" fill="none" stroke="${INK}" stroke-width="2.4"/>`);
      for (let x = 320; x < 800; x += 20) s.push(`<path d="M${x} ${B - 112}V${B - 100}" stroke="${INK}" stroke-width="2"/>`);   // la rambarde
      s.push(`<path d="M300 ${B - 100}Q284 ${B - 110} 290 ${B - 126}" fill="none" stroke="#E2B33C" stroke-width="5" stroke-linecap="round"/>`); }
    const PORTR = [], HX = [410, 478, 546, 614, 682], HY = B - 44;
    COULEURS_5.forEach((c, k) => { const x = HX[k];
      s.push(`<circle cx="${x}" cy="${HY}" r="31" fill="url(#pi-cuivre)" stroke="${INK}" stroke-width="3"/>`);
      for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; s.push(`<circle cx="${f(x + Math.cos(t) * 28)}" cy="${f(HY + Math.sin(t) * 28)}" r="1.8" fill="#6A3A10"/>`); }
      s.push(rondP(x, HY, 24, c, INK));
      PORTR.push({ k, x, y: HY, r: 20 }); });
    // les noms, peints sur la bande dorée sous les hublots
    COULEURS_5.forEach((c, k) => s.push(nomP(k, HX[k], HY + 47, "#FFE8A0", INK, 12)));
    // ---- 4. la plage (en bas à gauche) : le coffre au trésor, la bouteille ; le ponton aux tonneaux (à droite) et le perroquet
    s.push(`<path d="M-10 470Q170 476 300 520Q390 560 410 ${H + 10}H-10Z" fill="url(#pi-sable)" stroke="#C89A50" stroke-width="3"/>`);
    { const x = 236, y = 566; s.push(`<ellipse cx="${x}" cy="${y + 8}" rx="44" ry="8" fill="#000" opacity=".2"/><rect x="${x - 36}" y="${y - 30}" width="72" height="38" rx="4" fill="#8A4A1E" stroke="${INK}" stroke-width="3"/><path d="M${x - 36} ${y - 30}Q${x} ${y - 58} ${x + 36} ${y - 30}Z" fill="#A85A26" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<path d="M${x - 36} ${y - 16}H${x + 36}M${x - 24} ${y - 44}V${y + 8}M${x + 24} ${y - 44}V${y + 8}" stroke="#E2B33C" stroke-width="4"/><rect x="${x - 6}" y="${y - 22}" width="12" height="12" rx="2" fill="#E2B33C" stroke="${INK}" stroke-width="1.6"/>`);
      [[-14, -36], [0, -40], [14, -36], [-6, -44], [8, -46]].forEach(([u, v]) => s.push(`<circle cx="${x + u}" cy="${y + v}" r="6" fill="#FFD43B" stroke="#A8700E" stroke-width="1.6"/>`)); }
    s.push(`<g transform="translate(320 574) rotate(-24)"><rect x="-14" y="-6" width="28" height="12" rx="5" fill="#5ABF8A" opacity=".85" stroke="${INK}" stroke-width="1.6"/><rect x="14" y="-3" width="8" height="6" fill="#A87A4A" stroke="${INK}" stroke-width="1.2"/><path d="M-8 -2h12" stroke="#FFF8E0" stroke-width="2"/></g>`);
    { const y = B + 70; s.push(`<path d="M760 ${y}H920" stroke="#6A3A16" stroke-width="16"/><path d="M760 ${y}H920" stroke="#A86A3A" stroke-width="10" stroke-dasharray="18 3"/>`);
      [780, 840, 900].forEach(x => s.push(`<rect x="${x - 5}" y="${y}" width="10" height="70" fill="#5A3010" stroke="${INK}" stroke-width="2"/>`));
      const tonneau = (x, yb) => s.push(`<path d="M${x - 18} ${yb}Q${x - 24} ${yb - 24} ${x - 18} ${yb - 48}H${x + 18}Q${x + 24} ${yb - 24} ${x + 18} ${yb}Z" fill="#A8642A" stroke="${INK}" stroke-width="2.6"/><path d="M${x - 21} ${yb - 12}H${x + 21}M${x - 21} ${yb - 36}H${x + 21}" stroke="#5A5A60" stroke-width="3"/>`);
      tonneau(792, y - 8); tonneau(832, y - 8); tonneau(812, y - 54);
      s.push(`<path d="M890 ${y - 8}V${y - 110}" stroke="#6A3A16" stroke-width="8"/><path d="M890 ${y - 104}H910V${y - 90}" fill="none" stroke="${INK}" stroke-width="2"/>`); }
    // ---- 5. la piste : un ponton de planches tenu par deux cordes
    K.route([[INK, 40, ` opacity=".3" filter="url(#pi-flou)"`], ["#5A3010", 34], ["#C88A4A", 28], ["#8A5426", 28, ` stroke-dasharray="2 12"`]]);
    { const P = K.P; [-15, 15].forEach(o => s.push(`<path d="M${P.map((p, i) => { const [nx, ny] = K.nrm(i); return f(p[0] + nx * o) + " " + f(p[1] + ny * o); }).join("L")}Z" fill="none" stroke="#E8D0A0" stroke-width="2.6" stroke-dasharray="6 3"/>`)); }
    K.depart();
    s.push(`<radialGradient id="pi-lum" cx=".82" cy=".2" r="1"><stop offset="0" stop-color="#FFF8D0" stop-opacity=".3"/><stop offset=".6" stop-color="#FFF8D0" stop-opacity=".04"/><stop offset="1" stop-color="#0A3A5A" stop-opacity=".12"/></radialGradient><rect width="${W}" height="${H}" fill="url(#pi-lum)"/>`);
    // ---- LA COUCHE VIVANTE
    // le drapeau noir qui claque en haut du grand mât
    a.push(`<path d="M566 162L614 166L566 190Z" fill="${INK}" stroke="${INK}" stroke-width="1.6">${an(`<animate attributeName="d" values="M566 162Q590 156 614 166Q590 178 566 190Z;M566 162Q590 172 614 162Q590 188 566 190Z;M566 162Q590 156 614 166Q590 178 566 190Z" dur="1.2s" repeatCount="indefinite"/>`)}</path><circle cx="582" cy="172" r="4.5" fill="#FFF8E8"/>`);
    // les vagues qui ondulent devant la coque
    [[360, B + 22], [520, B + 30], [680, B + 22], [460, B + 64], [620, B + 70]].forEach(([x, y], i) => a.push(`<path d="M${x - 30} ${y}q10 -8 20 0q10 -8 20 0q10 -8 20 0" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".7">${an(`<animateTransform attributeName="transform" type="translate" values="0 0;12 0;0 0" dur="${(2.4 + i * .3).toFixed(1)}s" repeatCount="indefinite"/>`)}</path>`));
    // le dauphin qui saute (à droite, au large)
    a.push(`<g transform="translate(860 ${MER + 60})"><g opacity="${K.anime ? 0 : 1}">${an(`<animateTransform attributeName="transform" type="rotate" values="-60 0 40;60 0 40" dur="1.4s" begin="0s;" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.05;.2;.25;1" dur="5.6s" repeatCount="indefinite"/>`)}<path d="M-20 0Q0 -14 22 -2Q10 2 -4 4L-14 12L-12 4Q-18 4 -20 0Z" fill="#6A8AA8" stroke="${INK}" stroke-width="1.8"/><path d="M0 -9L4 -16L8 -7Z" fill="#6A8AA8" stroke="${INK}" stroke-width="1.4"/><circle cx="14" cy="-3" r="1.4" fill="${INK}"/></g></g>`);
    // les mouettes
    { const m = (x, y) => `<path d="M${x - 12} ${y}q6 -6 12 0q6 -6 12 0" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>`;
      a.push(K.anime ? `<g><animateTransform attributeName="transform" type="translate" values="-120 20;1200 -20" dur="30s" repeatCount="indefinite"/>${m(0, 200)}${m(28, 186)}</g>` : `<g>${m(300, 230)}${m(328, 216)}</g>`); }
    // le perroquet sur son poteau (il bat des ailes)
    a.push(`<g transform="translate(910 ${B - 46})"><path d="M-6 0Q-12 -20 0 -30Q12 -26 8 -8Q6 4 0 14L-4 26L-8 12Q-10 6 -6 0Z" fill="#E8302A" stroke="${INK}" stroke-width="1.8"/><path d="M2 -26Q10 -28 12 -22L6 -20Z" fill="#FFD43B" stroke="${INK}" stroke-width="1.4"/><circle cx="2" cy="-24" r="1.6" fill="${INK}"/><g>${an(`<animateTransform attributeName="transform" type="rotate" values="0 -4 -14;-40 -4 -14;0 -4 -14;0 -4 -14" keyTimes="0;.1;.2;1" dur="2.2s" repeatCount="indefinite"/>`)}<path d="M-4 -14Q-20 -10 -18 6Q-8 0 -2 -4Z" fill="#2E8AE0" stroke="${INK}" stroke-width="1.6"/></g></g>`);
    // le crabe qui se promène sur la plage
    a.push(`<g transform="translate(150 512)"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;50 10;0 0" dur="8s" repeatCount="indefinite"/>`)}<ellipse rx="11" ry="7" fill="#E8503A" stroke="${INK}" stroke-width="1.6"/><path d="M-10 -4l-8 -6M10 -4l8 -6M-8 4l-6 6M8 4l6 6" stroke="${INK}" stroke-width="1.6"/><circle cx="-4" cy="-8" r="2" fill="${INK}"/><circle cx="4" cy="-8" r="2" fill="${INK}"/></g></g>`);
    // l'or du coffre qui brille
    [[222, 522], [250, 524]].forEach(([x, y], i) => a.push(`<path d="${etoile5(8, .35)}" transform="translate(${x} ${y})" fill="#FFFBE0" opacity="${K.anime ? 0 : .9}">${an(`<animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.1;.25;1" dur="2.6s" begin="${i * 1.3}s" repeatCount="indefinite"/>`)}</path>`));
    K.particules(10, "#FFFFFF", 2.2, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#pi-ciel)"/>`, "#FFE0A0", .04); RES.portraits = PORTR; RES.couleur = "#22B8C8"; return RES;
  }

  /* =====================================================================
     Septembre 2028 · LE FESTIVAL ROCK (la grande scène, la nuit)
     Une seule scène : la grande scène et son échafaudage de projecteurs, l'écran géant et ses barres de son, la batterie et les
     guitares ; devant, le mur d'amplis : cinq gros haut-parleurs où apparaissent les pilotes (portraits) ; à gauche, la grande roue
     et les tentes ; à droite, la tour d'enceintes ; en bas, la foule. La piste est une allée sombre bordée de néons roses.
     Vivant : faisceaux qui balaient le ciel, barres de son qui dansent, feux d'artifice, grande roue, lumières de la foule, confettis.
     ===================================================================== */
  function peindreRock(T, Z, def) {
    const K = kit(T, def, 2809, "ro-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#0C0A14";
    const SC = 486;   // le plancher de la scène
    s.push(`<linearGradient id="ro-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120A2E"/><stop offset=".6" stop-color="#3A1A5E"/><stop offset="1" stop-color="#7A2A6E"/></linearGradient>`);
    s.push(`<linearGradient id="ro-ecran" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A0A4A"/><stop offset="1" stop-color="#5A0A5A"/></linearGradient>`);
    s.push(`<linearGradient id="ro-ampli" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3A44"/><stop offset="1" stop-color="#1A1A22"/></linearGradient>`);
    s.push(`<radialGradient id="ro-cone" cx="50%" cy="50%" r="50%"><stop offset=".6" stop-color="#2A2A30"/><stop offset=".85" stop-color="#5A5A66"/><stop offset="1" stop-color="#1A1A20"/></radialGradient>`);
    s.push(`<linearGradient id="ro-faisceau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>`);
    // ---- 1. les étoiles, les collines sombres
    for (let i = 0; i < 50; i++) s.push(`<circle cx="${f(r() * W)}" cy="${f(r() * 300)}" r="${f(.8 + r() * 1.4)}" fill="#FFFFFF" opacity="${f(.3 + r() * .6)}"/>`);
    s.push(`<path d="M-10 380Q200 320 420 360T820 340T1090 370V${H}H-10Z" fill="#2A1A40"/>`);
    // ---- 2. la grande roue (à gauche, dans la boucle) et les tentes
    const RX = 196, RY = 330, RR = 84;
    s.push(`<path d="M${RX} ${RY}L${RX - 50} ${SC + 4}M${RX} ${RY}L${RX + 50} ${SC + 4}" stroke="#8A8AA0" stroke-width="7"/><circle cx="${RX}" cy="${RY}" r="${RR}" fill="none" stroke="#C8C8E0" stroke-width="5"/><circle cx="${RX}" cy="${RY}" r="${RR - 10}" fill="none" stroke="#FF7AB8" stroke-width="2" stroke-dasharray="3 6"/>`);
    const tente = (x, w, h, c1, c2) => { s.push(`<path d="M${x - w / 2} ${SC + 4}L${x} ${SC + 4 - h}L${x + w / 2} ${SC + 4}Z" fill="${c1}" stroke="${INK}" stroke-width="2.5"/><path d="M${x} ${SC + 4 - h}L${x - w / 6} ${SC + 4}H${x + w / 6}Z" fill="${c2}"/><path d="M${x} ${SC + 4 - h}v-14l12 5l-12 5" fill="#FFD43B" stroke="${INK}" stroke-width="1.4"/>`); };
    tente(150, 90, 64, "#C8304A", "#FFE0A0"); tente(246, 76, 54, "#2E6AC8", "#FFE0A0");
    // ---- 3. LA SCÈNE : l'échafaudage, l'écran géant, la batterie, les guitares, la tour d'enceintes
    const truss = (x0, y0, x1, y1, ep) => { const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy * ep / 2, ny = ux * ep / 2; let d = `M${f(x0 + nx)} ${f(y0 + ny)}L${f(x1 + nx)} ${f(y1 + ny)}M${f(x0 - nx)} ${f(y0 - ny)}L${f(x1 - nx)} ${f(y1 - ny)}`;
      for (let t = 0, i = 0; t < L; t += ep, i++) { const ax = x0 + ux * t, ay = y0 + uy * t, bx = x0 + ux * Math.min(L, t + ep), by = y0 + uy * Math.min(L, t + ep); d += i % 2 ? `M${f(ax + nx)} ${f(ay + ny)}L${f(bx - nx)} ${f(by - ny)}` : `M${f(ax - nx)} ${f(ay - ny)}L${f(bx + nx)} ${f(by + ny)}`; }
      s.push(`<path d="${d}" stroke="#9A9AB0" stroke-width="3" fill="none"/>`); };
    // l'écran géant et ses barres de son (immobiles : celles qui dansent sont dans la couche vivante)
    s.push(`<rect x="340" y="214" width="400" height="140" rx="6" fill="#16162A" stroke="${INK}" stroke-width="4"/><rect x="350" y="224" width="380" height="120" fill="url(#ro-ecran)"/>`);
    s.push(`<text x="540" y="262" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="30" fill="#FFE0FF" stroke="#FF3AA8" stroke-width="1.5" letter-spacing="3">VERSUS ROCK</text>`);
    // la batterie (au milieu, derrière les amplis) et deux guitares sur leur support
    { const x = 540, y = SC - 96; s.push(`<ellipse cx="${x}" cy="${y}" rx="34" ry="30" fill="#E8304A" stroke="${INK}" stroke-width="3"/><ellipse cx="${x}" cy="${y}" rx="24" ry="21" fill="#FFF0F0" stroke="${INK}" stroke-width="2"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="16" fill="#E8304A">V</text>`);
      [[-58, -20, 22], [58, -20, 22]].forEach(([u, v, R]) => s.push(`<path d="M${x + u} ${y + v}V${y + 40}" stroke="#B8B8C8" stroke-width="3"/><ellipse cx="${x + u}" cy="${y + v}" rx="${R}" ry="5" fill="#F2C43C" stroke="${INK}" stroke-width="2"/>`)); }
    const guitare = (x, y, c, ang) => `<g transform="translate(${x} ${y}) rotate(${ang})"><path d="M-3 -70H3V-10H-3Z" fill="#6A3A16" stroke="${INK}" stroke-width="1.6"/><path d="M-6 -82H6V-68H-6Z" fill="${INK}"/><path d="M0 -14C14 -18 22 -6 16 4C26 10 22 30 0 30C-22 30 -26 10 -16 4C-22 -6 -14 -18 0 -14Z" fill="${c}" stroke="${INK}" stroke-width="2.4"/><circle cx="0" cy="6" r="5" fill="${INK}"/><path d="M-10 18H10" stroke="#FFFFFF" stroke-width="2.4"/></g>`;
    s.push(guitare(392, SC - 104, "#2E8AE0", -12), guitare(688, SC - 104, "#FFD43B", 12));
    // l'échafaudage et les projecteurs
    truss(300, SC, 300, 186, 20); truss(780, SC, 780, 186, 20); truss(290, 196, 790, 196, 20);
    const SPOTS = [356, 428, 500, 580, 652, 724];
    s.push(`<path d="${SPOTS.map((x, i) => `M${x - 14} 214L${x + 14} 214L${x + 70 * (i % 2 ? 1 : -1) + 40} ${SC - 10}H${x + 70 * (i % 2 ? 1 : -1) - 40}Z`).join("")}" fill="url(#ro-faisceau)" opacity=".35"/>`);
    SPOTS.forEach((x, i) => s.push(`<rect x="${x - 12}" y="204" width="24" height="22" rx="4" fill="#2A2A34" stroke="${INK}" stroke-width="2"/><ellipse cx="${x}" cy="226" rx="10" ry="4" fill="${["#FF3AA8", "#3AE0FF", "#FFE03A"][i % 3]}"/>`));
    // la tour d'enceintes (à droite) et une autre (à gauche du mur d'amplis)
    const enceinte = (x, y, w, h) => { s.push(`<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#ro-ampli)" stroke="${INK}" stroke-width="2.6"/>`);
      const R = Math.min(w, h) * .32; s.push(`<circle cx="${x}" cy="${y + h / 2}" r="${R}" fill="url(#ro-cone)" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="${y + h / 2}" r="${R * .3}" fill="#4A4A56"/>`); };
    for (let i = 0; i < 4; i++) enceinte(872, SC - 64 - i * 64, 88, 64);
    for (let i = 0; i < 2; i++) enceinte(340, SC - 64 - i * 60, 70, 60);
    // ---- 4. le plancher et le devant de la scène
    s.push(`<rect x="262" y="${SC}" width="648" height="58" fill="#1A1A26" stroke="${INK}" stroke-width="3"/><path d="M262 ${SC + 4}H910" stroke="#FF3AA8" stroke-width="3"/>`);
    for (let x = 280; x < 900; x += 40) s.push(`<rect x="${x}" y="${SC + 16}" width="22" height="10" rx="2" fill="#FFE03A" opacity=".75"/>`);
    // ---- 5. LE MUR D'AMPLIS : cinq gros haut-parleurs, chacun montre un pilote (portrait), son nom sur la plaque
    const PORTR = [], AX = [412, 476, 540, 604, 668], AY = SC - 48;
    COULEURS_5.forEach((c, k) => { const x = AX[k];
      s.push(`<rect x="${x - 31}" y="${AY - 40}" width="62" height="88" rx="5" fill="url(#ro-ampli)" stroke="${INK}" stroke-width="3"/><rect x="${x - 26}" y="${AY - 35}" width="52" height="8" rx="2" fill="#5A5A66"/>`);
      s.push(`<circle cx="${x}" cy="${AY + 2}" r="29" fill="url(#ro-cone)" stroke="${INK}" stroke-width="2"/>`);
      s.push(rondP(x, AY + 2, 24, c, "#000"));
      s.push(`<rect x="${x - 27}" y="${AY + 33}" width="54" height="13" rx="2" fill="#F2C43C" stroke="${INK}" stroke-width="1.4"/>`);
      s.push(nomP(k, x, AY + 44, INK, "", 11));
      PORTR.push({ k, x, y: AY + 2, r: 20 }); });
    // ---- 6. la foule (en bas) : têtes et bras levés, en ombres chinoises
    { let d = ""; for (let i = 0; i < 80; i++) { const x = r() * W, y = 556 + r() * 150, R = 10 + r() * 4; d += `M${f(x - R)} ${f(y + 40)}V${f(y + R)}a${f(R)} ${f(R)} 0 1 1 ${f(2 * R)} 0V${f(y + 40)}Z`;
      if (r() < .35) { const sd = r() < .5 ? -1 : 1; d += `M${f(x + sd * R * .6)} ${f(y + 10)}L${f(x + sd * (R + 12))} ${f(y - 22)}L${f(x + sd * (R + 6))} ${f(y - 24)}L${f(x + sd * R * .2)} ${f(y + 8)}Z`; } }
      s.push(`<path d="${d}" fill="#3A1D5A"/>`); }
    // ---- 7. la piste : une allée sombre bordée de néons roses
    K.route([["#FF3AA8", 44, ` opacity=".25" filter="url(#ro-flou8)"`], ["#FF3AA8", 36], ["#14121E", 30], ["#2A2636", 26, ` stroke-dasharray="2 12"`], ["#7FE8FF", 1.6, ` stroke-dasharray="10 14" opacity=".75"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // les faisceaux qui balaient le ciel (depuis le haut de l'échafaudage)
    [[330, "#FF3AA8", 0], [450, "#3AE0FF", 1.5], [630, "#FFE03A", .7], [750, "#9A6AFF", 2.2]].forEach(([x, c, b], i) => a.push(`<g transform="translate(${x} 196)"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="${i % 2 ? 30 : -30};${i % 2 ? -20 : 20};${i % 2 ? 30 : -30}" dur="${(5 + i * .6).toFixed(1)}s" begin="${b}s" repeatCount="indefinite"/>`)}<path d="M-6 0L6 0L50 -260L-50 -260Z" fill="${c}" opacity=".22"/></g></g>`));
    // les barres de son de l'écran
    for (let i = 0; i < 12; i++) { const x = 366 + i * 30, h = 20 + (i * 37) % 40; a.push(`<rect x="${x}" y="${342 - h}" width="20" height="${h}" fill="${["#FF3AA8", "#3AE0FF", "#FFE03A"][i % 3]}" opacity=".85">${an(`<animate attributeName="height" values="${h};${12 + (i * 53) % 50};${h}" dur="${(.5 + (i % 4) * .12).toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="y" values="${342 - h};${342 - 12 - (i * 53) % 50};${342 - h}" dur="${(.5 + (i % 4) * .12).toFixed(2)}s" repeatCount="indefinite"/>`)}</rect>`); }
    // la grande roue qui tourne (rayons et nacelles)
    { let roue = ""; for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; roue += `<path d="M0 0L${f(Math.cos(t) * RR)} ${f(Math.sin(t) * RR)}" stroke="#C8C8E0" stroke-width="2"/><circle cx="${f(Math.cos(t) * RR)}" cy="${f(Math.sin(t) * RR)}" r="9" fill="${["#FF3AA8", "#3AE0FF", "#FFE03A", "#9A6AFF"][i % 4]}" stroke="${INK}" stroke-width="1.6"/>`; }
      a.push(`<g transform="translate(${RX} ${RY})"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="0;360" dur="30s" repeatCount="indefinite"/>`)}${roue}</g><circle r="8" fill="#C8C8E0"/></g>`); }
    // deux feux d'artifice
    [[880, 120, "#FFE03A", 0], [200, 110, "#FF3AA8", 1.6], [660, 90, "#3AE0FF", 3]].forEach(([x, y, c, b]) => { let d = ""; for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; d += `M${f(Math.cos(t) * 12)} ${f(Math.sin(t) * 12)}L${f(Math.cos(t) * 40)} ${f(Math.sin(t) * 40)}`; }
      a.push(`<g transform="translate(${x} ${y})"><g opacity="${K.anime ? 0 : .9}">${an(`<animateTransform attributeName="transform" type="scale" values=".2;1.1;1.2" keyTimes="0;.5;1" dur="2s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.15;.6;1" dur="4.8s" begin="${b}s" repeatCount="indefinite"/>`)}<path d="${d}" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/></g></g>`); });
    // les lumières des téléphones dans la foule
    for (let i = 0; i < 8; i++) { const x = 40 + r() * 1000, y = 590 + r() * 100; a.push(`<circle cx="${f(x)}" cy="${f(y)}" r="3" fill="#FFFBE0">${an(`<animate attributeName="opacity" values="1;.2;1" dur="${(1.2 + r() * 1.5).toFixed(1)}s" repeatCount="indefinite"/>`)}</circle>`); }
    K.particules(8, "#FF7AE0", 2.6, "tombe");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#ro-ciel)"/>`, "", 0); RES.portraits = PORTR; RES.couleur = "#3A1A5E"; return RES;
  }

  /* =====================================================================
     Octobre 2028 · LES CHASSEURS DE FANTÔMES À NEW YORK (nuit de pleine lune)
     Une seule scène : la ligne des gratte-ciel sous la pleine lune, le grand pont à haubans au loin ; au milieu, l'immeuble de briques
     rouges, son château d'eau sur le toit et son escalier ; à ses cinq fenêtres allumées, les pilotes (portraits) ; dans la rue, le
     taxi jaune, la bouche à incendie, le réverbère et le chariot à hot-dogs. Les fantômes (inventés : draps tout ronds, vert, bleu, rose)
     flottent autour. La piste est l'avenue, ligne jaune au milieu. Vivant : fantômes, vapeur de la bouche d'égout, fenêtres qui s'allument.
     ===================================================================== */
  function peindreFantomes(T, Z, def) {
    const K = kit(T, def, 2810, "fa-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#100C1C";
    const RUE = 566;   // le trottoir
    s.push(`<linearGradient id="fa-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1438"/><stop offset=".6" stop-color="#2A2E6A"/><stop offset="1" stop-color="#4A3A7A"/></linearGradient>`);
    s.push(`<linearGradient id="fa-brique" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A3A2A"/><stop offset=".5" stop-color="#A84A34"/><stop offset="1" stop-color="#6A2A1E"/></linearGradient>`);
    s.push(`<radialGradient id="fa-fen" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#FFF2B0"/><stop offset="1" stop-color="#FFB84A"/></radialGradient>`);
    s.push(`<pattern id="fa-briques" width="24" height="12" patternUnits="userSpaceOnUse"><path d="M0 11.5H24M12 0V6M0 6H24M0 6V12M24 6V12" stroke="#5A2216" stroke-width="1.2" opacity=".45"/></pattern>`);
    // ---- 1. les étoiles et la pleine lune
    for (let i = 0; i < 40; i++) s.push(`<circle cx="${f(r() * W)}" cy="${f(r() * 280)}" r="${f(.8 + r() * 1.3)}" fill="#FFFFFF" opacity="${f(.3 + r() * .6)}"/>`);
    K.halo(250, 210, 200, "#E8F0FF", .6); s.push(`<circle cx="250" cy="210" r="62" fill="#F4F2E0" stroke="#C8C4A8" stroke-width="3"/><circle cx="230" cy="196" r="12" fill="#E0DCC0"/><circle cx="270" cy="230" r="8" fill="#E0DCC0"/><circle cx="262" cy="186" r="5" fill="#E0DCC0"/>`);
    // ---- 2. le pont à haubans (à gauche, au loin)
    s.push(`<path d="M-10 420H360" stroke="#3A3A6A" stroke-width="10"/><rect x="96" y="260" width="16" height="170" fill="#4A4A7A"/><rect x="276" y="260" width="16" height="170" fill="#4A4A7A"/><path d="M92 270H116M272 270H296" stroke="#4A4A7A" stroke-width="8"/>`);
    s.push(`<path d="M-10 330Q50 420 104 270Q190 400 284 270Q330 380 370 360" fill="none" stroke="#7A7AB0" stroke-width="3"/>`);
    { let d = ""; for (let x = 0; x < 360; x += 16) { const y = x < 104 ? 330 + (x / 104) * -60 + Math.sin(x / 104 * PI) * 40 : x < 284 ? 270 + Math.sin((x - 104) / 180 * PI) * 80 : 270 + (x - 284) * 1.1; d += `M${x} ${f(Math.min(418, y))}V418`; } s.push(`<path d="${d}" stroke="#7A7AB0" stroke-width="1" opacity=".6"/>`); }
    // ---- 3. la ligne des gratte-ciel (deux plans), dont la tour à flèche
    const tour = (x, w, y, c, fen) => { s.push(`<rect x="${x}" y="${y}" width="${w}" height="${RUE - y}" fill="${c}" stroke="${INK}" stroke-width="2"/>`);
      if (fen) { let d = ""; for (let yy = y + 12; yy < RUE - 20; yy += 18) for (let xx = x + 8; xx < x + w - 8; xx += 14) if (r() < .32) d += `M${xx} ${yy}h7v9h-7z`; s.push(`<path d="${d}" fill="#FFE08A" opacity=".8"/>`); } };
    [[330, 70, 250, "#2E2E5A"], [600, 80, 210, "#2A2A52"], [960, 90, 230, "#2E2E5A"], [-10, 70, 300, "#2A2A52"]].forEach(([x, w, y, c]) => tour(x, w, y, c, true));
    // la tour à flèche (style années 30, inventée)
    { const x = 820; s.push(`<path d="M${x - 50} ${RUE}V300H${x - 36}V250H${x - 24}V200H${x - 12}V150L${x} 96L${x + 12} 150V200H${x + 24}V250H${x + 36}V300H${x + 50}V${RUE}Z" fill="#3A3A6A" stroke="${INK}" stroke-width="2.5"/><path d="M${x} 96V60" stroke="#8A8AC0" stroke-width="3"/>`);
      let d = ""; for (let yy = 310; yy < RUE - 20; yy += 18) for (let xx = x - 42; xx < x + 42; xx += 14) if (r() < .35) d += `M${xx} ${yy}h7v9h-7z`; s.push(`<path d="${d}" fill="#FFE08A" opacity=".8"/>`); }
    [[700, 90, 330, "#3A2E5E"], [130, 100, 360, "#3A2E5E"], [900, 70, 380, "#40305E"]].forEach(([x, w, y, c]) => tour(x, w, y, c, true));
    // ---- 4. L'IMMEUBLE DE BRIQUES (au milieu) : corniche, château d'eau, escalier, cinq fenêtres allumées (les pilotes)
    { const X0 = 360, X1 = 720, Y0 = 250;
      s.push(`<rect x="${X0 + 6}" y="${Y0 + 8}" width="${X1 - X0}" height="${RUE - Y0}" fill="#000" opacity=".3"/><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${RUE - Y0}" fill="url(#fa-brique)" stroke="${INK}" stroke-width="3.5"/><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${RUE - Y0}" fill="url(#fa-briques)"/>`);
      s.push(`<rect x="${X0 - 12}" y="${Y0 - 18}" width="${X1 - X0 + 24}" height="22" fill="#C8B8A0" stroke="${INK}" stroke-width="3"/>`); for (let x = X0 - 6; x < X1 + 10; x += 16) s.push(`<rect x="${x}" y="${Y0 + 4}" width="8" height="8" fill="#A8987E" stroke="${INK}" stroke-width="1"/>`);
      // le château d'eau en bois sur le toit
      s.push(`<path d="M618 ${Y0 - 18}L626 ${Y0 - 60}M690 ${Y0 - 18}L682 ${Y0 - 60}M622 ${Y0 - 40}L686 ${Y0 - 40}" stroke="#2A2A3A" stroke-width="4"/><path d="M616 ${Y0 - 60}V${Y0 - 120}H692V${Y0 - 60}Z" fill="#8A5A3A" stroke="${INK}" stroke-width="3"/><path d="M610 ${Y0 - 120}L654 ${Y0 - 150}L698 ${Y0 - 120}Z" fill="#5A3A2A" stroke="${INK}" stroke-width="3"/>`);
      for (let x = 626; x < 690; x += 10) s.push(`<path d="M${x} ${Y0 - 118}V${Y0 - 62}" stroke="#5A3A20" stroke-width="1.4"/>`);
      s.push(`<path d="M616 ${Y0 - 76}H692M616 ${Y0 - 100}H692" stroke="#3A3A44" stroke-width="3"/>`);
      // l'escalier d'incendie (à gauche) et l'entrée au perron
      s.push(`<path d="M380 ${Y0 + 40}H440M380 ${Y0 + 130}H440M380 ${Y0 + 40}V${Y0 + 160}M440 ${Y0 + 40}V${Y0 + 160}M384 ${Y0 + 44}L436 ${Y0 + 126}" stroke="#1A1A24" stroke-width="3" fill="none"/>`);
      s.push(`<path d="M510 ${RUE}V${RUE - 60}a30 30 0 0 1 60 0V${RUE}Z" fill="#3A2216" stroke="${INK}" stroke-width="3"/><path d="M540 ${RUE - 90}V${RUE}" stroke="${INK}" stroke-width="2"/><circle cx="552" cy="${RUE - 30}" r="3" fill="#F2C43C"/><path d="M500 ${RUE - 64}H580" stroke="#C8B8A0" stroke-width="6"/>`);
      s.push(`<rect x="510" y="${RUE - 88}" width="60" height="16" rx="2" fill="#1A1A24"/><text x="540" y="${RUE - 76}" text-anchor="middle" font-family="Georgia, serif" font-size="12" font-weight="bold" fill="#F2C43C">28</text>`);
      // les petites fenêtres du rez-de-chaussée
      [400, 620, 680].forEach(x => s.push(`<rect x="${x - 16}" y="${RUE - 76}" width="32" height="40" fill="#2A2A44" stroke="${INK}" stroke-width="2"/><path d="M${x} ${RUE - 76}V${RUE - 36}M${x - 16} ${RUE - 56}H${x + 16}" stroke="${INK}" stroke-width="1.6"/>`)); }
    const PORTR = [], FX = [412, 476, 540, 604, 668], FY = 352;
    COULEURS_5.forEach((c, k) => { const x = FX[k];
      s.push(`<rect x="${x - 27}" y="${FY - 40}" width="54" height="76" rx="3" fill="#C8B8A0" stroke="${INK}" stroke-width="2.5"/><rect x="${x - 22}" y="${FY - 35}" width="44" height="62" fill="url(#fa-fen)"/>`);
      s.push(`<path d="M${x - 22} ${FY - 35}Q${x - 14} ${FY - 10} ${x - 20} ${FY + 27}H${x - 22}ZM${x + 22} ${FY - 35}Q${x + 14} ${FY - 10} ${x + 20} ${FY + 27}H${x + 22}Z" fill="${c}" opacity=".85"/>`);   // les rideaux à sa couleur
      s.push(rondP(x, FY - 4, 22, c, INK));
      s.push(`<rect x="${x - 30}" y="${FY + 30}" width="60" height="18" rx="2" fill="#5A3A20" stroke="${INK}" stroke-width="2"/>`);   // la jardinière, le nom dessus
      s.push(nomP(k, x, FY + 44, "#FFF2B0", "", 11));
      PORTR.push({ k, x, y: FY - 4, r: 18 }); });
    // ---- 5. la rue : le trottoir, le taxi jaune, la bouche à incendie, le réverbère, le chariot à hot-dogs
    s.push(`<rect x="-10" y="${RUE}" width="${W + 20}" height="${H - RUE + 10}" fill="#2A2A38"/><rect x="-10" y="${RUE}" width="${W + 20}" height="22" fill="#5A5A6A" stroke="${INK}" stroke-width="2"/>`);
    for (let x = 0; x < W; x += 40) s.push(`<path d="M${x} ${RUE}v22" stroke="#3A3A48" stroke-width="1.6"/>`);
    { const x = 220, y = RUE + 4;
      s.push(`<path d="M${x - 70} ${y}V${y - 24}Q${x - 66} ${y - 32} ${x - 50} ${y - 34}L${x - 30} ${y - 56}H${x + 26}L${x + 46} ${y - 34}Q${x + 68} ${y - 32} ${x + 70} ${y - 20}V${y}Z" fill="#FFC81E" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<path d="M${x - 24} ${y - 50}H${x - 2}V${y - 34}H${x - 40}ZM${x + 4} ${y - 50}H${x + 22}L${x + 38} ${y - 34}H${x + 4}Z" fill="#7FB8E0" stroke="${INK}" stroke-width="2"/><rect x="${x - 14}" y="${y - 66}" width="28" height="10" rx="2" fill="#FFFBE0" stroke="${INK}" stroke-width="1.6"/><text x="${x}" y="${y - 58}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="7.5" fill="${INK}">TAXI</text>`);
      s.push(`<path d="M${x - 70} ${y - 16}H${x + 70}" stroke="${INK}" stroke-width="5"/><path d="M${x - 70} ${y - 16}H${x + 70}" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="6 6"/>`);
      [x - 40, x + 40].forEach(u => s.push(`<circle cx="${u}" cy="${y}" r="14" fill="#1A1A22" stroke="${INK}" stroke-width="2"/><circle cx="${u}" cy="${y}" r="6" fill="#9A9AA8"/>`)); }
    s.push(`<g transform="translate(330 ${RUE + 2})"><path d="M-9 0V-26Q-9 -36 0 -36Q9 -36 9 -26V0Z" fill="#E8302A" stroke="${INK}" stroke-width="2.4"/><rect x="-13" y="-24" width="26" height="7" rx="3" fill="#E8302A" stroke="${INK}" stroke-width="2"/><circle cy="-38" r="4" fill="#E8302A" stroke="${INK}" stroke-width="1.6"/></g>`);
    s.push(`<path d="M780 ${RUE + 4}V300" stroke="#2A2A3A" stroke-width="6"/><path d="M780 304Q780 290 800 290H812" fill="none" stroke="#2A2A3A" stroke-width="5"/><path d="M800 292h26l-6 12h-14z" fill="#3A3A4A" stroke="${INK}" stroke-width="2"/>`);
    K.halo(813, 312, 90, "#FFE8A0", .55); s.push(`<path d="M780 ${RUE + 4}m-12 0h24l-4 -16h-16z" fill="#2A2A3A"/>`);
    { const x = 880, y = RUE + 4; s.push(`<path d="M${x} ${y - 46}V${y - 100}" stroke="#2A2A3A" stroke-width="3"/><path d="M${x - 48} ${y - 92}Q${x} ${y - 130} ${x + 48} ${y - 92}Z" fill="#E8302A" stroke="${INK}" stroke-width="2.4"/><path d="M${x - 24} ${y - 106}L${x - 32} ${y - 92}M${x} ${y - 112}V${y - 92}M${x + 24} ${y - 106}L${x + 32} ${y - 92}" stroke="#FFFFFF" stroke-width="5"/>`);
      s.push(`<rect x="${x - 40}" y="${y - 48}" width="80" height="34" rx="4" fill="#E8E8F0" stroke="${INK}" stroke-width="2.4"/><text x="${x}" y="${y - 26}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="12" fill="#E8302A">HOT-DOGS</text><circle cx="${x - 26}" cy="${y - 6}" r="9" fill="#1A1A22"/><circle cx="${x + 26}" cy="${y - 6}" r="9" fill="#1A1A22"/>`); }
    // la plaque d'égout d'où monte la vapeur
    s.push(`<ellipse cx="460" cy="${RUE + 12}" rx="22" ry="6" fill="#3A3A48" stroke="${INK}" stroke-width="2"/>`);
    // ---- 6. la piste : l'avenue (asphalte, ligne jaune au milieu, passages piétons)
    K.route([[INK, 40, ` opacity=".35" filter="url(#fa-flou)"`], ["#8A8A9A", 34], ["#3A3A48", 30], ["#FFD43B", 2.2, ` stroke-dasharray="14 10"`]]);
    K.depart();
    // la lumière de la lune
    s.push(`<radialGradient id="fa-lum" cx=".23" cy=".29" r=".9"><stop offset="0" stop-color="#C8D8FF" stop-opacity=".2"/><stop offset="1" stop-color="#C8D8FF" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#fa-lum)"/>`);
    // ---- LA COUCHE VIVANTE
    // les fantômes (draps tout ronds, inventés) qui flottent
    const fantome = c => `<path d="M0 -28C15 -28 21 -15 20 0C19 12 14 18 8 22Q14 30 26 26Q16 40 0 34Q-16 30 -20 12C-24 -8 -16 -28 0 -28Z" fill="${c}" fill-opacity=".88" stroke="#FFFFFF" stroke-width="2"/>` +
      `<path d="M-19 2Q-30 -2 -32 -10M19 0Q28 -6 28 -14" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/><path d="M-19 2Q-30 -2 -32 -10M19 0Q28 -6 28 -14" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M-10 -10q3.5 -5 7 0M3 -10q3.5 -5 7 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M-5 0Q0 6 5 0" fill="${INK}" stroke="${INK}" stroke-width="1.6"/><circle cx="-11" cy="-3" r="2.6" fill="#FF8AB8" opacity=".6"/><circle cx="11" cy="-3" r="2.6" fill="#FF8AB8" opacity=".6"/>`;
    [[160, 470, "#7AF0A8", "M0,0 Q40,-50 90,-20 T180,-10 Q120,40 0,0Z", 12], [740, 200, "#7AC8FF", "M0,0 Q-60,-30 -120,10 T-200,0 Q-90,50 0,0Z", 14], [940, 450, "#FF9AD8", "M0,0 Q-30,-60 -10,-120 Q20,-60 0,0Z", 9], [480, 170, "#E0F0FF", "M0,0 Q80,10 150,-20 Q70,40 0,0Z", 11]].forEach(([x, y, c, p, d], i) =>
      a.push(`<g transform="translate(${x} ${y})">${K.anime ? `<g><animateMotion dur="${d}s" begin="-${i * 2}s" repeatCount="indefinite" path="${p}"/><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="1.6s" repeatCount="indefinite"/>${fantome(c)}</g></g>` : fantome(c)}</g>`));
    // un petit fantôme qui sort du château d'eau
    a.push(`<g transform="translate(654 96) scale(.6)"><g opacity="${K.anime ? 0 : 0}">${an(`<animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.1;.4;.5;1" dur="7s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 30;0 0;0 0;0 30;0 30" keyTimes="0;.1;.4;.5;1" dur="7s" repeatCount="indefinite"/>`)}${fantome("#FFFFFF")}</g></g>`);
    // la vapeur de la bouche d'égout
    [0, 1, 2].forEach(i => a.push(`<circle cx="460" cy="${RUE + 4}" r="12" fill="#C8C8E0" opacity="0">${an(`<animate attributeName="cy" values="${RUE + 4};${RUE - 90}" dur="3.6s" begin="${i * 1.2}s" repeatCount="indefinite"/><animate attributeName="r" values="10;30" dur="3.6s" begin="${i * 1.2}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.55;0" dur="3.6s" begin="${i * 1.2}s" repeatCount="indefinite"/>`)}</circle>`));
    // les fenêtres des gratte-ciel qui s'allument et s'éteignent
    for (let i = 0; i < 8; i++) { const x = [340, 360, 610, 650, 970, 990, 140, 200][i], y = 280 + r() * 200; a.push(`<rect x="${x}" y="${f(y)}" width="7" height="9" fill="#FFE08A">${an(`<animate attributeName="opacity" values="1;1;.1;.1;1" keyTimes="0;.4;.45;.9;1" dur="${(4 + r() * 5).toFixed(1)}s" begin="${(r() * 3).toFixed(1)}s" repeatCount="indefinite"/>`)}</rect>`); }
    K.particules(8, "#B8FFD8", 2.4, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#fa-ciel)"/>`, "", 0); RES.portraits = PORTR; RES.couleur = "#2A2E6A"; return RES;
  }

  /* =====================================================================
     Novembre 2028 · LES MONSTRES DE POCHE (la prairie aux créatures, plein jour)
     Une seule scène : le chemin serpente dans une prairie d'herbes hautes, sous un arc-en-ciel ; à droite la cascade et son lac,
     à gauche le cercle de champignons ; au milieu, la pierre aux cristaux : cinq cristaux d'appel (hexagones, inventés) où brillent les
     pilotes (portraits). Les créatures sont à nous : lapin à oreilles-feuilles, goutte d'eau à nageoire, caillou de lave, champignon
     à pattes, papillon de nuit étoilé. Vivant : herbes qui ondulent, lapin qui saute, papillon, cascade, cristaux qui luisent.
     ===================================================================== */
  function peindrePoche(T, Z, def) {
    const K = kit(T, def, 2811, "po-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#1A2418";
    const SOL = 540;
    s.push(`<linearGradient id="po-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4AB0F0"/><stop offset=".7" stop-color="#A8E0FF"/><stop offset="1" stop-color="#E0F8FF"/></linearGradient>`);
    s.push(`<linearGradient id="po-pre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8AE06A"/><stop offset="1" stop-color="#4AB040"/></linearGradient>`);
    s.push(`<linearGradient id="po-eau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7AD8FF"/><stop offset="1" stop-color="#2A90D8"/></linearGradient>`);
    s.push(`<linearGradient id="po-pierre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C8C0B0"/><stop offset="1" stop-color="#8A8274"/></linearGradient>`);
    // ---- 1. l'arc-en-ciel, les nuages
    ["#FF6A6A", "#FFB24A", "#FFE84A", "#6AE06A", "#4AB0FF", "#9A6AFF"].forEach((c, i) => s.push(`<path d="M${130 + i * 12} ${SOL - 60}A${410 - i * 12} ${330 - i * 12} 0 0 1 ${950 - i * 12} ${SOL - 60}" fill="none" stroke="${c}" stroke-width="12" opacity=".55"/>`));
    s.push(nuageR(170, 200, .5, "#FFFFFF", "#D0ECFA"), nuageR(920, 190, .55, "#FFFFFF", "#D0ECFA"), nuageR(560, 120, .35, "#FFFFFF", "#D0ECFA", .9));
    // ---- 2. les collines, la falaise et la cascade (à droite), le lac
    s.push(`<path d="M-10 ${SOL - 110}Q160 ${SOL - 190} 340 ${SOL - 130}T700 ${SOL - 140}T1090 ${SOL - 150}V${SOL}H-10Z" fill="#A8E88A" stroke="#5AA84A" stroke-width="3"/>`);
    s.push(`<path d="M820 ${SOL - 40}L840 300Q880 270 940 280L1000 290L1090 300V${SOL}Z" fill="#8A9A7A" stroke="#4A5A3A" stroke-width="3"/><path d="M840 300Q880 270 940 280L1000 290L1090 300" fill="none" stroke="#5ACB4A" stroke-width="10" stroke-linecap="round"/>`);
    s.push(`<path d="M900 286Q896 380 904 ${SOL - 30}H950Q958 380 946 284Z" fill="url(#po-eau)" stroke="#2A6AA8" stroke-width="2.4"/>`);
    s.push(`<ellipse cx="900" cy="${SOL - 14}" rx="120" ry="26" fill="url(#po-eau)" stroke="#2A6AA8" stroke-width="3"/><ellipse cx="926" cy="${SOL - 24}" rx="40" ry="8" fill="#FFFFFF" opacity=".5"/>`);
    // ---- 3. le pré, les touffes d'herbes hautes, le cercle de champignons (à gauche)
    s.push(`<path d="M-10 ${SOL - 20}Q300 ${SOL - 50} 540 ${SOL - 26}T1090 ${SOL - 20}V${H + 10}H-10Z" fill="url(#po-pre)" stroke="#3A8A30" stroke-width="3"/>`);
    // le ruisseau qui part du lac
    s.push(`<path d="M846 ${SOL - 6}Q760 ${SOL + 30} 790 ${SOL + 80}T720 ${H + 10}" fill="none" stroke="#2A6AA8" stroke-width="34" stroke-linecap="round"/><path d="M846 ${SOL - 6}Q760 ${SOL + 30} 790 ${SOL + 80}T720 ${H + 10}" fill="none" stroke="url(#po-eau)" stroke-width="28" stroke-linecap="round"/><path d="M836 ${SOL + 2}Q770 ${SOL + 32} 794 ${SOL + 74}" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="10 14" opacity=".7"/>`);
    // le grand arbre rond (à gauche, dans la boucle) et le mouton-nuage endormi sur sa cime
    { const x = 250, b = SOL - 10; s.push(`<path d="M${x - 18} ${b}Q${x - 10} ${b - 80} ${x - 4} ${b - 150}H${x + 14}Q${x + 14} ${b - 80} ${x + 26} ${b}Z" fill="#8A5A2A" stroke="${INK}" stroke-width="3"/><path d="M${x + 4} ${b - 100}Q${x + 40} ${b - 120} ${x + 60} ${b - 160}" fill="none" stroke="#8A5A2A" stroke-width="10" stroke-linecap="round"/>`);
      [[x - 50, b - 190, 56], [x + 50, b - 196, 60], [x, b - 236, 64], [x - 76, b - 146, 40], [x + 84, b - 150, 42]].forEach(([u, v, R]) => s.push(`<circle cx="${u + 5}" cy="${v + 7}" r="${R}" fill="#1E7A2E"/>`));
      [[x - 50, b - 190, 56], [x + 50, b - 196, 60], [x, b - 236, 64], [x - 76, b - 146, 40], [x + 84, b - 150, 42]].forEach(([u, v, R]) => s.push(`<circle cx="${u}" cy="${v}" r="${R}" fill="#3AB04A" stroke="#1E6A2A" stroke-width="2.4"/>`));
      for (let i = 0; i < 12; i++) { const t = r() * TAU, d = r() * 80; s.push(`<circle cx="${f(x + Math.cos(t) * d * 1.3)}" cy="${f(b - 200 + Math.sin(t) * d * .7)}" r="6" fill="#FF6A8A" stroke="${INK}" stroke-width="1.4"/>`); }
      s.push(`<g transform="translate(${x + 6} ${b - 300})"><path d="M-28 4Q-34 -10 -20 -14Q-16 -26 -2 -22Q8 -30 18 -20Q32 -18 28 -4Q30 8 16 8H-20Q-30 10 -28 4Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2"/><path d="M-14 -16q-8 -10 -2 -14M10 -18q8 -10 2 -14" fill="none" stroke="#C8A060" stroke-width="3" stroke-linecap="round"/><path d="M-10 -4q3 3 6 0M4 -4q3 3 6 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><text x="30" y="-22" font-family="Georgia, serif" font-size="14" font-weight="bold" fill="#4A6A9A">z</text><text x="40" y="-34" font-family="Georgia, serif" font-size="11" font-weight="bold" fill="#4A6A9A">z</text></g>`); }
    const touffe = (x, y, k) => { let d = ""; for (let i = 0; i < 9; i++) { const u = x + (i - 4) * 7 * k, h = (26 + (i % 3) * 10) * k; d += `M${f(u - 4 * k)} ${y}Q${f(u)} ${f(y - h * .6)} ${f(u + (i % 2 ? 6 : -6) * k)} ${f(y - h)}Q${f(u + 2 * k)} ${f(y - h * .5)} ${f(u + 4 * k)} ${y}Z`; } return `<path d="${d}" fill="#2E9A3A" stroke="#1A5A1E" stroke-width="1.6"/>`; };
    const TOUFFES = [[150, SOL + 70, 1.1], [330, SOL + 40, .9], [760, SOL + 50, 1], [960, SOL + 80, 1.1], [80, H - 20, 1.2], [1000, H - 16, 1.2], [520, H - 12, 1]];
    TOUFFES.forEach(([x, y, k]) => s.push(touffe(x, y, k)));
    const champi = (x, y, k, c) => s.push(`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-6 0V-16H6V0Z" fill="#FFF6E0" stroke="${INK}" stroke-width="2"/><path d="M-18 -14Q-18 -34 0 -34Q18 -34 18 -14Z" fill="${c}" stroke="${INK}" stroke-width="2.4"/><circle cx="-7" cy="-24" r="3.4" fill="#FFFFFF"/><circle cx="7" cy="-20" r="2.6" fill="#FFFFFF"/></g>`);
    [[180, SOL - 6, 1, "#FF8A3A"], [214, SOL - 2, .8, "#B46CF0"], [246, SOL - 4, .9, "#FF8A3A"], [150, SOL + 2, .7, "#B46CF0"]].forEach(([x, y, k, c]) => champi(x, y, k, c));
    // ---- 4. LA PIERRE AUX CRISTAUX (au milieu) : cinq cristaux d'appel, chacun montre un pilote ; son nom gravé sur la pierre
    s.push(`<path d="M362 ${SOL - 12}L384 ${SOL - 56}H696L718 ${SOL - 12}Q540 ${SOL + 10} 362 ${SOL - 12}Z" fill="url(#po-pierre)" stroke="${INK}" stroke-width="3.5"/><path d="M388 ${SOL - 50}H692" stroke="#E8E0D0" stroke-width="3" opacity=".7"/>`);
    for (let i = 0; i < 7; i++) s.push(`<path d="M${400 + i * 46} ${SOL - 46}l10 22" stroke="#6A6458" stroke-width="1.6" opacity=".5"/>`);
    const PORTR = [], CX = [412, 476, 540, 604, 668], CY = SOL - 108, CRIS = [];
    COULEURS_5.forEach((c, k) => { const x = CX[k], y = CY;
      const hex = `M${x} ${y - 48}L${x + 28} ${y - 30}V${y + 30}L${x} ${y + 48}L${x - 28} ${y + 30}V${y - 30}Z`; CRIS.push([x, y, c]);
      s.push(`<path d="${hex}" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${x} ${y - 48}L${x + 28} ${y - 30}L${x} ${y - 14}L${x - 28} ${y - 30}Z" fill="#FFFFFF" opacity=".45"/><path d="M${x - 28} ${y + 30}L${x} ${y + 14}L${x} ${y + 48}Z" fill="#000" opacity=".2"/>`);
      s.push(rondP(x, y + 2, 22, "#FFFFFF", INK));
      s.push(`<path d="M${x - 22} ${y - 40}L${x - 26} ${y - 30}" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".8"/>`);
      s.push(nomP(k, x, SOL - 26, "#2A2418", "", 11));
      PORTR.push({ k, x, y: y + 2, r: 18 }); });
    // ---- 5. les créatures immobiles (dessin à nous) : le caillou de lave, le champignon à pattes, la goutte d'eau
    const caillou = `<g><path d="M-22 0Q-26 -24 -6 -30Q18 -32 22 -12Q26 0 18 2Z" fill="#6A6070" stroke="${INK}" stroke-width="2.4"/><path d="M-12 -18L-4 -10L-8 -2M8 -24L4 -14L12 -8" fill="none" stroke="#FF8A2A" stroke-width="2.6" stroke-linecap="round"/><circle cx="-6" cy="-16" r="3" fill="#FFFFFF"/><circle cx="8" cy="-16" r="3" fill="#FFFFFF"/><circle cx="-5" cy="-16" r="1.5" fill="${INK}"/><circle cx="9" cy="-16" r="1.5" fill="${INK}"/></g>`;
    s.push(`<g transform="translate(300 ${SOL + 16})">${caillou}</g>`);
    s.push(`<g transform="translate(250 ${SOL + 30})"><path d="M-8 0l-4 8M8 0l4 8" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M-10 0V-18H10V0Z" fill="#FFF0D8" stroke="${INK}" stroke-width="2.2"/><path d="M-24 -16Q-24 -42 0 -42Q24 -42 24 -16Z" fill="#E8304A" stroke="${INK}" stroke-width="2.4"/><circle cx="-9" cy="-30" r="4" fill="#FFF"/><circle cx="9" cy="-26" r="3" fill="#FFF"/><circle cx="-4" cy="-10" r="2" fill="${INK}"/><circle cx="4" cy="-10" r="2" fill="${INK}"/></g>`);
    // ---- 6. la piste : un chemin de terre clair bordé d'herbe
    K.route([[INK, 40, ` opacity=".25" filter="url(#po-flou)"`], ["#3A8A30", 36], ["#F2DCA8", 28], ["#D8BC80", 28, ` stroke-dasharray="3 11"`]]);
    K.depart();
    s.push(`<radialGradient id="po-lum" cx=".5" cy=".1" r="1"><stop offset="0" stop-color="#FFFBE0" stop-opacity=".25"/><stop offset="1" stop-color="#FFFBE0" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#po-lum)"/>`);
    // ---- LA COUCHE VIVANTE
    // les cristaux qui luisent l'un après l'autre
    CRIS.forEach(([x, y, c], k) => a.push(`<path d="M${x} ${y - 56}L${x + 34} ${y - 34}V${y + 34}L${x} ${y + 56}L${x - 34} ${y + 34}V${y - 34}Z" fill="none" stroke="${c}" stroke-width="5" opacity="0">${an(`<animate attributeName="opacity" values="0;.8;0;0" keyTimes="0;.1;.25;1" dur="5s" begin="${k}s" repeatCount="indefinite"/>`)}</path>`));
    // les herbes hautes qui ondulent (deux touffes vivantes en plus)
    [[600, SOL + 70, 1], [880, SOL + 54, .9]].forEach(([x, y, k], i) => a.push(`<g transform="translate(${x} ${y})"><g>${an(`<animateTransform attributeName="transform" type="skewX" values="0;8;0;-5;0" dur="${(2.6 + i * .5).toFixed(1)}s" repeatCount="indefinite"/>`)}${touffe(0, 0, k)}</g></g>`));
    // le lapin à oreilles-feuilles qui sort des herbes en sautant
    a.push(`<g transform="translate(346 ${SOL + 58})"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;0 0;10 -30;20 0;20 0;10 -30;0 0" keyTimes="0;.3;.4;.5;.8;.9;1" dur="4s" repeatCount="indefinite"/>`)}<ellipse cy="-14" rx="16" ry="14" fill="#FFF6E8" stroke="${INK}" stroke-width="2.2"/><path d="M-6 -24Q-18 -54 -4 -58Q2 -42 -2 -24Z" fill="#6AD04A" stroke="${INK}" stroke-width="2"/><path d="M6 -24Q14 -54 26 -52Q20 -36 8 -22Z" fill="#6AD04A" stroke="${INK}" stroke-width="2"/><path d="M-4 -44l2 10M14 -44l-4 12" stroke="#2A8A2A" stroke-width="1.4"/><circle cx="-5" cy="-16" r="2.4" fill="${INK}"/><circle cx="5" cy="-16" r="2.4" fill="${INK}"/><path d="M-2 -9Q0 -7 2 -9" stroke="${INK}" stroke-width="1.6" fill="none"/><circle cx="-9" cy="-11" r="2.6" fill="#FF9AB8" opacity=".7"/><circle cx="9" cy="-11" r="2.6" fill="#FF9AB8" opacity=".7"/></g></g>`);
    // la goutte d'eau à nageoire qui rebondit au bord du lac
    a.push(`<g transform="translate(820 ${SOL - 6})"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;0 -14;0 0" dur="1.4s" repeatCount="indefinite"/>`)}<path d="M0 -40Q18 -16 16 -6Q14 6 0 6Q-14 6 -16 -6Q-18 -16 0 -40Z" fill="#6AC8FF" stroke="${INK}" stroke-width="2.2"/><path d="M14 -14Q26 -18 24 -6Q20 -8 15 -6Z" fill="#3A9AE0" stroke="${INK}" stroke-width="1.6"/><circle cx="-5" cy="-12" r="2.4" fill="${INK}"/><circle cx="5" cy="-12" r="2.4" fill="${INK}"/><path d="M-4 -4Q0 0 4 -4" stroke="${INK}" stroke-width="1.6" fill="none"/><ellipse cx="-6" cy="-24" rx="3" ry="5" fill="#FFFFFF" opacity=".6"/></g></g>`);
    // le papillon de nuit étoilé qui volette
    a.push(`<g transform="translate(700 240)"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;-80 30;-160 -10;-60 -30;0 0" dur="14s" repeatCount="indefinite"/>`)}<g>${an(`<animateTransform attributeName="transform" type="scale" values="1 1;.3 1;1 1" dur=".4s" repeatCount="indefinite"/>`)}<path d="M0 0Q-20 -24 -30 -8Q-24 8 0 4ZM0 0Q20 -24 30 -8Q24 8 0 4Z" fill="#B48AF0" stroke="${INK}" stroke-width="1.8"/><path d="${etoile5(5, .45)}" transform="translate(-16 -8)" fill="#FFE84A"/><path d="${etoile5(5, .45)}" transform="translate(16 -8)" fill="#FFE84A"/></g><ellipse cy="2" rx="3" ry="8" fill="#5A3A8A"/></g></g>`);
    // la cascade qui coule (traits blancs qui descendent)
    a.push(`<path d="M914 290V${SOL - 30}M930 290V${SOL - 30}" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="14 18" opacity=".8">${an(`<animate attributeName="stroke-dashoffset" values="0;-64" dur="1s" repeatCount="indefinite"/>`)}</path>`);
    // le caillou de lave qui cligne des yeux
    a.push(`<g transform="translate(300 ${SOL + 16})"><path d="M-10 -16h8M4 -16h8" stroke="#6A6070" stroke-width="7" opacity="0">${an(`<animate attributeName="opacity" values="0;0;1;0" keyTimes="0;.9;.95;1" dur="3.4s" repeatCount="indefinite"/>`)}</path></g>`);
    K.particules(10, "#FFF6A0", 2.4, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#po-ciel)"/>`, "#FFF0C0", .04); RES.portraits = PORTR; RES.couleur = "#A8E0FF"; return RES;
  }

  /* =====================================================================
     Décembre 2028 · LES VIKINGS (le fjord sous les aurores, soir d'hiver)
     Une seule scène : le fjord entre deux montagnes enneigées, les aurores vertes et violettes dans le ciel ; au milieu, le drakkar
     à tête de dragon, sa voile rayée rouge et blanc ; sur son flanc, cinq boucliers ronds aux couleurs des pilotes (portraits) ;
     à gauche, la longue maison au toit d'herbe et ses sapins ; à droite, la pierre gravée de runes (inventées) et le grand feu.
     La piste est un chemin de neige tassée bordé de piquets. Vivant : aurores, rames, fumée, feu, flocons, reflets.
     ===================================================================== */
  function peindreVikings(T, Z, def) {
    const K = kit(T, def, 2812, "vk-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#121A22";
    const EAU = 400;   // la surface du fjord
    s.push(`<linearGradient id="vk-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A1A30"/><stop offset=".55" stop-color="#1E3A5A"/><stop offset="1" stop-color="#4A6A8A"/></linearGradient>`);
    s.push(`<linearGradient id="vk-eau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A6A8A"/><stop offset="1" stop-color="#1A3A5A"/></linearGradient>`);
    s.push(`<linearGradient id="vk-mont" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5A7090"/><stop offset="1" stop-color="#34465E"/></linearGradient>`);
    s.push(`<linearGradient id="vk-coque" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8683A"/><stop offset=".6" stop-color="#7A4420"/><stop offset="1" stop-color="#4A2810"/></linearGradient>`);
    s.push(`<linearGradient id="vk-aurore" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6AFFB0" stop-opacity="0"/><stop offset=".5" stop-color="#6AFFB0" stop-opacity=".55"/><stop offset="1" stop-color="#6AFFB0" stop-opacity="0"/></linearGradient>`);
    s.push(`<linearGradient id="vk-aurore2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B07AFF" stop-opacity="0"/><stop offset=".5" stop-color="#B07AFF" stop-opacity=".45"/><stop offset="1" stop-color="#B07AFF" stop-opacity="0"/></linearGradient>`);
    // ---- 1. les étoiles et la lune fine
    for (let i = 0; i < 50; i++) s.push(`<circle cx="${f(r() * W)}" cy="${f(r() * 300)}" r="${f(.7 + r() * 1.3)}" fill="#FFFFFF" opacity="${f(.3 + r() * .6)}"/>`);
    s.push(`<path d="M890 120a34 34 0 1 0 22 60a28 28 0 1 1 -22 -60Z" fill="#F4F0D8"/>`);
    // ---- 2. les montagnes enneigées des deux rives du fjord
    s.push(`<path d="M-10 ${EAU}L-10 220L90 150L170 230L260 170L380 300L470 ${EAU}Z" fill="url(#vk-mont)" stroke="#22324A" stroke-width="3" stroke-linejoin="round"/>`);
    s.push(`<path d="M1090 ${EAU}L1090 200L990 140L900 220L800 180L700 300L620 ${EAU}Z" fill="url(#vk-mont)" stroke="#22324A" stroke-width="3" stroke-linejoin="round"/>`);
    s.push(`<path d="M90 150L130 190L112 188L100 206L86 186L62 196ZM260 170L300 210L282 208L266 226L252 204L226 210ZM990 140L1030 176L1010 176L996 196L982 174L956 180ZM800 180L836 214L818 214L804 230L790 210L768 214Z" fill="#F4F8FF" stroke="#22324A" stroke-width="2" stroke-linejoin="round"/>`);
    s.push(`<path d="M520 ${EAU}L560 330L600 ${EAU}Z" fill="#3A4E6A" opacity=".8"/>`);
    // ---- 3. le fjord : l'eau, ses reflets
    s.push(`<rect x="-10" y="${EAU}" width="${W + 20}" height="${H - EAU + 10}" fill="url(#vk-eau)"/><path d="M-10 ${EAU}H${W + 10}" stroke="#8AB0D0" stroke-width="2" opacity=".6"/>`);
    for (let i = 0; i < 30; i++) { const x = r() * W, y = EAU + 10 + r() * 300; s.push(`<path d="M${f(x)} ${f(y)}h${f(12 + r() * 26)}" stroke="#8AB8E0" stroke-width="2" stroke-linecap="round" opacity="${f(.2 + r() * .35)}"/>`); }
    // ---- 4. les deux rives enneigées (en bas à gauche : la longue maison ; en bas à droite : la pierre aux runes, le feu)
    s.push(`<path d="M-10 ${EAU + 40}Q120 ${EAU + 20} 260 ${EAU + 70}Q330 ${EAU + 100} 320 ${H + 10}H-10Z" fill="#EAF2FA" stroke="#9AB0C8" stroke-width="3"/>`);
    s.push(`<path d="M1090 ${EAU + 30}Q940 ${EAU + 20} 820 ${EAU + 70}Q760 ${EAU + 110} 780 ${H + 10}H1090Z" fill="#EAF2FA" stroke="#9AB0C8" stroke-width="3"/>`);
    const sapin = (x, b, h) => { s.push(`<path d="M${x - 2} ${b}V${b - 10}H${x + 2}V${b}Z" fill="#5A3A1A"/>`); for (let e = 0; e < 3; e++) { const y = b - 8 - e * h * .26, w = h * (.42 - e * .1); s.push(`<path d="M${x - w} ${f(y)}L${x} ${f(y - h * .42)}L${x + w} ${f(y)}Z" fill="#1E4A3A" stroke="#0E2A20" stroke-width="1.6"/><path d="M${x - w * .7} ${f(y - 2)}Q${x} ${f(y - 10)} ${x + w * .7} ${f(y - 2)}" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>`); } };
    [[70, EAU + 60, 80], [120, EAU + 50, 60], [980, EAU + 50, 74], [1030, EAU + 60, 60]].forEach(([x, b, h]) => sapin(x, b, h));
    // la longue maison : murs de planches, toit d'herbe enneigé, pignons croisés à têtes de dragon, porte et fumée (couche vivante)
    { const x = 196, b = EAU + 110;
      s.push(`<path d="M${x - 70} ${b}V${b - 46}H${x + 70}V${b}Z" fill="#8A5A30" stroke="${INK}" stroke-width="3"/>`); for (let u = x - 60; u < x + 70; u += 14) s.push(`<path d="M${u} ${b - 46}V${b}" stroke="#5A3A1A" stroke-width="1.6"/>`);
      s.push(`<path d="M${x - 86} ${b - 40}Q${x} ${b - 120} ${x + 86} ${b - 40}Z" fill="#5A7A3A" stroke="${INK}" stroke-width="3"/><path d="M${x - 80} ${b - 46}Q${x} ${b - 118} ${x + 80} ${b - 46}Q${x} ${b - 96} ${x - 80} ${b - 46}Z" fill="#F4F8FF"/>`);
      s.push(`<path d="M${x - 86} ${b - 40}L${x - 100} ${b - 66}Q${x - 104} ${b - 76} ${x - 94} ${b - 76}M${x + 86} ${b - 40}L${x + 100} ${b - 66}Q${x + 104} ${b - 76} ${x + 94} ${b - 76}" fill="none" stroke="#6A3A16" stroke-width="5" stroke-linecap="round"/>`);
      s.push(`<path d="M${x - 14} ${b}V${b - 30}H${x + 14}V${b}Z" fill="#3A2210" stroke="${INK}" stroke-width="2"/><rect x="${x + 30}" y="${b - 34}" width="14" height="12" fill="#FFC85A" stroke="${INK}" stroke-width="1.6"/><rect x="${x - 44}" y="${b - 34}" width="14" height="12" fill="#FFC85A" stroke="${INK}" stroke-width="1.6"/>`);
      K.halo(x, b - 26, 70, "#FFC85A", .3); }
    // la pierre gravée de runes (inventées) et le grand feu
    { const x = 836, b = EAU + 112; s.push(`<path d="M${x - 24} ${b}Q${x - 30} ${b - 70} ${x - 10} ${b - 96}Q${x + 14} ${b - 104} ${x + 24} ${b - 80}Q${x + 30} ${b - 40} ${x + 26} ${b}Z" fill="#8A94A0" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<path d="M${x - 8} ${b - 84}V${b - 66}L${x + 2} ${b - 76}M${x + 8} ${b - 84}L${x + 2} ${b - 70}L${x + 10} ${b - 62}M${x - 12} ${b - 50}H${x + 10}M${x - 2} ${b - 58}V${b - 38}M${x - 10} ${b - 28}L${x} ${b - 18}L${x + 10} ${b - 28}" fill="none" stroke="#C8302A" stroke-width="2.6" stroke-linecap="round"/>`);
      const fx = 908, fb = EAU + 120; s.push(`<path d="M${fx - 24} ${fb}L${fx + 20} ${fb - 14}M${fx + 24} ${fb}L${fx - 20} ${fb - 14}" stroke="#5A3A1A" stroke-width="7" stroke-linecap="round"/>`); K.halo(fx, fb - 20, 90, "#FFB050", .55); }
    // ---- 5. LE DRAKKAR (au milieu) : coque à clins, tête de dragon, queue enroulée, mât et voile rayée ; cinq boucliers = cinq pilotes
    const B = EAU + 92;
    s.push(`<ellipse cx="540" cy="${B + 8}" rx="270" ry="14" fill="#0A1A2A" opacity=".45"/>`);
    // le mât et la voile
    s.push(`<rect x="534" y="170" width="12" height="${B - 210}" fill="#6A3A16" stroke="${INK}" stroke-width="2.4"/>`);
    { const x0 = 430, x1 = 650, y0 = 196, y1 = 360; s.push(`<path d="M${x0} ${y0}Q540 ${y0 - 8} ${x1} ${y0}Q${x1 + 14} ${(y0 + y1) / 2} ${x1} ${y1}Q540 ${y1 + 16} ${x0} ${y1}Q${x0 - 14} ${(y0 + y1) / 2} ${x0} ${y0}Z" fill="#F4ECD8" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<clipPath id="vk-voile"><path d="M${x0} ${y0}Q540 ${y0 - 8} ${x1} ${y0}Q${x1 + 14} ${(y0 + y1) / 2} ${x1} ${y1}Q540 ${y1 + 16} ${x0} ${y1}Q${x0 - 14} ${(y0 + y1) / 2} ${x0} ${y0}Z"/></clipPath><g clip-path="url(#vk-voile)">${[0, 2, 4, 6].map(i => `<rect x="${x0 - 14 + i * 32}" y="${y0 - 10}" width="32" height="${y1 - y0 + 30}" fill="#C8302A"/>`).join("")}</g>`);
      s.push(`<path d="M${x0} ${y0}Q540 ${y0 - 8} ${x1} ${y0}Q${x1 + 14} ${(y0 + y1) / 2} ${x1} ${y1}Q540 ${y1 + 16} ${x0} ${y1}Q${x0 - 14} ${(y0 + y1) / 2} ${x0} ${y0}Z" fill="none" stroke="${INK}" stroke-width="3"/><path d="M${x0 - 14} ${y0 - 2}H${x1 + 14}" stroke="#4A2A10" stroke-width="7" stroke-linecap="round"/>`);
      s.push(`<path d="M546 172L640 ${y0}M534 172L440 ${y0}M540 ${y1 + 8}L310 ${B - 70}M540 ${y1 + 8}L770 ${B - 70}" stroke="${INK}" stroke-width="1.6" opacity=".7"/>`); }
    // la coque : la proue en cou de dragon (à gauche), la poupe en volute (à droite)
    s.push(`<path d="M290 ${B - 70}Q300 ${B + 6} 380 ${B + 6}H700Q780 ${B + 6} 790 ${B - 70}Q760 ${B - 56} 700 ${B - 56}H380Q320 ${B - 56} 290 ${B - 70}Z" fill="url(#vk-coque)" stroke="${INK}" stroke-width="3.5"/>`);
    for (let i = 1; i < 4; i++) s.push(`<path d="M${296 + i * 6} ${B - 66 + i * 16}Q${300 + i * 20} ${B - 50 + i * 16} 380 ${B - 50 + i * 16}H700Q${780 - i * 20} ${B - 50 + i * 16} ${784 - i * 6} ${B - 66 + i * 16}" fill="none" stroke="#4A2810" stroke-width="1.8" opacity=".75"/>`);
    s.push(`<path d="M290 ${B - 70}Q270 ${B - 120} 250 ${B - 160}Q240 ${B - 190} 262 ${B - 196}Q290 ${B - 200} 296 ${B - 180}L282 ${B - 176}Q270 ${B - 180} 272 ${B - 168}Q286 ${B - 130} 314 ${B - 64}Z" fill="url(#vk-coque)" stroke="${INK}" stroke-width="3"/>`);
    s.push(`<path d="M262 ${B - 196}L244 ${B - 214}L270 ${B - 204}Z" fill="#E2B33C" stroke="${INK}" stroke-width="2"/><circle cx="276" cy="${B - 186}" r="4" fill="#FFE070" stroke="${INK}" stroke-width="1.4"/><path d="M296 ${B - 180}l14 2l-10 6z" fill="#C8302A" stroke="${INK}" stroke-width="1.4"/>`);
    s.push(`<path d="M790 ${B - 70}Q810 ${B - 130} 800 ${B - 170}Q790 ${B - 196} 772 ${B - 186}Q760 ${B - 176} 772 ${B - 164}Q784 ${B - 160} 786 ${B - 172}Q794 ${B - 130} 766 ${B - 62}Z" fill="url(#vk-coque)" stroke="${INK}" stroke-width="3"/>`);
    s.push(`<path d="M300 ${B - 62}Q320 ${B - 50} 380 ${B - 50}H700Q760 ${B - 50} 780 ${B - 62}" fill="none" stroke="#E2B33C" stroke-width="3"/>`);
    const PORTR = [], SX = [412, 476, 540, 604, 668], SY = B - 50;
    COULEURS_5.forEach((c, k) => { const x = SX[k];
      s.push(`<circle cx="${x}" cy="${SY}" r="31" fill="#8A5A30" stroke="${INK}" stroke-width="3"/>`);
      for (let q = 0; q < 4; q++) { const t0 = q * PI / 2 + PI / 4, t1 = t0 + PI / 2; s.push(`<path d="M${x} ${SY}L${f(x + Math.cos(t0) * 28)} ${f(SY + Math.sin(t0) * 28)}A28 28 0 0 1 ${f(x + Math.cos(t1) * 28)} ${f(SY + Math.sin(t1) * 28)}Z" fill="${q % 2 ? c : "#F4ECD8"}"/>`); }
      s.push(`<circle cx="${x}" cy="${SY}" r="28" fill="none" stroke="#C8CCD4" stroke-width="2.4"/>`);
      [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => { const t = i / 8 * TAU; s.push(`<circle cx="${f(x + Math.cos(t) * 28)}" cy="${f(SY + Math.sin(t) * 28)}" r="1.8" fill="#5A6470"/>`); });
      s.push(rondP(x, SY, 22, c, INK));
      s.push(nomP(k, x, B - 4, "#F4ECD8", INK, 11));
      PORTR.push({ k, x, y: SY, r: 18 }); });
    // ---- 6. la piste : un chemin de neige tassée, bordé de piquets de bois
    K.route([[INK, 40, ` opacity=".3" filter="url(#vk-flou)"`], ["#8AA0B8", 34], ["#F4F8FF", 29], ["#D0DCEA", 29, ` stroke-dasharray="3 10"`]]);
    { let d = ""; for (let i = 0; i < K.N; i += 6) { const p = K.P[i], [nx, ny] = K.nrm(i); [-1, 1].forEach(sd => d += `M${f(p[0] + nx * 19 * sd)} ${f(p[1] + ny * 19 * sd)}l0 -7`); } s.push(`<path d="${d}" stroke="#6A3A16" stroke-width="3.4" stroke-linecap="round"/>`); }
    K.depart();
    s.push(`<radialGradient id="vk-lum" cx=".5" cy=".2" r=".9"><stop offset="0" stop-color="#9AFFD0" stop-opacity=".12"/><stop offset="1" stop-color="#9AFFD0" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#vk-lum)"/>`);
    // ---- LA COUCHE VIVANTE
    // les aurores qui ondulent
    [["M-10 160Q180 60 380 150T760 110T1090 160", "vk-aurore", 0], ["M-10 220Q240 130 480 200T900 160T1090 200", "vk-aurore2", 2], ["M100 120Q340 40 560 110T1000 80", "vk-aurore", 4]].forEach(([d, g, b], i) =>
      a.push(`<path d="${d}" fill="none" stroke="url(#${g})" stroke-width="${70 - i * 14}" stroke-linecap="round" opacity=".7">${an(`<animate attributeName="opacity" values=".3;.85;.3" dur="${7 + i * 2}s" begin="${b}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 0;${i % 2 ? -30 : 30} 8;0 0" dur="${12 + i * 3}s" repeatCount="indefinite"/>`)}</path>`));
    // les rames qui battent l'eau (six, sous les boucliers)
    [370, 444, 508, 572, 636, 710].forEach((x, i) => a.push(`<g transform="translate(${x} ${B - 6})"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="-18;14;-18" dur="2.4s" repeatCount="indefinite"/>`)}<path d="M0 0L-30 52" stroke="#6A3A16" stroke-width="5" stroke-linecap="round"/><path d="M-30 52l-6 12l8 2l6 -12z" fill="#8A5A30" stroke="${INK}" stroke-width="1.4"/></g></g>`));
    // la fumée de la longue maison
    [0, 1].forEach(i => a.push(`<circle cx="196" cy="${EAU + 14}" r="10" fill="#C8D0DC" opacity="0">${an(`<animate attributeName="cy" values="${EAU + 14};${EAU - 90}" dur="5s" begin="${i * 2.5}s" repeatCount="indefinite"/><animate attributeName="r" values="8;24" dur="5s" begin="${i * 2.5}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.6;0" dur="5s" begin="${i * 2.5}s" repeatCount="indefinite"/>`)}</circle>`));
    // le grand feu qui danse
    a.push(`<g transform="translate(908 ${EAU + 110})"><path d="M-18 0Q-22 -30 -4 -50Q-6 -30 4 -26Q6 -44 16 -54Q24 -24 18 0Z" fill="#FF8A2A" stroke="#C8401A" stroke-width="2">${an(`<animate attributeName="d" values="M-18 0Q-22 -30 -4 -50Q-6 -30 4 -26Q6 -44 16 -54Q24 -24 18 0Z;M-18 0Q-26 -34 -8 -44Q-2 -32 6 -30Q2 -50 14 -60Q28 -30 18 0Z;M-18 0Q-22 -30 -4 -50Q-6 -30 4 -26Q6 -44 16 -54Q24 -24 18 0Z" dur=".8s" repeatCount="indefinite"/>`)}</path><path d="M-8 0Q-10 -18 0 -28Q4 -16 8 0Z" fill="#FFE070"/></g>`);
    // les reflets du fjord
    for (let i = 0; i < 5; i++) { const x = 300 + i * 120 + r() * 30, y = B + 30 + (i % 2) * 30; a.push(`<path d="M${f(x)} ${f(y)}h24" stroke="#C8E8FF" stroke-width="2.4" stroke-linecap="round" opacity=".3">${an(`<animate attributeName="opacity" values=".1;.6;.1" dur="${(2.6 + i * .4).toFixed(1)}s" repeatCount="indefinite"/>`)}</path>`); }
    K.particules(14, "#FFFFFF", 2.6, "tombe");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#vk-ciel)"/>`, "", 0); RES.portraits = PORTR; RES.couleur = "#1E3A5A"; return RES;
  }

  /* =====================================================================
     LE CALENDRIER 2028 : un univers par mois (id = clé du circuit ET du dessin). peindre: null = carte pas encore dessinée.
     Les tracés sont propres à chaque carte (1 point = 3 unités de la carte ; plan de 360 × 240).
     ===================================================================== */
  const CAL_2028 = [
    { mois: 1, id: "royaume28", nom: "Le royaume des champignons", drap: "🍄", txt: "Tuyaux verts, blocs « ? » et champignons géants : la piste saute de plateforme en plateforme jusqu'au château.",
      pts: polyg([[44, 206], [316, 206], [316, 150], [262, 150], [262, 60], [200, 60], [200, 104], [146, 104], [146, 40], [44, 40]], 14), peindre: peindreRoyaume },
    { mois: 2, id: "egypte28", nom: "L'Égypte des pharaons", drap: "🏺", txt: "Le tour de la Grande Pyramide, entre le Sphinx et le Nil : cinq cartouches d'or attendent leurs pharaons.",
      pts: polyg([[36, 206], [324, 206], [324, 152], [262, 152], [180, 40], [98, 152], [36, 152]], 16), peindre: peindreEgypte },
    { mois: 3, id: "monstres28", nom: "La fabrique de monstres", drap: "🧪", txt: "Cuves de potion verte, tapis roulant et étincelles : la grande machine fabrique des monstres… et cinq pilotes y trempent.",
      pts: polyg([[36, 208], [324, 208], [324, 128], [282, 128], [282, 40], [78, 40], [78, 128], [36, 128]], 16), peindre: peindreMonstres },
    { mois: 4, id: "dinos28", nom: "L'île aux dinosaures", drap: "🦕", txt: "Un volcan qui fume, un cou-long qui broute, un tricératops qui veille : cinq gros œufs attendent dans le nid.",
      pts: polyg([[36, 204], [180, 214], [318, 204], [326, 150], [300, 96], [236, 108], [196, 52], [120, 58], [90, 120], [40, 132]], 18), peindre: peindreDinos },
    { mois: 5, id: "japon28", nom: "Le Japon des samouraïs", drap: "🏯", txt: "Le château aux toits courbes, le cerisier en fleurs et le pont rouge sur l'étang : cinq lanternes s'allument pour les pilotes.",
      pts: polyg([[40, 206], [320, 206], [324, 132], [262, 122], [236, 40], [124, 40], [98, 122], [36, 132]], 18), peindre: peindreJapon },
    { mois: 6, id: "foot28", nom: "La Coupe du monde de foot", drap: "⚽", txt: "Soir de finale dans le grand stade : la piste rouge fait le tour de la pelouse, la coupe brille et l'écran géant annonce l'équipe.",
      pts: polyg(ovale(40, 62, 320, 200, 52), 6), peindre: peindreFoot },
    { mois: 7, id: "velo28", nom: "Le Tour de France", drap: "🚴", txt: "La Grande Boucle à vélo : la route grimpe au col en lacets, au-dessus des tournesols ; cinq maillots sèchent sur le fil.",
      pts: polyg([[36, 206], [324, 206], [324, 132], [272, 132], [244, 104], [268, 90], [226, 66], [186, 42], [150, 62], [112, 104], [80, 132], [36, 132]], 10), peindre: peindreVelo },
    { mois: 8, id: "pirates28", nom: "Les pirates des Caraïbes", drap: "🏴‍☠️", txt: "Mer turquoise, coffre au trésor et perroquet : le ponton fait le tour du trois-mâts, cinq pilotes guettent par les hublots.",
      pts: polyg([[40, 204], [180, 214], [320, 204], [326, 124], [300, 50], [180, 38], [60, 50], [34, 124]], 30), peindre: peindrePirates },
    { mois: 9, id: "rock28", nom: "Le festival rock", drap: "🎸", txt: "La grande scène, ses projecteurs et sa foule : la piste en néon fait le tour, cinq pilotes sortent des amplis.",
      pts: polyg([[36, 204], [324, 204], [324, 62], [250, 62], [222, 30], [138, 30], [110, 62], [36, 62]], 20), peindre: peindreRock },
    { mois: 10, id: "fantomes28", nom: "Les chasseurs de fantômes à New York", drap: "👻", txt: "Pleine lune sur les gratte-ciel : des fantômes rôdent dans l'avenue, cinq pilotes guettent derrière les fenêtres.",
      pts: polyg([[36, 206], [324, 206], [324, 120], [292, 92], [292, 40], [196, 40], [166, 70], [136, 40], [36, 40]], 16), peindre: peindreFantomes },
    { mois: 11, id: "poche28", nom: "Les monstres de poche", drap: "🐾", txt: "Herbes hautes, cascade et arc-en-ciel : des petites créatures se cachent partout, cinq cristaux appellent les pilotes.",
      pts: polyg([[40, 200], [140, 214], [260, 198], [326, 150], [312, 80], [252, 56], [212, 96], [152, 90], [120, 40], [50, 60], [30, 130]], 18), peindre: peindrePoche },
    { mois: 12, id: "vikings28", nom: "Les Vikings", drap: "🛡️", txt: "Le fjord sous les aurores, la longue maison et le grand feu : le drakkar porte cinq boucliers, un par pilote.",
      pts: polyg([[36, 206], [324, 206], [326, 130], [290, 60], [220, 34], [140, 34], [70, 60], [34, 130]], 26), peindre: peindreVikings }
  ];
  /** un ovale de stade (rectangle aux coins arrondis de rayon R), en points du plan */
  function ovale(x0, y0, x1, y1, R) { const P = [], coin = (cx, cy, t0) => { for (let i = 0; i <= 6; i++) { const t = t0 + i / 6 * PI / 2; P.push([Math.round(cx + Math.cos(t) * R), Math.round(cy + Math.sin(t) * R)]); } };
    coin(x0 + R, y1 - R, PI / 2); coin(x0 + R, y0 + R, PI); coin(x1 - R, y0 + R, PI * 1.5); coin(x1 - R, y1 - R, 0); return P; }
  const MOIS_2028 = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  CAL_2028.forEach(c => window.Piste.atelier.ajouter(c.id, { pts: c.pts, decor: "parc", heure: "jour", peint: c.id, an: 2028, reperes: [] }, c.peindre));
  /** les 12 mois de 2028 : { mois, nom du mois, et, si la carte existe : id, nom, drapeau, phrase } */
  window.CARTES_2028 = MOIS_2028.map((m, i) => Object.assign({ mois: i + 1, moisNom: m }, (({ id, nom, drap, txt }) => ({ id, nom, drap, txt }))(CAL_2028.find(c => c.mois === i + 1) || {})));

  /* =====================================================================
     🎭 LES ACCESSOIRES DE TÊTE 2028 (un par univers, même clé que la carte) : dans le repère 40 × 40 de la tête dessinée (js/5-plateau.js › svgTete),
     même format que ACCESSOIRES_TETE : f(c = couleur du pilote, ch = cheveux, u = identifiant unique) → { fond?, cache?, dessus }.
     Tout reste dans le cercle de la tête (rayon 20 autour de 20,20) pour ne pas être coupé ; rien ne cache les yeux ni la bouche.
     L'aperçu admin les ajoute à ACCESSOIRES_TETE à l'ouverture ; aucun joueur ne les télécharge.
     09/12/2026 (Théo : « trop petits sur les cartes ») · chaque accessoire est rangé en deux : ce qui colle au visage (reste : pans, joues, boucle d'oreille…)
     et la COIFFE (parts : le chapeau, les cornes…), chacune avec son point d'appui a (le bas de la coiffe, sur la tête) et son agrandissement s.
     Sur les portraits des cartes et sur les pastilles de la course, l'aperçu dessine la coiffe EN GRAND par-dessus le cadre (window.COIFFE_2028) :
     elle s'agrandit autour de son point d'appui, donc elle monte au-dessus de la tête et ne descend jamais sur les yeux.
     ===================================================================== */
  const MIROIR = x => `<g transform="matrix(-1 0 0 1 40 0)">${x}</g>`;
  const ACC = {
    // janvier · le chapeau-champignon rouge à pois blancs
    royaume28: { nom: "le chapeau-champignon", parts: [{ a: [20, 12.6], s: 1.9, d: () => '<path d="M8.4 11.8C8.2 4.2 13.6 .6 20 .6S31.8 4.2 31.6 11.8Q20 9.2 8.4 11.8Z" fill="#E8302A" stroke="#7A1010" stroke-width=".6"/>' +
      [[15, 5, 2.3], [22.6, 3.4, 1.9], [27.2, 7.8, 1.7], [11.8, 8.6, 1.5], [19.6, 8.4, 1.4]].map(([x, y, R]) => `<ellipse cx="${x}" cy="${y}" rx="${R}" ry="${(R * .85).toFixed(2)}" fill="#FFF8EC" stroke="#7A1010" stroke-width=".3"/>`).join("") +
      '<path d="M8.4 11.8Q20 9.2 31.6 11.8Q20 14 8.4 11.8Z" fill="#F6E6C4" stroke="#B8956A" stroke-width=".4"/><path d="M12 6.2Q14 3.2 17.6 2.2" stroke="#FFFFFF" stroke-width=".8" fill="none" opacity=".55" stroke-linecap="round"/>' }] },
    // février · le némès rayé bleu et or, et le petit serpent d'or sur le front (les pans restent le long du visage)
    egypte28: { nom: "le némès du pharaon", cache: true, reste: () => { const pan = '<path d="M11.4 12.8L9 29.6H13.6L13.2 14.2Z" fill="#F2BE3A" stroke="#6A4A10" stroke-width=".45"/><path d="M10.6 17.4H13.3M10.1 21.4H13.4M9.6 25.4H13.5" stroke="#2A4A9A" stroke-width="1.5"/>'; return pan + MIROIR(pan); },
      parts: [{ a: [20, 14.2], s: 1.9, d: () => '<path d="M10.4 13.2C10 6.4 14.4 3.2 20 3.2S30 6.4 29.6 13.2C26.4 11.4 13.6 11.4 10.4 13.2Z" fill="#F2BE3A" stroke="#6A4A10" stroke-width=".5"/>' +
        '<path d="M11.2 9.8C14.6 7.6 25.4 7.6 28.8 9.8M12.6 6.6C15.6 4.8 24.4 4.8 27.4 6.6" stroke="#2A4A9A" stroke-width="1.4" fill="none"/>' +
        '<path d="M10.6 12.8C14 11 26 11 29.4 12.8L29.4 14.4C26 12.6 14 12.6 10.6 14.4Z" fill="#2A4A9A"/><path d="M19.2 12.4C19 10.4 19.6 9.4 20.6 9.6C21.4 9.8 21.2 11 20.6 12.4Z" fill="#F2BE3A" stroke="#6A4A10" stroke-width=".35"/>' }] },
    // mars · le serre-tête à cornes de monstre et son œil sur ressort (en grand : les cornes et l'œil)
    monstres28: { nom: "les cornes de monstre", reste: () => '<path d="M11 13.6C11.4 6.6 15 4.6 20 4.6S28.6 6.6 29 13.6" fill="none" stroke="#3A2470" stroke-width="1.5"/>',
      parts: [{ a: [20, 6.6], s: 2.2, d: () => { const corne = '<path d="M13.4 8C11.8 5.4 12.2 2.8 13.9 1.8C14.2 4 15.2 5.4 16.6 6.4Z" fill="#9A5AF0" stroke="#1E1030" stroke-width=".5"/><path d="M13.6 6.4Q13.2 4.6 13.9 3.2" stroke="#E0C8FF" stroke-width=".5" fill="none"/>';
        return corne + MIROIR(corne) + '<path d="M20 4.8Q18.8 4 20 3.2Q21.2 2.4 20 1.8" fill="none" stroke="#3A2470" stroke-width=".6"/><circle cx="20" cy="2.6" r="2" fill="#FFFFFF" stroke="#1E1030" stroke-width=".45"/><circle cx="20.4" cy="2.8" r=".9" fill="#2EB85A"/><circle cx="20.5" cy="2.9" r=".42" fill="#1E1030"/>'; } }] },
    // avril · la capuche de petit dinosaure (crête orange, dents blanches)
    dinos28: { nom: "la capuche de dinosaure", cache: true, fond: '<path d="M8.6 30C7.6 16 10 4.6 20 3.6C30 4.6 32.4 16 31.4 30Z" fill="#3E9A6A"/>',
      parts: [{ a: [20, 13], s: 1.7, d: () => '<path d="M14 4.6L15.8 .9L17.4 4ZM18.4 3.6L20 .2L21.6 3.6ZM22.6 4L24.2 .9L26 4.6Z" fill="#FF9A3A" stroke="#7A3A0A" stroke-width=".45" stroke-linejoin="round"/>' +
        '<path d="M9.4 17.4C9.6 8.2 14 3.8 20 3.8S30.4 8.2 30.6 17.4C29.4 12.8 26 10.6 20 10.6S10.6 12.8 9.4 17.4Z" fill="#5ACB7A" stroke="#1E5A30" stroke-width=".5"/>' +
        '<path d="M13.4 12.2L14.4 14L15.4 11.6ZM18.6 10.8L19.6 12.8L20.6 10.8ZM24.4 11.6L25.4 14L26.4 12.2Z" fill="#FFFFFF" stroke="#1E5A30" stroke-width=".3"/><circle cx="14.6" cy="6.6" r=".9" fill="#2E8A4E"/><circle cx="25.2" cy="7" r=".8" fill="#2E8A4E"/><circle cx="20" cy="5.6" r=".7" fill="#2E8A4E"/>' }] },
    // mai · le casque de samouraï laqué, son croissant d'or (les protège-joues restent le long du visage)
    japon28: { nom: "le casque de samouraï", cache: true, reste: () => { const cote = '<path d="M10 13.8L8 21.4L11.6 20.6L12 15Z" fill="#2A2A3A" stroke="#000" stroke-width=".4"/><path d="M9.6 16.4L11.8 16M9 18.8L11.6 18.4" stroke="#C8302A" stroke-width=".7"/>'; return cote + MIROIR(cote); },
      parts: [{ a: [20, 15], s: 1.85, d: () => { const corne = '<path d="M17.8 5.6C14.6 5 12.6 3.6 12.6 2.2C14.4 3.4 16.4 3.8 18.4 4.2Z" fill="#F2C43C" stroke="#8A5A0A" stroke-width=".4"/>';
        return '<path d="M10.6 13.6C10 6.2 14.4 3.4 20 3.4S30 6.2 29.4 13.6Z" fill="#2A2A3A" stroke="#000" stroke-width=".5"/><path d="M13 6.4C15 4.8 17 4.4 19 4.3" stroke="#6A6A80" stroke-width=".7" fill="none" stroke-linecap="round"/>' +
          '<path d="M9.2 13.2H30.8L30 15H10Z" fill="#A81E22" stroke="#000" stroke-width=".4"/>' + corne + MIROIR(corne) + '<circle cx="20" cy="5.8" r="1.7" fill="#F2C43C" stroke="#8A5A0A" stroke-width=".4"/>'; } }] },
    // juin · le bandeau et les joues peintes du supporter (à sa couleur) ; en grand : le ballon posé sur la tête
    foot28: { nom: "la tenue de supporter", reste: c => '<path d="M11 10.8C14.4 8.6 25.6 8.6 29 10.8L29 13C25.6 10.8 14.4 10.8 11 13Z" fill="#FFFFFF" stroke="#8A8A94" stroke-width=".4"/><path d="M11 11.7C14.4 9.5 25.6 9.5 29 11.7" stroke="' + c + '" stroke-width=".9" fill="none"/>' +
      '<path d="M13.2 19.8L16.4 19.2M13.4 21.4L16.6 20.8M26.8 19.8L23.6 19.2M26.6 21.4L23.4 20.8" stroke="' + c + '" stroke-width="1.1" stroke-linecap="round"/>',
      parts: [{ a: [29.2, 12.4], s: 5.6, d: () => '<circle cx="29.2" cy="10" r="2.4" fill="#FFFFFF" stroke="#14161A" stroke-width=".4"/><path d="M29.2 8.9L30.2 9.6L29.8 10.8H28.6L28.2 9.6Z" fill="#14161A"/>' +
        '<path d="M29.2 8.9V7.6M30.2 9.6L31.5 9.2M29.8 10.8L30.6 11.9M28.6 10.8L27.8 11.9M28.2 9.6L26.9 9.2" stroke="#14161A" stroke-width=".25"/>' }] },
    // juillet · la casquette de cycliste à sa couleur, visière relevée
    velo28: { nom: "la casquette de cycliste", cache: true, parts: [{ a: [20, 12.8], s: 2, d: c => '<path d="M11 12.8C10.6 6.6 14.6 4 20 4S29.4 6.6 29 12.8C25.4 11.4 14.6 11.4 11 12.8Z" fill="' + c + '" stroke="rgba(0,0,0,.45)" stroke-width=".5"/>' +
      '<path d="M15.4 5.4V11.6M20 4.2V11.2M24.6 5.4V11.6" stroke="#FFFFFF" stroke-width="1.1"/><path d="M14.2 11.6L15.2 7.6Q20 6.4 24.8 7.6L25.8 11.6Q20 10.2 14.2 11.6Z" fill="#FFFFFF" stroke="rgba(0,0,0,.45)" stroke-width=".45"/><path d="M16.6 9.6H23.4" stroke="' + c + '" stroke-width=".9"/>' }] },
    // août · le bandana de pirate (rouge à pois blancs, nœud et pans qui flottent sur le côté) et l'anneau d'or à l'oreille
    pirates28: { nom: "le bandana de pirate", cache: true, reste: () => '<circle cx="11.8" cy="21.2" r="1.3" fill="none" stroke="#F2C43C" stroke-width=".7"/>',
      parts: [{ a: [20, 13.6], s: 1.85, d: () => '<path d="M10.6 14.2C10.2 7 14.6 3.6 20 3.6S29.8 7 29.4 14.2C26 12 14 12 10.6 14.2Z" fill="#D8302A" stroke="#6A1010" stroke-width=".5"/>' +
        [[14.6, 7.6], [19.4, 5.6], [24.6, 7.2], [17, 10.6], [22.8, 10.4], [27.4, 11.2], [12.6, 11.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".85" fill="#FFFFFF"/>`).join("") +
        '<path class="acc28-pans" d="M28.6 12.2L33.2 15.4L31.6 17.6ZM29 13.2L31.8 19.4L29.8 19.8Z" fill="#D8302A" stroke="#6A1010" stroke-width=".45"/><circle cx="29.4" cy="12.6" r="1.3" fill="#B8201A" stroke="#6A1010" stroke-width=".4"/>' }] },
    // septembre · la crête de rockeur à sa couleur, et un anneau d'argent
    rock28: { nom: "la crête de rockeur", reste: () => '<circle cx="28.2" cy="21" r="1.2" fill="none" stroke="#D0D4DC" stroke-width=".7"/>',
      parts: [{ a: [20, 9.8], s: 3, d: c => '<path d="M15.8 10.2L14.8 3.2L17.4 6L18.2 1.2L20.2 5L21.6 .8L22.6 5.4L25 2.4L24.4 10.2Q20 8.8 15.8 10.2Z" fill="' + c + '" stroke="rgba(0,0,0,.55)" stroke-width=".5" stroke-linejoin="round"/>' +
        '<path d="M17.6 8.6L17.8 5M20.8 8L21.4 3.4" stroke="#FFFFFF" stroke-width=".5" opacity=".5"/>' }] },
    // octobre · la lampe frontale du chasseur… et un petit fantôme (inventé) sur l'épaule ; en grand : la lampe et le fantôme
    fantomes28: { nom: "la lampe frontale", reste: () => '<path d="M10.8 11.8C14.4 9.6 25.6 9.6 29.2 11.8L29.2 13.6C25.6 11.4 14.4 11.4 10.8 13.6Z" fill="#2A2A3A"/>',
      parts: [{ a: [20, 12.2], s: 3, d: () => '<rect x="16.6" y="7.4" width="6.8" height="5" rx="1.2" fill="#3A3A48" stroke="#14141E" stroke-width=".4"/><circle class="acc28-lueur" cx="20" cy="9.9" r="3.3" fill="#FFF6A0" opacity=".4"/><circle cx="20" cy="9.9" r="1.9" fill="#FFF6A0" stroke="#C8B040" stroke-width=".4"/>' },
        { a: [31.2, 31.4], s: 2.2, d: () => '<path d="M30.8 24.4C33 24.4 33.8 26.4 33.6 28.4C33.4 30 32.8 31 34.4 31.6C32.6 32.4 30.6 32 29.8 30.6C28.8 29 28.6 24.4 30.8 24.4Z" fill="#F4F8FF" stroke="#6A7A9A" stroke-width=".4"/><circle cx="30.4" cy="27" r=".45" fill="#14141E"/><circle cx="32.2" cy="27" r=".45" fill="#14141E"/>' }] },
    // novembre · la petite créature-nuage (inventée) qui dort sur la tête, sa pousse de feuille
    poche28: { nom: "la créature-nuage", parts: [{ a: [20, 9.6], s: 2.6, d: () => '<circle cx="16.2" cy="7" r="3.1" fill="#CFEFFF" stroke="#3A7AA8" stroke-width=".5"/><circle cx="23.8" cy="7" r="3.1" fill="#CFEFFF" stroke="#3A7AA8" stroke-width=".5"/><circle cx="20" cy="5.6" r="4.3" fill="#CFEFFF" stroke="#3A7AA8" stroke-width=".5"/>' +
      '<path d="M14.6 8.4Q20 10.4 25.4 8.4" fill="#CFEFFF"/><path d="M18 6q.8 .9 1.6 0M20.6 6q.8 .9 1.6 0" stroke="#1A3A5A" stroke-width=".5" fill="none" stroke-linecap="round"/><circle cx="17.4" cy="7.4" r=".7" fill="#FF9AB8" opacity=".7"/><circle cx="22.8" cy="7.4" r=".7" fill="#FF9AB8" opacity=".7"/>' +
      '<path d="M20 1.4V2.4M20 1.6Q22 .2 23.6 1.2Q22 2.8 20 1.6Z" stroke="#2E8A3A" stroke-width=".4" fill="#5ACB4A"/>' }] },
    // décembre · le casque viking à cornes (le nasal reste sur le nez)
    vikings28: { nom: "le casque à cornes", cache: true, reste: () => '<path d="M19 14H21V18.4L20 19.4L19 18.4Z" fill="#9AA4B0" stroke="#3A4450" stroke-width=".4"/>',
      parts: [{ a: [20, 14.2], s: 1.85, d: () => { const corne = '<path d="M11.2 10C8.4 9.6 6.8 7.8 7.2 5.4C8.4 7 9.8 7.4 11.8 7.4Z" fill="#F4ECD0" stroke="#8A7A5A" stroke-width=".5"/><path d="M8.4 7.6L9.6 7.2M9.6 8.6L10.6 8" stroke="#C8B890" stroke-width=".4"/>';
        return corne + MIROIR(corne) + '<path d="M10.8 13.6C10.4 6.4 14.6 3.4 20 3.4S29.6 6.4 29.2 13.6Z" fill="#9AA4B0" stroke="#3A4450" stroke-width=".5"/><path d="M20 3.6V12.4" stroke="#6A747E" stroke-width="1.2"/><path d="M13.2 6.6Q15.4 4.6 18 4.2" stroke="#E0E6EE" stroke-width=".7" fill="none" stroke-linecap="round"/>' +
          '<path d="M10.4 12.4H29.6V14.2H10.4Z" fill="#6A747E" stroke="#3A4450" stroke-width=".4"/>' + [12.6, 16.2, 23.8, 27.4].map(x => `<circle cx="${x}" cy="13.3" r=".45" fill="#D0D6DE"/>`).join(""); } }] }
  };
  /** l'accessoire complet, en petit, dans la tête (format de ACCESSOIRES_TETE) : ce qui colle au visage, puis la coiffe (marquée acc28-cf : sur les cartes, elle est redessinée en grand) */
  window.ACCESSOIRES_2028 = Object.fromEntries(Object.entries(ACC).map(([k, A]) => [k, { nom: A.nom, parts: A.parts,
    f: c => ({ fond: A.fond, cache: !!A.cache, dessus: (A.reste ? A.reste(c) : "") + '<g class="acc28-cf">' + A.parts.map(P => P.d(c)).join("") + "</g>" }) }]));
  /** 🎩 la coiffe EN GRAND, pour un cadre rond de 40 × 40 (le repère de la tête) : chaque partie grandit autour de son point d'appui ; dessous, sa silhouette
      sombre un peu plus épaisse (le contour qui la détache de n'importe quel décor, sans flou ni ombre). mini = pastille de la course : la coiffe seule, posée sur le rond. */
  window.COIFFE_2028 = (k, c, mini) => { const A = ACC[k]; if (!A) return "";
    const g = P => { const [x, y] = P.a, s = mini ? P.s * .9 : P.s; return '<g transform="translate(' + x + " " + y + ") scale(" + s + ") translate(" + (-x) + " " + (-y) + ')">' + P.d(c) + "</g>"; };
    const tout = (mini ? A.parts.slice(0, 1) : A.parts).map(g).join(""), o = '<g class="c28-cf-ombre">' + tout + "</g>" + tout;
    return mini ? '<g transform="translate(' + (-A.parts[0].a[0]) + " " + (-A.parts[0].a[1]) + ')">' + o + "</g>" : o; };   // mini : l'origine est le point d'appui de la coiffe
})();
