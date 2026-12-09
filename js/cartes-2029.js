/* Versus · 🗺️ LES CARTES 2D DE 2029 (09/12/2026 ; plan de Théo : de 2028 à 2030, chaque mois = la bourse + la carte 2D d'un nouvel univers).
   Même méthode que js/cartes-2028.js (le modèle validé par Théo) : une grande scène par mois, dessinée par nous, 1080 × 720 unités.
   Ce fichier n'est PAS chargé au démarrage : seul l'aperçu admin (ouvrirCartes2028(…, 2029), js/4-grandprix.js) le charge, après sa double sécurité.
   Aucun joueur ne le télécharge, et rien ici ne touche aux circuits, au championnat ni au serveur.

   POUR RETOUCHER UNE CARTE :
     1. son peintre est ici, function peindreXxx(T, Z, def) { const K = kit(T, def, graine, "xx-") … return K.fin(fond, teinte, force) }
        (boîte à outils : piste.js › kit ; carte de 1080 × 720 unités, 1 point du tracé = 3 unités) ;
        5 places à portrait : RES.portraits = [{ k: 0..4, x, y, r }] (contrôlées par outils-tests/tcartes-2029.js) ;
     2. sa ligne dans CAL_2029 (mois, id unique finissant par « 29 », nom, drapeau, phrase, tracé, peintre) ;
     3. node outils-tests/cuire-cartes-2029.js (le fond devient une image WebP, img/cartes/<id>.webp) puis node outils-tests/tcartes-2029.js.
   Règles du dessin : une seule grande scène, tout dessiné par nous (aucun personnage, nom, logo ni dessin copié : des univers évoqués, pas recopiés),
   lisible à 390 px, les petites animations seulement dans la couche « a » (jamais de flou ni d'ombre portée animés), rien d'animé si « réduire les animations ». */
"use strict";
(function () {
  if (!window.Piste || !window.Piste.atelier) return;
  const { kit, polyg, COULEURS_5, NOMS_5, mixHex } = window.Piste.atelier, PI = Math.PI, TAU = 2 * PI;
  /** une étoile à 5 branches centrée en 0 (R : pointe, q : creux) */
  const etoile5 = (R, q) => { let d = ""; for (let i = 0; i < 10; i++) { const t = -PI / 2 + i * PI / 5, l = i % 2 ? R * q : R; d += (i ? "L" : "M") + (Math.cos(t) * l).toFixed(1) + " " + (Math.sin(t) * l).toFixed(1); } return d + "Z"; };
  /** le nom du pilote k (police des cartes, contour pour rester lisible sur tous les fonds) */
  const nomP = (k, x, y, coul, contour, taille) => { const nom = NOMS_5[k], t = taille || 13, lg = nom.length > 6 ? ` textLength="${Math.round(t * 3.4)}" lengthAdjust="spacingAndGlyphs"` : "";
    return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="${t}"${lg} fill="${coul}"${contour ? ` stroke="${contour}" stroke-width="3" paint-order="stroke"` : ""}>${nom}</text>`; };
  /** le rond clair où se pose le portrait (R = rayon du dessin ; le portrait fait R - 4) */
  const rondP = (x, y, R, c, ink) => `<circle cx="${x}" cy="${y}" r="${R}" fill="#FFF8E6" stroke="${c}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${R + 2.4}" fill="none" stroke="${ink}" stroke-width="1.6" opacity=".6"/>`;
  /** un nuage tout rond (vue de côté) */
  const nuageR = (x, y, k, c1, c2, op) => { const C = [[-46, 8, 26], [-18, -8, 34], [16, -14, 38], [48, 2, 28], [0, 10, 30]];
    return `<g transform="translate(${x} ${y}) scale(${k})" opacity="${op || 1}">` + C.map(([u, v, R]) => `<circle cx="${u}" cy="${v + 4}" r="${R}" fill="${c2}"/>`).join("") + C.map(([u, v, R]) => `<circle cx="${u}" cy="${v}" r="${R}" fill="${c1}"/>`).join("") + `</g>`; };
  /** les 5 places à portrait en rang (x de 396 à 684, tous les 72) */
  const RANG = [396, 468, 540, 612, 684];

  /* =====================================================================
     Janvier 2029 · LE MONDE EN CUBES (tout est fait de blocs, plein jour)
     Une seule scène : un soleil carré, des nuages carrés, des montagnes et des collines en marches de blocs ; au milieu, le rempart
     de pierre et ses deux tours : cinq fenêtres encadrées de bois où se montrent les pilotes (portraits) ; à gauche l'arbre cubique,
     à droite la falaise et sa cascade ; dessous, la terre et ses minerais. La piste est un chemin de gravier en blocs.
     Vivant : nuages qui glissent, cascade, torches, gemme qui flotte, petites bêtes cubiques qui avancent.
     ===================================================================== */
  function peindreCubes(T, Z, def) {
    const K = kit(T, def, 2901, "cu-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#1A1A12", B = 36, SOL = 540;
    s.push(`<linearGradient id="cu-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4E95EE"/><stop offset=".65" stop-color="#93C6FF"/><stop offset="1" stop-color="#D2E9FF"/></linearGradient>`);
    const motif = (id, c, c1, c2, c3) => s.push(`<pattern id="${id}" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="${c}"/><rect x="4" y="6" width="7" height="7" fill="${c1}"/><rect x="20" y="3" width="7" height="7" fill="${c2}"/><rect x="12" y="19" width="7" height="7" fill="${c3}"/><rect x="26" y="22" width="7" height="7" fill="${c1}"/><rect x="3" y="27" width="6" height="6" fill="${c2}"/><path d="M0 .8H36M.8 0V36" stroke="#FFFFFF" stroke-width="1.6" opacity=".22"/><path d="M0 35.2H36M35.2 0V36" stroke="#000" stroke-width="1.6" opacity=".22"/></pattern>`);
    motif("cu-terre", "#8A5A34", "#6E4426", "#A87448", "#5E3A20");
    motif("cu-pierre", "#8E8E92", "#76767C", "#A8A8AE", "#66666C");
    motif("cu-loin", "#A8C8E4", "#9EC0DE", "#B4D2EA", "#9ABCDA");
    motif("cu-coll", "#5FAE48", "#4E9A3A", "#74C25A", "#468C34");
    motif("cu-feuille", "#3E9A36", "#2E7A28", "#58B84A", "#246A20");
    s.push(`<pattern id="cu-bois" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#7A5430"/><path d="M6 0V36M15 0V36M26 0V36" stroke="#5A3A1E" stroke-width="3"/><path d="M10 4V14M21 18V30M31 6V20" stroke="#9A6E40" stroke-width="2"/><path d="M0 35.2H36" stroke="#000" stroke-width="1.6" opacity=".25"/></pattern>`);
    s.push(`<pattern id="cu-brique" width="72" height="36" patternUnits="userSpaceOnUse"><rect width="72" height="36" fill="#9A9AA0"/><rect x="2" y="2" width="32" height="14" fill="#AEAEB4"/><rect x="38" y="2" width="32" height="14" fill="#8C8C92"/><rect x="-16" y="20" width="32" height="14" fill="#94949A"/><rect x="20" y="20" width="32" height="14" fill="#B4B4BA"/><rect x="56" y="20" width="32" height="14" fill="#88888E"/></pattern>`);
    // ---- 1. le soleil carré et son halo, les nuages carrés
    K.halo(200, 170, 190, "#FFF6C0", .7);
    s.push(`<rect x="160" y="130" width="80" height="80" fill="#FFE45A" stroke="#F2B21E" stroke-width="5"/><rect x="176" y="146" width="48" height="48" fill="#FFF6B8"/>`);
    const nuageC = (x, y, w) => `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="${w}" height="28" fill="#FFFFFF"/><rect x="${w * .2}" y="-16" width="${w * .45}" height="18" fill="#FFFFFF"/><rect x="0" y="22" width="${w}" height="8" fill="#D6E8F8"/></g>`;
    s.push(nuageC(330, 150, 150), nuageC(760, 92, 120));
    // ---- 2. les montagnes lointaines puis les collines, en marches de blocs (alignées sur la grille de 36)
    const marches = (hauts, base, motifId, herbe) => { let d = `M-36 ${base}`; hauts.forEach((h, i) => { d += `V${base - h * B}H${(i) * B}`; }); d += `V${base}Z`;
      s.push(`<path d="${d}" fill="url(#${motifId})"/>`); if (herbe) { hauts.forEach((h, i) => s.push(`<rect x="${(i - 1) * B}" y="${base - h * B}" width="${B}" height="9" fill="${herbe}"/>`)); } };
    marches([4, 5, 7, 9, 10, 8, 6, 5, 6, 8, 10, 11, 9, 7, 5, 4, 5, 7, 9, 10, 8, 6, 5, 6, 8, 10, 11, 9, 7, 5, 4, 5], SOL, "cu-loin", "#F4FAFF");
    marches([2, 3, 4, 5, 4, 3, 2, 2, 3, 4, 3, 2, 2, 2, 3, 3, 2, 2, 2, 3, 4, 5, 4, 3, 2, 2, 3, 4, 5, 4, 3, 2], SOL, "cu-coll", "#7ED860");
    // ---- 3. la falaise de droite et sa cascade (le bassin au pied)
    s.push(`<rect x="792" y="396" width="108" height="${SOL - 396}" fill="url(#cu-pierre)"/><rect x="792" y="396" width="108" height="12" fill="#6CC24E"/><rect x="792" y="406" width="108" height="6" fill="#4A9A36"/>`);
    s.push(`<rect x="828" y="412" width="36" height="${SOL - 412}" fill="#3A7AE0"/><rect x="834" y="412" width="8" height="${SOL - 412}" fill="#8AC0FF"/>`);
    // ---- 4. LE REMPART : deux tours, le mur de pierre, les créneaux, cinq fenêtres encadrées de bois
    s.push(`<rect x="324" y="324" width="432" height="${SOL - 324}" fill="url(#cu-brique)" stroke="${INK}" stroke-width="3"/>`);
    for (let x = 324; x < 756; x += 72) s.push(`<rect x="${x}" y="288" width="36" height="36" fill="url(#cu-brique)" stroke="${INK}" stroke-width="2.4"/>`);
    [[288, 252], [720, 252]].forEach(([x, y]) => { s.push(`<rect x="${x}" y="${y}" width="72" height="${SOL - y}" fill="url(#cu-pierre)" stroke="${INK}" stroke-width="3"/>`);
      for (let u = x; u < x + 72; u += 36) s.push(`<rect x="${u + 4}" y="${y - 30}" width="28" height="30" fill="url(#cu-pierre)" stroke="${INK}" stroke-width="2.4"/>`);
      s.push(`<rect x="${x + 26}" y="${y + 40}" width="20" height="34" fill="#20202A"/><rect x="${x + 26}" y="${y + 40}" width="20" height="8" fill="#3A3A48"/>`); });
    // la porte en planches (sous la fenêtre du milieu) et les torches des tours (les flammes sont dans la couche vivante)
    s.push(`<rect x="522" y="486" width="36" height="54" fill="url(#cu-bois)" stroke="${INK}" stroke-width="2.6"/><rect x="546" y="510" width="6" height="6" fill="#2A2A2A"/>`);
    [[366, 330], [714, 330]].forEach(([x, y]) => s.push(`<rect x="${x - 4}" y="${y}" width="8" height="30" fill="#7A5430" stroke="${INK}" stroke-width="1.6"/><rect x="${x - 6}" y="${y - 8}" width="12" height="10" fill="#3A2A10"/>`));
    const PORTR = [], WY = 414;
    COULEURS_5.forEach((c, k) => { const x = RANG[k];
      s.push(`<rect x="${x - 32}" y="${WY - 32}" width="64" height="64" fill="url(#cu-bois)" stroke="${INK}" stroke-width="3"/><rect x="${x - 26}" y="${WY - 26}" width="52" height="52" fill="#2A2A36"/>`);
      s.push(rondP(x, WY, 25, c, INK));
      s.push(`<rect x="${x - 30}" y="${WY + 38}" width="60" height="18" fill="#C89A5A" stroke="${INK}" stroke-width="2"/>`, nomP(k, x, WY + 52, "#2A1A08", "", 12));
      PORTR.push({ k, x, y: WY, r: 21 }); });
    // ---- 5. l'arbre cubique (à gauche) : tronc de bois, feuillage en blocs
    s.push(`<rect x="180" y="396" width="36" height="${SOL - 396}" fill="url(#cu-bois)" stroke="${INK}" stroke-width="2.4"/>`);
    [[144, 324, 3, 2], [108, 360, 5, 1], [180, 288, 1, 1]].forEach(([x, y, w, h]) => s.push(`<rect x="${x}" y="${y}" width="${w * B}" height="${h * B}" fill="url(#cu-feuille)" stroke="${INK}" stroke-width="2.4"/>`));
    [[150, 336], [222, 370], [126, 372]].forEach(([x, y]) => s.push(`<rect x="${x}" y="${y}" width="9" height="9" fill="#E8302A"/>`));   // des pommes
    // ---- 6. le sol : l'herbe en blocs, la terre, puis la roche et ses minerais
    s.push(`<rect x="-10" y="${SOL}" width="${W + 20}" height="${H - SOL}" fill="url(#cu-terre)"/><rect x="-10" y="${SOL}" width="${W + 20}" height="10" fill="#5ECB42"/>`);
    for (let x = 0; x < W; x += 12) if (r() < .55) s.push(`<rect x="${x}" y="${SOL + 10}" width="12" height="${6 + Math.floor(r() * 3) * 5}" fill="#4EAE36"/>`);
    s.push(`<rect x="-10" y="684" width="${W + 20}" height="40" fill="url(#cu-pierre)"/>`);
    [[72, 684, "#7AF0E8"], [252, 684, "#FFD43B"], [468, 684, "#E8402A"], [720, 684, "#7AF0E8"], [936, 684, "#FFD43B"], [36, 576, "#2A2A2A"], [1008, 612, "#2A2A2A"]].forEach(([x, y, c]) =>
      [[6, 8], [20, 5], [12, 20], [24, 22]].forEach(([u, v]) => s.push(`<rect x="${x + u}" y="${y + v}" width="7" height="7" fill="${c}" stroke="#000" stroke-opacity=".3"/>`)));
    // ---- 7. la piste : un chemin de gravier en blocs (bords sombres, dalles grises)
    K.route([[INK, 40, ` opacity=".3" filter="url(#cu-flou)"`], ["#2E2E30", 34], ["#A2A2A6", 28], ["#86868C", 28, ` stroke-dasharray="9 9"`], ["#C4C4C8", 10, ` stroke-dasharray="4 14"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    [[330, 150, 150, 40], [760, 92, 120, 52]].forEach(([x, y, w, d], q) => a.push(`<g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;${q ? -54 : 54} 0;0 0" dur="${d}s" repeatCount="indefinite"/>`)}${nuageC(x, y, w)}</g>`));
    // la cascade qui coule (des carreaux clairs qui descendent) et l'écume au pied
    a.push(`<path d="M846 412V${SOL}" stroke="#D6ECFF" stroke-width="8" stroke-dasharray="10 22" opacity=".85">${an(`<animate attributeName="stroke-dashoffset" values="0;-64" dur="1s" repeatCount="indefinite"/>`)}</path>`);
    [[820, 0], [860, .5]].forEach(([x, b]) => a.push(`<rect x="${x}" y="${SOL - 14}" width="12" height="12" fill="#FFFFFF" opacity=".8">${an(`<animate attributeName="y" values="${SOL - 10};${SOL - 30};${SOL - 10}" dur="1s" begin="${b}s" repeatCount="indefinite"/>`)}</rect>`));
    // les flammes carrées des torches
    [[366, 322], [714, 322]].forEach(([x, y], q) => a.push(`<g transform="translate(${x} ${y})"><rect x="-6" y="-12" width="12" height="12" fill="#FF9A1A">${an(`<animate attributeName="height" values="12;16;10;12" dur=".6s" begin="${q * .3}s" repeatCount="indefinite"/><animate attributeName="y" values="-12;-16;-10;-12" dur=".6s" begin="${q * .3}s" repeatCount="indefinite"/>`)}</rect><rect x="-3" y="-8" width="6" height="7" fill="#FFF0A0"/></g>`));
    // la gemme qui flotte au-dessus du rempart (elle monte, descend, brille)
    a.push(`<g transform="translate(540 252)"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 4;0 -8;0 4" dur="2.4s" repeatCount="indefinite"/>`)}<path d="M0 -18L14 -4L0 18L-14 -4Z" fill="#5AE8E0" stroke="#0E6A70" stroke-width="3" stroke-linejoin="round"/><path d="M0 -18L5 -4L0 18L-5 -4Z" fill="#C8FFF8"/><path d="M-14 -4H14" stroke="#0E6A70" stroke-width="2"/></g></g>`);
    // les petites bêtes cubiques : un cochon rose et un mouton qui vont et viennent sur l'herbe
    const bete = (corps, tete, nez) => `<rect x="-20" y="-24" width="40" height="18" fill="${corps}" stroke="${INK}" stroke-width="2"/><rect x="14" y="-32" width="18" height="18" fill="${tete}" stroke="${INK}" stroke-width="2"/><rect x="26" y="-24" width="7" height="6" fill="${nez}"/><rect x="22" y="-28" width="4" height="4" fill="${INK}"/>` +
      [-16, -6, 4, 12].map(u => `<rect x="${u}" y="-6" width="6" height="6" fill="${tete}" stroke="${INK}" stroke-width="1.4"/>`).join("");
    [[230, "#F2A0B4", "#F6B4C4", "#D8708A", 70, 14], [930, "#F4F4F0", "#D8D0C4", "#B8A890", -60, 17]].forEach(([x, c1, c2, c3, dx, d], q) =>
      a.push(`<g transform="translate(${x} ${SOL})${q ? " scale(-1 1)" : ""}"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;${Math.abs(dx)} 0;${Math.abs(dx)} 0;0 0;0 0" keyTimes="0;.4;.5;.9;1" dur="${d}s" repeatCount="indefinite"/>`)}${bete(c1, c2, c3)}</g></g>`));
    K.particules(10, "#FFFFFF", 2.2, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#cu-ciel)"/>`, "#FFE8B0", .04); RES.portraits = PORTR; RES.couleur = "#93C6FF"; return RES;
  }

  /* =====================================================================
     Février 2029 · LA CHAMBRE DES JOUETS (une chambre d'enfant où les jouets vivent dès qu'on a le dos tourné)
     Une seule scène : le papier peint étoilé, la fenêtre et ses rideaux, l'étagère (ours en peluche, fusée, anneaux), le mobile d'avions,
     le cheval à bascule, la pile de cubes à lettres et la toupie ; au milieu, sur le grand tapis rond, cinq boîtes à surprise d'où
     jaillissent les pilotes (portraits). La piste est un circuit de petites voitures en plastique orange.
     Vivant : le cheval qui se balance, la toupie, le mobile qui tourne, le ballon qui rebondit, les étoiles du papier peint.
     ===================================================================== */
  function peindreJouets(T, Z, def) {
    const K = kit(T, def, 2902, "jx-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#2A1A2E", SOL = 548;
    s.push(`<linearGradient id="jx-mur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ACDEE"/><stop offset="1" stop-color="#CBE6F7"/></linearGradient>`);
    s.push(`<pattern id="jx-papier" width="90" height="90" patternUnits="userSpaceOnUse"><path d="M45 0V90" stroke="#FFFFFF" stroke-width="10" opacity=".22"/><path transform="translate(20 22)" d="${etoile5(8, .45)}" fill="#FFF6C8" opacity=".8"/><circle cx="68" cy="64" r="5" fill="#FFFFFF" opacity=".7"/><path d="M66 20a8 8 0 1 0 8 10a6 6 0 1 1 -8 -10z" fill="#FFE9A0" opacity=".7"/></pattern>`);
    s.push(`<pattern id="jx-parquet" width="120" height="30" patternUnits="userSpaceOnUse"><rect width="120" height="30" fill="#D89A5A"/><rect y="15" width="120" height="15" fill="#CC8C4C"/><path d="M0 .8H120M0 15.5H120M40 0V15M100 0V15M70 15V30M10 15V30" stroke="#8A5226" stroke-width="1.6"/><path d="M8 7q12 -3 24 0M76 22q12 -3 20 0" stroke="#E8B47A" stroke-width="1.4" fill="none"/></pattern>`);
    s.push(`<linearGradient id="jx-bois" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2C27A"/><stop offset="1" stop-color="#B8763A"/></linearGradient>`);
    // ---- 1. le mur et son papier peint étoilé, la plinthe
    s.push(`<rect width="${W}" height="${SOL}" fill="url(#jx-papier)"/>`);
    K.halo(300, 280, 260, "#FFFBE0", .45);
    // ---- 2. la fenêtre (à gauche) : le ciel du jardin, ses rideaux à pois, son rebord
    { const x = 200, y = 220, w = 170, h = 150;
      s.push(`<rect x="${x - 12}" y="${y - 12}" width="${w + 24}" height="${h + 24}" rx="6" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#7CC8F8"/>`);
      s.push(nuageR(x + 60, y + 50, .5, "#FFFFFF", "#D8EEFC"), `<path d="M${x} ${y + h}Q${x + 60} ${y + h - 46} ${x + w} ${y + h - 20}V${y + h}Z" fill="#7ACB5A"/><circle cx="${x + w - 34}" cy="${y + 30}" r="16" fill="#FFE45A"/>`);
      s.push(`<path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}" stroke="#FFFFFF" stroke-width="7"/><path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}" stroke="${INK}" stroke-width="1.4" opacity=".4"/>`);
      [[x - 30, 1], [x + w + 30, -1]].forEach(([u, sd]) => { s.push(`<path d="M${u} ${y - 22}H${u + sd * 66}Q${u + sd * 40} ${y + 60} ${u + sd * 50} ${y + h + 30}H${u}Z" fill="#F27A8A" stroke="${INK}" stroke-width="2.6"/>`);
        for (let i = 0; i < 6; i++) s.push(`<circle cx="${f(u + sd * (10 + (i % 2) * 22))}" cy="${y + i * 30}" r="5" fill="#FFFFFF" opacity=".8"/>`); });
      s.push(`<rect x="${x - 40}" y="${y - 30}" width="${w + 80}" height="10" rx="5" fill="#B8763A" stroke="${INK}" stroke-width="2"/><rect x="${x - 20}" y="${y + h + 10}" width="${w + 40}" height="14" rx="3" fill="#FFFFFF" stroke="${INK}" stroke-width="2.6"/>`); }
    // ---- 3. l'étagère (à droite) : ours en peluche, fusée, pyramide d'anneaux
    { const y = 330; s.push(`<rect x="740" y="${y}" width="200" height="14" rx="3" fill="url(#jx-bois)" stroke="${INK}" stroke-width="2.6"/><path d="M760 ${y + 14}l10 22M920 ${y + 14}l-10 22" stroke="${INK}" stroke-width="5"/>`);
      // l'ours
      const ox = 800, oy = y; s.push(`<ellipse cx="${ox}" cy="${oy - 26}" rx="26" ry="28" fill="#C8884A" stroke="${INK}" stroke-width="2.6"/><ellipse cx="${ox}" cy="${oy - 20}" rx="14" ry="16" fill="#F2D2A2"/>` +
        `<ellipse cx="${ox - 22}" cy="${oy - 6}" rx="11" ry="8" fill="#C8884A" stroke="${INK}" stroke-width="2.4"/><ellipse cx="${ox + 22}" cy="${oy - 6}" rx="11" ry="8" fill="#C8884A" stroke="${INK}" stroke-width="2.4"/>` +
        `<circle cx="${ox - 18}" cy="${oy - 72}" r="9" fill="#C8884A" stroke="${INK}" stroke-width="2.4"/><circle cx="${ox + 18}" cy="${oy - 72}" r="9" fill="#C8884A" stroke="${INK}" stroke-width="2.4"/><circle cx="${ox - 18}" cy="${oy - 72}" r="4" fill="#F2D2A2"/><circle cx="${ox + 18}" cy="${oy - 72}" r="4" fill="#F2D2A2"/>` +
        `<circle cx="${ox}" cy="${oy - 60}" r="20" fill="#C8884A" stroke="${INK}" stroke-width="2.6"/><ellipse cx="${ox}" cy="${oy - 53}" rx="9" ry="7" fill="#F2D2A2"/><circle cx="${ox}" cy="${oy - 56}" r="3" fill="${INK}"/><circle cx="${ox - 7}" cy="${oy - 64}" r="2.6" fill="${INK}"/><circle cx="${ox + 7}" cy="${oy - 64}" r="2.6" fill="${INK}"/><path d="M${ox - 8} ${oy - 42}l8 5l8 -5l-8 -3z" fill="#E8304A" stroke="${INK}" stroke-width="1.4"/>`);
      // la fusée
      s.push(`<g transform="translate(868 ${y})"><path d="M-12 0V-44Q0 -70 12 -44V0Z" fill="#F4F4F8" stroke="${INK}" stroke-width="2.4"/><path d="M-12 -44Q0 -70 12 -44Z" fill="#E8304A"/><circle cy="-30" r="6" fill="#7CC8F8" stroke="${INK}" stroke-width="2"/><path d="M-12 -14L-22 0H-12ZM12 -14L22 0H12Z" fill="#E8304A" stroke="${INK}" stroke-width="2"/></g>`);
      // la pyramide d'anneaux
      s.push(`<g transform="translate(912 ${y})"><path d="M-2 -58h4V0h-4z" fill="#B8763A"/>` + [["#E8304A", 18], ["#FF9A3A", 15], ["#FFD43B", 12], ["#4AC86A", 9]].map(([c, R], i) => `<ellipse cy="${-6 - i * 12}" rx="${R}" ry="6" fill="${c}" stroke="${INK}" stroke-width="2"/>`).join("") + `<circle cy="-60" r="5" fill="#2E8AE0" stroke="${INK}" stroke-width="2"/></g>`); }
    // ---- 4. la plinthe, le parquet, le grand tapis rond
    s.push(`<rect x="-10" y="${SOL}" width="${W + 20}" height="${H - SOL + 10}" fill="url(#jx-parquet)"/><rect x="-10" y="${SOL - 14}" width="${W + 20}" height="16" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4"/>`);
    [["#5AB8E8", 350, 76], ["#FFD43B", 300, 64], ["#F27A8A", 250, 52], ["#7ACB5A", 200, 40], ["#FFFFFF", 150, 28]].forEach(([c, rx, ry]) => s.push(`<ellipse cx="540" cy="600" rx="${rx}" ry="${ry}" fill="${c}" stroke="${INK}" stroke-width="2" opacity=".9"/>`));
    // ---- 5. la pile de cubes à lettres (à droite, entre le ballon et le tambour)
    const cube = (x, y, c, l) => `<g transform="translate(${x} ${y})"><rect x="-20" y="-40" width="40" height="40" rx="4" fill="${c}" stroke="${INK}" stroke-width="2.6"/><rect x="-15" y="-35" width="30" height="30" rx="3" fill="none" stroke="#FFFFFF" stroke-width="2" opacity=".7"/><text y="-11" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="24" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2">${l}</text></g>`;
    s.push(cube(764, SOL + 6, "#E8304A", "V"), cube(806, SOL + 8, "#2E8AE0", "S"), cube(785, SOL - 34, "#4AC86A", "!"));
    // ---- 6. LES CINQ BOÎTES À SURPRISE : un ressort, une collerette, et le pilote qui jaillit (son portrait) ; son nom sur la boîte
    const PORTR = [], PY = 404;
    COULEURS_5.forEach((c, k) => { const x = RANG[k], y0 = 494;
      s.push(`<rect x="${x - 29}" y="${y0}" width="58" height="56" rx="4" fill="${c}" stroke="${INK}" stroke-width="3"/><rect x="${x - 29}" y="${y0}" width="58" height="56" rx="4" fill="url(#jx-bois)" opacity=".25"/>`);
      s.push(`<path transform="translate(${x} ${y0 + 20})" d="${etoile5(9, .45)}" fill="#FFF6C8" stroke="${INK}" stroke-width="1.4"/>`, nomP(k, x, y0 + 48, "#FFFFFF", INK, 12));
      s.push(`<path d="M${x - 29} ${y0}L${x - 40} ${y0 - 30}L${x - 18} ${y0 - 34}L${x - 14} ${y0}Z" fill="${mixHex(c, "#FFFFFF", .35)}" stroke="${INK}" stroke-width="2.4"/>`);   // le couvercle ouvert
      s.push(`<path d="M${x + 29} ${y0 + 22}h10v-8h6v18h-6v-6h-10z" fill="#C8C8D0" stroke="${INK}" stroke-width="1.6"/>`);   // la manivelle
      let d = `M${x} ${y0}`; for (let i = 0; i < 6; i++) d += `L${x + (i % 2 ? -12 : 12)} ${y0 - 7 - i * 8}`; s.push(`<path d="${d}L${x} ${PY + 30}" fill="none" stroke="#7A7A84" stroke-width="4" stroke-linejoin="round"/>`);
      s.push(`<path d="M${x - 24} ${PY + 26}Q${x - 12} ${PY + 38} ${x} ${PY + 30}Q${x + 12} ${PY + 38} ${x + 24} ${PY + 26}Q${x} ${PY + 46} ${x - 24} ${PY + 26}Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>`);   // la collerette
      s.push(rondP(x, PY, 26, c, INK));
      PORTR.push({ k, x, y: PY, r: 22 }); });
    // ---- 7. le cheval à bascule (à gauche ; il se balance dans la couche vivante) : son ombre au sol ; le tambour à droite
    s.push(`<ellipse cx="230" cy="${SOL + 4}" rx="70" ry="9" fill="#000" opacity=".15"/>`);
    s.push(`<g transform="translate(860 ${SOL})"><ellipse cy="-2" rx="34" ry="10" fill="#C8302A" stroke="${INK}" stroke-width="2.4"/><path d="M-34 -2V-40H34V-2" fill="#E8402A" stroke="${INK}" stroke-width="2.4"/><path d="M-34 -36L-17 -6L0 -36L17 -6L34 -36" fill="none" stroke="#FFD43B" stroke-width="3"/><ellipse cy="-40" rx="34" ry="10" fill="#FFF8EC" stroke="${INK}" stroke-width="2.4"/><path d="M-10 -52L18 -68M6 -50L30 -62" stroke="#B8763A" stroke-width="4" stroke-linecap="round"/></g>`);
    // ---- 8. la piste : un circuit de petites voitures en plastique orange (rebords clairs, joints des tronçons)
    K.route([[INK, 40, ` opacity=".3" filter="url(#jx-flou)"`], ["#B8460A", 34], ["#FF7A1A", 30], ["#FFB060", 22], ["#FF8A2A", 18], ["#B8460A", 30, ` stroke-dasharray="2.5 60"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // le cheval à bascule qui se balance
    a.push(`<g transform="translate(230 ${SOL})"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="-7;7;-7" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="2.2s" repeatCount="indefinite"/>`)}` +
      `<path d="M-74 -10Q0 14 74 -10" fill="none" stroke="#B8302A" stroke-width="9" stroke-linecap="round"/><path d="M-40 -4L-30 -44M40 -4L30 -44" stroke="#8A5226" stroke-width="6"/>` +
      `<path d="M-44 -50Q-46 -74 -10 -72H30Q46 -72 48 -60L48 -44Q20 -36 -36 -40Z" fill="#F4EEE2" stroke="${INK}" stroke-width="2.6"/><path d="M30 -72L44 -112Q60 -116 66 -100L74 -86Q72 -78 62 -80L52 -86L44 -64Z" fill="#F4EEE2" stroke="${INK}" stroke-width="2.6"/>` +
      `<path d="M44 -112Q30 -100 26 -74M48 -108Q36 -96 34 -76" stroke="#E8402A" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-44 -54Q-66 -50 -64 -26" stroke="#E8402A" stroke-width="7" fill="none" stroke-linecap="round"/>` +
      `<circle cx="58" cy="-100" r="3" fill="${INK}"/><rect x="-6" y="-80" width="30" height="10" rx="4" fill="#2E8AE0" stroke="${INK}" stroke-width="2"/></g></g>`);
    // la toupie qui tourne (entre le cheval et les boîtes, sur le tapis)
    a.push(`<g transform="translate(332 ${SOL + 26})"><g>${an(`<animateTransform attributeName="transform" type="translate" values="-8 0;8 0;-8 0" dur="1.8s" repeatCount="indefinite"/>`)}<path d="M-22 -24Q0 -40 22 -24L0 8Z" fill="#9A5AF0" stroke="${INK}" stroke-width="2.4"/><path d="M-22 -24Q0 -12 22 -24" fill="none" stroke="${INK}" stroke-width="2"/>` +
      `<path d="M-14 -28L-10 -2M0 -32V4M14 -28L10 -2" stroke="#FFD43B" stroke-width="4">${an(`<animateTransform attributeName="transform" type="translate" values="0 0;8 0;0 0" dur=".25s" repeatCount="indefinite"/>`)}</path><path d="M0 -34V-46" stroke="${INK}" stroke-width="4"/></g></g>`);
    // le mobile d'avions qui tourne doucement (suspendu au plafond, à droite)
    a.push(`<path d="M840 0V196" stroke="${INK}" stroke-width="1.4"/>`);
    a.push(`<g transform="translate(840 200)"><g>${an(`<animateTransform attributeName="transform" type="scale" values="1 1;-1 1;1 1" dur="12s" repeatCount="indefinite"/>`)}<path d="M-70 0H70" stroke="#B8763A" stroke-width="4"/>` +
      [[-70, "#E8304A"], [70, "#2E8AE0"]].map(([x, c]) => `<path d="M${x} 0V26" stroke="${INK}" stroke-width="1.2"/><g transform="translate(${x} 36)"><ellipse rx="20" ry="7" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M-4 -4L-12 -18H-4L4 -4ZM-4 4L-12 16H-4L4 4Z" fill="${c}" stroke="${INK}" stroke-width="1.6"/><path d="M-20 0l-6 -8" stroke="${c}" stroke-width="4"/><circle cx="12" r="3" fill="#7CC8F8"/></g>`).join("") +
      `<path d="M0 0V20" stroke="${INK}" stroke-width="1.2"/><path transform="translate(0 32)" d="${etoile5(12, .45)}" fill="#FFD43B" stroke="${INK}" stroke-width="1.6"/></g></g>`);
    // le ballon qui rebondit au pied de l'étagère
    a.push(`<g transform="translate(712 ${SOL - 20})"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;0 -70;0 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .8 .4" dur="1.4s" repeatCount="indefinite"/>`)}<circle r="20" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4"/><path d="M-20 0A20 20 0 0 1 0 -20V20A20 20 0 0 1 -20 0Z" fill="#E8304A"/><path d="M0 -20A20 20 0 0 1 20 0H-20" fill="#2E8AE0" opacity=".9"/><circle r="20" fill="none" stroke="${INK}" stroke-width="2.4"/></g></g>`);
    // les étoiles du papier peint qui scintillent
    K.particules(12, "#FFF6C8", 3, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#jx-mur)"/>`, "#FFE0B0", .05); RES.portraits = PORTR; RES.couleur = "#9ACDEE"; return RES;
  }

  /* =====================================================================
     Mars 2029 · LE LABYRINTHE DES FANTÔMES GLOUTONS (un jeu d'arcade à nous, écran noir et néons bleus)
     Une seule scène : le labyrinthe aux murs de néon bleu, les pastilles le long des couloirs, quatre étoiles-bonus aux coins,
     les compteurs écrits dans les murs du bas ; au milieu, la maison hantée : cinq fantômes en drap aux couleurs des pilotes (leurs portraits),
     et « À TABLE ! ». La piste est le grand couloir du labyrinthe, semé de pastilles.
     Tout est inventé (retouche du 09/12/2026, rien d'un jeu existant) : le glouton est un poisson-boule de néon turquoise (piquants, gros yeux,
     dents) ; les fantômes sont des draps aux ourlets ronds ; les bonus sont un beignet rose et un diamant ; trois diamants gagnés à gauche.
     Vivant : le poisson-boule qui croque les pastilles en faisant le tour (sa mâchoire claque), deux étincelles à ses trousses,
     étoiles-bonus qui clignotent, beignet et diamant qui brillent, compteur qui clignote.
     ===================================================================== */
  function peindreLabyrinthe(T, Z, def) {
    const K = kit(T, def, 2903, "lb-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", BLEU = "#2E46FF", NOIR = "#05051A", TURQ = "#22E8C8";
    s.push(`<radialGradient id="lb-fond" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#0E0E3A"/><stop offset="1" stop-color="#020210"/></radialGradient>`);
    s.push(`<pattern id="lb-trame" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="3" fill="#FFFFFF" opacity=".025"/></pattern>`);
    /** un mur de néon (rectangle aux coins ronds, double trait bleu) */
    const mur = (x, y, w, h) => s.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#0A0A30" stroke="${BLEU}" stroke-width="5"/><rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="7" fill="none" stroke="#8A9AFF" stroke-width="1.6" opacity=".8"/>`);
    K.halo(540, 380, 420, "#2E46FF", .18);
    // ---- 1. le grand cadre du labyrinthe (bord extérieur) et ses blocs
    s.push(`<rect x="72" y="82" width="936" height="590" rx="22" fill="none" stroke="${BLEU}" stroke-width="6"/><rect x="82" y="92" width="916" height="570" rx="16" fill="none" stroke="#8A9AFF" stroke-width="1.8" opacity=".8"/>`);
    mur(296, 166, 150, 64); mur(634, 166, 150, 64); mur(168, 446, 120, 40); mur(792, 446, 120, 40); mur(168, 520, 210, 46); mur(702, 520, 210, 46); mur(420, 536, 240, 34);
    mur(880, 160, 60, 180); mur(140, 160, 60, 180);
    // ---- 2. la maison hantée (au milieu), son enseigne en arc turquoise ; « À TABLE ! » dessous
    s.push(`<rect x="336" y="300" width="408" height="182" rx="14" fill="#06062A" stroke="${BLEU}" stroke-width="6"/><rect x="346" y="310" width="388" height="162" rx="9" fill="none" stroke="#8A9AFF" stroke-width="1.8" opacity=".8"/>`);
    s.push(`<path d="M486 300Q540 262 594 300" fill="none" stroke="${TURQ}" stroke-width="5" stroke-linecap="round"/><path d="M494 300Q540 268 586 300" fill="none" stroke="#BFFFF4" stroke-width="1.4" opacity=".8"/>`);
    s.push(`<text x="540" y="514" text-anchor="middle" font-family="Courier New, monospace" font-weight="900" font-size="24" fill="${TURQ}" letter-spacing="3">À TABLE !</text>`);
    // ---- 3. LES CINQ FANTÔMES EN DRAP (un par pilote, à sa couleur) : le portrait est leur visage ; leur nom dessous
    const PORTR = [], PY = 384;
    COULEURS_5.forEach((c, k) => { const x = RANG[k], b = PY + 48;
      // un drap : la tête ronde, les flancs qui s'évasent, un ourlet à trois vagues rondes (penché d'un côté ou de l'autre)
      const p = k % 2 ? 1 : -1, corps = `M${x - 31} ${PY}A31 31 0 0 1 ${x + 31} ${PY}Q${x + 33} ${b - 16} ${x + 34} ${b + 2 * p}` +
        `Q${x + 28} ${b + 14} ${x + 22} ${b + 4}Q${x + 16} ${b - 4} ${x + 8} ${b + 6}Q${x} ${b + 16} ${x - 8} ${b + 6}Q${x - 16} ${b - 4} ${x - 22} ${b + 4}Q${x - 28} ${b + 14} ${x - 34} ${b - 2 * p}Q${x - 33} ${b - 16} ${x - 31} ${PY}Z`;
      s.push(`<path d="${corps}" fill="${c}" stroke="#FFFFFF" stroke-width="2.4" stroke-linejoin="round"/><path d="M${x - 20} ${b - 4}Q${x - 18} ${b - 22} ${x - 22} ${PY + 30}" stroke="#FFFFFF" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/>`);
      s.push(rondP(x, PY, 25, "#FFFFFF", NOIR));
      s.push(nomP(k, x, PY + 76, "#FFFFFF", NOIR, 12));
      PORTR.push({ k, x, y: PY, r: 21 }); });
    // ---- 4. les compteurs, écrits dans les murs du bas, et les trois diamants gagnés (à gauche)
    const txt = (x, y, t, c, tl) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Courier New, monospace" font-weight="900" font-size="19" fill="${c}"${tl ? ` textLength="${tl}" lengthAdjust="spacingAndGlyphs"` : ""}>${t}</text>`;
    s.push(txt(273, 550, "MIAM 2029", "#FFFFFF", 160), txt(807, 550, "NIVEAU 03", "#FFFFFF", 160), txt(540, 560, "VERSUS", "#FF3AA8"));
    const diamant = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-12 -4L-6 -12H6L12 -4L0 13Z" fill="#7AF0FF" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/><path d="M-12 -4H12M-6 -12L-3 -4L0 13L3 -4L6 -12" stroke="#2AA8D8" stroke-width="1.2" fill="none"/></g>`;
    for (let i = 0; i < 3; i++) s.push(diamant(198 + i * 30, 467, .72));
    // les bonus, de part et d'autre de la maison : un beignet rose et un diamant
    s.push(`<g transform="translate(312 500)"><circle r="14" fill="#D88A3A"/><circle r="12" fill="#FF6AC8"/><circle r="4.6" fill="${NOIR}" stroke="#D88A3A" stroke-width="2"/>` +
      [[-8, -4, 30, "#FFE600"], [6, -8, -20, TURQ], [8, 5, 60, "#FFFFFF"], [-4, 8, -50, TURQ], [-1, -9, 80, "#FFFFFF"]].map(([u, v, t, cc]) => `<rect x="${u - 2.4}" y="${v - .9}" width="4.8" height="1.8" rx=".9" fill="${cc}" transform="rotate(${t} ${u} ${v})"/>`).join("") + `</g>`);
    s.push(diamant(770, 494, 1.1));
    // ---- 5. la piste : le grand couloir sombre, bordé de bleu, semé de pastilles
    K.route([[BLEU, 46, ` opacity=".35" filter="url(#lb-flou8)"`], [BLEU, 40], ["#8A9AFF", 34], [NOIR, 30], ["#FFD8B0", 6, ` stroke-dasharray=".1 26" stroke-linecap="round"`]]);
    K.depart();
    s.push(`<rect width="${W}" height="${H}" fill="url(#lb-trame)"/>`);   // la trame de l'écran
    // ---- LA COUCHE VIVANTE
    // les quatre étoiles-bonus qui clignotent (aux coins du couloir)
    [[120, 618], [960, 618], [252, 120], [828, 120]].forEach(([x, y], i) => a.push(`<path transform="translate(${x} ${y})" d="${etoile5(13, .45)}" fill="#FF8AD8" stroke="#FFFFFF" stroke-width="1.4" stroke-linejoin="round">${an(`<animate attributeName="opacity" values="1;1;.15;.15" keyTimes="0;.5;.5;1" dur=".9s" begin="${i * .1}s" repeatCount="indefinite"/>`)}</path>`));
    // LE POISSON-BOULE GLOUTON (turquoise, à piquants) qui fait le tour en croquant : sa mâchoire à dents s'ouvre et se ferme
    let piq = ""; for (let i = 0; i < 14; i++) { const t = i / 14 * TAU; piq += `M${f(Math.cos(t - .12) * 15)} ${f(Math.sin(t - .12) * 15)}L${f(Math.cos(t) * 22)} ${f(Math.sin(t) * 22)}L${f(Math.cos(t + .12) * 15)} ${f(Math.sin(t + .12) * 15)}Z`; }
    const glouton = `<path d="M-14 0L-27 -10L-23 0L-27 10Z" fill="#FF3AA8" stroke="#FFFFFF" stroke-width="1.2" stroke-linejoin="round"/><path d="${piq}" fill="#0E9A86"/>` +
      `<circle r="16" fill="${TURQ}" stroke="#BFFFF4" stroke-width="2"/><circle cx="-4" cy="-5" r="6" fill="#7AFFE8" opacity=".5"/>` +
      `<circle cx="-2" cy="-9" r="5" fill="#FFFFFF"/><circle cx="7" cy="-8" r="5" fill="#FFFFFF"/><circle cx="0" cy="-9" r="2.4" fill="${NOIR}"/><circle cx="9" cy="-8" r="2.4" fill="${NOIR}"/>` +
      `<g transform="translate(9 5)"><g>${an(`<animateTransform attributeName="transform" type="scale" values="1 1;1 .15;1 1" dur=".32s" repeatCount="indefinite"/>`)}<ellipse rx="6.5" ry="5.5" fill="${NOIR}"/><path d="M-5 -4.4L-3.6 -1.4L-2.2 -4.6L-.8 -1.4L.6 -4.6L2 -1.4L3.4 -4.6L4.8 -1.6L5.4 -3.8ZM-4.4 4.4L-3 1.6L-1.6 4.8L-.2 1.6L1.2 4.8L2.6 1.6L4 4.6Z" fill="#FFFFFF"/></g></g>`;
    a.push(K.surPiste(.08, glouton, 26, 0));
    // deux étincelles (inventées) à ses trousses : une qui tourne, une qui clignote
    const etincelle = c => `<path d="M0 -13L3 -3L13 0L3 3L0 13L-3 3L-13 0L-3 -3Z" fill="${c}" stroke="#FFF2C8" stroke-width="1.4" stroke-linejoin="round"/><circle r="3.4" fill="#FFFFFF"/>`;
    a.push(K.surPiste(.03, `<g>${an(`<animateTransform attributeName="transform" type="rotate" values="0;360" dur="1.4s" repeatCount="indefinite"/>`)}${etincelle("#FF8A2A")}</g>`, 26, 1.6, true));
    a.push(K.surPiste(.0, `<g>${an(`<animate attributeName="opacity" values="1;1;.4;1" keyTimes="0;.7;.85;1" dur="1.2s" repeatCount="indefinite"/>`)}${etincelle("#FF3AA8")}</g>`, 26, 3, true));
    // le beignet et le diamant qui brillent ; les chiffres du compteur qui clignotent
    [[312, 500], [770, 494]].forEach(([x, y], i) => a.push(`<circle cx="${x}" cy="${y}" r="20" fill="#FFFFFF" opacity="0">${an(`<animate attributeName="opacity" values="0;.35;0;0" keyTimes="0;.1;.2;1" dur="2.4s" begin="${i * 1.2}s" repeatCount="indefinite"/>`)}</circle>`));
    a.push(`<rect x="290" y="533" width="66" height="22" fill="#0A0A30" opacity="0">${an(`<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;.5;.5;1" dur="1s" repeatCount="indefinite"/>`)}</rect>`);
    // « À TABLE ! » qui palpite doucement
    a.push(`<rect x="466" y="492" width="148" height="30" fill="#05051A" opacity="0">${an(`<animate attributeName="opacity" values="0;0;.8;0" keyTimes="0;.6;.8;1" dur="3s" repeatCount="indefinite"/>`)}</rect>`);
    K.particules(8, "#8A9AFF", 2, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#lb-fond)"/>`, "", 0); RES.portraits = PORTR; RES.couleur = "#05051A"; return RES;
  }

  /* =====================================================================
     Avril 2029 · LA SAVANE DU ROI (dessin animé de la savane, au soleil couchant)
     Une seule scène : l'immense soleil orange, les nuages en bandes, la montagne au sommet enneigé, les acacias en ombres chinoises,
     les girafes et l'éléphant sur l'horizon ; au milieu, le grand rocher plat où se tiennent les cinq pilotes (portraits), et son
     éperon d'où le lion rugit face au soleil ; en bas, le point d'eau. La piste est une route de terre rouge.
     Vivant : les rayons du soleil, les oiseaux qui passent, la girafe qui marche, la queue du lion, les herbes, la poussière dorée.
     ===================================================================== */
  function peindreSavane(T, Z, def) {
    const K = kit(T, def, 2904, "sv-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#2A1008", OMBRE = "#3A160E", HZ = 470;
    s.push(`<linearGradient id="sv-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A2468"/><stop offset=".32" stop-color="#D8503A"/><stop offset=".62" stop-color="#FFA23A"/><stop offset="1" stop-color="#FFE08A"/></linearGradient>`);
    s.push(`<radialGradient id="sv-soleil" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFFBE0"/><stop offset=".55" stop-color="#FFE27A"/><stop offset="1" stop-color="#FFB43A"/></radialGradient>`);
    s.push(`<linearGradient id="sv-sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D88A3A"/><stop offset=".5" stop-color="#B0602A"/><stop offset="1" stop-color="#6A2E14"/></linearGradient>`);
    s.push(`<linearGradient id="sv-roche" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C08868"/><stop offset=".5" stop-color="#8A5A48"/><stop offset="1" stop-color="#5A3428"/></linearGradient>`);
    s.push(`<linearGradient id="sv-eau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD27A"/><stop offset="1" stop-color="#E0703A"/></linearGradient>`);
    // ---- 1. le soleil géant (derrière l'éperon du lion), son halo, les nuages en bandes
    const SX = 770, SY = 392;
    K.halo(SX, SY, 330, "#FFE9A0", .65);
    { let d = ""; for (let i = 0; i < 16; i++) { const t = i / 16 * TAU + .1; d += `M${f(SX + Math.cos(t - .05) * 160)} ${f(SY + Math.sin(t - .05) * 160)}L${f(SX + Math.cos(t) * 300)} ${f(SY + Math.sin(t) * 300)}L${f(SX + Math.cos(t + .05) * 160)} ${f(SY + Math.sin(t + .05) * 160)}Z`; }
      s.push(`<path d="${d}" fill="#FFF2B0" opacity=".2"/>`); }   // les rayons (fixes : ils passent derrière le rocher)
    s.push(`<circle cx="${SX}" cy="${SY}" r="150" fill="url(#sv-soleil)"/>`);
    [[120, 250, 340, 9], [560, 300, 420, 8], [640, 345, 300, 6], [80, 190, 260, 7], [700, 220, 260, 6], [300, 380, 340, 5]].forEach(([x, y, w, h]) => s.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#7A2A52" opacity=".55"/>`));
    // ---- 2. la montagne au sommet plat et enneigé (au loin, à gauche) et l'horizon
    s.push(`<path d="M60 ${HZ}L210 350Q250 332 300 340L360 360L470 ${HZ}Z" fill="#9A4A6A" opacity=".85"/><path d="M210 350Q250 332 300 340L320 346L300 356L282 348L262 360L240 350L222 362Z" fill="#FFE8F0" opacity=".9"/>`);
    s.push(`<path d="M-10 ${HZ}Q260 ${HZ - 14} 540 ${HZ - 4}T1090 ${HZ - 8}V${H + 10}H-10Z" fill="url(#sv-sol)"/>`);
    // ---- 3. les acacias en ombres chinoises (couronne plate, tronc fourchu)
    const acacia = (x, y, k) => { s.push(`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-4 0L-2 -60L-30 -96M-2 -60L24 -100M0 -40L-14 -70" stroke="${OMBRE}" stroke-width="7" fill="none" stroke-linecap="round"/>` +
      `<path d="M-90 -96Q-70 -124 -20 -122Q10 -138 50 -124Q96 -120 100 -100Q60 -92 0 -94Q-50 -90 -90 -96Z" fill="${OMBRE}"/><path d="M-60 -106Q-20 -112 20 -108" stroke="#6A2A1E" stroke-width="3" fill="none"/></g>`); };
    acacia(150, HZ + 6, 1.05); acacia(950, HZ + 2, .9);
    // ---- 4. les bêtes de l'horizon : deux girafes et un éléphant (ombres chinoises) ; la troisième girafe marche (couche vivante)
    const girafe = (x, y, k, sens) => `<g transform="translate(${x} ${y}) scale(${k * sens} ${k})"><path d="M-22 -40Q-24 -54 0 -56L16 -58L34 -128Q36 -136 44 -134L52 -130Q54 -124 46 -122L40 -120L26 -54Q26 -40 18 -38L16 0H11L9 -34H-12L-14 0H-19L-18 -34Q-22 -36 -22 -40Z" fill="${OMBRE}"/><path d="M40 -134L38 -142M45 -134L45 -142" stroke="${OMBRE}" stroke-width="2.4" stroke-linecap="round"/><path d="M-22 -44Q-32 -40 -30 -26" stroke="${OMBRE}" stroke-width="2.4" fill="none"/></g>`;
    s.push(girafe(282, HZ + 4, .95, 1));
    s.push(`<g transform="translate(880 ${HZ + 2}) scale(-.75 .75)"><path d="M-50 -20Q-56 -66 -10 -70Q34 -72 44 -48Q60 -50 64 -30Q68 -6 58 8L52 4Q58 -8 54 -22L50 -16V0H40V-14Q20 -10 0 -14V0H-10V-14Q-30 -14 -36 -10V0H-46Z" fill="${OMBRE}"/><path d="M58 8Q50 12 48 4" stroke="${OMBRE}" stroke-width="4" fill="none"/></g>`);
    // ---- 5. le point d'eau (en bas à gauche) qui reflète le ciel, ses roseaux ; des zèbres qui boivent (ombres)
    s.push(`<ellipse cx="250" cy="575" rx="118" ry="24" fill="url(#sv-eau)" stroke="#7A3A1E" stroke-width="3"/><path d="M170 572H230M260 582H330" stroke="#FFF2C0" stroke-width="3" stroke-linecap="round" opacity=".7"/>`);
    for (let i = 0; i < 9; i++) { const x = 130 + i * 30 + r() * 10, h = 20 + r() * 24; s.push(`<path d="M${f(x)} ${f(585 - (i % 2) * 18)}q${f(-3 + r() * 6)} ${f(-h / 2)} ${f(-2 + r() * 4)} ${f(-h)}" stroke="#5A3A14" stroke-width="2.6" fill="none" stroke-linecap="round"/>`); }
    const zebre = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-26 -30Q-28 -42 -10 -42H14Q24 -42 28 -32L42 -10Q46 -4 40 -2L34 -6L22 -22V0H17V-20H-14V0H-19V-22Q-26 -24 -26 -30Z" fill="#F4EAD8" stroke="${OMBRE}" stroke-width="2"/>` +
      [-14, -6, 2, 10, 18].map(u => `<path d="M${u} -42Q${u - 3} -32 ${u + 1} -22" stroke="${OMBRE}" stroke-width="3" fill="none"/>`).join("") + `<path d="M28 -32L36 -16M32 -24L40 -10" stroke="${OMBRE}" stroke-width="2.4"/><path d="M-10 -44Q4 -50 22 -44" stroke="${OMBRE}" stroke-width="4" fill="none"/></g>`;
    s.push(zebre(150, 560, .8), zebre(205, 556, .7));
    // ---- 6. LE GRAND ROCHER : une table de pierre (les cinq pilotes dessus, leurs portraits) et l'éperon qui monte vers le soleil
    s.push(`<path d="M326 ${HZ + 4}L340 452L364 444L400 448L452 442L520 446L590 440L660 446L720 440L752 420L770 380L792 352L812 330L848 316L884 318L876 332L850 342L830 372L814 410L808 446L826 470L820 506L800 540L760 562L690 572L600 568L520 574L440 568L370 566L330 548L312 520L316 492Z" fill="url(#sv-roche)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`);
    s.push(`<path d="M346 474L420 468L500 476L600 470L700 476L790 468M334 506L430 502L540 510L660 502L800 500M346 540L460 536L580 544L700 538L784 532" stroke="#5A3428" stroke-width="3" fill="none" opacity=".55"/><path d="M420 488L414 510M560 482L566 500M690 512L684 534M480 520L486 546" stroke="#5A3428" stroke-width="2.4" opacity=".5"/>`);
    s.push(`<path d="M344 452L400 450L452 444L520 448L590 442L660 448L720 442L750 424M772 384L794 356L814 334L846 320" stroke="#F2C098" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`);
    // des rochers ronds au pied, à gauche et à droite
    [[316, 552, 30, 20], [352, 566, 20, 12], [818, 544, 26, 18]].forEach(([x, y, rx, ry]) => s.push(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#8A5A48" stroke="${INK}" stroke-width="3"/><path d="M${x - rx * .6} ${y - ry * .4}Q${x} ${y - ry * .9} ${x + rx * .5} ${y - ry * .5}" stroke="#D8A888" stroke-width="3" fill="none" opacity=".7"/>`));
    // les herbes sèches au pied du rocher
    for (let i = 0; i < 26; i++) { const x = 320 + i * 19 + r() * 8, y = 556 + r() * 14; s.push(`<path d="M${f(x)} ${f(y)}l${f(-4 + r() * 8)} ${f(-14 - r() * 12)}M${f(x + 3)} ${f(y)}l${f(2 + r() * 6)} ${f(-10 - r() * 10)}" stroke="#E8B04A" stroke-width="2.4" stroke-linecap="round"/>`); }
    // le lion sur l'éperon (ombre chinoise sur le soleil), tête levée ; sa queue bouge dans la couche vivante
    { let crin = ""; for (let i = 0; i < 16; i++) { const t = -PI * .95 + i / 15 * PI * 1.55, l = i % 2 ? 19 : 26; crin += (i ? "L" : "M") + f(Math.cos(t) * l) + " " + f(Math.sin(t) * l); }
      s.push(`<g transform="translate(840 318)"><path d="M-40 0V-20Q-40 -34 -24 -36H10Q20 -36 24 -26L26 0H20L18 -14L8 -16L4 0H-2L-4 -16H-22L-24 0H-30L-32 -14L-34 0Z" fill="${OMBRE}"/>` +
        `<g transform="translate(20 -44) rotate(-18)"><path d="${crin}Z" fill="${OMBRE}"/><path d="M6 -12Q26 -16 30 -6Q32 2 22 6L18 2L12 6Q4 6 2 0Z" fill="${OMBRE}"/><path d="M24 -2L32 4L22 6Z" fill="#FFD27A" opacity=".55"/><circle cx="-6" cy="-24" r="5" fill="${OMBRE}"/></g></g>`); }
    // ---- 7. LES CINQ PILOTES sur la table de pierre : un rond cerclé d'herbe dorée, leur nom gravé dessous
    const PORTR = [], PY = 410;
    COULEURS_5.forEach((c, k) => { const x = RANG[k];
      s.push(`<ellipse cx="${x}" cy="448" rx="26" ry="6" fill="#000" opacity=".25"/>`);
      for (let i = 0; i < 18; i++) { const t = i / 18 * TAU; s.push(`<path d="M${f(x + Math.cos(t) * 27)} ${f(PY + Math.sin(t) * 27)}L${f(x + Math.cos(t) * 35)} ${f(PY + Math.sin(t) * 35)}" stroke="#FFD25A" stroke-width="3" stroke-linecap="round"/>`); }
      s.push(rondP(x, PY, 26, c, INK));
      s.push(nomP(k, x, 490, "#FFF2D8", INK, 13));
      PORTR.push({ k, x, y: PY, r: 22 }); });
    // ---- 8. la piste : une route de terre rouge (bords sombres, traces de pas)
    K.route([[INK, 40, ` opacity=".3" filter="url(#sv-flou)"`], ["#5A2410", 34], ["#D2733A", 28], ["#B85A26", 28, ` stroke-dasharray="2 14"`], ["#F2A060", 2, ` stroke-dasharray="8 16" opacity=".8"`]]);
    K.depart();
    // les herbes hautes du premier plan (ombres)
    { let d = ""; for (let i = 0; i < 70; i++) { const x = r() * W, h = 20 + r() * 34; d += `M${f(x - 4)} 720L${f(x + (r() - .5) * 18)} ${f(668 - h)}L${f(x + 4)} 720Z`; } s.push(`<path d="${d}" fill="${OMBRE}"/>`); }
    // ---- 9. la lumière chaude du couchant
    s.push(`<radialGradient id="sv-lum" cx=".71" cy=".55" r=".7"><stop offset="0" stop-color="#FFE9A0" stop-opacity=".3"/><stop offset="1" stop-color="#FFE9A0" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#sv-lum)"/>`);
    // ---- LA COUCHE VIVANTE
    // le soleil qui palpite doucement (un voile clair sur son disque, au-dessus de l'horizon)
    a.push(`<path d="M${SX - 148} ${SY + 20}A150 150 0 0 1 ${SX - 40} ${SY - 145}L${SX - 30} ${SY - 100}A100 100 0 0 0 ${SX - 100} ${SY}Z" fill="#FFFBE0" opacity=".1">${an(`<animate attributeName="opacity" values=".05;.25;.05" dur="5s" repeatCount="indefinite"/>`)}</path>`);
    // les oiseaux qui passent devant le soleil
    [[0, 170, 0], [1, 210, 4], [2, 140, 9]].forEach(([i, y, b]) => { const aile = `<path d="M-12 0Q-6 -6 0 0Q6 -6 12 0" fill="none" stroke="${OMBRE}" stroke-width="2.6" stroke-linecap="round">${an(`<animate attributeName="d" values="M-12 0Q-6 -6 0 0Q6 -6 12 0;M-12 -4Q-6 4 0 0Q6 4 12 -4;M-12 0Q-6 -6 0 0Q6 -6 12 0" dur=".7s" begin="${(i * .2).toFixed(1)}s" repeatCount="indefinite"/>`)}</path>`;
      a.push(`<g transform="translate(1120 ${y})"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;-1260 -40" dur="16s" begin="-${b}s" repeatCount="indefinite"/>`)}${aile}<g transform="translate(22 10) scale(.7)">${aile}</g><g transform="translate(-18 14) scale(.6)">${aile}</g></g></g>`); });
    // la girafe qui traverse l'horizon, très lentement
    a.push(`<g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;-110 0;0 0" dur="50s" repeatCount="indefinite"/>`)}${girafe(250, HZ, .62, -1)}</g>`);
    // la queue du lion qui balance
    a.push(`<g transform="translate(800 300)"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="-12;14;-12" dur="2.6s" repeatCount="indefinite"/>`)}<path d="M0 0Q-14 -4 -18 -18" stroke="${OMBRE}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-18" cy="-20" r="4" fill="${OMBRE}"/></g></g>`);
    // des touffes d'herbe dorée qui ondulent devant le rocher
    [[360, 0], [720, 1], [600, 2]].forEach(([x, q]) => a.push(`<g transform="translate(${x} 566)"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="-6;6;-6" dur="${(2.4 + q * .4).toFixed(1)}s" repeatCount="indefinite"/>`)}<path d="M0 0Q-6 -20 -10 -34M0 0Q2 -22 4 -38M0 0Q6 -18 12 -30" stroke="#FFD25A" stroke-width="2.6" fill="none" stroke-linecap="round"/></g></g>`));
    // le reflet du soleil qui scintille sur l'eau
    a.push(`<path d="M200 578H300" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-dasharray="10 14">${an(`<animate attributeName="stroke-dashoffset" values="0;48" dur="3s" repeatCount="indefinite"/>`)}</path>`);
    K.particules(14, "#FFE08A", 2.4, "derive");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#sv-ciel)"/>`, "#FF9A50", .06); RES.portraits = PORTR; RES.couleur = "#FFA23A"; return RES;
  }

  /* =====================================================================
     Mai 2029 · LES JEUX OLYMPIQUES DE LA GRÈCE ANTIQUE (Olympie, en plein jour)
     Une seule scène : la mer et les îles au loin, les collines d'oliviers et de cyprès ; au milieu, le temple de marbre (fronton,
     frise peinte, six colonnes) : entre ses colonnes, cinq couronnes de laurier où se montrent les pilotes (portraits), leur nom sur
     la marche ; à gauche la flamme sacrée sur son trépied, à droite le lanceur de disque sur son socle, deux amphores.
     La piste est le stade de sable, sa ligne blanche. Vivant : la flamme, les colombes, les éclats de la mer, l'or du fronton.
     ===================================================================== */
  function peindreOlympie(T, Z, def) {
    const K = kit(T, def, 2905, "gr-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#2A2418", MARBRE = "url(#gr-marbre)";
    s.push(`<linearGradient id="gr-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A98E0"/><stop offset=".5" stop-color="#8ACCF6"/><stop offset="1" stop-color="#E4F4FF"/></linearGradient>`);
    s.push(`<linearGradient id="gr-marbre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D6CCB8"/><stop offset=".3" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#F2ECE0"/><stop offset="1" stop-color="#C2B69E"/></linearGradient>`);
    s.push(`<linearGradient id="gr-mer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E6AB8"/><stop offset="1" stop-color="#4AA8DA"/></linearGradient>`);
    s.push(`<linearGradient id="gr-sable" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8D2A0"/><stop offset="1" stop-color="#C8A86A"/></linearGradient>`);
    s.push(`<linearGradient id="gr-bronze" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7A4A1A"/><stop offset=".4" stop-color="#E0A050"/><stop offset="1" stop-color="#7A4A1A"/></linearGradient>`);
    // ---- 1. le soleil, la mer, les îles
    K.halo(900, 120, 200, "#FFFBE0", .8);
    s.push(`<rect x="-10" y="318" width="${W + 20}" height="70" fill="url(#gr-mer)"/><path d="M60 318Q120 290 190 318ZM780 318Q850 280 940 304Q980 310 1000 318Z" fill="#7A9AB8"/>`);
    for (let i = 0; i < 18; i++) { const x = r() * W, y = 326 + r() * 50; s.push(`<path d="M${f(x)} ${f(y)}h${f(10 + r() * 20)}" stroke="#FFFFFF" stroke-width="2" opacity=".55" stroke-linecap="round"/>`); }
    // ---- 2. les collines (deux plans), les oliviers argentés et les cyprès sombres
    s.push(`<path d="M-10 380Q160 334 330 366T700 352T1090 370V480H-10Z" fill="#B8C27A"/><path d="M-10 430Q200 392 420 420T820 404T1090 420V520H-10Z" fill="#94A458"/>`);
    const olivier = (x, y, k) => s.push(`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0Q-4 -16 2 -28M2 -22Q10 -26 12 -34" stroke="#6A5A3A" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      [[-16, -40, 18], [6, -50, 20], [22, -38, 16], [-2, -30, 16]].map(([u, v, R]) => `<circle cx="${u}" cy="${v}" r="${R}" fill="#8AA078"/>`).join("") + [[-18, -44, 8], [4, -56, 9], [20, -42, 7]].map(([u, v, R]) => `<circle cx="${u}" cy="${v}" r="${R}" fill="#B8CCA8"/>`).join("") + `</g>`);
    const cypres = (x, y, h) => s.push(`<path d="M${x} ${y - h}Q${x + 16} ${y - h * .5} ${x + 8} ${y}H${x - 8}Q${x - 16} ${y - h * .5} ${x} ${y - h}Z" fill="#2E5A32"/><path d="M${x - 2} ${y - h * .8}Q${x + 6} ${y - h * .5} ${x + 2} ${y - h * .2}" stroke="#4A7A48" stroke-width="2.4" fill="none"/>`);
    olivier(180, 430, 1); olivier(258, 418, .8); olivier(868, 424, .9); cypres(124, 452, 110); cypres(300, 440, 90); cypres(800, 440, 100); cypres(944, 452, 120);
    // ---- 3. le terrain du stade (sable), dans l'ovale de la piste
    s.push(`<path d="M-10 470Q540 450 1090 470V${H + 10}H-10Z" fill="url(#gr-sable)"/>`);
    // ---- 4. LE TEMPLE : marches, colonnes, architrave, frise peinte, fronton
    const CX = [340, 420, 500, 580, 660, 740], PX = [380, 460, 540, 620, 700];
    s.push(`<rect x="300" y="262" width="480" height="270" fill="#B8A88A"/><rect x="300" y="262" width="480" height="270" fill="#000" opacity=".1"/>`);   // le mur du fond (à l'ombre)
    [[296, 516, 488], [284, 530, 512], [272, 544, 536]].forEach(([x, y, w]) => s.push(`<rect x="${x}" y="${y}" width="${w}" height="16" fill="${MARBRE}" stroke="${INK}" stroke-width="2.4"/>`));
    CX.forEach(x => { s.push(`<rect x="${x - 15}" y="290" width="30" height="226" fill="${MARBRE}" stroke="${INK}" stroke-width="2.4"/>`);
      for (let u = -9; u <= 9; u += 6) s.push(`<path d="M${x + u} 298V510" stroke="#B8AC94" stroke-width="1.6"/>`);
      s.push(`<path d="M${x - 19} 290Q${x} 300 ${x + 19} 290V284H${x - 19}Z" fill="${MARBRE}" stroke="${INK}" stroke-width="2"/><rect x="${x - 22}" y="276" width="44" height="9" fill="${MARBRE}" stroke="${INK}" stroke-width="2"/><rect x="${x - 19}" y="508" width="38" height="8" fill="${MARBRE}" stroke="${INK}" stroke-width="2"/>`); });
    s.push(`<rect x="306" y="254" width="468" height="22" fill="${MARBRE}" stroke="${INK}" stroke-width="2.4"/>`);   // l'architrave
    s.push(`<rect x="300" y="230" width="480" height="24" fill="#2E5AA8" stroke="${INK}" stroke-width="2.4"/>`);   // la frise
    for (let x = 306; x < 774; x += 39) s.push(`<rect x="${x}" y="232" width="14" height="20" fill="#F2ECE0"/><path d="M${x + 4} 234V250M${x + 10} 234V250" stroke="#8A8068" stroke-width="1.6"/><circle cx="${x + 26}" cy="242" r="5" fill="#C83A2A"/>`);
    s.push(`<rect x="292" y="222" width="496" height="10" fill="${MARBRE}" stroke="${INK}" stroke-width="2.4"/>`);
    s.push(`<path d="M300 222L540 184L780 222Z" fill="${MARBRE}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M332 217L540 192L748 217Z" fill="#3A6AB8"/>`);
    // au fronton : le soleil d'or et deux chevaux de course (silhouettes simples)
    s.push(`<circle cx="540" cy="206" r="9" fill="#F2C43C" stroke="#8A5A0A" stroke-width="2"/>`);
    [[-1, 470], [1, 610]].forEach(([sd, x]) => s.push(`<g transform="translate(${x} 214) scale(${-sd} 1)"><path d="M-22 0L-18 -8Q-8 -12 6 -10L12 -16Q18 -18 20 -12L16 -6L14 0H10L8 -5H-10L-14 0Z" fill="#F2ECE0"/></g>`));
    [[300, 222], [780, 222], [540, 184]].forEach(([x, y]) => s.push(`<path d="M${x - 8} ${y}Q${x} ${y - 18} ${x + 8} ${y}Z" fill="#F2C43C" stroke="${INK}" stroke-width="1.6"/>`));   // les acrotères
    // ---- 5. LES CINQ COURONNES DE LAURIER entre les colonnes (les portraits), les noms sur la marche
    const PORTR = [], PY = 400;
    const feuilles = (x, y, R) => { let d = ""; for (let i = 0; i < 26; i++) { const t = PI * .62 + i / 25 * PI * 1.76, sd = i % 2 ? 1 : -1, px = x + Math.cos(t) * R, py = y + Math.sin(t) * R,
        bx = px + Math.cos(t + sd * .9) * 13, by = py + Math.sin(t + sd * .9) * 13, mx = (px + bx) / 2 + Math.cos(t) * 3 * sd, my = (py + by) / 2 + Math.sin(t) * 3 * sd;
        d += `M${f(px)} ${f(py)}Q${f(mx + Math.cos(t + PI / 2) * 4)} ${f(my + Math.sin(t + PI / 2) * 4)} ${f(bx)} ${f(by)}Q${f(mx - Math.cos(t + PI / 2) * 4)} ${f(my - Math.sin(t + PI / 2) * 4)} ${f(px)} ${f(py)}Z`; }
      return `<path d="${d}" fill="#6E9A2E" stroke="#2E4A10" stroke-width="1.4" stroke-linejoin="round"/>`; };
    COULEURS_5.forEach((c, k) => { const x = PX[k];
      s.push(feuilles(x, PY, 30), `<path d="M${x - 10} ${PY + 30}L${x - 16} ${PY + 50}M${x + 10} ${PY + 30}L${x + 16} ${PY + 50}" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${PY + 31}" r="5" fill="${c}" stroke="${INK}" stroke-width="1.6"/>`);
      s.push(rondP(x, PY, 25, c, INK));
      s.push(nomP(k, x, 528, "#3A2A10", "", 13));
      PORTR.push({ k, x, y: PY, r: 21 }); });
    // ---- 6. la flamme sacrée (à gauche) : le trépied de bronze, sa vasque ; la flamme vit dans la couche animée
    s.push(`<path d="M206 544L224 446M254 544L236 446M230 544V446" stroke="url(#gr-bronze)" stroke-width="7" stroke-linecap="round"/><path d="M194 432H266Q262 458 230 460Q198 458 194 432Z" fill="url(#gr-bronze)" stroke="${INK}" stroke-width="2.6"/><path d="M196 432H264" stroke="#FFE0A0" stroke-width="3"/>`);
    K.halo(230, 400, 110, "#FFB040", .55);
    // ---- 7. le lanceur de disque (à droite), en marbre sur son socle ; deux amphores au pied du temple
    s.push(`<rect x="826" y="470" width="76" height="70" fill="${MARBRE}" stroke="${INK}" stroke-width="2.6"/><rect x="818" y="462" width="92" height="12" fill="${MARBRE}" stroke="${INK}" stroke-width="2.2"/>`);
    s.push(`<g transform="translate(864 462)" fill="#F4EEE2" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M-14 0L-6 -46L6 -46L12 -20L20 0H12L4 -24L-6 0Z"/><path d="M-8 -46Q-16 -70 -4 -90L10 -86Q16 -66 6 -46Z"/>` +
      `<path d="M-2 -84Q-26 -82 -40 -64" fill="none" stroke-width="7"/><path d="M-2 -84Q-26 -82 -40 -64" fill="none" stroke="#F4EEE2" stroke-width="3.4"/><circle cx="-44" cy="-60" r="9" fill="#C8A060"/><path d="M8 -84Q22 -92 30 -110" fill="none" stroke-width="7"/><path d="M8 -84Q22 -92 30 -110" fill="none" stroke="#F4EEE2" stroke-width="3.4"/><circle cx="4" cy="-100" r="10"/></g>`);
    const amphore = (x, y) => s.push(`<g transform="translate(${x} ${y})"><path d="M-8 -56H8L6 -50Q22 -40 20 -20Q18 -4 6 0H-6Q-18 -4 -20 -20Q-22 -40 -6 -50Z" fill="#D8783A" stroke="${INK}" stroke-width="2.4"/><path d="M-8 -50Q-20 -52 -16 -38M8 -50Q20 -52 16 -38" stroke="${INK}" stroke-width="2.4" fill="none"/>` +
      `<path d="M-19 -26H19M-18 -16H18" stroke="#1A1410" stroke-width="3"/><path d="M-10 -40l4 6l4 -6l4 6l4 -6" stroke="#1A1410" stroke-width="2" fill="none"/></g>`);
    amphore(296, 560); amphore(784, 560);
    // ---- 8. la piste : le stade de sable ocre, bordé de pierre, sa ligne blanche
    K.route([[INK, 40, ` opacity=".3" filter="url(#gr-flou)"`], ["#8A7A5A", 36], ["#F2ECE0", 32], ["#D8B47A", 26], ["#C8A060", 26, ` stroke-dasharray="2 12"`], ["#FFFFFF", 1.8, ` stroke-dasharray="16 12"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // la flamme sacrée (trois langues qui dansent)
    [["#E8501A", 34, 0], ["#FFA21A", 24, .15], ["#FFF0A0", 13, .3]].forEach(([c, h, b]) => a.push(`<path fill="${c}" d="M${230 - h * .6} 434Q${230 - h * .5} ${434 - h} 230 ${434 - h * 2}Q${230 + h * .5} ${434 - h} ${230 + h * .6} 434Z">${an(`<animate attributeName="d" values="M${230 - h * .6} 434Q${230 - h * .5} ${434 - h} 230 ${434 - h * 2}Q${230 + h * .5} ${434 - h} ${230 + h * .6} 434Z;M${230 - h * .6} 434Q${230 - h * .7} ${434 - h * 1.1} ${230 - h * .25} ${434 - h * 2.2}Q${230 + h * .3} ${434 - h} ${230 + h * .6} 434Z;M${230 - h * .6} 434Q${230 - h * .5} ${434 - h} 230 ${434 - h * 2}Q${230 + h * .5} ${434 - h} ${230 + h * .6} 434Z" dur=".9s" begin="${b}s" repeatCount="indefinite"/>`)}</path>`));
    // les colombes qui volent au-dessus du temple
    [[0, 300, 120, 0], [1, 420, 96, 5], [2, 700, 140, 10]].forEach(([i, x, y, b]) => a.push(`<g transform="translate(${x} ${y})"><g>${an(`<animateTransform attributeName="transform" type="translate" values="-260 30;0 0;260 20" dur="15s" begin="-${b}s" repeatCount="indefinite"/>`)}` +
      `<path d="M-10 0Q0 -4 10 0Q4 4 -10 0Z" fill="#FFFFFF" stroke="#6A7A8A" stroke-width="1.2"/><path fill="#FFFFFF" stroke="#6A7A8A" stroke-width="1.2" d="M-2 -1L-10 -14L6 -2Z">${an(`<animate attributeName="d" values="M-2 -1L-10 -14L6 -2Z;M-2 -1L-8 8L6 -2Z;M-2 -1L-10 -14L6 -2Z" dur=".6s" begin="${(i * .2).toFixed(1)}s" repeatCount="indefinite"/>`)}</path></g></g>`));
    // l'or du fronton qui brille
    a.push(`<circle cx="540" cy="206" r="14" fill="#FFF6C0" opacity="0">${an(`<animate attributeName="opacity" values="0;.8;0;0" keyTimes="0;.08;.18;1" dur="4s" repeatCount="indefinite"/>`)}</circle>`);
    // les éclats de la mer
    for (let i = 0; i < 8; i++) { const x = 40 + r() * 1000, y = 330 + r() * 46; a.push(`<path d="M${f(x)} ${f(y)}h14" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0">${an(`<animate attributeName="opacity" values="0;.9;0" dur="${(1.6 + r() * 1.6).toFixed(1)}s" begin="${(r() * 2).toFixed(1)}s" repeatCount="indefinite"/>`)}</path>`); }
    K.particules(8, "#FFF6C0", 2.2, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#gr-ciel)"/>`, "#FFE8B0", .05); RES.portraits = PORTR; RES.couleur = "#8ACCF6"; return RES;
  }

  /* =====================================================================
     Juin 2029 · LE HÉRISSON SUPERSONIQUE (vitesse dans le canyon, au coucher du soleil)
     Retouche du 09/12/2026 : un décor à nous, rien d'un jeu existant (ni damier, ni herbe verte, ni palmiers, ni anneaux d'or).
     Une seule scène : le ciel violet, rose et orange, le grand soleil couchant, les mesas lointaines, les falaises rouges en strates,
     la grande boucle taillée dans la roche, les cactus ; au milieu, cinq cristaux turquoise géants où se montrent les pilotes (portraits).
     La piste est une route de terre rouge, bordée de sable clair. Un hérisson violet (à nous) en boule fait le tour à toute vitesse.
     Vivant : la boule qui file, les petits cristaux qui tournent, le buisson roulant, l'aigle qui plane, les nuages, la chaleur qui scintille.
     ===================================================================== */
  function peindreHerisson(T, Z, def) {
    const K = kit(T, def, 2906, "hs-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#2A1020", SOL = 520;
    s.push(`<linearGradient id="hs-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E1A5E"/><stop offset=".38" stop-color="#9A3A7A"/><stop offset=".62" stop-color="#F0703A"/><stop offset=".8" stop-color="#FFC46A"/></linearGradient>`);
    s.push(`<linearGradient id="hs-roche" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E0703A"/><stop offset="1" stop-color="#9A3418"/></linearGradient>`);
    s.push(`<linearGradient id="hs-sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8904A"/><stop offset="1" stop-color="#A8461E"/></linearGradient>`);
    s.push(`<linearGradient id="hs-cristal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C8FFF8"/><stop offset=".5" stop-color="#3AD8E0"/><stop offset="1" stop-color="#127A98"/></linearGradient>`);
    // ---- 1. le grand soleil couchant, les nuages en longues traînées
    K.halo(560, 300, 260, "#FFD27A", .8);
    s.push(`<circle cx="560" cy="300" r="92" fill="#FFE6A0"/><circle cx="560" cy="300" r="92" fill="none" stroke="#FFF6D0" stroke-width="4" opacity=".7"/>`);
    [[180, 120, 150, "#E86A9A"], [430, 70, 110, "#C8508A"], [820, 150, 170, "#F08A8A"], [980, 90, 90, "#C8508A"], [300, 200, 120, "#FFA07A"]].forEach(([x, y, l, c]) =>
      s.push(`<ellipse cx="${x}" cy="${y}" rx="${l}" ry="9" fill="${c}" opacity=".75"/><ellipse cx="${x - 18}" cy="${y - 5}" rx="${f(l * .6)}" ry="6" fill="#FFD0B0" opacity=".5"/>`));
    // ---- 2. les mesas lointaines (violettes), puis les falaises rouges en strates à gauche et à droite
    s.push(`<path d="M-10 380L40 380L60 330H190L214 380H330L350 350H440L462 380H640L668 320H820L846 380H960L980 344H1060L1090 380V420H-10Z" fill="#7A3A72"/><path d="M60 330H190M350 350H440M668 320H820M980 344H1060" stroke="#B8689A" stroke-width="3"/>`);
    const falaise = (pts, bandes) => { s.push(`<path d="${pts}" fill="url(#hs-roche)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
      bandes.forEach(([x0, x1, y], i) => s.push(`<path d="M${x0} ${y}H${x1}" stroke="${i % 2 ? "#F2A26A" : "#8A2E14"}" stroke-width="${i % 2 ? 3 : 5}" opacity=".7"/>`)); };
    falaise("M-10 420V250H40L52 236H118L130 262H150L162 420Z", [[-10, 152, 284], [-10, 150, 316], [-10, 156, 352], [-10, 160, 392]]);
    falaise("M930 420L944 270H966L980 228H1050L1060 250H1090V420Z", [[940, 1090, 290], [938, 1090, 326], [934, 1090, 364], [932, 1090, 398]]);
    // ---- 3. le plateau de terre rouge et ses strates, puis le sol de sable
    s.push(`<path d="M-10 410Q200 396 400 408T800 402T1090 410V${H + 10}H-10Z" fill="url(#hs-sol)"/>`);
    [[440, "#F2A86A"], [478, "#C25A28"], [SOL - 4, "#F6C08A"]].forEach(([y, c]) => s.push(`<path d="M-10 ${y}Q270 ${y - 8} 540 ${y}T1090 ${y}" stroke="${c}" stroke-width="3" fill="none" opacity=".6"/>`));
    s.push(`<rect x="-10" y="${SOL}" width="${W + 20}" height="${H - SOL + 10}" fill="#C8642E"/>`);
    for (let i = 0; i < 70; i++) s.push(`<circle cx="${f(r() * W)}" cy="${f(SOL + 8 + r() * (H - SOL))}" r="${f(1 + r() * 2.6)}" fill="${r() < .5 ? "#8A3A16" : "#F2B27A"}" opacity=".6"/>`);
    // ---- 4. LA GRANDE BOUCLE taillée dans la roche (à gauche), sur son socle
    { const x = 262, y = 430, R = 78; s.push(`<path d="M${x - 46} ${SOL}L${x - 26} ${y + 56}H${x + 26}L${x + 46} ${SOL}Z" fill="#B84A22" stroke="${INK}" stroke-width="2.4"/>`);
      s.push(`<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="${INK}" stroke-width="32"/><circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="#C8562A" stroke-width="26"/>` +
        `<circle cx="${x}" cy="${y}" r="${R - 7}" fill="none" stroke="#8A2E14" stroke-width="4" opacity=".8"/><circle cx="${x}" cy="${y}" r="${R + 6}" fill="none" stroke="#F2A26A" stroke-width="3" opacity=".8"/>` +
        `<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="#FFE0B0" stroke-width="2" stroke-dasharray="14 10" opacity=".8"/>`); }
    // ---- 5. les cactus (à bras) et un panneau de vitesse
    const cactus = (x, h, k) => { const c = "#3A8A5A", b = "#1E4A30";
      s.push(`<g transform="translate(${x} ${SOL}) scale(${k})"><path d="M-9 0V${-h + 9}A9 9 0 0 1 9 ${-h + 9}V0Z" fill="${c}" stroke="${b}" stroke-width="2.4"/>` +
        `<path d="M-9 ${-h * .45}H-22Q-28 ${-h * .45} -28 ${-h * .55}V${-h * .78}" stroke="${b}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M-9 ${-h * .45}H-22Q-28 ${-h * .45} -28 ${-h * .55}V${-h * .78}" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/>` +
        `<path d="M9 ${-h * .6}H20Q26 ${-h * .6} 26 ${-h * .7}V${-h * .86}" stroke="${b}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M9 ${-h * .6}H20Q26 ${-h * .6} 26 ${-h * .7}V${-h * .86}" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/>` +
        `<path d="M-3 -6V${-h + 10}M3 -6V${-h + 12}" stroke="#7AC88A" stroke-width="1.6" opacity=".7"/></g>`); };
    cactus(176, 96, 1); cactus(756, 86, .9); cactus(842, 130, 1.1); cactus(940, 96, .85);
    s.push(`<g transform="translate(796 ${SOL})"><path d="M0 0V-58" stroke="#5A3A2A" stroke-width="5"/><rect x="-24" y="-84" width="48" height="28" rx="5" fill="#FFD43B" stroke="${INK}" stroke-width="2.4"/><path d="M-14 -78L-6 -70L-14 -62M-2 -78L6 -70L-2 -62M10 -78L18 -70L10 -62" stroke="${INK}" stroke-width="3" fill="none" stroke-linejoin="round"/></g>`);
    // ---- 6. LES CINQ CRISTAUX GÉANTS (en arc) : les pilotes au milieu, leur nom dessous
    const PORTR = [], AY = [440, 418, 406, 418, 440];
    COULEURS_5.forEach((c, k) => { const x = RANG[k], y = AY[k], hx = Array.from({ length: 6 }, (_, i) => { const t = -PI / 2 + i * PI / 3; return f(x + Math.cos(t) * 34) + " " + f(y + Math.sin(t) * 34); });
      s.push(`<ellipse cx="${x}" cy="${SOL + 4}" rx="22" ry="5" fill="#000" opacity=".2"/>`);
      s.push(`<path d="M${hx.join("L")}Z" fill="url(#hs-cristal)" stroke="#0A4A5A" stroke-width="3" stroke-linejoin="round"/><path d="M${hx[5]}L${hx[0]}L${hx[1]}" stroke="#FFFFFF" stroke-width="2.4" fill="none" opacity=".7" stroke-linejoin="round"/>`);
      s.push(rondP(x, y, 24, c, INK));
      s.push(nomP(k, x, y + 58, "#FFFFFF", INK, 13));
      PORTR.push({ k, x, y, r: 20 }); });
    // ---- 7. la piste : une route de terre rouge, bordée de sable clair
    K.route([[INK, 40, ` opacity=".3" filter="url(#hs-flou)"`], [INK, 36], ["#F6C890", 32], ["#B04A22", 24], ["#FFE6B8", 1.6, ` stroke-dasharray="10 12" opacity=".7"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // deux traînées de nuages qui glissent
    [[180, 120, 150, 50], [820, 150, 170, 62]].forEach(([x, y, l, d], q) => a.push(`<ellipse cx="${x}" cy="${y + 14}" rx="${f(l * .5)}" ry="5" fill="#FFD0B0" opacity=".55">${an(`<animateTransform attributeName="transform" type="translate" values="0 0;${q ? -60 : 60} 0;0 0" dur="${d}s" repeatCount="indefinite"/>`)}</ellipse>`));
    // l'aigle qui plane en rond au-dessus du canyon
    a.push(`<g transform="translate(900 200)"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="0;360" dur="16s" repeatCount="indefinite"/>`)}<path transform="translate(60 0)" d="M-16 -2Q-8 -8 0 0Q8 -8 16 -2Q8 -3 0 3Q-8 -3 -16 -2Z" fill="${INK}"/></g></g>`);
    // le buisson roulant qui traverse le bas de la carte en tournant sur lui-même
    a.push(`<g transform="translate(-40 ${SOL + 150})"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;1160 0" dur="18s" repeatCount="indefinite"/>`)}<g>${an(`<animateTransform attributeName="transform" type="rotate" values="0;360" dur="1.6s" repeatCount="indefinite"/>`)}` +
      `<circle r="14" fill="none" stroke="#8A6A3A" stroke-width="2"/><path d="M-12 -6Q0 4 12 -6M-10 8Q0 -6 10 8M-4 -13Q6 0 -4 13M6 -12Q-6 0 6 12" stroke="#A8824A" stroke-width="1.6" fill="none"/></g></g></g>`);
    // les petits cristaux à ramasser, qui tournent (en files au-dessus de la piste)
    [[420, 132], [452, 126], [484, 124], [690, 300], [720, 290], [750, 284], [180, 600], [212, 606]].forEach(([x, y], k) => a.push(`<g transform="translate(${x} ${y})"><g>${an(`<animateTransform attributeName="transform" type="scale" values="1 1;.15 1;1 1" dur="1.2s" begin="-${(k * .15).toFixed(2)}s" repeatCount="indefinite"/>`)}<path d="M0 -12L8 -3L0 12L-8 -3Z" fill="#7AF0F8" stroke="#0A4A5A" stroke-width="2" stroke-linejoin="round"/><path d="M-8 -3H8M0 -12V12" stroke="#FFFFFF" stroke-width="1" opacity=".7"/></g></g>`));
    // LE HÉRISSON EN BOULE (violet, à nous) : une boule à piquants qui tourne sur elle-même et file sur la piste, ses traits de vitesse derrière
    const boule = `<g>${an(`<animateTransform attributeName="transform" type="rotate" values="0;360" dur=".35s" repeatCount="indefinite"/>`)}<path d="${Array.from({ length: 16 }, (_, i) => { const t = i / 16 * TAU, l = i % 2 ? 11 : 17; return (i ? "L" : "M") + f(Math.cos(t) * l) + " " + f(Math.sin(t) * l); }).join("")}Z" fill="#7A3AD8" stroke="#2A0E5A" stroke-width="2"/><circle r="9" fill="#A47AF0"/><path d="M-6 -4Q0 -10 6 -4" stroke="#FFE6B8" stroke-width="2" fill="none"/></g>`;
    a.push(K.surPiste(.62, `<g transform="scale(1.3)"><path d="M-22 -8H-46M-24 0H-58M-22 8H-46" stroke="#FFF2C8" stroke-width="3" stroke-linecap="round" opacity=".8"/>${boule}</g>`, 7, 0));
    // la chaleur qui scintille sur le soleil
    for (let i = 0; i < 4; i++) a.push(`<path d="M${500 + i * 36} ${330 + (i % 2) * 14}h${20 + i * 3}" stroke="#FFF6D0" stroke-width="3" stroke-linecap="round" opacity="0">${an(`<animate attributeName="opacity" values="0;.9;0" dur="${(1.6 + i * .3).toFixed(1)}s" begin="${(i * .5).toFixed(1)}s" repeatCount="indefinite"/>`)}</path>`);
    K.particules(8, "#FFE6A0", 2.4, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#hs-ciel)"/>`, "#FFD0A0", .04); RES.portraits = PORTR; RES.couleur = "#F0703A"; return RES;
  }

  /* =====================================================================
     Juillet 2029 · LE PREMIER PAS SUR LA LUNE (juillet 1969)
     Une seule scène : le ciel noir et ses étoiles, la Terre qui se lève, les collines grises et les cratères ; à gauche le module
     lunaire (pieds dorés, cabine argentée), à droite le drapeau Versus tenu par sa tige (pas de vent sur la Lune) ; au milieu, cinq
     astronautes : le portrait de chaque pilote dans son casque. Les empreintes de pas mènent du module aux astronautes.
     La piste est une bande de poussière grise. Vivant : étoiles, étoile filante, vaisseau en orbite, poussière, voyant qui clignote.
     ===================================================================== */
  function peindreLune(T, Z, def) {
    const K = kit(T, def, 2907, "ln-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#14141C", HZ = 436, SOL = 540;
    s.push(`<linearGradient id="ln-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#010208"/><stop offset=".7" stop-color="#070A1C"/><stop offset="1" stop-color="#121830"/></linearGradient>`);
    s.push(`<linearGradient id="ln-sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B4B4BA"/><stop offset=".5" stop-color="#9A9AA2"/><stop offset="1" stop-color="#6E6E78"/></linearGradient>`);
    s.push(`<radialGradient id="ln-terre" cx="35%" cy="35%" r="70%"><stop offset="0" stop-color="#8AD0FF"/><stop offset=".6" stop-color="#2A7AD8"/><stop offset="1" stop-color="#0E3A8A"/></radialGradient>`);
    s.push(`<linearGradient id="ln-or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset=".5" stop-color="#E0A030"/><stop offset="1" stop-color="#8A5A10"/></linearGradient>`);
    s.push(`<linearGradient id="ln-argent" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A8E98"/><stop offset=".4" stop-color="#E8ECF2"/><stop offset="1" stop-color="#7A7E88"/></linearGradient>`);
    // ---- 1. les étoiles et la voie lactée
    s.push(`<path d="M-10 300Q300 160 600 120T1090 20" stroke="#3A3A6A" stroke-width="90" fill="none" opacity=".25" stroke-linecap="round"/>`);
    for (let i = 0; i < 110; i++) s.push(`<circle cx="${f(r() * W)}" cy="${f(r() * HZ)}" r="${f(.6 + r() * 1.6)}" fill="#FFFFFF" opacity="${f(.3 + r() * .7)}"/>`);
    // ---- 2. LA TERRE qui se lève (océans, continents, nuages, ombre de la nuit)
    { const x = 742, y = 262, R = 58; K.halo(x, y, 130, "#6AB8FF", .45);
      s.push(`<clipPath id="ln-tc"><circle cx="${x}" cy="${y}" r="${R}"/></clipPath><circle cx="${x}" cy="${y}" r="${R}" fill="url(#ln-terre)"/>`);
      s.push(`<g clip-path="url(#ln-tc)"><path d="M${x - 40} ${y - 30}Q${x - 20} ${y - 48} ${x} ${y - 36}Q${x + 6} ${y - 16} ${x - 10} ${y - 6}Q${x - 2} ${y + 14} ${x - 18} ${y + 30}Q${x - 34} ${y + 10} ${x - 30} ${y - 8}Z" fill="#5AAA4A"/>` +
        `<path d="M${x + 16} ${y + 4}Q${x + 34} ${y - 6} ${x + 44} ${y + 14}Q${x + 36} ${y + 40} ${x + 20} ${y + 36}Z" fill="#C8A060"/>` +
        `<path d="M${x - 58} ${y + 6}Q${x - 30} ${y - 4} ${x - 6} ${y + 10}M${x - 30} ${y - 50}Q${x} ${y - 58} ${x + 30} ${y - 46}M${x - 10} ${y + 44}Q${x + 20} ${y + 36} ${x + 50} ${y + 46}" stroke="#FFFFFF" stroke-width="7" fill="none" opacity=".8" stroke-linecap="round"/>` +
        `<path d="M${x + 10} ${y - R - 2}A${R} ${R} 0 0 1 ${x + 10} ${y + R + 2}A${R * .6} ${R} 0 0 0 ${x + 10} ${y - R - 2}Z" fill="#020410" opacity=".7"/></g>`); }
    // ---- 3. les collines lointaines, le sol gris et ses cratères
    s.push(`<path d="M-10 ${HZ + 10}Q120 ${HZ - 40} 260 ${HZ - 10}T560 ${HZ - 20}T860 ${HZ - 30}T1090 ${HZ}V${HZ + 40}H-10Z" fill="#6E6E78"/>`);
    s.push(`<path d="M-10 ${HZ + 20}Q300 ${HZ + 4} 600 ${HZ + 16}T1090 ${HZ + 14}V${H + 10}H-10Z" fill="url(#ln-sol)"/>`);
    const cratere = (x, y, R) => s.push(`<ellipse cx="${x}" cy="${y}" rx="${R}" ry="${f(R * .32)}" fill="#7A7A84"/><ellipse cx="${x}" cy="${f(y + R * .04)}" rx="${f(R * .86)}" ry="${f(R * .24)}" fill="#5E5E68"/><path d="M${x - R} ${y}A${R} ${f(R * .32)} 0 0 0 ${x + R} ${y}" fill="none" stroke="#D8D8DE" stroke-width="2.4"/>`);
    [[180, 600, 46], [470, 470, 30], [900, 470, 40], [640, 600, 26], [360, 640, 34], [820, 640, 50], [140, 470, 24]].forEach(([x, y, R]) => cratere(x, y, R));
    for (let i = 0; i < 40; i++) s.push(`<circle cx="${f(r() * W)}" cy="${f(HZ + 30 + r() * 260)}" r="${f(1 + r() * 3)}" fill="#6A6A74" opacity=".6"/>`);
    // ---- 4. LE MODULE LUNAIRE (à gauche) : l'étage de descente doré, quatre pieds, la cabine argentée, l'antenne
    { const x = 236, B = SOL;
      [[-1, 1], [1, 1], [-.45, .6], [.45, .6]].forEach(([u, k]) => s.push(`<path d="M${f(x + u * 40)} ${B - 74}L${f(x + u * 78)} ${B - 6}" stroke="#C8C8D0" stroke-width="${f(5 * k)}"/><ellipse cx="${f(x + u * 80)}" cy="${B - 4}" rx="${f(14 * k)}" ry="${f(4 * k)}" fill="#D8D8DE" stroke="${INK}" stroke-width="2"/>`));
      s.push(`<path d="M${x - 52} ${B - 104}H${x + 52}L${x + 58} ${B - 60}H${x - 58}Z" fill="url(#ln-or)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
      for (let i = 0; i < 9; i++) s.push(`<path d="M${f(x - 50 + i * 12 + r() * 4)} ${B - 102}l${f(-3 + r() * 6)} ${f(14 + r() * 24)}" stroke="#FFF2B8" stroke-width="1.6" opacity=".7"/>`);
      s.push(`<path d="M${x - 8} ${B - 60}V${B - 6}M${x + 8} ${B - 60}V${B - 6}" stroke="#C8C8D0" stroke-width="3"/>` + [0, 1, 2, 3, 4].map(i => `<path d="M${x - 8} ${B - 52 + i * 10}H${x + 8}" stroke="#C8C8D0" stroke-width="2.4"/>`).join(""));   // l'échelle
      s.push(`<path d="M${x - 44} ${B - 104}L${x - 40} ${B - 150}L${x - 18} ${B - 172}H${x + 22}L${x + 46} ${B - 150}L${x + 44} ${B - 104}Z" fill="url(#ln-argent)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
      s.push(`<path d="M${x - 28} ${B - 150}L${x - 12} ${B - 162}V${B - 138}H${x - 28}Z" fill="#1A2A4A" stroke="${INK}" stroke-width="2"/><path d="M${x + 28} ${B - 150}L${x + 12} ${B - 162}V${B - 138}H${x + 28}Z" fill="#1A2A4A" stroke="${INK}" stroke-width="2"/><rect x="${x - 10}" y="${B - 128}" width="20" height="20" fill="#2A2A34" stroke="${INK}" stroke-width="2"/>`);
      s.push(`<path d="M${x + 20} ${B - 172}L${x + 30} ${B - 196}" stroke="${INK}" stroke-width="2.4"/><path d="M${x + 18} ${B - 206}Q${x + 32} ${B - 186} ${x + 46} ${B - 206}Z" fill="#E8ECF2" stroke="${INK}" stroke-width="2"/><path d="M${x - 30} ${B - 172}V${B - 196}" stroke="${INK}" stroke-width="2"/>`);
      s.push(`<text x="${x}" y="${B - 74}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="13" fill="#5A3A08">VERSUS</text>`); }
    // ---- 5. le drapeau VERSUS planté (à droite) : il tient droit grâce à sa tige du haut ; aux couleurs de l'appli (fond nuit, damier, les 5 barres des pilotes)
    { const x = 812; s.push(`<path d="M${x} ${SOL + 4}V${SOL - 136}" stroke="#D8D8DE" stroke-width="4"/><path d="M${x} ${SOL - 132}H${x + 84}" stroke="#D8D8DE" stroke-width="3"/>`);
      s.push(`<path d="M${x + 2} ${SOL - 130}H${x + 84}Q${x + 80} ${SOL - 108} ${x + 84} ${SOL - 84}H${x + 2}Z" fill="#0D1015" stroke="#EDF0F4" stroke-width="2"/>`);
      for (let i = 0; i < 9; i++) s.push(`<rect x="${x + 6 + (i % 2) * 4.4}" y="${f(SOL - 127 + i * 4.4)}" width="4.4" height="4.4" fill="#EDF0F4"/>`);
      ["#4C9AFF", "#2FD1C0", "#B4E33D", "#B3344F", "#FF8A3D"].forEach((c, i) => { const y = SOL - 127 + i * 8.2, l = 54 - i * 8.4, x0 = x + 22;
        s.push(`<path d="M${f(x0 + 1.6)} ${f(y)}H${f(x0 + l + 1.6)}L${f(x0 + l)} ${f(y + 5.8)}H${f(x0)}Z" fill="${c}"/>`); }); }
    // les empreintes de pas : du module vers les astronautes, et vers le drapeau
    for (let i = 0; i < 9; i++) { const x = 320 + i * 9, y = 556 + (i % 2) * 8; s.push(`<ellipse cx="${x}" cy="${y}" rx="4.5" ry="2.4" fill="#5A5A64"/><path d="M${x - 3} ${y}h6" stroke="#8A8A94" stroke-width="1"/>`); }
    for (let i = 0; i < 8; i++) { const x = 722 + i * 10, y = 560 + (i % 2) * 8; s.push(`<ellipse cx="${x}" cy="${y}" rx="4.5" ry="2.4" fill="#5A5A64"/>`); }
    // ---- 6. LES CINQ ASTRONAUTES : sac à dos, combinaison blanche, et le pilote dans le casque (son portrait) ; son nom à ses pieds
    const PORTR = [], PY = 420;
    COULEURS_5.forEach((c, k) => { const x = RANG[k];
      s.push(`<ellipse cx="${x + 6}" cy="${SOL + 2}" rx="26" ry="5" fill="#2A2A34" opacity=".45"/>`);
      s.push(`<rect x="${x - 25}" y="${PY + 8}" width="50" height="56" rx="6" fill="#C8CCD4" stroke="${INK}" stroke-width="2.4"/>`);   // le sac à dos
      s.push(`<path d="M${x - 18} ${PY + 66}V${SOL - 4}H${x - 3}V${PY + 70}ZM${x + 18} ${PY + 66}V${SOL - 4}H${x + 3}V${PY + 70}Z" fill="#F4F4F6" stroke="${INK}" stroke-width="2.2"/><path d="M${x - 20} ${SOL - 10}H${x - 1}V${SOL}H${x - 22}ZM${x + 20} ${SOL - 10}H${x + 1}V${SOL}H${x + 22}Z" fill="#8A8E98" stroke="${INK}" stroke-width="2"/>`);
      s.push(`<rect x="${x - 21}" y="${PY + 16}" width="42" height="58" rx="12" fill="#F4F4F6" stroke="${INK}" stroke-width="2.4"/><path d="M${x - 21} ${PY + 30}Q${x - 34} ${PY + 50} ${x - 28} ${PY + 70}M${x + 21} ${PY + 30}Q${x + 34} ${PY + 50} ${x + 28} ${PY + 70}" stroke="#F4F4F6" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M${x - 21} ${PY + 30}Q${x - 34} ${PY + 50} ${x - 28} ${PY + 70}M${x + 21} ${PY + 30}Q${x + 34} ${PY + 50} ${x + 28} ${PY + 70}" stroke="${INK}" stroke-width="1.6" fill="none" opacity=".5"/>`);
      s.push(`<rect x="${x - 10}" y="${PY + 40}" width="20" height="13" rx="2" fill="#D8DCE4" stroke="${INK}" stroke-width="1.6"/><circle cx="${x - 5}" cy="${PY + 46}" r="2" fill="#E8302A"/><circle cx="${x + 1}" cy="${PY + 46}" r="2" fill="${c}"/><rect x="${x + 4}" y="${PY + 44}" width="4" height="4" fill="#2A2A34"/><path d="M${x - 21} ${PY + 60}H${x + 21}" stroke="${c}" stroke-width="3"/>`);
      s.push(`<circle cx="${x}" cy="${PY}" r="31" fill="#F4F4F6" stroke="${INK}" stroke-width="2.6"/><circle cx="${x}" cy="${PY}" r="27.5" fill="#E8B23A"/>`);
      s.push(rondP(x, PY, 24, c, INK));
      s.push(nomP(k, x, SOL + 24, "#FFFFFF", INK, 13));
      PORTR.push({ k, x, y: PY, r: 20 }); });
    // ---- 7. la piste : une bande de poussière grise, damée, bordée de cailloux
    K.route([[INK, 40, ` opacity=".35" filter="url(#ln-flou)"`], ["#4A4A54", 34], ["#C4C4CA", 28], ["#9A9AA2", 28, ` stroke-dasharray="3 9"`], ["#E4E4E8", 2, ` stroke-dasharray="10 14" opacity=".8"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // l'étoile filante
    a.push(`<path d="M300 90L230 120" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0">${an(`<animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.04;.1;1" dur="7s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 0;0 0;-120 50;-120 50" keyTimes="0;.01;.1;1" dur="7s" repeatCount="indefinite"/>`)}</path>`);
    // le vaisseau en orbite (il traverse le ciel en clignotant)
    a.push(`<g transform="translate(-40 200)"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;1160 -110" dur="30s" repeatCount="indefinite"/>`)}<path d="M-14 -5H6L14 0L6 5H-14Z" fill="#E8ECF2" stroke="#8A8E98" stroke-width="1.4"/><path d="M-14 -3H-22V3H-14" fill="#8A8E98"/><circle cx="2" cy="0" r="2" fill="#FF4A3A">${an(`<animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"/>`)}</circle></g></g>`);
    // le voyant de l'antenne du module
    a.push(`<circle cx="206" cy="344" r="4" fill="#FF4A3A">${an(`<animate attributeName="opacity" values="1;.1;1" dur="1.4s" repeatCount="indefinite"/>`)}</circle>`);
    // la Terre qui luit doucement
    a.push(`<circle cx="742" cy="262" r="62" fill="none" stroke="#8AD0FF" stroke-width="3" opacity=".3">${an(`<animate attributeName="opacity" values=".1;.45;.1" dur="4s" repeatCount="indefinite"/>`)}</circle>`);
    // de petits nuages de poussière qui se soulèvent aux pieds des astronautes
    [[440, 0], [602, 1.6], [674, 3.1]].forEach(([x, b]) => a.push(`<g transform="translate(${x} ${SOL - 2})"><ellipse rx="10" ry="4" fill="#D8D8DE" opacity="0">${an(`<animate attributeName="rx" values="4;24" dur="1.6s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.7;0" dur="1.6s" begin="${b}s" repeatCount="indefinite"/>`)}</ellipse></g>`));
    K.particules(16, "#FFFFFF", 2, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#ln-ciel)"/>`, "", 0); RES.portraits = PORTR; RES.couleur = "#070A1C"; return RES;
  }

  /* =====================================================================
     Août 2029 · LES PROFONDEURS DE L'OCÉAN (dessin animé de poissons, sous la mer)
     Une seule scène : les rayons du soleil qui plongent dans l'eau bleue, la baleine au loin, le récif de coraux (branches roses,
     corail-cerveau, gorgone violette, anémone et ses poissons orange rayés, éponges jaunes, étoile de mer), le sable ;
     au milieu, cinq coquillages géants ouverts : chaque perle est un pilote (son portrait). La piste est un chemin de sable clair.
     Vivant : bulles, bancs de poissons, tortue, méduses, algues qui ondulent, rayons qui miroitent.
     ===================================================================== */
  function peindreOcean(T, Z, def) {
    const K = kit(T, def, 2908, "oc-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#06203A", SOL = 512;
    s.push(`<linearGradient id="oc-eau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5AD8EE"/><stop offset=".4" stop-color="#1E90C8"/><stop offset=".8" stop-color="#0C4A88"/><stop offset="1" stop-color="#08305E"/></linearGradient>`);
    s.push(`<linearGradient id="oc-rayon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".45"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>`);
    s.push(`<linearGradient id="oc-sable" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2E2B0"/><stop offset="1" stop-color="#B89A62"/></linearGradient>`);
    s.push(`<linearGradient id="oc-nacre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE8F4"/><stop offset=".5" stop-color="#F2B8D0"/><stop offset="1" stop-color="#C88AB0"/></linearGradient>`);
    s.push(`<linearGradient id="oc-coq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC8A8"/><stop offset="1" stop-color="#D8785A"/></linearGradient>`);
    // ---- 1. les rayons du soleil qui plongent, la surface tout en haut
    [[180, 60, 260], [420, 90, 300], [640, 70, 240], [880, 100, 300]].forEach(([x, w, h]) => s.push(`<path d="M${x - w / 2} -10H${x + w / 2}L${x + w * 1.3 + h * .3} 560H${x - w * .3 + h * .3}Z" fill="url(#oc-rayon)" opacity=".35"/>`));
    s.push(`<path d="M-10 0Q60 16 130 0T270 0T410 0T550 0T690 0T830 0T970 0T1110 0V-10H-10Z" fill="#B8F4FF"/>`);
    // ---- 2. au loin : la baleine et les rochers en arche (silhouettes bleutées)
    s.push(`<g transform="translate(320 300)" opacity=".35"><path d="M-150 0Q-120 -44 -20 -46Q80 -46 120 -10Q150 -4 170 -30Q176 -10 166 0Q176 10 170 30Q150 4 120 10Q60 40 -40 36Q-130 34 -150 0Z" fill="#0A3A6A"/><path d="M-60 26Q-40 50 -10 46" stroke="#0A3A6A" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="-116" cy="-6" r="4" fill="#5AB0E0"/></g>`);
    s.push(`<path d="M600 ${SOL}V420Q640 340 720 350Q790 360 800 430V${SOL}H760V440Q740 400 700 404Q660 410 650 450V${SOL}Z" fill="#0E5A8A" opacity=".55"/>`);
    // ---- 3. le sable du fond, ses rides et ses cailloux
    s.push(`<path d="M-10 ${SOL}Q200 ${SOL - 16} 420 ${SOL - 4}T820 ${SOL - 10}T1090 ${SOL - 6}V${H + 10}H-10Z" fill="url(#oc-sable)"/>`);
    for (let i = 0; i < 14; i++) { const x = r() * W, y = SOL + 30 + r() * 170; s.push(`<path d="M${f(x)} ${f(y)}q20 -8 40 0t40 0" stroke="#C8A868" stroke-width="2.4" fill="none" opacity=".7"/>`); }
    // ---- 4. LE RÉCIF DE GAUCHE : coraux branchus roses, corail-cerveau, gorgone violette, l'anémone
    { const gorg = (x, y, k) => { let d = ""; for (let i = 0; i < 7; i++) { const t = -PI * .85 + i * PI * .7 / 6; d += `M${x} ${y}Q${f(x + Math.cos(t) * 40 * k)} ${f(y + Math.sin(t) * 50 * k)} ${f(x + Math.cos(t) * 74 * k)} ${f(y + Math.sin(t) * 96 * k)}`; }
        s.push(`<path d="M${x} ${y}C${f(x - 84 * k)} ${f(y - 40 * k)} ${f(x - 60 * k)} ${f(y - 120 * k)} ${x} ${f(y - 110 * k)}C${f(x + 60 * k)} ${f(y - 120 * k)} ${f(x + 84 * k)} ${f(y - 40 * k)} ${x} ${y}Z" fill="#9A5AE0" opacity=".85" stroke="#4A1A8A" stroke-width="3"/><path d="${d}" stroke="#D8B0FF" stroke-width="2" fill="none" opacity=".8"/>`); };
      gorg(200, SOL, 1.1);
      const branche = (x, y, c, c2) => { let d = ""; const pousse = (px, py, t, l, n) => { const qx = px + Math.cos(t) * l, qy = py + Math.sin(t) * l; d += `M${f(px)} ${f(py)}L${f(qx)} ${f(qy)}`; if (n > 0) { pousse(qx, qy, t - .45, l * .72, n - 1); pousse(qx, qy, t + .4, l * .7, n - 1); } };
        pousse(x, y, -PI / 2, 46, 3); s.push(`<path d="${d}" stroke="${c2}" stroke-width="15" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/>`); };
      branche(300, SOL + 8, "#FF7A9A", "#A8304A"); branche(150, SOL + 12, "#FF9A5A", "#A84A1A");
      s.push(`<ellipse cx="250" cy="${SOL + 6}" rx="44" ry="30" fill="#E8B03A" stroke="#8A5A0A" stroke-width="3"/><path d="M216 ${SOL + 4}q10 -14 20 0t20 0t20 0M222 ${SOL - 10}q8 -10 16 0t16 0t16 0M226 ${SOL + 18}q8 -8 16 0t16 0t16 0" stroke="#A8700A" stroke-width="2.6" fill="none"/>`);   // le corail-cerveau
      // l'anémone (ses tentacules) et la petite maison des poissons rayés
      { const x = 330, y = SOL + 30; let d = ""; for (let i = 0; i < 15; i++) { const t = -PI + i / 14 * PI; d += `M${f(x + Math.cos(t) * 14)} ${y}Q${f(x + Math.cos(t) * 30)} ${f(y - 20 - Math.abs(Math.sin(t)) * 14)} ${f(x + Math.cos(t) * 40)} ${f(y - 30 - Math.sin(-t) * 20)}`; }
        s.push(`<ellipse cx="${x}" cy="${y + 4}" rx="22" ry="9" fill="#C8406A"/><path d="${d}" stroke="#FF9AC0" stroke-width="7" stroke-linecap="round" fill="none"/><path d="${d}" stroke="#FFD0E4" stroke-width="2.4" stroke-linecap="round" fill="none"/>`); } }
    // ---- 5. LE RÉCIF DE DROITE : éponges jaunes en tubes, algues, étoile de mer, coquillage en spirale
    [[808, 70, 18], [836, 96, 16], [862, 58, 15]].forEach(([x, h, w]) => s.push(`<path d="M${x - w / 2} ${SOL + 10}V${SOL + 10 - h}Q${x} ${SOL + 4 - h} ${x + w / 2} ${SOL + 10 - h}V${SOL + 10}Z" fill="#F2C83A" stroke="#8A6A0A" stroke-width="3"/><ellipse cx="${x}" cy="${SOL + 10 - h}" rx="${w / 2 - 2}" ry="4" fill="#8A5A0A"/>`));
    { const x = 900, y = SOL + 34; s.push(`<path transform="translate(${x} ${y}) rotate(12)" d="${etoile5(22, .42)}" fill="#FF6A3A" stroke="#8A2A0A" stroke-width="3" stroke-linejoin="round"/>`);
      for (let i = 0; i < 5; i++) { const t = -PI / 2 + i * TAU / 5 + .2; s.push(`<circle cx="${f(x + Math.cos(t) * 10)}" cy="${f(y + Math.sin(t) * 10)}" r="2.4" fill="#FFD0A0"/>`); } }
    s.push(`<g transform="translate(760 ${SOL + 40})"><path d="M-22 6Q-26 -20 0 -24Q20 -24 22 -6Q20 8 6 10L-4 16Z" fill="#F2D8B8" stroke="#8A5A3A" stroke-width="2.4"/><path d="M-14 0Q-12 -14 2 -14Q12 -12 10 -2Q6 4 -2 2" stroke="#C8906A" stroke-width="2.4" fill="none"/></g>`);
    // ---- 6. LES CINQ COQUILLAGES GÉANTS ouverts : la perle de chacun est un pilote (portrait) ; son nom sur le sable
    const PORTR = [], PY = 452;
    /** une valve de coquille Saint-Jacques : bord festonné (une bosse par côte), côtes qui partent de la charnière */
    const valve = (x, y, w, h, haut) => { const n = 9, sd = haut ? 1 : -1; let d = `M${x - 8} ${y + 4 * sd}L${x - w} ${y}`, c = "";
      for (let i = 1; i <= n; i++) { const t0 = PI + (i - .5) / n * PI, t1 = PI + i / n * PI; d += `Q${f(x + Math.cos(t0) * w * 1.14)} ${f(y + Math.sin(t0) * h * 1.14 * sd)} ${f(x + Math.cos(t1) * w)} ${f(y + Math.sin(t1) * h * sd)}`;
        c += `M${x} ${y + 4 * sd}L${f(x + Math.cos(t0) * w * .96)} ${f(y + Math.sin(t0) * h * .96 * sd)}`; }
      return [d + `L${x + 8} ${y + 4 * sd}Z`, c]; };
    COULEURS_5.forEach((c, k) => { const x = RANG[k], y = 490;
      const [dh, ch] = valve(x, y, 35, 66, true), [db, cb] = valve(x, y, 35, 20, false);
      s.push(`<path d="${dh}" fill="url(#oc-coq)" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="${ch}" stroke="#A8503A" stroke-width="2" opacity=".7"/>`);
      s.push(`<path d="M${x - 30} ${y - 2}Q${x} ${y - 52} ${x + 30} ${y - 2}Z" fill="url(#oc-nacre)" opacity=".85"/>`);
      s.push(rondP(x, PY, 25, c, INK));
      s.push(`<path d="${db}" fill="url(#oc-coq)" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="${cb}" stroke="#A8503A" stroke-width="2" opacity=".7"/>`);
      s.push(nomP(k, x, SOL + 30, "#FFFFFF", INK, 13));
      PORTR.push({ k, x, y: PY, r: 21 }); });
    // ---- 7. la piste : un chemin de sable clair semé de petits coquillages
    K.route([[INK, 42, ` opacity=".35" filter="url(#oc-flou)"`], ["#0A3A5E", 34], ["#F4E6B8", 28], ["#DCC590", 28, ` stroke-dasharray="2 10"`], ["#FFFFFF", 4, ` stroke-dasharray=".1 30" stroke-linecap="round" opacity=".8"`]]);
    K.depart();
    // ---- 8. la lumière d'en haut, par-dessus tout
    s.push(`<radialGradient id="oc-lum" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#C8FFFF" stop-opacity=".25"/><stop offset="1" stop-color="#C8FFFF" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#oc-lum)"/>`);
    // ---- LA COUCHE VIVANTE
    // deux rayons qui miroitent
    [[420, 90, 300, 0], [880, 100, 300, 2]].forEach(([x, w, h, b]) => a.push(`<path d="M${x - w / 2} -10H${x + w / 2}L${x + w * 1.3 + h * .3} 560H${x - w * .3 + h * .3}Z" fill="#FFFFFF" opacity="0">${an(`<animate attributeName="opacity" values="0;.08;0" dur="5s" begin="${b}s" repeatCount="indefinite"/>`)}</path>`));
    // les algues qui ondulent (à gauche et à droite)
    [[112, 0], [270, 1], [950, 2], [758, 3]].forEach(([x, q]) => a.push(`<g transform="translate(${x} ${SOL + 14})"><g>${an(`<animateTransform attributeName="transform" type="skewX" values="-8;8;-8" dur="${(3 + q * .4).toFixed(1)}s" repeatCount="indefinite"/>`)}<path d="M0 0Q-12 -40 0 -80Q12 -120 0 -150M8 0Q18 -34 8 -66Q0 -96 10 -116" stroke="#2EA85A" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M0 0Q-12 -40 0 -80Q12 -120 0 -150" stroke="#7AE89A" stroke-width="2" fill="none"/></g></g>`));
    // les bulles qui montent (des coquillages et du récif)
    [[RANG[0] + 20, 0], [RANG[2] - 18, 1.2], [RANG[4] + 16, 2.4], [250, .6], [836, 1.8], [560, 3]].forEach(([x, b], i) => a.push(`<circle cx="${x}" cy="${SOL - 60}" r="${4 + (i % 3) * 2}" fill="none" stroke="#E8FFFF" stroke-width="2" opacity=".8">${an(`<animate attributeName="cy" values="${SOL - 60};90" dur="${(5 + (i % 3)).toFixed(1)}s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;.9;0" keyTimes="0;.1;.85;1" dur="${(5 + (i % 3)).toFixed(1)}s" begin="${b}s" repeatCount="indefinite"/>`)}</circle>`));
    // le banc de petits poissons qui traverse
    const poisson = (c, ray) => `<path d="M-12 0Q-2 -8 10 0Q-2 8 -12 0ZM-12 0L-20 -6V6Z" fill="${c}" stroke="${INK}" stroke-width="1.2"/>${ray ? `<path d="M-4 -5V5M3 -4V4" stroke="#FFFFFF" stroke-width="2.4"/>` : ""}<circle cx="5" cy="-1.5" r="1.4" fill="${INK}"/>`;
    a.push(`<g transform="translate(-120 240)"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;1300 -30" dur="22s" repeatCount="indefinite"/>`)}` + [[0, 0], [22, -10], [20, 12], [44, 0], [40, -20], [64, 8], [-18, 14]].map(([u, v]) => `<g transform="translate(${u} ${v})">${poisson("#8AE8FF", false)}</g>`).join("") + `</g></g>`);
    // les poissons orange rayés autour de l'anémone, et un poisson bleu à queue jaune qui va et vient
    [[330, SOL - 30, 0], [356, SOL - 10, 1.2]].forEach(([x, y, b]) => a.push(`<g transform="translate(${x} ${y}) scale(1.5)"><g>${an(`<animateTransform attributeName="transform" type="translate" values="-10 0;10 -6;-10 0" dur="3.4s" begin="${b}s" repeatCount="indefinite"/>`)}${poisson("#FF8A2A", true)}</g></g>`));
    a.push(`<g transform="translate(900 360)"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;-120 20;0 0" dur="14s" repeatCount="indefinite"/>`)}<g transform="scale(-2 2)"><path d="M-12 0Q0 -12 12 0Q0 12 -12 0ZM-12 0L-20 -7V7Z" fill="#2E6AE8" stroke="${INK}" stroke-width="1"/><path d="M-20 -7V7L-15 0Z" fill="#FFD43B"/><path d="M-4 -6Q4 -2 -2 6" stroke="#0E2A6A" stroke-width="1.6" fill="none"/><circle cx="6" cy="-2" r="1.6" fill="${INK}"/></g></g></g>`);
    // la tortue de mer qui passe lentement
    a.push(`<g transform="translate(1160 170)"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;-1340 60" dur="40s" repeatCount="indefinite"/>`)}<g transform="scale(1.1)"><ellipse rx="34" ry="22" fill="#6A8A3A" stroke="#2A3A10" stroke-width="2.4"/><path d="M-18 -10L0 -18L18 -10L18 10L0 18L-18 10Z" fill="none" stroke="#A8C870" stroke-width="2"/><path d="M-18 -10L18 10M18 -10L-18 10" stroke="#A8C870" stroke-width="1.6"/>` +
      `<ellipse cx="-42" cy="-2" rx="12" ry="9" fill="#9AB860" stroke="#2A3A10" stroke-width="2"/><circle cx="-47" cy="-5" r="2" fill="${INK}"/><path fill="#9AB860" stroke="#2A3A10" stroke-width="2" d="M-14 -18L-30 -40L-4 -22Z">${an(`<animate attributeName="d" values="M-14 -18L-30 -40L-4 -22Z;M-14 -18L-36 -26L-4 -22Z;M-14 -18L-30 -40L-4 -22Z" dur="2s" repeatCount="indefinite"/>`)}</path><path d="M-14 18L-30 36L-4 22Z" fill="#9AB860" stroke="#2A3A10" stroke-width="2"/><path d="M30 6L42 12L30 14Z" fill="#9AB860"/></g></g></g>`);
    // deux méduses qui palpitent en montant et descendant
    [[560, 230, "#FFB0E0", 0], [150, 330, "#C8B0FF", 1.5]].forEach(([x, y, c, b]) => a.push(`<g transform="translate(${x} ${y})"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 10;0 -24;0 10" dur="5s" begin="${b}s" repeatCount="indefinite"/>`)}<g>${an(`<animateTransform attributeName="transform" type="scale" values="1 1;1.12 .85;1 1" dur="1.6s" begin="${b}s" repeatCount="indefinite"/>`)}<path d="M-20 0Q-20 -24 0 -24Q20 -24 20 0Q10 -4 0 0Q-10 -4 -20 0Z" fill="${c}" opacity=".85" stroke="#FFFFFF" stroke-width="1.6"/></g><path d="M-12 0Q-16 14 -10 28M-4 0Q-6 18 -2 34M4 0Q8 16 4 30M12 0Q14 12 10 24" stroke="${c}" stroke-width="2.4" fill="none" opacity=".8" stroke-linecap="round"/></g></g>`));
    K.particules(14, "#E8FFFF", 2, "monte");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#oc-eau)"/>`, "#0A4A7A", .04); RES.portraits = PORTR; RES.couleur = "#1E90C8"; return RES;
  }

  /* =====================================================================
     Septembre 2029 · LA PISTE DE DISCO DES ANNÉES 70 (la nuit, sous la boule à facettes)
     Une seule scène : le grand arc-en-ciel rétro (orange, rouge, brun) sur le mur, la boule à facettes et ses éclats, l'enseigne
     « Disco » en néon, les deux colonnes d'enceintes, deux danseurs en ombres (pose du doigt levé), la cabine du disc-jockey et ses
     deux platines ; au mur, cinq disques d'or encadrés : chaque étiquette est un pilote (son portrait).
     La piste est faite de dalles lumineuses de quatre couleurs. Vivant : éclats de la boule, faisceaux, dalles qui s'allument, chenillard.
     ===================================================================== */
  function peindreDisco(T, Z, def) {
    const K = kit(T, def, 2909, "dz-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#0E0614", SOL = 540;
    s.push(`<linearGradient id="dz-mur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12041C"/><stop offset=".6" stop-color="#34093E"/><stop offset="1" stop-color="#1A0624"/></linearGradient>`);
    s.push(`<radialGradient id="dz-boule" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#B8C0D8"/><stop offset="1" stop-color="#3A3A58"/></radialGradient>`);
    s.push(`<radialGradient id="dz-or" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#FFF2B0"/><stop offset=".5" stop-color="#F2C43C"/><stop offset="1" stop-color="#A8700A"/></radialGradient>`);
    s.push(`<linearGradient id="dz-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8E8F4"/><stop offset=".5" stop-color="#8A8AA0"/><stop offset="1" stop-color="#4A4A60"/></linearGradient>`);
    // ---- 1. le grand arc-en-ciel rétro sur le mur
    ["#FFD45A", "#F2A23A", "#E8602A", "#B8302A", "#6A1A3A"].forEach((c, i) => s.push(`<path d="M${540 - 420 + i * 36} ${SOL}A${420 - i * 36} ${420 - i * 36} 0 0 1 ${540 + 420 - i * 36} ${SOL}" fill="none" stroke="${c}" stroke-width="34" opacity=".8"/>`));
    s.push(`<path d="M${540 - 220} ${SOL}A220 220 0 0 1 ${540 + 220} ${SOL}Z" fill="#1E0628" opacity=".9"/>`);
    // ---- 2. la chaîne et la boule à facettes ; ses éclats sur le mur (fixes ; d'autres scintillent dans la couche vivante)
    s.push(`<path d="M540 0V172" stroke="#8A8AA0" stroke-width="3" stroke-dasharray="6 3"/>`);
    K.halo(540, 214, 150, "#D8E0FF", .35);
    s.push(`<clipPath id="dz-bc"><circle cx="540" cy="214" r="44"/></clipPath><circle cx="540" cy="214" r="44" fill="url(#dz-boule)" stroke="#1A1A2A" stroke-width="2"/>`);
    { let d = ""; for (let i = -40; i <= 40; i += 10) d += `M496 ${214 + i}H584`; for (let i = -4; i <= 4; i++) d += `M${540 + i * 10 * Math.cos(i * .18)} 170Q${540 + i * 13} 214 ${540 + i * 10 * Math.cos(i * .18)} 258`;
      s.push(`<g clip-path="url(#dz-bc)"><path d="${d}" stroke="#2A2A40" stroke-width="1.4" fill="none"/>` + [[524, 196], [534, 206], [516, 216], [546, 188]].map(([x, y]) => `<rect x="${x}" y="${y}" width="9" height="9" fill="#FFFFFF" opacity=".9"/>`).join("") + `</g>`); }
    for (let i = 0; i < 28; i++) { const t = r() * TAU, l = 90 + r() * 300; s.push(`<rect x="${f(540 + Math.cos(t) * l)}" y="${f(214 + Math.sin(t) * l * .7)}" width="5" height="5" fill="#FFFFFF" opacity="${f(.2 + r() * .4)}" transform="rotate(45 ${f(540 + Math.cos(t) * l)} ${f(214 + Math.sin(t) * l * .7)})"/>`); }
    // ---- 3. l'enseigne « Disco » en néon
    s.push(`<text x="540" y="318" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-weight="bold" font-size="58" fill="none" stroke="#FF3AA8" stroke-width="10" opacity=".35">Disco</text>`);
    s.push(`<text x="540" y="318" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-weight="bold" font-size="58" fill="#FFE0F4" stroke="#FF3AA8" stroke-width="2.4">Disco</text>`);
    // ---- 4. les deux colonnes d'enceintes
    const enceinte = (x, y, w, h) => { s.push(`<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="5" fill="#1E1A26" stroke="#8A6A3A" stroke-width="3"/>`);
      [[.3, .2], [.62, .34]].forEach(([v, k]) => s.push(`<circle cx="${x}" cy="${f(y + h * v)}" r="${f(w * k)}" fill="#0A0810" stroke="#C8A060" stroke-width="2.4"/><circle cx="${x}" cy="${f(y + h * v)}" r="${f(w * k * .35)}" fill="#3A3448"/>`)); };
    enceinte(196, 360, 86, 180); enceinte(884, 360, 86, 180);
    // ---- 5. deux danseurs en ombres (doigt levé vers le ciel, l'autre main sur la hanche), cernés de néon
    const danseur = (x, sd, c) => s.push(`<g transform="translate(${x} ${SOL}) scale(${sd} 1)"><path d="M-10 0L-4 -60L-16 -96Q-18 -110 -6 -112L12 -112Q22 -110 20 -96L14 -64L22 0H12L4 -50L-2 0Z" fill="#0A0410" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<path d="M14 -106L40 -150" stroke="#0A0410" stroke-width="9" stroke-linecap="round"/><path d="M14 -106L40 -150" stroke="${c}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/><path d="M-12 -104L-30 -84L-14 -72" fill="none" stroke="#0A0410" stroke-width="8" stroke-linejoin="round"/>` +
      `<circle cx="2" cy="-128" r="18" fill="#0A0410" stroke="${c}" stroke-width="2.6"/><path d="M-14 0H-28M10 0H28" stroke="${c}" stroke-width="5" stroke-linecap="round"/></g>`);
    danseur(300, 1, "#3AE0FF"); danseur(780, -1, "#FF3AA8");
    // ---- 6. LES CINQ DISQUES D'OR encadrés : l'étiquette de chacun est un pilote (portrait) ; son nom sur la plaque
    const PORTR = [], PY = 398;
    COULEURS_5.forEach((c, k) => { const x = RANG[k];
      s.push(`<rect x="${x - 33}" y="${PY - 33}" width="66" height="66" rx="3" fill="#0A0810" stroke="#E0B040" stroke-width="3.4"/><rect x="${x - 29}" y="${PY - 29}" width="58" height="58" fill="#24182E"/>`);
      s.push(`<circle cx="${x}" cy="${PY}" r="29" fill="url(#dz-or)" stroke="#6A4A0A" stroke-width="1.6"/><circle cx="${x}" cy="${PY}" r="26" fill="none" stroke="#C8901A" stroke-width="1"/><path d="M${x - 20} ${PY - 18}A27 27 0 0 1 ${x + 4} ${PY - 27}" stroke="#FFFBE0" stroke-width="2.4" fill="none" opacity=".8"/>`);
      s.push(rondP(x, PY, 22, c, INK));
      s.push(`<rect x="${x - 30}" y="${PY + 38}" width="60" height="17" rx="2" fill="#C8A060" stroke="#5A3A0A" stroke-width="1.6"/>`, nomP(k, x, PY + 51, "#2A1608", "", 12));
      PORTR.push({ k, x, y: PY, r: 18 }); });
    // ---- 7. la cabine du disc-jockey : façade chromée, bande lumineuse, deux platines et la table de mixage
    s.push(`<path d="M376 ${SOL}V476H704V${SOL}Z" fill="url(#dz-chrome)" stroke="${INK}" stroke-width="3"/><rect x="386" y="486" width="308" height="14" rx="3" fill="#1A0A22"/><text x="540" y="528" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-weight="bold" font-size="20" fill="#2A1A3A">VERSUS 70</text>`);
    [[446], [634]].forEach(([x]) => s.push(`<ellipse cx="${x}" cy="476" rx="50" ry="11" fill="#2A2A34" stroke="${INK}" stroke-width="2.4"/><ellipse cx="${x}" cy="474" rx="40" ry="8" fill="#0A0A0E"/><ellipse cx="${x}" cy="474" rx="12" ry="3" fill="#E8302A"/><path d="M${x + 36} 470L${x + 20} 474" stroke="#C8C8D8" stroke-width="2.4"/>`));
    s.push(`<rect x="512" y="464" width="56" height="12" rx="3" fill="#3A3A48" stroke="${INK}" stroke-width="2"/>` + [520, 532, 544, 556].map(x => `<circle cx="${x}" cy="470" r="2.4" fill="#FFD45A"/>`).join(""));
    // ---- 8. la piste de danse : dalles de couleur (en bas)
    const TUILES = ["#FF3AA8", "#3AE0FF", "#FFE03A", "#7AFF6A", "#B86AFF"];
    for (let j = 0; j < 6; j++) for (let i = 0; i < 18; i++) s.push(`<rect x="${i * 60 + 2}" y="${SOL + j * 30 + 2}" width="56" height="26" fill="${TUILES[(i + j * 2) % 5]}" opacity="${f(.35 + ((i * 7 + j * 3) % 5) * .1)}"/>`);
    s.push(`<rect x="-10" y="${SOL}" width="${W + 20}" height="${H - SOL + 10}" fill="#0A0410" opacity=".35"/>`);
    // ---- 9. la piste : des dalles lumineuses de quatre couleurs, bordées de noir
    K.route([["#FFB020", 46, ` opacity=".3" filter="url(#dz-flou8)"`], [INK, 36], ["#2A1A2A", 30], ["#FF3AA8", 24, ` stroke-dasharray="12 36"`], ["#3AE0FF", 24, ` stroke-dasharray="12 36" stroke-dashoffset="12"`], ["#FFE03A", 24, ` stroke-dasharray="12 36" stroke-dashoffset="24"`], ["#7AFF6A", 24, ` stroke-dasharray="12 36" stroke-dashoffset="36"`], [INK, 24, ` stroke-dasharray="1.6 10.4"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // les faisceaux qui balaient la salle (depuis les coins du plafond)
    [[120, "#FF3AA8", 0, 1], [960, "#3AE0FF", 1.2, -1], [540, "#FFE03A", .6, 1]].forEach(([x, c, b, sd], i) => a.push(`<g transform="translate(${x} 96)"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="${sd * 30};${-sd * 20};${sd * 30}" dur="${(4.4 + i * .7).toFixed(1)}s" begin="${b}s" repeatCount="indefinite"/>`)}<path d="M-5 0L5 0L46 420L-46 420Z" fill="${c}" opacity=".16"/></g></g>`));
    // les éclats de la boule qui tournent sur le mur
    { let pts = ""; for (let i = 0; i < 14; i++) { const t = i / 14 * TAU, l = 120 + (i % 4) * 60; pts += `<rect x="${f(Math.cos(t) * l)}" y="${f(Math.sin(t) * l * .7)}" width="7" height="7" fill="#FFFFFF" opacity=".75"/>`; }
      a.push(`<g transform="translate(540 214)"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="0;360" dur="24s" repeatCount="indefinite"/>`)}${pts}</g></g>`); }
    // les facettes qui scintillent
    [[522, 200], [552, 228], [530, 236], [560, 196]].forEach(([x, y], i) => a.push(`<rect x="${x}" y="${y}" width="8" height="8" fill="#FFFFFF" opacity="0">${an(`<animate attributeName="opacity" values="0;1;0" dur=".9s" begin="${(i * .23).toFixed(2)}s" repeatCount="indefinite"/>`)}</rect>`));
    // les dalles de la piste de danse qui s'allument
    for (let k = 0; k < 10; k++) { const i = Math.floor(r() * 18), j = Math.floor(r() * 6); a.push(`<rect x="${i * 60 + 2}" y="${SOL + j * 30 + 2}" width="56" height="26" fill="${TUILES[k % 5]}" opacity="0">${an(`<animate attributeName="opacity" values="0;.85;0" dur="1.2s" begin="${(k * .37).toFixed(2)}s" repeatCount="indefinite"/>`)}</rect>`); }
    // le chenillard de la cabine
    a.push(`<path d="M390 493H690" stroke="#FFD45A" stroke-width="8" stroke-dasharray="10 14">${an(`<animate attributeName="stroke-dashoffset" values="0;-48" dur=".8s" repeatCount="indefinite"/>`)}</path>`);
    // l'enseigne qui grésille
    a.push(`<text x="540" y="318" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-weight="bold" font-size="58" fill="#FFFFFF" opacity="0">${an(`<animate attributeName="opacity" values="0;0;.6;0;.6;0" keyTimes="0;.8;.84;.88;.92;1" dur="4s" repeatCount="indefinite"/>`)}Disco</text>`);
    K.particules(8, "#FF9AE0", 2.4, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#dz-mur)"/>`, "", 0); RES.portraits = PORTR; RES.couleur = "#34093E"; return RES;
  }

  /* =====================================================================
     Octobre 2029 · LA FÊTE FORAINE ET LE CIRQUE (au crépuscule)
     Une seule scène : le ciel violet et orange, le grand chapiteau rayé rouge et blanc, sa frange festonnée et son drapeau, l'entrée
     éclairée ; devant, cinq tambours de cirque : sur chacun, le médaillon d'un pilote (son portrait) ; à gauche le manège de chevaux
     de bois, à droite le marchand de ballons ; les guirlandes d'ampoules d'un bout à l'autre. La piste est un anneau de sciure
     bordé de rouge et blanc. Vivant : chevaux du manège, ballons, drapeaux, ampoules qui clignent, projecteurs qui balaient le ciel.
     ===================================================================== */
  function peindreCirque(T, Z, def) {
    const K = kit(T, def, 2910, "cq-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#2A0E14", SOL = 548, ROUGE = "#D8202A", OR = "#F2C43C";
    s.push(`<linearGradient id="cq-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E1250"/><stop offset=".45" stop-color="#6E3488"/><stop offset=".8" stop-color="#E8805A"/><stop offset="1" stop-color="#FFC07A"/></linearGradient>`);
    s.push(`<linearGradient id="cq-sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A5A2E"/><stop offset="1" stop-color="#1E3418"/></linearGradient>`);
    s.push(`<radialGradient id="cq-entree" cx="50%" cy="80%" r="70%"><stop offset="0" stop-color="#FFF0B0"/><stop offset=".5" stop-color="#F2A03A"/><stop offset="1" stop-color="#6A1A10"/></radialGradient>`);
    s.push(`<linearGradient id="cq-tamb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A0E1A"/><stop offset=".35" stop-color="#E8303A"/><stop offset=".6" stop-color="#FF6A6A"/><stop offset="1" stop-color="#8A0E1A"/></linearGradient>`);
    // ---- 1. les étoiles du soir, la ville au loin, le sol
    for (let i = 0; i < 40; i++) s.push(`<circle cx="${f(r() * W)}" cy="${f(r() * 230)}" r="${f(.7 + r() * 1.3)}" fill="#FFFFFF" opacity="${f(.3 + r() * .6)}"/>`);
    s.push(`<path d="M-10 ${SOL - 60}H60V${SOL - 90}H90V${SOL - 70}H140V${SOL - 110}H170V${SOL - 80}H900V${SOL - 100}H930V${SOL - 74}H990V${SOL - 96}H1030V${SOL - 60}H1090V${SOL}H-10Z" fill="#4A2A5A" opacity=".7"/>`);
    s.push(`<rect x="-10" y="${SOL}" width="${W + 20}" height="${H - SOL + 10}" fill="url(#cq-sol)"/>`);
    // ---- 2. LE GRAND CHAPITEAU : murs rayés, toit en pointe rayé, frange festonnée, entrée éclairée
    const X0 = 330, X1 = 750, EAVE = 304, PK = 186, n = 14;
    for (let i = 0; i < n; i++) { const x = X0 + i * (X1 - X0) / n; s.push(`<rect x="${f(x)}" y="${EAVE}" width="${f((X1 - X0) / n + .5)}" height="${SOL - EAVE}" fill="${i % 2 ? "#FFF4E8" : ROUGE}"/>`); }
    s.push(`<rect x="${X0}" y="${EAVE}" width="${X1 - X0}" height="${SOL - EAVE}" fill="none" stroke="${INK}" stroke-width="3"/><rect x="${X0}" y="${EAVE}" width="${X1 - X0}" height="${SOL - EAVE}" fill="#000" opacity=".08"/>`);
    for (let i = 0; i < n; i++) { const xa = X0 + i * (X1 - X0) / n, xb = X0 + (i + 1) * (X1 - X0) / n; s.push(`<path d="M540 ${PK}L${f(xa)} ${EAVE}L${f(xb)} ${EAVE}Z" fill="${i % 2 ? "#FFF4E8" : ROUGE}"/>`); }
    s.push(`<path d="M540 ${PK}L${X0} ${EAVE}H${X1}Z" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
    for (let i = 0; i < n; i++) { const x = X0 + (i + .5) * (X1 - X0) / n, w = (X1 - X0) / n / 2; s.push(`<path d="M${f(x - w)} ${EAVE}A${f(w)} ${f(w)} 0 0 0 ${f(x + w)} ${EAVE}Z" fill="${i % 2 ? OR : "#2E5AB8"}" stroke="${INK}" stroke-width="2"/>`); }
    s.push(`<path d="M540 ${PK}V${PK - 36}" stroke="${INK}" stroke-width="4"/><circle cx="540" cy="${PK - 38}" r="5" fill="${OR}" stroke="${INK}" stroke-width="2"/>`);
    // l'entrée : les rideaux relevés, la lumière dedans, l'enseigne
    s.push(`<path d="M492 ${SOL}V392Q540 340 588 392V${SOL}Z" fill="url(#cq-entree)" stroke="${INK}" stroke-width="3"/><path d="M492 392Q510 370 540 360Q518 400 510 ${SOL}H492ZM588 392Q570 370 540 360Q562 400 570 ${SOL}H588Z" fill="#A8101A" stroke="${INK}" stroke-width="2"/>`);
    s.push(`<rect x="440" y="320" width="200" height="34" rx="6" fill="#2E5AB8" stroke="${OR}" stroke-width="3"/><text x="540" y="345" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="20" fill="${OR}" letter-spacing="3">CIRQUE VERSUS</text>`);
    // ---- 3. LE MANÈGE (à gauche) : toit rayé, mât, plancher (les chevaux de bois montent et descendent dans la couche vivante)
    { const x = 226, y = 336; s.push(`<path d="M${x - 76} ${y + 40}L${x} ${y - 20}L${x + 76} ${y + 40}Z" fill="#FFF4E8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
      for (let i = 0; i < 6; i++) s.push(`<path d="M${x} ${y - 20}L${f(x - 76 + i * 25.3)} ${y + 40}L${f(x - 76 + (i + .5) * 25.3)} ${y + 40}Z" fill="#2EA0C8"/>`);
      for (let i = 0; i < 6; i++) s.push(`<path d="M${f(x - 76 + i * 25.3)} ${y + 40}a12.6 12.6 0 0 0 25.3 0z" fill="${i % 2 ? ROUGE : OR}" stroke="${INK}" stroke-width="1.6"/>`);
      s.push(`<rect x="${x - 5}" y="${y + 40}" width="10" height="${SOL - 30 - y - 40}" fill="${OR}" stroke="${INK}" stroke-width="2"/><ellipse cx="${x}" cy="${SOL - 22}" rx="86" ry="16" fill="#8A4A2A" stroke="${INK}" stroke-width="3"/><path d="M${x - 86} ${SOL - 22}V${SOL - 6}Q${x} ${SOL + 14} ${x + 86} ${SOL - 6}V${SOL - 22}" fill="#C8302A" stroke="${INK}" stroke-width="3"/>`);
      [-56, 0, 56].forEach(u => s.push(`<path d="M${x + u} ${y + 40}V${SOL - 22}" stroke="#E8D8B0" stroke-width="3"/>`)); }
    // ---- 4. le marchand de ballons (à droite) : son chariot ; les ballons flottent dans la couche vivante
    s.push(`<g transform="translate(860 ${SOL})"><rect x="-40" y="-50" width="80" height="40" rx="4" fill="#2E5AB8" stroke="${INK}" stroke-width="2.6"/><path d="M-40 -50H40" stroke="${OR}" stroke-width="4"/><circle cx="-24" cy="-6" r="9" fill="#3A3A44" stroke="${INK}" stroke-width="2"/><circle cx="24" cy="-6" r="9" fill="#3A3A44" stroke="${INK}" stroke-width="2"/><path d="M40 -40L60 -60" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M0 -50V-120" stroke="#E8D8B0" stroke-width="2"/></g>`);
    // ---- 5. les guirlandes d'ampoules (du sommet du chapiteau aux deux côtés) : les ampoules fixes ; d'autres clignent dans la couche vivante
    const guirlande = (x0, y0, x1, y1, creux) => { const pts = []; s.push(`<path d="M${x0} ${y0}Q${(x0 + x1) / 2} ${Math.max(y0, y1) + creux} ${x1} ${y1}" stroke="#2A1A2A" stroke-width="2" fill="none"/>`);
      for (let i = 1; i < 10; i++) { const t = i / 10, x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * (x0 + x1) / 2 + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * (Math.max(y0, y1) + creux) + t * t * y1; pts.push([x, y]);
        s.push(`<circle cx="${f(x)}" cy="${f(y + 4)}" r="4.4" fill="${["#FFE45A", "#FF7A6A", "#7AE0FF"][i % 3]}" stroke="#2A1A2A" stroke-width="1"/>`); } return pts; };
    const G1 = guirlande(540, PK - 30, 226, 316, 70), G2 = guirlande(540, PK - 30, 860, 428, 50);
    // ---- 6. LES CINQ TAMBOURS DE CIRQUE : sur chacun, le médaillon d'un pilote (portrait) ; son nom devant
    const PORTR = [], PY = 502;
    COULEURS_5.forEach((c, k) => { const x = RANG[k];
      s.push(`<ellipse cx="${x + 4}" cy="${SOL + 2}" rx="34" ry="7" fill="#000" opacity=".3"/>`);
      s.push(`<path d="M${x - 32} 464V${SOL - 6}A32 9 0 0 0 ${x + 32} ${SOL - 6}V464Z" fill="url(#tamb)" stroke="${INK}" stroke-width="2.6"/>`.replace("url(#tamb)", "url(#cq-tamb)"));
      s.push(`<path d="M${x - 32} 474${[...Array(8)].map((_, i) => `L${f(x - 32 + (i + .5) * 8)} ${i % 2 ? 474 : 532}`).join("")}L${x + 32} 474" stroke="${OR}" stroke-width="2.4" fill="none" opacity=".9"/>`);
      s.push(`<ellipse cx="${x}" cy="464" rx="32" ry="9" fill="#FFF4E8" stroke="${INK}" stroke-width="2.6"/><ellipse cx="${x}" cy="464" rx="22" ry="5" fill="${c}" opacity=".7"/>`);
      s.push(rondP(x, PY, 24, c, INK));
      s.push(nomP(k, x, SOL + 22, "#FFFFFF", INK, 13));
      PORTR.push({ k, x, y: PY, r: 20 }); });
    // ---- 7. la piste : un anneau de sciure, sa bordure rouge et blanche
    K.route([[INK, 42, ` opacity=".3" filter="url(#cq-flou)"`], ["#FFFFFF", 36], [ROUGE, 36, ` stroke-dasharray="14 14"`], ["#5A2A10", 28], ["#F2C87A", 26], ["#D8A450", 26, ` stroke-dasharray="2 10"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // deux projecteurs qui balaient le ciel (derrière le chapiteau)
    [[420, 0, 1], [660, 1.4, -1]].forEach(([x, b, sd]) => a.push(`<g transform="translate(${x} ${EAVE})"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="${sd * -24};${sd * 24};${sd * -24}" dur="7s" begin="${b}s" repeatCount="indefinite"/>`)}<path d="M-6 0L6 0L60 -300L-60 -300Z" fill="#FFF6C8" opacity=".14"/></g></g>`));
    // le drapeau du chapiteau
    a.push(`<path d="M540 ${PK - 36}L578 ${PK - 30}L540 ${PK - 22}Z" fill="${ROUGE}" stroke="${INK}" stroke-width="1.6">${an(`<animate attributeName="d" values="M540 ${PK - 36}Q560 ${PK - 40} 578 ${PK - 30}Q560 ${PK - 26} 540 ${PK - 22}Z;M540 ${PK - 36}Q558 ${PK - 30} 578 ${PK - 32}Q558 ${PK - 18} 540 ${PK - 22}Z;M540 ${PK - 36}Q560 ${PK - 40} 578 ${PK - 30}Q560 ${PK - 26} 540 ${PK - 22}Z" dur="1.4s" repeatCount="indefinite"/>`)}</path>`);
    // les chevaux de bois du manège, qui montent et descendent
    const cheval = c => `<path d="M-20 0Q-22 -14 -6 -14H10L18 -28Q24 -32 28 -26L24 -16L18 -10Q16 0 10 2V12H6V4H-10V12H-14V2Q-20 2 -20 0Z" fill="#FFF4E8" stroke="${INK}" stroke-width="2"/><path d="M14 -24Q8 -30 4 -22" stroke="${c}" stroke-width="4" fill="none"/><rect x="-6" y="-16" width="12" height="5" fill="${c}"/>`;
    [[170, "#E8303A", 0], [226, "#2E5AB8", .6], [282, "#2EA85A", 1.2]].forEach(([x, c, b]) => a.push(`<g transform="translate(${x} 456)"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 -10;0 10;0 -10" dur="2s" begin="-${b}s" repeatCount="indefinite"/>`)}<path d="M0 -40V40" stroke="${OR}" stroke-width="2.4"/>${cheval(c)}</g></g>`));
    // les ballons qui flottent au-dessus du chariot
    [["#E8303A", -24, -150, 0], ["#FFD43B", 0, -170, .5], ["#2EA0E8", 22, -148, 1], ["#9A5AE0", -8, -130, 1.5], ["#2EB85A", 14, -128, 2]].forEach(([c, u, v, b]) => a.push(`<g transform="translate(860 ${SOL})"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;${u > 0 ? 4 : -4} -6;0 0" dur="${(2.6 + b * .3).toFixed(1)}s" begin="${b}s" repeatCount="indefinite"/>`)}<path d="M0 -120Q${u / 2} ${(v - 120) / 2 + 10} ${u} ${v + 18}" stroke="#E8D8B0" stroke-width="1.4" fill="none"/><ellipse cx="${u}" cy="${v}" rx="15" ry="18" fill="${c}" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${u - 5}" cy="${v - 6}" rx="4" ry="6" fill="#FFFFFF" opacity=".5"/></g></g>`));
    // les ampoules qui clignent, en chenillard
    [...G1, ...G2].filter((_, i) => i % 2 === 0).forEach(([x, y], i) => a.push(`<circle cx="${f(x)}" cy="${f(y + 4)}" r="6.5" fill="#FFFBE0" opacity="0">${an(`<animate attributeName="opacity" values="0;.95;0;0" keyTimes="0;.15;.3;1" dur="2s" begin="${(i * .2).toFixed(1)}s" repeatCount="indefinite"/>`)}</circle>`));
    K.particules(10, "#FFE8A0", 2.4, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#cq-ciel)"/>`, "#FFB070", .04); RES.portraits = PORTR; RES.couleur = "#6E3488"; return RES;
  }

  /* =====================================================================
     Novembre 2029 · LONDRES DANS LE BROUILLARD (le temps des grands détectives, la nuit)
     Une seule scène : la lune voilée, les toits et les dômes au loin, la grande tour de l'horloge (à gauche) et le pont aux deux
     tours gothiques (à droite) ; au milieu, une rangée de maisons de briques : à leurs cinq fenêtres rondes du dernier étage, les
     pilotes (portraits) ; en bas, les portes noires, les grilles, les becs de gaz et l'enseigne à la loupe. La piste est une rue
     pavée et mouillée. Vivant : nappes de brouillard, flammes des becs de gaz, fumées, fiacre qui passe, enseigne, chat, horloge.
     ===================================================================== */
  function peindreLondres(T, Z, def) {
    const K = kit(T, def, 2911, "lo-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#0E1018", SOL = 548, NUIT = "#2A3248";
    s.push(`<linearGradient id="lo-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10162A"/><stop offset=".55" stop-color="#2E3A58"/><stop offset="1" stop-color="#7A869E"/></linearGradient>`);
    s.push(`<pattern id="lo-brique" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#6A3A32"/><path d="M0 .6H40M0 10.6H40M20 0V10M0 10V20M40 10V20" stroke="#4A2620" stroke-width="1.4"/><rect x="3" y="3" width="12" height="5" fill="#7A4A3E" opacity=".6"/></pattern>`);
    s.push(`<pattern id="lo-pave" width="34" height="22" patternUnits="userSpaceOnUse"><rect width="34" height="22" fill="#1E222E"/><rect x="2" y="2" width="14" height="8" rx="3" fill="#3A4050"/><rect x="18" y="2" width="14" height="8" rx="3" fill="#343A48"/><rect x="-6" y="13" width="14" height="8" rx="3" fill="#363C4A"/><rect x="10" y="13" width="14" height="8" rx="3" fill="#3E4454"/><rect x="26" y="13" width="14" height="8" rx="3" fill="#323846"/></pattern>`);
    s.push(`<radialGradient id="lo-fenetre" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFF2B0"/><stop offset="1" stop-color="#F2A83A"/></radialGradient>`);
    // ---- 1. la lune voilée, les étoiles pâles, le lointain
    for (let i = 0; i < 30; i++) s.push(`<circle cx="${f(r() * W)}" cy="${f(r() * 250)}" r="${f(.6 + r())}" fill="#FFFFFF" opacity="${f(.2 + r() * .4)}"/>`);
    K.halo(800, 236, 160, "#E8E4D0", .5);
    s.push(`<circle cx="800" cy="236" r="46" fill="#F4F0DC"/><circle cx="786" cy="226" r="9" fill="#E0DAC0"/><circle cx="812" cy="250" r="6" fill="#E0DAC0"/>`);
    [[680, 226, 250], [720, 256, 200], [600, 300, 360]].forEach(([x, y, w]) => s.push(`<rect x="${x}" y="${y}" width="${w}" height="12" rx="6" fill="#8A94AA" opacity=".45"/>`));
    s.push(`<path d="M-10 470V420H40V398H60V420H120V404Q150 370 180 404V420H300V430H360V400H380V430H700Q730 360 760 430H800V410H830V440H1090V470Z" fill="#3A4660"/><path d="M730 400Q745 380 760 400" stroke="#4A5670" stroke-width="2" fill="none"/>`);
    // ---- 2. le pont aux deux tours gothiques (au loin, à droite)
    { const T2 = x => s.push(`<path d="M${x - 22} 470V346L${x - 14} 330L${x - 8} 340L${x} 316L${x + 8} 340L${x + 14} 330L${x + 22} 346V470Z" fill="#4A5670"/><rect x="${x - 6}" y="360" width="12" height="20" rx="6" fill="#E8C870" opacity=".6"/>`);
      T2(862); T2(968); s.push(`<path d="M840 372H990M840 380H990" stroke="#4A5670" stroke-width="5"/><path d="M780 440Q862 400 884 440M946 440Q968 400 1060 440" stroke="#4A5670" stroke-width="5" fill="none"/><rect x="760" y="440" width="330" height="14" fill="#4A5670"/>`); }
    // ---- 3. LA TOUR DE L'HORLOGE (à gauche) : corps gothique, cadran éclairé, flèche
    { const x = 214; s.push(`<rect x="${x - 30}" y="230" width="60" height="${SOL - 230}" fill="#5A5A6A" stroke="${INK}" stroke-width="3"/>`);
      for (let u = -20; u <= 20; u += 10) s.push(`<path d="M${x + u} 300V${SOL - 10}" stroke="#3E3E4E" stroke-width="2"/>`);
      for (let y = 330; y < SOL - 20; y += 40) s.push(`<rect x="${x - 6}" y="${y}" width="12" height="18" rx="6" fill="#E8C870" opacity=".7"/>`);
      s.push(`<rect x="${x - 36}" y="226" width="72" height="80" fill="#6A6A7A" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="266" r="28" fill="#F2E8C0" stroke="#C8A040" stroke-width="4"/><circle cx="${x}" cy="266" r="22" fill="none" stroke="#8A7A50" stroke-width="1.4"/>`);
      for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; s.push(`<path d="M${f(x + Math.cos(t) * 18)} ${f(266 + Math.sin(t) * 18)}L${f(x + Math.cos(t) * 22)} ${f(266 + Math.sin(t) * 22)}" stroke="${INK}" stroke-width="1.6"/>`); }
      s.push(`<path d="M${x} 266L${x - 8} 256" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`);
      s.push(`<path d="M${x - 36} 226L${x - 26} 196H${x + 26}L${x + 36} 226Z" fill="#4A4A5A" stroke="${INK}" stroke-width="3"/><path d="M${x - 24} 196L${x} 136L${x + 24} 196Z" fill="#3A3A4A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${x} 136V118" stroke="${INK}" stroke-width="3"/>`);
      K.halo(x, 266, 70, "#FFF0B0", .45); }
    // ---- 4. LA RANGÉE DE MAISONS : toit d'ardoise et cheminées, briques, cinq fenêtres rondes (les portraits), fenêtres allumées, portes noires
    const X0 = 330, X1 = 750;
    s.push(`<path d="M${X0 - 10} 296L${X0 + 20} 262H${X1 - 20}L${X1 + 10} 296Z" fill="#2E3444" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
    [372, 504, 640, 712].forEach((x, i) => s.push(`<rect x="${x}" y="${232 - (i % 2) * 8}" width="30" height="${36 + (i % 2) * 8}" fill="url(#lo-brique)" stroke="${INK}" stroke-width="2.4"/>` + [0, 1].map(j => `<rect x="${x + 3 + j * 13}" y="${222 - (i % 2) * 8}" width="10" height="12" fill="#A85A3A" stroke="${INK}" stroke-width="1.6"/>`).join("")));
    s.push(`<rect x="${X0}" y="296" width="${X1 - X0}" height="${SOL - 296}" fill="url(#lo-brique)" stroke="${INK}" stroke-width="3"/>`);
    [470, 610].forEach(x => s.push(`<rect x="${x - 4}" y="296" width="8" height="${SOL - 296}" fill="#E8DCC8" stroke="${INK}" stroke-width="1.4"/>`));   // les pilastres entre les maisons
    s.push(`<rect x="${X0 - 6}" y="384" width="${X1 - X0 + 12}" height="8" fill="#E8DCC8" stroke="${INK}" stroke-width="1.6"/><rect x="${X0 - 6}" y="464" width="${X1 - X0 + 12}" height="8" fill="#E8DCC8" stroke="${INK}" stroke-width="1.6"/>`);
    // l'étage du milieu : les fenêtres à guillotine (certaines allumées)
    [372, 430, 510, 570, 650, 708].forEach((x, i) => s.push(`<rect x="${x - 16}" y="400" width="32" height="54" fill="${i % 3 === 1 ? "#2A3044" : "url(#lo-fenetre)"}" stroke="#E8DCC8" stroke-width="4"/><path d="M${x - 16} 427H${x + 16}M${x} 400V454" stroke="#E8DCC8" stroke-width="2.4"/>`));
    // le rez-de-chaussée : portes noires et leur imposte, marches, grilles
    [400, 540, 680].forEach(x => s.push(`<path d="M${x - 20} ${SOL - 6}V494Q${x} 474 ${x + 20} 494V${SOL - 6}Z" fill="#14161E" stroke="#E8DCC8" stroke-width="3"/><path d="M${x - 16} 492Q${x} 478 ${x + 16} 492Z" fill="url(#lo-fenetre)"/><circle cx="${x + 10}" cy="520" r="2.4" fill="#E8C870"/><rect x="${x - 26}" y="${SOL - 8}" width="52" height="8" fill="#C8BCA8" stroke="${INK}" stroke-width="1.4"/>`));
    { let d = ""; for (let x = X0 - 20; x < X1 + 20; x += 9) if (Math.abs(x - 400) > 30 && Math.abs(x - 540) > 30 && Math.abs(x - 680) > 30) d += `M${x} ${SOL}V${SOL - 22}`; s.push(`<path d="${d}" stroke="${INK}" stroke-width="2.4"/><path d="M${X0 - 20} ${SOL - 18}H${X1 + 20}" stroke="${INK}" stroke-width="2"/>`); }
    // les cinq fenêtres rondes du dernier étage : un pilote à chacune (son portrait), son nom sur la plaque de cuivre
    const PORTR = [], PY = 340;
    COULEURS_5.forEach((c, k) => { const x = RANG[k];
      s.push(`<circle cx="${x}" cy="${PY}" r="33" fill="#E8DCC8" stroke="${INK}" stroke-width="2.4"/><circle cx="${x}" cy="${PY}" r="29" fill="url(#lo-fenetre)"/>`);
      s.push(rondP(x, PY, 25, c, INK));
      PORTR.push({ k, x, y: PY, r: 21 }); });
    // ---- 5. la rue pavée (mouillée), le trottoir, les becs de gaz
    s.push(`<rect x="-10" y="${SOL}" width="${W + 20}" height="${H - SOL + 10}" fill="url(#lo-pave)"/><rect x="-10" y="${SOL}" width="${W + 20}" height="10" fill="#5A6070" stroke="${INK}" stroke-width="1.6"/>`);
    COULEURS_5.forEach((c, k) => s.push(`<rect x="${RANG[k] - 30}" y="366" width="60" height="15" rx="2" fill="#C8A040" stroke="#5A4010" stroke-width="1.4"/>`, nomP(k, RANG[k], 378, "#2A1A08", "", 12)));
    const LAMPES = [[292, SOL], [792, SOL]];
    LAMPES.forEach(([x, y]) => { s.push(`<path d="M${x} ${y}V${y - 112}" stroke="#1A1E28" stroke-width="6"/><path d="M${x - 10} ${y}H${x + 10}L${x + 6} ${y - 14}H${x - 6}Z" fill="#1A1E28"/><path d="M${x - 12} ${y - 112}H${x + 12}L${x + 8} ${y - 140}H${x - 8}Z" fill="#FFE8A0" stroke="#1A1E28" stroke-width="3"/><path d="M${x - 14} ${y - 140}H${x + 14}L${x} ${y - 154}Z" fill="#1A1E28"/>`);
      K.halo(x, y - 126, 90, "#FFD880", .55); s.push(`<path d="M${x} ${y + 14}V${y + 120}" stroke="#FFD880" stroke-width="10" opacity=".2" stroke-dasharray="14 8"/>`); });
    // ---- 6. la piste : la rue pavée et mouillée (bordure de granit, pavés, reflets)
    K.route([[INK, 40, ` opacity=".35" filter="url(#lo-flou)"`], ["#8A90A0", 34], ["#3A4050", 28], ["#565C6C", 28, ` stroke-dasharray="6 4"`], ["#A8B4C8", 2, ` stroke-dasharray="12 18" opacity=".7"`]]);
    K.depart();
    // le brouillard du bas, fixe, par-dessus tout
    s.push(`<linearGradient id="lo-brume" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8B4C8" stop-opacity="0"/><stop offset="1" stop-color="#A8B4C8" stop-opacity=".35"/></linearGradient><rect y="420" width="${W}" height="${H - 420}" fill="url(#lo-brume)"/>`);
    // ---- LA COUCHE VIVANTE
    // les nappes de brouillard qui dérivent
    [[100, 470, 420, 60, 0], [600, 520, 460, 70, 1], [300, 250, 380, 50, 2]].forEach(([x, y, w, d, q]) => a.push(`<g opacity=".22">${an(`<animateTransform attributeName="transform" type="translate" values="0 0;${q % 2 ? -120 : 120} 0;0 0" dur="${d}s" repeatCount="indefinite"/>`)}<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="26" fill="#C8D0DE"/><ellipse cx="${x + w * .3}" cy="${y - 14}" rx="${w / 3}" ry="20" fill="#C8D0DE"/></g>`));
    // les flammes des becs de gaz qui vacillent
    LAMPES.forEach(([x, y], i) => a.push(`<ellipse cx="${x}" cy="${y - 124}" rx="5" ry="9" fill="#FFFBE0">${an(`<animate attributeName="ry" values="9;6;10;8;9" dur="${(1.1 + i * .3).toFixed(1)}s" repeatCount="indefinite"/>`)}</ellipse>`));
    // les fumées des cheminées
    [[387, 222], [519, 214], [655, 222]].forEach(([x, y], i) => a.push(`<circle cx="${x}" cy="${y}" r="8" fill="#9AA4B8" opacity="0">${an(`<animate attributeName="cy" values="${y};${y - 80}" dur="4s" begin="${(i * 1.3).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="r" values="6;20" dur="4s" begin="${(i * 1.3).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.6;0" dur="4s" begin="${(i * 1.3).toFixed(1)}s" repeatCount="indefinite"/>`)}</circle>`));
    // la grande aiguille de l'horloge qui tourne (lentement)
    a.push(`<g transform="translate(214 266)"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="0;360" dur="60s" repeatCount="indefinite"/>`)}<path d="M0 0V-17" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/></g><circle r="2.4" fill="${INK}"/></g>`);
    // l'enseigne à la loupe, qui se balance au coin de la dernière maison
    a.push(`<path d="M752 402H800" stroke="${INK}" stroke-width="4"/><g transform="translate(792 402)"><g>${an(`<animateTransform attributeName="transform" type="rotate" values="-8;8;-8" dur="3s" repeatCount="indefinite"/>`)}<path d="M-10 0V8M10 0V8" stroke="${INK}" stroke-width="1.6"/><rect x="-22" y="8" width="44" height="44" rx="4" fill="#2A3A5A" stroke="#C8A040" stroke-width="2.4"/><circle cx="-3" cy="26" r="10" fill="#BFE4FF" stroke="#C8A040" stroke-width="3"/><path d="M4 33L14 44" stroke="#C8A040" stroke-width="4" stroke-linecap="round"/></g></g>`);
    // le chat sur le toit, sa queue
    a.push(`<g transform="translate(590 262)"><path d="M-10 0Q-12 -12 -4 -14L-2 -22L2 -16H6L10 -22L10 -12Q14 -6 10 0Z" fill="${INK}"/><circle cx="1" cy="-15" r=".1" fill="#FFE45A"/><path d="M-1 -16h2M5 -16h2" stroke="#FFE45A" stroke-width="1.6"/><g transform="translate(-10 -2)"><path d="M0 0Q-12 -2 -14 -14" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round">${an(`<animate attributeName="d" values="M0 0Q-12 -2 -14 -14;M0 0Q-14 2 -18 -6;M0 0Q-12 -2 -14 -14" dur="2.4s" repeatCount="indefinite"/>`)}</path></g></g>`);
    // le fiacre qui passe dans la rue (le cheval, la caisse, la grande roue)
    a.push(`<g transform="translate(1180 ${SOL + 64})"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;-1400 0" dur="26s" repeatCount="indefinite"/>`)}<g fill="${INK}"><path d="M-70 -30Q-74 -46 -58 -48H-34L-28 -60Q-24 -66 -18 -62L-20 -50Q-18 -40 -26 -34V-10H-30V-30H-56V-10H-60V-28Z"/><path d="M-24 -40H20" stroke="${INK}" stroke-width="3"/><path d="M0 -70H50V-24H0Z"/><path d="M-4 -72H54L48 -80H2Z"/></g><rect x="8" y="-62" width="16" height="18" fill="#E8C870" opacity=".8"/>` +
      `<g transform="translate(34 -18)"><circle r="17" fill="none" stroke="${INK}" stroke-width="3"/><g>${an(`<animateTransform attributeName="transform" type="rotate" values="0;-360" dur="2s" repeatCount="indefinite"/>`)}<path d="M-17 0H17M0 -17V17M-12 -12L12 12M12 -12L-12 12" stroke="${INK}" stroke-width="1.6"/></g></g></g></g>`);
    K.particules(8, "#E8ECF4", 2.2, "derive");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#lo-ciel)"/>`, "#3A4A6A", .06); RES.portraits = PORTR; RES.couleur = NUIT; return RES;
  }

  /* =====================================================================
     Décembre 2029 · LE ROYAUME DES DRAGONS ET DU MUR DE GLACE (série médiévale fantastique, une nuit d'hiver)
     Une seule scène : l'immense mur de glace qui barre l'horizon (feux de garde au sommet), la forêt noire à son pied, la lune ;
     au milieu, le château de pierre sous la neige : cinq grandes bannières pendent à ses remparts, le médaillon de chacune est un
     pilote (portrait) ; un dragon veille sur la tour de droite, un autre traverse le ciel. La piste est une route enneigée.
     Vivant : le dragon qui vole, le feu du dragon perché, les braseros, les feux du mur, la neige qui tombe.
     ===================================================================== */
  function peindreDragons(T, Z, def) {
    const K = kit(T, def, 2912, "dg-"), { s, a, r, f, W, H } = K, an = x => K.anime ? x : "", INK = "#06080E", SOL = 548, PIERRE = "url(#dg-pierre)";
    s.push(`<linearGradient id="dg-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050816"/><stop offset=".5" stop-color="#14223C"/><stop offset="1" stop-color="#2E4A6A"/></linearGradient>`);
    s.push(`<linearGradient id="dg-glace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2FAFF"/><stop offset=".35" stop-color="#A8D4F2"/><stop offset="1" stop-color="#3E6E9E"/></linearGradient>`);
    s.push(`<pattern id="dg-pierre" width="44" height="24" patternUnits="userSpaceOnUse"><rect width="44" height="24" fill="#3E4656"/><rect x="2" y="2" width="18" height="9" fill="#4A5262"/><rect x="24" y="2" width="18" height="9" fill="#444C5C"/><rect x="-9" y="14" width="18" height="9" fill="#485060"/><rect x="13" y="14" width="18" height="9" fill="#525A6A"/><rect x="35" y="14" width="18" height="9" fill="#444C5C"/></pattern>`);
    s.push(`<linearGradient id="dg-neige" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF4FF"/><stop offset="1" stop-color="#A8BCD8"/></linearGradient>`);
    // ---- 1. les étoiles, la lune
    for (let i = 0; i < 60; i++) s.push(`<circle cx="${f(r() * W)}" cy="${f(r() * 200)}" r="${f(.6 + r() * 1.3)}" fill="#FFFFFF" opacity="${f(.3 + r() * .6)}"/>`);
    K.halo(300, 150, 110, "#C8DCFF", .45); s.push(`<circle cx="300" cy="150" r="34" fill="#E8F0FF"/><circle cx="314" cy="142" r="30" fill="#14223C" opacity=".85"/>`);
    // ---- 2. LE MUR DE GLACE : une falaise de glace d'un bord à l'autre, ses facettes, ses fissures, son chemin de ronde
    K.halo(540, 210, 520, "#BFE4FF", .25);
    { let d = "M-10 214"; for (let x = 0; x <= W + 20; x += 40) d += `L${x} ${f(206 + r() * 14)}`; s.push(`<path d="${d}V440H-10Z" fill="url(#dg-glace)"/>`);
      for (let x = 10; x < W; x += 26 + r() * 20) s.push(`<path d="M${f(x)} ${f(216 + r() * 10)}L${f(x + (r() - .5) * 20)} 440" stroke="${r() < .5 ? "#FFFFFF" : "#5A8AB8"}" stroke-width="${f(2 + r() * 4)}" opacity="${f(.25 + r() * .3)}"/>`);
      [[150, 250], [420, 240], [700, 260], [930, 236]].forEach(([x, y]) => s.push(`<path d="M${x} ${y}l12 30l-10 22l14 34" stroke="#2E5A8A" stroke-width="2.4" fill="none" opacity=".6"/>`));
      s.push(`<path d="M-10 212H1090" stroke="#FFFFFF" stroke-width="3" opacity=".8"/>`); }
    // ---- 3. la forêt noire au pied du mur, puis la neige
    { let d = "M-10 460"; for (let x = -10; x < W + 20; x += 18) { const h = 30 + r() * 40; d += `L${f(x + 9)} ${f(452 - h)}L${f(x + 18)} 460`; } s.push(`<path d="${d}V480H-10Z" fill="#0E1824"/>`); }
    s.push(`<path d="M-10 478Q300 456 540 470T1090 466V${H + 10}H-10Z" fill="url(#dg-neige)"/>`);
    // ---- 4. LE CHÂTEAU : rempart, deux tours, donjon, créneaux enneigés, porte et herse
    const X0 = 330, X1 = 750, RP = 322;
    s.push(`<rect x="${X0}" y="${RP}" width="${X1 - X0}" height="${SOL - RP}" fill="${PIERRE}" stroke="${INK}" stroke-width="3"/>`);
    s.push(`<rect x="470" y="244" width="140" height="${RP - 244}" fill="${PIERRE}" stroke="${INK}" stroke-width="3"/>`);
    for (let x = 470; x < 610; x += 28) s.push(`<rect x="${x + 2}" y="228" width="18" height="18" fill="${PIERRE}" stroke="${INK}" stroke-width="2"/><rect x="${x + 2}" y="226" width="18" height="5" rx="2" fill="#F4F8FF"/>`);
    s.push(`<rect x="530" y="266" width="20" height="30" rx="10" fill="#FFB04A"/>`);
    for (let x = X0; x < X1; x += 30) s.push(`<rect x="${x + 3}" y="${RP - 18}" width="20" height="18" fill="${PIERRE}" stroke="${INK}" stroke-width="2"/><rect x="${x + 3}" y="${RP - 20}" width="20" height="5" rx="2" fill="#F4F8FF"/>`);
    [[300, 236], [780, 236]].forEach(([x, y]) => { s.push(`<rect x="${x - 38}" y="${y}" width="76" height="${SOL - y}" fill="${PIERRE}" stroke="${INK}" stroke-width="3"/>`);
      for (let u = -38; u < 38; u += 19) s.push(`<rect x="${x + u + 2}" y="${y - 20}" width="13" height="20" fill="${PIERRE}" stroke="${INK}" stroke-width="2"/><rect x="${x + u + 2}" y="${y - 22}" width="13" height="5" rx="2" fill="#F4F8FF"/>`);
      [y + 50, y + 130].forEach(v => s.push(`<rect x="${x - 6}" y="${v}" width="12" height="26" rx="6" fill="#FFB04A"/>`)); });
    s.push(`<path d="M512 ${SOL}V500Q540 474 568 500V${SOL}Z" fill="#14100C" stroke="${INK}" stroke-width="3"/><path d="M518 ${SOL}V500M530 ${SOL}V486M542 ${SOL}V482M554 ${SOL}V488M566 ${SOL}V500M514 508H566M514 524H566" stroke="#5A5040" stroke-width="2.4"/>`);
    // ---- 5. LES CINQ BANNIÈRES : à la couleur de chaque pilote (assombrie), queue d'aronde, médaillon = portrait, nom brodé
    const PORTR = [], PY = 384;
    COULEURS_5.forEach((c, k) => { const x = RANG[k], fonce = mixHex(c, "#000000", .35);
      s.push(`<rect x="${x - 29}" y="${RP - 4}" width="58" height="8" rx="3" fill="#2A2018" stroke="${INK}" stroke-width="1.6"/>`);
      s.push(`<path d="M${x - 26} ${RP + 4}H${x + 26}V470L${x} 452L${x - 26} 470Z" fill="${fonce}" stroke="${INK}" stroke-width="2.4"/><path d="M${x - 20} ${RP + 4}V462M${x + 20} ${RP + 4}V462" stroke="#E8C870" stroke-width="2" opacity=".8"/>`);
      s.push(rondP(x, PY, 24, c, INK));
      s.push(nomP(k, x, 438, "#FFF4D8", INK, 12));
      PORTR.push({ k, x, y: PY, r: 20 }); });
    // ---- 6. le dragon perché sur la tour de droite (il veille, ailes repliées) ; son feu vit dans la couche vivante
    { const x = 790, y = 216; s.push(`<g transform="translate(${x} ${y})"><path d="M-40 0Q-46 -40 -10 -54Q20 -60 34 -40Q44 -20 36 0Z" fill="#1E3A2A" stroke="${INK}" stroke-width="2.6"/>` +
      `<path d="M-30 -30Q-70 -90 -20 -110Q-4 -80 -6 -50Z" fill="#2A4A36" stroke="${INK}" stroke-width="2.4"/><path d="M-30 -36L-24 -96M-20 -40L-12 -100" stroke="#4A7A5A" stroke-width="2"/>` +
      `<path d="M20 -44Q30 -80 52 -92Q62 -96 66 -88L60 -82Q46 -74 38 -40Z" fill="#1E3A2A" stroke="${INK}" stroke-width="2.4"/>` +
      `<path d="M50 -94Q60 -104 76 -100L84 -94L74 -88L60 -86Z" fill="#1E3A2A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M58 -100L52 -114M64 -101L62 -116" stroke="#C8B890" stroke-width="3" stroke-linecap="round"/><circle cx="66" cy="-96" r="2.4" fill="#FFB04A"/>` +
      `<path d="M-38 -6Q-70 0 -72 20Q-70 36 -52 40" stroke="#1E3A2A" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-52 40L-40 34L-46 48Z" fill="#1E3A2A"/>` +
      `<path d="M-6 -50Q10 -44 24 -48M-12 -36Q8 -30 28 -34M-14 -20Q8 -14 30 -18" stroke="#C88A3A" stroke-width="2" fill="none" opacity=".7"/><path d="M-30 0V10M-14 0V12M14 0V12M30 0V10" stroke="#C8B890" stroke-width="3" stroke-linecap="round"/></g>`); }
    // ---- 7. les sapins enneigés, les braseros au pied des tours
    const sapin = (x, h) => { s.push(`<path d="M${x - 4} ${SOL + 4}V${SOL - 10}H${x + 4}V${SOL + 4}Z" fill="#3A2A1A"/>`); for (let i = 0; i < 3; i++) { const w = h * (.5 - i * .12), y = SOL - 8 - i * h * .26; s.push(`<path d="M${f(x - w)} ${f(y)}L${x} ${f(y - h * .42)}L${f(x + w)} ${f(y)}Z" fill="#14402E" stroke="#0A2018" stroke-width="2"/><path d="M${f(x - w * .7)} ${f(y - h * .08)}L${x} ${f(y - h * .4)}L${f(x + w * .7)} ${f(y - h * .08)}Q${x} ${f(y - h * .16)} ${f(x - w * .7)} ${f(y - h * .08)}Z" fill="#F4F8FF"/>`); } };
    sapin(180, 120); sapin(236, 80); sapin(890, 110); sapin(940, 76);
    const BRAS = [[396, SOL], [684, SOL]].map(([x]) => [x === 396 ? 252 : 830, SOL]);
    BRAS.forEach(([x, y]) => { s.push(`<path d="M${x - 8} ${y}L${x - 4} ${y - 30}H${x + 4}L${x + 8} ${y}Z" fill="#2A2420"/><path d="M${x - 16} ${y - 30}H${x + 16}L${x + 10} ${y - 42}H${x - 10}Z" fill="#4A3A2A" stroke="${INK}" stroke-width="2"/>`); K.halo(x, y - 50, 70, "#FF9A3A", .55); });
    // ---- 8. la piste : une route enneigée bordée de pierres sombres, ornières claires
    K.route([[INK, 40, ` opacity=".35" filter="url(#dg-flou)"`], ["#2A3040", 34], ["#E8F0FA", 28], ["#C8D6E8", 28, ` stroke-dasharray="3 9"`], ["#9AAAC4", 2, ` stroke-dasharray="14 10" opacity=".7"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // les feux de garde au sommet du mur
    [[120, 210], [470, 208], [880, 210]].forEach(([x, y], i) => a.push(`<circle cx="${x}" cy="${y - 4}" r="4" fill="#FFB04A">${an(`<animate attributeName="opacity" values="1;.4;1;.7;1" dur="${(1.2 + i * .3).toFixed(1)}s" repeatCount="indefinite"/>`)}</circle>`));
    // le feu du dragon perché (il crache par moments, vers le ciel)
    a.push(`<path d="M876 -90Q910 -110 950 -96Q916 -86 900 -76Q920 -68 940 -60Q900 -60 876 -84Z" transform="translate(0 212)" fill="#FF8A2A" opacity="0">${an(`<animate attributeName="opacity" values="0;0;.95;.8;0" keyTimes="0;.6;.66;.85;1" dur="5s" repeatCount="indefinite"/>`)}</path>`);
    a.push(`<path d="M876 -88Q900 -100 924 -94Q904 -86 896 -80Q908 -74 920 -68Q896 -68 876 -84Z" transform="translate(0 212)" fill="#FFE8A0" opacity="0">${an(`<animate attributeName="opacity" values="0;0;1;.8;0" keyTimes="0;.6;.66;.85;1" dur="5s" repeatCount="indefinite"/>`)}</path>`);
    // le dragon qui traverse le ciel devant le mur, en battant des ailes
    a.push(`<g transform="translate(1180 160)"><g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;-700 50;-1400 0" dur="22s" repeatCount="indefinite"/>`)}<g transform="scale(.9)">` +
      `<path d="M-40 0Q-10 -8 20 -2Q34 0 44 -6L52 -4L46 2Q30 10 0 8Q-24 6 -60 14Q-40 6 -40 0Z" fill="#14281E" stroke="#3A6A4A" stroke-width="1.4"/><path d="M44 -6L50 -14L52 -6Z" fill="#14281E"/>` +
      `<path fill="#1E3A2A" stroke="#3A6A4A" stroke-width="1.4" d="M-6 -2L-30 -50L-14 -36L-6 -56L4 -34L14 -44L10 -2Z">${an(`<animate attributeName="d" values="M-6 -2L-30 -50L-14 -36L-6 -56L4 -34L14 -44L10 -2Z;M-6 -2L-34 20L-16 16L-8 30L2 14L14 20L10 -2Z;M-6 -2L-30 -50L-14 -36L-6 -56L4 -34L14 -44L10 -2Z" dur="1.1s" repeatCount="indefinite"/>`)}</path></g></g></g>`);
    // les braseros
    BRAS.forEach(([x, y], i) => [["#FF6A1A", 16, 0], ["#FFD45A", 9, .2]].forEach(([c, h, b]) => a.push(`<path fill="${c}" d="M${x - h * .7} ${y - 42}Q${x} ${y - 42 - h * 2.2} ${x + h * .7} ${y - 42}Z">${an(`<animate attributeName="d" values="M${x - h * .7} ${y - 42}Q${x} ${y - 42 - h * 2.2} ${x + h * .7} ${y - 42}Z;M${x - h * .7} ${y - 42}Q${x - h * .5} ${y - 42 - h * 2.6} ${x + h * .7} ${y - 42}Z;M${x - h * .7} ${y - 42}Q${x} ${y - 42 - h * 2.2} ${x + h * .7} ${y - 42}Z" dur="${(.8 + i * .2).toFixed(1)}s" begin="${b}s" repeatCount="indefinite"/>`)}</path>`)));
    // la lumière des fenêtres du donjon qui vacille
    a.push(`<rect x="530" y="266" width="20" height="30" rx="10" fill="#FFE8A0" opacity="0">${an(`<animate attributeName="opacity" values="0;.6;0;.3;0" dur="3s" repeatCount="indefinite"/>`)}</rect>`);
    K.particules(18, "#FFFFFF", 2.6, "tombe");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#dg-ciel)"/>`, "", 0); RES.portraits = PORTR; RES.couleur = "#14223C"; return RES;
  }

  /* =====================================================================
     LE CALENDRIER 2029 : un univers par mois (id = clé du circuit ET du dessin).
     Les tracés sont propres à chaque carte (1 point = 3 unités de la carte ; plan de 360 × 240).
     ===================================================================== */
  /** un ovale de stade (rectangle aux coins arrondis de rayon R), en points du plan */
  function ovale(x0, y0, x1, y1, R) { const P = [], coin = (cx, cy, t0) => { for (let i = 0; i <= 6; i++) { const t = t0 + i / 6 * PI / 2; P.push([Math.round(cx + Math.cos(t) * R), Math.round(cy + Math.sin(t) * R)]); } };
    coin(x0 + R, y1 - R, PI / 2); coin(x0 + R, y0 + R, PI); coin(x1 - R, y0 + R, PI * 1.5); coin(x1 - R, y1 - R, 0); return P; }
  const CAL_2029 = [
    { mois: 1, id: "cubes29", nom: "Le monde en cubes", drap: "🧱", txt: "Soleil carré, arbres en blocs et cascade : la piste de gravier serpente au pied du rempart, cinq pilotes aux fenêtres.",
      pts: polyg([[40, 206], [320, 206], [320, 130], [290, 130], [290, 90], [320, 90], [320, 44], [230, 44], [230, 70], [130, 70], [130, 44], [40, 44]], 8), peindre: peindreCubes },
    { mois: 2, id: "jouets29", nom: "La chambre des jouets", drap: "🧸", txt: "Dès qu'on a le dos tourné, les jouets s'animent : cinq boîtes à surprise s'ouvrent au milieu du circuit orange.",
      pts: polyg([[40, 204], [320, 204], [326, 140], [300, 60], [230, 40], [180, 70], [130, 40], [60, 60], [34, 140]], 26), peindre: peindreJouets },
    { mois: 3, id: "labyrinthe29", nom: "Le labyrinthe des fantômes gloutons", drap: "🐡", txt: "Néons bleus et pastilles : un poisson-boule glouton croque tout le labyrinthe, cinq fantômes attendent dans leur maison.",
      pts: polyg([[40, 206], [320, 206], [320, 130], [276, 130], [276, 40], [196, 40], [196, 80], [164, 80], [164, 40], [84, 40], [84, 130], [40, 130]], 10), peindre: peindreLabyrinthe },
    { mois: 4, id: "savane29", nom: "La savane du roi", drap: "🦁", txt: "Soleil couchant sur la savane : girafes, éléphants et acacias ; le lion rugit du haut du grand rocher.",
      pts: polyg([[36, 206], [180, 214], [324, 206], [326, 140], [300, 70], [230, 50], [180, 80], [120, 46], [50, 70], [34, 140]], 22), peindre: peindreSavane },
    { mois: 5, id: "olympie29", nom: "Les Jeux olympiques de la Grèce antique", drap: "🏛️", txt: "Le stade d'Olympie au pied du temple : la flamme sacrée brûle, cinq couronnes de laurier attendent les vainqueurs.",
      pts: polyg(ovale(40, 50, 320, 206, 64), 6), peindre: peindreOlympie },
    { mois: 6, id: "herisson29", nom: "Le hérisson supersonique", drap: "🦔", txt: "Canyon au soleil couchant, boucle de roche et cactus : un hérisson violet file à toute allure, cinq cristaux géants.",
      pts: polyg([[36, 200], [110, 214], [250, 214], [326, 196], [330, 130], [300, 64], [250, 40], [200, 80], [160, 40], [100, 44], [48, 80], [34, 140]], 24), peindre: peindreHerisson },
    { mois: 7, id: "lune29", nom: "Le premier pas sur la Lune", drap: "🌕", txt: "Le module lunaire s'est posé, la Terre se lève, le drapeau Versus est planté : cinq astronautes font leurs premiers pas.",
      pts: polyg([[40, 204], [320, 204], [326, 130], [290, 56], [200, 40], [150, 80], [90, 50], [36, 120]], 26), peindre: peindreLune },
    { mois: 8, id: "ocean29", nom: "Les profondeurs de l'océan", drap: "🐠", txt: "Coraux, tortue et méduses sous les rayons du soleil : cinq coquillages géants s'ouvrent sur leurs perles.",
      pts: polyg([[36, 200], [130, 214], [250, 206], [326, 180], [320, 100], [260, 40], [170, 56], [100, 36], [40, 80]], 24), peindre: peindreOcean },
    { mois: 9, id: "disco29", nom: "La piste de disco des années 70", drap: "🪩", txt: "Boule à facettes et piste qui s'allume : cinq disques d'or au mur, et tout le monde danse jusqu'au matin.",
      pts: polyg([[36, 206], [324, 206], [324, 120], [280, 60], [200, 40], [160, 40], [80, 60], [36, 120]], 30), peindre: peindreDisco },
    { mois: 10, id: "cirque29", nom: "La fête foraine et le cirque", drap: "🎪", txt: "Le grand chapiteau, le manège et les guirlandes : cinq tambours de cirque attendent les artistes du soir.",
      pts: polyg([[40, 204], [180, 214], [320, 204], [326, 130], [296, 56], [220, 36], [140, 36], [64, 56], [34, 130]], 28), peindre: peindreCirque },
    { mois: 11, id: "londres29", nom: "Londres dans le brouillard", drap: "🔍", txt: "Nuit de brouillard, becs de gaz et pavés mouillés : un fiacre passe, cinq fenêtres rondes guettent l'enquête.",
      pts: polyg([[36, 206], [324, 206], [324, 130], [290, 50], [200, 36], [160, 70], [120, 36], [56, 56], [36, 130]], 22), peindre: peindreLondres },
    { mois: 12, id: "dragons29", nom: "Le royaume des dragons et du mur de glace", drap: "🐉", txt: "Au pied du grand mur de glace, le château sous la neige : un dragon veille, cinq bannières flottent pour les pilotes.",
      pts: polyg([[36, 206], [324, 206], [326, 140], [300, 70], [240, 40], [120, 40], [60, 70], [34, 140]], 26), peindre: peindreDragons }
  ];
  const MOIS_2029 = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  CAL_2029.forEach(c => window.Piste.atelier.ajouter(c.id, { pts: c.pts, decor: "parc", heure: "jour", peint: c.id, an: 2029, reperes: [] }, c.peindre));
  /** les 12 mois de 2029 : { mois, nom du mois, id, nom, drapeau, phrase } */
  window.CARTES_2029 = MOIS_2029.map((m, i) => Object.assign({ mois: i + 1, moisNom: m }, (({ id, nom, drap, txt }) => ({ id, nom, drap, txt }))(CAL_2029.find(c => c.mois === i + 1) || {})));

  /* =====================================================================
     🎭 LES ACCESSOIRES DE TÊTE 2029 (un par univers, même clé que la carte) : dans le repère 40 × 40 de la tête dessinée (js/5-plateau.js › svgTete),
     même format que ACCESSOIRES_TETE : f(c = couleur du pilote) → { fond?, cache?, dessus }. Même rangement qu'en 2028 (js/cartes-2028.js) :
     ce qui colle au visage (reste) et la COIFFE (parts), chacune avec son point d'appui a (le bas de la coiffe, sur la tête) et son agrandissement s.
     Tout reste dans le cercle de la tête (rayon 20 autour de 20,20) ; rien ne cache les yeux ni la bouche ; rien d'animé.
     Sur les portraits des cartes et sur les pastilles de la course, l'aperçu dessine la coiffe EN GRAND (window.COIFFE_2029, posée par poserCoiffes28).
     ===================================================================== */
  const MIROIR = x => `<g transform="matrix(-1 0 0 1 40 0)">${x}</g>`;
  /** une étoile à 5 branches en coordonnées absolues (centre cx, cy) */
  const etoileA = (cx, cy, R, q) => { let d = ""; for (let i = 0; i < 10; i++) { const t = -PI / 2 + i * PI / 5, l = i % 2 ? R * q : R; d += (i ? "L" : "M") + (cx + Math.cos(t) * l).toFixed(2) + " " + (cy + Math.sin(t) * l).toFixed(2); } return d + "Z"; };
  /** la crinière (fond, derrière la tête) : une couronne de mèches en pointe */
  const criniere = (R1, R2, n, c) => { let d = ""; for (let i = 0; i < n * 2; i++) { const t = -PI / 2 + i * PI / n, l = i % 2 ? R2 : R1; d += (i ? "L" : "M") + (20 + Math.cos(t) * l).toFixed(2) + " " + (20 + Math.sin(t) * l).toFixed(2); } return `<path d="${d}Z" fill="${c}"/>`; };
  /** une branche de laurier (côté gauche) le long d'un arc de centre 20, 13.6 et de rayon 9.2 : la tige et ses feuilles, alternées dehors / dedans */
  const laurier = () => { let d = "", tige = ""; for (let i = 0; i < 6; i++) { const u = PI + .2 + i * .22, R = 9.2, px = 20 + Math.cos(u) * R, py = 13.6 + Math.sin(u) * R,
      tx = -Math.sin(u), ty = Math.cos(u), cote = i % 2 ? .55 : -.25, nx = Math.cos(u) * cote, ny = Math.sin(u) * cote,
      bx = px + tx * 3 + nx * 3.4, by = py + ty * 3 + ny * 3.4, mx = (px + bx) / 2, my = (py + by) / 2, ex = (by - py) * .32, ey = -(bx - px) * .32;
      d += `M${px.toFixed(2)} ${py.toFixed(2)}Q${(mx + ex).toFixed(2)} ${(my + ey).toFixed(2)} ${bx.toFixed(2)} ${by.toFixed(2)}Q${(mx - ex).toFixed(2)} ${(my - ey).toFixed(2)} ${px.toFixed(2)} ${py.toFixed(2)}Z`;
      tige += (i ? "L" : "M") + px.toFixed(2) + " " + py.toFixed(2); }
    return `<path d="${tige}" fill="none" stroke="#7A6A1A" stroke-width=".55"/><path d="${d}" fill="#8AB83A" stroke="#3A5A10" stroke-width=".35" stroke-linejoin="round"/>`; };
  const ACC = {
    // janvier · le bloc d'herbe posé sur la tête (un cube : dessus d'herbe, côtés de terre)
    cubes29: { nom: "le bloc d'herbe", parts: [{ a: [20, 13.4], s: 1.9, d: () => '<path d="M12.4 4.6L20 8.4V13.4L12.4 9.6Z" fill="#8A5A34" stroke="#2A1A08" stroke-width=".5" stroke-linejoin="round"/>' +
      '<path d="M20 8.4L27.6 4.6V9.6L20 13.4Z" fill="#6E4426" stroke="#2A1A08" stroke-width=".5" stroke-linejoin="round"/>' +
      '<path d="M12.4 4.6L20 8.4V10.4L18.6 9.7V10.9L16.4 9.8V10.4L14.2 9.3V9.9L12.4 9Z" fill="#4EAE36"/><path d="M20 8.4L27.6 4.6V6.6L26 7.4V8.4L24 8.6V9.4L21.8 9.7V10.6L20 10.4Z" fill="#3E9A30"/>' +
      '<path d="M20 .8L27.6 4.6L20 8.4L12.4 4.6Z" fill="#62CF46" stroke="#1E5A14" stroke-width=".5" stroke-linejoin="round"/><path d="M15.2 4.2L16.6 3.5L18 4.2L16.6 4.9ZM21.8 2.6L23.2 1.9L24.6 2.6L23.2 3.3Z" fill="#8AE86A"/>' +
      '<rect x="14" y="10.6" width="1.4" height="1.4" fill="#5E3A20"/><rect x="16.8" y="11.6" width="1.4" height="1.4" fill="#A87448"/><rect x="23.4" y="10.8" width="1.4" height="1.4" fill="#4E3018"/><rect x="25.6" y="8.6" width="1.4" height="1.4" fill="#8A5A34"/>' }] },
    // février · la casquette à hélice (à la couleur du pilote, quartiers jaunes, petite hélice rouge et bleue)
    jouets29: { nom: "la casquette à hélice", cache: true, parts: [{ a: [20, 14], s: 1.95, d: c => '<path d="M10.8 13C10.6 6.4 14.6 3.6 20 3.6S29.4 6.4 29.2 13Z" fill="' + c + '" stroke="rgba(0,0,0,.5)" stroke-width=".5"/>' +
      '<path d="M15.6 4.8Q17.8 3.6 20 3.6Q22.2 3.6 24.4 4.8Q25.8 8.4 25.4 12.6Q20 11.8 14.6 12.6Q14.2 8.4 15.6 4.8Z" fill="#FFD43B" stroke="rgba(0,0,0,.35)" stroke-width=".4"/>' +
      '<path d="M18.4 3.8Q17.8 8 18.2 12.2M21.6 3.8Q22.2 8 21.8 12.2" stroke="#E8304A" stroke-width="1.1" fill="none"/>' +
      '<path d="M12.6 12.8Q20 10.8 27.4 12.8L28 14Q20 12.4 12 14Z" fill="#2E8AE0" stroke="rgba(0,0,0,.5)" stroke-width=".45"/>' +
      '<path d="M19.4 3.8V1.8H20.6V3.8Z" fill="#8A8A94"/><ellipse cx="16.6" cy="1.6" rx="3.3" ry=".95" fill="#E8304A" stroke="#7A1010" stroke-width=".3"/><ellipse cx="23.4" cy="1.6" rx="3.3" ry=".95" fill="#2E8AE0" stroke="#0E3A6A" stroke-width=".3"/><circle cx="20" cy="1.7" r=".8" fill="#FFD43B" stroke="#7A5A10" stroke-width=".3"/>' }] },
    // mars · le petit poisson-boule glouton (inventé, turquoise) perché sur la tête : piquants, gros yeux, bouche à dents, nageoires roses
    labyrinthe29: { nom: "le poisson-boule glouton", parts: [{ a: [20, 12.4], s: 2.4, d: () => { let piq = ""; for (let i = 0; i < 12; i++) { const t = i / 12 * TAU, p = (u, l) => (20 + Math.cos(u) * l).toFixed(2) + " " + (7.2 + Math.sin(u) * l).toFixed(2);
        piq += "M" + p(t - .16, 4.2) + "L" + p(t, 6.3) + "L" + p(t + .16, 4.2) + "Z"; }
      return '<path d="M15.6 8.2L13 9.6L15.2 10.4ZM24.4 8.2L27 9.6L24.8 10.4Z" fill="#FF3AA8" stroke="#7A0A4A" stroke-width=".3" stroke-linejoin="round"/><path d="' + piq + '" fill="#0E9A86" stroke="#0A5A4E" stroke-width=".25" stroke-linejoin="round"/>' +
        '<circle cx="20" cy="7.2" r="4.6" fill="#22E8C8" stroke="#0A5A4E" stroke-width=".45"/><circle cx="18.6" cy="5.8" r="1.6" fill="#7AFFE8" opacity=".5"/>' +
        '<circle cx="18.3" cy="5.9" r="1.45" fill="#FFFFFF" stroke="#0A5A4E" stroke-width=".2"/><circle cx="21.7" cy="5.9" r="1.45" fill="#FFFFFF" stroke="#0A5A4E" stroke-width=".2"/><circle cx="18.6" cy="6.1" r=".7" fill="#05051A"/><circle cx="22" cy="6.1" r=".7" fill="#05051A"/>' +
        '<path d="M17.6 8.5Q20 11.6 22.4 8.5Z" fill="#05051A"/><path d="M18.1 8.7L18.6 9.7L19.1 8.9L19.6 9.9L20.1 8.9L20.6 9.9L21.1 8.9L21.6 9.7L21.9 8.7Z" fill="#FFFFFF"/>'; } }] },
    // avril · la crinière de lion (derrière la tête) ; en grand : les oreilles rondes et la touffe du dessus
    savane29: { nom: "la crinière de lion", cache: true, fond: criniere(19.6, 15.6, 14, "#A8561A") + criniere(17.6, 14, 14, "#E08A2E"),
      parts: [{ a: [20, 11.4], s: 2, d: () => { const oreille = '<circle cx="12.4" cy="6.8" r="3.2" fill="#E8A040" stroke="#6A3A0A" stroke-width=".5"/><circle cx="12.6" cy="7" r="1.6" fill="#F6D4A0"/>';
        return oreille + MIROIR(oreille) + '<path d="M13.6 11.4Q14.2 4.6 20 3.8Q25.8 4.6 26.4 11.4Q23.4 8.4 20 9.6Q16.6 8.4 13.6 11.4Z" fill="#B8641E" stroke="#6A3A0A" stroke-width=".5"/><path d="M17 6.4Q18.4 5 20 5.2M21.4 5.6Q23 5.8 24 7.2" stroke="#F2B060" stroke-width=".55" fill="none" stroke-linecap="round"/>'; } }] },
    // mai · la couronne de laurier du vainqueur (deux branches qui se rejoignent sur le front, baies d'or)
    olympie29: { nom: "la couronne de laurier", parts: [{ a: [20, 13.6], s: 1.75, d: () => laurier() + MIROIR(laurier()) + '<circle cx="20" cy="4.6" r=".9" fill="#F2C43C" stroke="#7A5A10" stroke-width=".3"/><circle cx="18.4" cy="5" r=".7" fill="#F2C43C"/><circle cx="21.6" cy="5" r=".7" fill="#F2C43C"/>' }] },
    // juin · les piquants violets du hérisson, dressés en éventail sur la tête (bouts clairs), bandeau sable
    herisson29: { nom: "les piquants violets", cache: true, parts: [{ a: [20, 12.8], s: 2.1, d: () => { let d = "M11 13.2", fins = ""; const p = (u, l) => (20 + Math.cos(u) * l).toFixed(2) + " " + (13.2 + Math.sin(u) * l).toFixed(2);
        for (let i = 0; i <= 18; i++) { const u = PI + .12 + i / 18 * (PI - .24); d += "L" + p(u, i % 2 ? 10.4 : 5.6); if (i % 2) fins += "M" + p(u, 8.6) + "L" + p(u, 10.2); }
      return '<path d="' + d + 'L29 13.2Q20 11 11 13.2Z" fill="#7A3AD8" stroke="#2A0E5A" stroke-width=".5" stroke-linejoin="round"/><path d="' + fins + '" stroke="#E0CCFF" stroke-width=".8" stroke-linecap="round"/>' +
        '<path d="M14.6 9.6Q20 6.4 25.4 9.6" stroke="#A47AF0" stroke-width=".7" fill="none" stroke-linecap="round"/><path d="M12.4 12.6Q20 10.6 27.6 12.6" stroke="#F2D2A2" stroke-width=".8" fill="none"/>'; } }] },
    // juillet · le casque d'astronaute, visière dorée relevée, antenne
    lune29: { nom: "le casque d'astronaute", cache: true, parts: [{ a: [20, 13.4], s: 1.8, d: () => '<path d="M26.4 5.2L28.2 1.9" stroke="#5A6070" stroke-width=".6"/><circle cx="28.2" cy="1.9" r=".7" fill="#E8302A"/>' +
      '<path d="M9.8 13.4C9.6 5.6 14.4 2.6 20 2.6S30.4 5.6 30.2 13.4Z" fill="#F4F6FA" stroke="#5A6070" stroke-width=".5"/>' +
      '<path d="M12.4 12.8C12.8 8 15.8 6.2 20 6.2S27.2 8 27.6 12.8Q20 11.2 12.4 12.8Z" fill="#E8B23A" stroke="#7A5A10" stroke-width=".4"/><path d="M14.8 10.6Q16 8.2 18.8 7.6" stroke="#FFF6D0" stroke-width=".7" fill="none" opacity=".8" stroke-linecap="round"/>' +
      '<path d="M10.4 9.6Q11.6 5.2 15 3.8" stroke="#FFFFFF" stroke-width=".7" fill="none" opacity=".9" stroke-linecap="round"/><rect x="18.6" y="3.4" width="2.8" height="1.2" rx=".4" fill="#C8302A"/>' }] },
    // août · le masque de plongée relevé sur le front et son tuba orange
    ocean29: { nom: "le masque de plongée", parts: [{ a: [20, 13.6], s: 1.9, d: () => '<path d="M10.4 11.6Q20 8.8 29.6 11.6" stroke="#1A1A1A" stroke-width="1.2" fill="none"/>' +
      '<rect x="12.2" y="7.2" width="15.6" height="6.2" rx="2.6" fill="#2E9AE8" stroke="#0E3A6A" stroke-width=".5"/><rect x="13.4" y="8.2" width="6" height="4.2" rx="1.6" fill="#BFEFFF"/><rect x="20.6" y="8.2" width="6" height="4.2" rx="1.6" fill="#BFEFFF"/>' +
      '<path d="M14.4 11.2L16.6 9M21.6 11.2L23.8 9" stroke="#FFFFFF" stroke-width=".6" opacity=".9"/><path d="M27.8 11.6Q30.8 11.6 30.8 8.6L30.8 2.8" fill="none" stroke="#FF8A1A" stroke-width="1.5" stroke-linecap="round"/><rect x="29.8" y="1.8" width="2" height="1.6" rx=".5" fill="#E8302A"/>' }] },
    // septembre · la coupe afro des années 70, son bandeau à la couleur du pilote et son peigne
    disco29: { nom: "la coupe afro", cache: true, parts: [{ a: [20, 13.4], s: 1.65, d: c => { const B = [[20, 4.8, 5.2], [14.2, 5.8, 4.8], [25.8, 5.8, 4.8], [10.4, 9.4, 4.4], [29.6, 9.4, 4.4], [9.2, 13.2, 3.2], [30.8, 13.2, 3.2]];
      return B.map(([x, y, R]) => `<circle cx="${x}" cy="${y}" r="${R}" fill="#3A2214" stroke="#120804" stroke-width=".45"/>`).join("") + B.map(([x, y, R]) => `<circle cx="${x}" cy="${y}" r="${R * .9}" fill="#3A2214"/>`).join("") +
        B.slice(0, 5).map(([x, y, R]) => `<circle cx="${(x - R * .3).toFixed(2)}" cy="${(y - R * .3).toFixed(2)}" r="${(R * .35).toFixed(2)}" fill="#5E3A22"/>`).join("") +
        '<path d="M11.2 12.4Q20 9.6 28.8 12.4L28.8 13.8Q20 11 11.2 13.8Z" fill="' + c + '" stroke="rgba(0,0,0,.5)" stroke-width=".4"/><path d="M26.2 6.8L30.4 2.6" stroke="' + c + '" stroke-width="1.5" stroke-linecap="round"/><path d="M25.4 6.2L24.4 7.4M26.4 7.2L25.4 8.4M27.2 8L26.2 9.2" stroke="#E8E8F0" stroke-width=".5"/>'; } }] },
    // octobre · le haut-de-forme rouge du Monsieur Loyal (ruban d'or et son étoile)
    cirque29: { nom: "le haut-de-forme du cirque", parts: [{ a: [20, 13.8], s: 1.95, d: () => '<path d="M13.6 12L14.2 2.6Q20 1.6 25.8 2.6L26.4 12Q20 10.6 13.6 12Z" fill="#D8283A" stroke="#4A0A10" stroke-width=".5"/>' +
      '<path d="M13.9 8.6Q20 7.6 26.1 8.6L26.2 10.6Q20 9.6 13.8 10.6Z" fill="#F2C43C" stroke="#7A5A10" stroke-width=".35"/><path d="' + etoileA(20, 9.3, 1.3, .45) + '" fill="#FFFFFF" stroke="#7A5A10" stroke-width=".2"/>' +
      '<path d="M15.8 3.6L15.4 7.6" stroke="#FFFFFF" stroke-width=".7" opacity=".5" stroke-linecap="round"/>' +
      '<path d="M10.6 12.8Q20 10.4 29.4 12.8Q29.8 13.8 28.6 13.8Q20 12.2 11.4 13.8Q10.2 13.8 10.6 12.8Z" fill="#B81A2A" stroke="#4A0A10" stroke-width=".5"/>' }] },
    // novembre · la casquette à double visière du détective (tweed à carreaux, rabats noués sur le dessus)
    londres29: { nom: "la casquette de détective", cache: true, parts: [{ a: [20, 13.8], s: 1.9, d: () => '<path d="M11.6 11.6Q8.6 12 7.2 13.6Q9.6 13.8 11.8 13Z" fill="#A08050" stroke="#4A3A20" stroke-width=".4"/><path d="M28.4 11.6Q31.4 12 32.8 13.6Q30.4 13.8 28.2 13Z" fill="#A08050" stroke="#4A3A20" stroke-width=".4"/>' +
      '<path d="M11.2 12.6C11 6.2 14.8 3.4 20 3.4S29 6.2 28.8 12.6Z" fill="#B89A6A" stroke="#4A3A20" stroke-width=".5"/>' +
      '<path d="M13.6 6.6Q20 4.4 26.4 6.6M11.8 9.6Q20 7.4 28.2 9.6M16 4.2Q14.8 8 15 12.2M20 3.6V12M24 4.2Q25.2 8 25 12.2" stroke="#6A4A26" stroke-width=".45" fill="none"/>' +
      '<path d="M12.4 8.1Q20 5.9 27.6 8.1M17.9 3.8Q17.2 8 17.4 12.1M22.1 3.8Q22.8 8 22.6 12.1" stroke="#C83A2A" stroke-width=".3" fill="none" opacity=".8"/>' +
      '<path d="M20 3.6Q17.6 1.6 16.8 3.4Q18 4.4 20 3.6ZM20 3.6Q22.4 1.6 23.2 3.4Q22 4.4 20 3.6Z" fill="#8A6A3A" stroke="#4A3A20" stroke-width=".3"/>' }] },
    // décembre · le petit dragon vert lové sur la tête, ailes ouvertes
    dragons29: { nom: "le petit dragon", parts: [{ a: [20, 12.6], s: 2.2, d: () => '<path d="M16.4 8.8L12.2 2.4L14.8 4.4L15.8 1.8L17.6 4.2L19.4 7.8Z" fill="#2A8A5A" stroke="#0A3A22" stroke-width=".45" stroke-linejoin="round"/>' +
      '<path d="M21.6 7.8L23.4 1.6L24.8 4.2L27.4 2.6L26.4 5.6L24.8 8.6Z" fill="#2A8A5A" stroke="#0A3A22" stroke-width=".45" stroke-linejoin="round"/><path d="M14.8 4.4L17.6 7.6M24.8 4.2L23.4 7.6" stroke="#7AE0A8" stroke-width=".35"/>' +
      '<path d="M12.6 12.2Q9.6 12 9.4 9.4Q9.4 7.6 11 7.8" stroke="#3EB872" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M11 7.8L12.2 6.6L11.8 8.4Z" fill="#2A8A5A"/>' +
      '<path d="M12.4 12.6Q13.2 8 19 7.6Q25 7.4 26.6 10.6L27.4 12.6Z" fill="#3EB872" stroke="#0A3A22" stroke-width=".5"/><path d="M15 12.4Q19 10.6 24 12.4" stroke="#F2D27A" stroke-width=".8" fill="none"/>' +
      '<path d="M24.8 9.6Q26.4 6.4 28.4 6.4Q31 6.4 31.6 8.2L30 9.4Q28.6 9 27.6 10.4Z" fill="#3EB872" stroke="#0A3A22" stroke-width=".5" stroke-linejoin="round"/><path d="M27.6 6.6L27 4.4L28.6 6.2Z" fill="#F2E6C0" stroke="#6A5A30" stroke-width=".25"/><circle cx="29.4" cy="7.4" r=".55" fill="#1A1A1A"/>' }] }
  };
  /** l'accessoire complet, en petit, dans la tête (format de ACCESSOIRES_TETE) : ce qui colle au visage, puis la coiffe (marquée acc28-cf, comme en 2028 : sur les cartes, elle est redessinée en grand) */
  window.ACCESSOIRES_2029 = Object.fromEntries(Object.entries(ACC).map(([k, A]) => [k, { nom: A.nom, parts: A.parts,
    f: c => ({ fond: A.fond, cache: !!A.cache, dessus: (A.reste ? A.reste(c) : "") + '<g class="acc28-cf">' + A.parts.map(P => P.d(c)).join("") + "</g>" }) }]));
  /** 🎩 la coiffe EN GRAND, pour un cadre rond de 40 × 40 (même dessin que COIFFE_2028) ; mini = pastille de la course : la première partie seule, posée sur le rond */
  window.COIFFE_2029 = (k, c, mini) => { const A = ACC[k]; if (!A) return "";
    const g = P => { const [x, y] = P.a, s = mini ? P.s * .9 : P.s; return '<g transform="translate(' + x + " " + y + ") scale(" + s + ") translate(" + (-x) + " " + (-y) + ')">' + P.d(c) + "</g>"; };
    const tout = (mini ? A.parts.slice(0, 1) : A.parts).map(g).join(""), o = '<g class="c28-cf-ombre">' + tout + "</g>" + tout;
    return mini ? '<g transform="translate(' + (-A.parts[0].a[0]) + " " + (-A.parts[0].a[1]) + ')">' + o + "</g>" : o; };
})();
