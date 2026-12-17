/* Versus · 🗺️ LES CARTES 2D DE 2030 (09/12/2026 ; plan de Théo : de 2028 à 2030, chaque mois = la bourse + la carte 2D d'un nouvel univers).
   Même méthode que js/cartes-2028.js (le modèle validé par Théo). Avant 2030, seul l'aperçu admin (dès le 1/1/2030 : js/44-annees.js, pour tous)
   (ouvrirCartes2030, js/4-grandprix.js) le charge, après sa double sécurité. Avant 2030, aucun joueur ne le télécharge ; rien ici ne touche
   aux circuits, au championnat ni au serveur.

   POUR RETOUCHER UNE CARTE :
     1. son peintre est ici, function peindreXxx(T, Z, def) { const K = kit(T, def, graine, "xx-") … return K.fin(fond, teinte, force) }
        (boîte à outils commune : piste.js › atelier.kit ; carte de 1080 × 720 unités, 1 point du tracé = 3 unités) ;
        5 places à portrait : RES.portraits = [{ k: 0..4, x, y, r }] (contrôlées par outils-tests/tcartes-2030.js) ;
     2. sa ligne dans CAL_2030 (mois, id unique finissant par « 30 », nom, drapeau, phrase, tracé, peintre) ;
     3. node outils-tests/cuire-cartes-2030.js (le fond devient une image WebP, img/cartes/<id>.webp) puis node outils-tests/tcartes-2030.js.
   Règles du dessin : une seule grande scène, tout dessiné par nous (aucun personnage, nom, logo ni dessin copié : des univers évoqués,
   jamais reproduits), lisible à 390 px, les petites animations seulement dans la couche « a » (jamais de flou ni d'ombre portée animés),
   rien d'animé si « réduire les animations ». */
"use strict";
(function () {
  if (!window.Piste || !window.Piste.atelier) return;
  const { kit, polyg, COULEURS_5, NOMS_5, mixHex } = window.Piste.atelier, PI = Math.PI, TAU = 2 * PI;

  /* ---------- petits outils communs ---------- */
  /** une étoile à n branches centrée en 0 (R : pointe, q : creux) */
  const etoileN = (R, q, n) => { n = n || 5; let d = ""; for (let i = 0; i < 2 * n; i++) { const t = -PI / 2 + i * PI / n, l = i % 2 ? R * q : R; d += (i ? "L" : "M") + (Math.cos(t) * l).toFixed(1) + " " + (Math.sin(t) * l).toFixed(1); } return d + "Z"; };
  /** le nom du pilote k (contour pour rester lisible sur tous les fonds) */
  const nomP = (k, x, y, coul, contour, taille, police) => { const nom = NOMS_5[k], t = taille || 13, lg = nom.length > 6 ? ` textLength="${Math.round(t * 3.4)}" lengthAdjust="spacingAndGlyphs"` : "";
    return `<text x="${x}" y="${y}" text-anchor="middle" font-family="${police || "Georgia, serif"}" font-weight="bold" font-size="${t}"${lg} fill="${coul}"${contour ? ` stroke="${contour}" stroke-width="3" paint-order="stroke"` : ""}>${nom}</text>`; };
  /** le rond clair où se pose le portrait (r = rayon du dessin ; le portrait fait r - 4) */
  const rondP = (x, y, R, c, ink) => `<circle cx="${x}" cy="${y}" r="${R}" fill="#FFF8E6" stroke="${c}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${R + 2.4}" fill="none" stroke="${ink}" stroke-width="1.6" opacity=".6"/>`;
  /** un nuage tout rond (vue de côté) */
  const nuageR = (x, y, k, c1, c2, op) => { const C = [[-46, 8, 26], [-18, -8, 34], [16, -14, 38], [48, 2, 28], [0, 10, 30]];
    return `<g transform="translate(${x} ${y}) scale(${k})" opacity="${op || 1}">` + C.map(([u, v, R]) => `<circle cx="${u}" cy="${v + 4}" r="${R}" fill="${c2}"/>`).join("") + C.map(([u, v, R]) => `<circle cx="${u}" cy="${v}" r="${R}" fill="${c1}"/>`).join("") + `</g>`; };
  /** un objet qui bouge (translation en boucle) ; sans animation, il reste à sa place de départ */
  const glisse = (K, dedans, vals, dur, extra) => K.anime ? `<g><animateTransform attributeName="transform" type="translate" values="${vals}" dur="${dur}s" repeatCount="indefinite"/>${extra || ""}${dedans}</g>` : `<g>${dedans}</g>`;
  /** un objet qui se balance ou tourne autour de (x, y) */
  const tourne = (K, x, y, dedans, vals, dur, debut) => `<g transform="translate(${x} ${y})"><g>${K.anime ? `<animateTransform attributeName="transform" type="rotate" values="${vals}" dur="${dur}s"${debut ? ` begin="${debut}s"` : ""} repeatCount="indefinite"/>` : ""}${dedans}</g></g>`;
  /** un objet qui palpite (agrandi autour de (x, y)) */
  const palpite = (K, x, y, dedans, vals, dur, debut) => `<g transform="translate(${x} ${y})"><g>${K.anime ? `<animateTransform attributeName="transform" type="scale" values="${vals}" dur="${dur}s"${debut ? ` begin="${debut}s"` : ""} repeatCount="indefinite"/>` : ""}${dedans}</g></g>`;
  /** un clignotement d'opacité */
  const clin = (K, vals, dur, debut) => K.anime ? `<animate attributeName="opacity" values="${vals}" dur="${dur}s"${debut ? ` begin="${debut}s"` : ""} repeatCount="indefinite"/>` : "";

  /* =====================================================================
     Janvier 2030 · LA VILLE GRAFFITI DU RAP (le soir tombe sur le quartier)
     Une seule scène : le ciel rose-violet du couchant, les tours de la ville et leurs fenêtres, le métro aérien sur son viaduc,
     le grand mur de briques couvert d'une fresque « VERSUS » en lettres bulles ; dessous, cinq disques vinyles où apparaissent
     les pilotes (portraits) ; à gauche le gros poste à cassettes, à droite le panier de basket et les bombes de peinture.
     La piste est une rue d'asphalte bordée de blanc. Vivant : le métro qui passe, les haut-parleurs qui battent, la vapeur
     des plaques d'égout, la guirlande du mur, les étoiles de la fresque, les fenêtres qui s'allument.
     ===================================================================== */
  function peindreGraffiti(T, Z, def) {
    const K = kit(T, def, 3001, "gf-"), { s, a, r, f, W, H } = K, INK = "#16101E";
    const SOL = 556, MX0 = 176, MX1 = 904, MY = 292;   // le trottoir ; le mur (gauche, droite, haut)
    s.push(`<linearGradient id="gf-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E1446"/><stop offset=".42" stop-color="#5E2A7A"/><stop offset=".72" stop-color="#E0567A"/><stop offset="1" stop-color="#FFB46A"/></linearGradient>`);
    s.push(`<pattern id="gf-brique" width="48" height="24" patternUnits="userSpaceOnUse"><rect width="48" height="24" fill="#A4503C"/><path d="M0 1H48M0 13H48M14 1V13M38 13V24" stroke="#6A2E24" stroke-width="2.2"/><path d="M3 4H11M27 16H35" stroke="#C8705A" stroke-width="2" opacity=".55"/></pattern>`);
    s.push(`<linearGradient id="gf-lettre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF36A"/><stop offset=".5" stop-color="#FFB12E"/><stop offset="1" stop-color="#FF4FA0"/></linearGradient>`);
    s.push(`<linearGradient id="gf-rue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3446"/><stop offset="1" stop-color="#211D2A"/></linearGradient>`);
    s.push(`<radialGradient id="gf-vinyle" r="50%"><stop offset=".55" stop-color="#26242C"/><stop offset=".8" stop-color="#121116"/><stop offset="1" stop-color="#2E2C36"/></radialGradient>`);
    // ---- 1. le soleil couchant derrière la ville, les étoiles du haut
    K.halo(560, 300, 300, "#FFD08A", .55);
    s.push(`<circle cx="560" cy="250" r="96" fill="#FFC46A" opacity=".9"/>`);
    for (let i = 0; i < 6; i++) s.push(`<rect x="440" y="${236 + i * 14}" width="240" height="${3 + i}" fill="#E0567A" opacity=".55"/>`);
    for (let i = 0; i < 34; i++) s.push(`<circle cx="${f(r() * W)}" cy="${f(r() * 150)}" r="${f(.7 + r() * 1.3)}" fill="#FFFFFF" opacity="${f(.3 + r() * .5)}"/>`);
    // ---- 2. les tours de la ville (deux plans), leurs fenêtres allumées, le château d'eau sur un toit
    const FEN = [];
    const tours = (y0, hmin, hmax, c, fen, pas) => { for (let x = -20; x < W + 20;) { const w = 50 + r() * 70, h = hmin + r() * (hmax - hmin), y = y0 - h;
      s.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h + 40)}" fill="${c}"/>`);
      if (r() < .3) s.push(`<rect x="${f(x + w * .3)}" y="${f(y - 18)}" width="${f(w * .14)}" height="18" fill="${c}"/>`);
      if (fen) for (let u = x + 8; u < x + w - 10; u += pas) for (let v = y + 10; v < y0 - 8; v += pas + 4) { const al = r(); if (al < .4) s.push(`<rect x="${f(u)}" y="${f(v)}" width="7" height="9" fill="${al < .15 ? "#FFE89A" : "#FFB86A"}" opacity="${f(.5 + al)}"/>`); else if (al > .93) FEN.push([u, v]); }
      x += w + 4 + r() * 10; } };
    tours(300, 90, 190, "#3E2462", false); tours(330, 60, 150, "#2A1A46", true, 14);
    { const x = 790, y = 196; s.push(`<path d="M${x - 22} ${y + 60}l6 -40M${x + 22} ${y + 60}l-6 -40M${x - 18} ${y + 44}h36" stroke="#1A1030" stroke-width="3.5"/><path d="M${x - 26} ${y + 22}V${y - 4}Q${x} ${y - 30} ${x + 26} ${y - 4}V${y + 22}Z" fill="#1A1030"/>`); }
    // ---- 3. le viaduc du métro aérien (les rames passent dans la couche vivante)
    s.push(`<rect x="-10" y="250" width="${W + 20}" height="14" fill="#3A3248" stroke="${INK}" stroke-width="2.5"/><path d="M-10 247H${W + 10}" stroke="#7A6A90" stroke-width="3"/>`);
    { let d = ""; for (let x = -10; x < W + 10; x += 28) d += `M${x} 264L${x + 14} 286L${x + 28} 264`; s.push(`<path d="${d}M-10 286H${W + 10}" stroke="#3A3248" stroke-width="3" fill="none"/>`); }
    // ---- 4. LE GRAND MUR : briques, chaperon, la fresque « VERSUS » en lettres bulles, des coulures, des tags et des éclats
    s.push(`<rect x="${MX0}" y="${MY}" width="${MX1 - MX0}" height="${SOL - MY}" fill="url(#gf-brique)" stroke="${INK}" stroke-width="3"/><rect x="${MX0 - 8}" y="${MY - 12}" width="${MX1 - MX0 + 16}" height="14" fill="#C8B8A8" stroke="${INK}" stroke-width="3"/>`);
    s.push(`<clipPath id="gf-murc"><rect x="${MX0}" y="${MY}" width="${MX1 - MX0}" height="${SOL - MY}"/></clipPath>`);
    [[260, 360, 62, "#2EC4E8"], [420, 330, 80, "#9A5AF0"], [640, 340, 86, "#FF4F8A"], [820, 372, 60, "#3AD86A"], [540, 312, 50, "#FFD43B"]].forEach(([x, y, R, c]) => {
      let d = ""; for (let i = 0; i < 14; i++) { const t = i / 14 * TAU, l = R * (i % 2 ? .72 : 1) * (.85 + r() * .3); d += (i ? "L" : "M") + f(x + Math.cos(t) * l * 1.5) + " " + f(y + Math.sin(t) * l * .7); }
      s.push(`<path d="${d}Z" fill="${c}" opacity=".55" clip-path="url(#gf-murc)"/>`); });
    // les lettres bulles : contour sombre épais, contour blanc, puis le dégradé, et le reflet
    const LETTRES = `x="540" y="412" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="104" letter-spacing="2"`;
    s.push(`<text ${LETTRES} fill="${INK}" stroke="${INK}" stroke-width="26" stroke-linejoin="round" transform="translate(6 7)">VERSUS</text>`);
    s.push(`<text ${LETTRES} fill="#FFFFFF" stroke="#FFFFFF" stroke-width="20" stroke-linejoin="round">VERSUS</text>`);
    s.push(`<text ${LETTRES} fill="url(#gf-lettre)" stroke="${INK}" stroke-width="5" stroke-linejoin="round">VERSUS</text>`);
    s.push(`<text ${LETTRES} fill="none" stroke="#FFFFFF" stroke-width="2.4" opacity=".7" transform="translate(-3 -4)" stroke-dasharray="30 400">VERSUS</text>`);
    [[352, 414, 16], [418, 418, 10], [606, 414, 14], [700, 416, 12], [756, 414, 22]].forEach(([x, y, l]) => s.push(`<path d="M${x - 4} ${y}v${l}a4 4 0 0 0 8 0v-${l}z" fill="#FF4FA0" stroke="${INK}" stroke-width="2"/>`));
    // la couronne (tag dessiné par nous), des flèches et des éclairs de peinture
    s.push(`<g transform="translate(540 316)"><path d="M-30 12L-34 -14L-16 0L0 -20L16 0L34 -14L30 12Z" fill="#FFD43B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="-34" cy="-16" r="4" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="-22" r="4" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/><circle cx="34" cy="-16" r="4" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/></g>`);
    s.push(`<path d="M214 334q30 -40 70 -6l-6 -16m6 16l-16 4" fill="none" stroke="#3AE0FF" stroke-width="5" stroke-linecap="round"/><path d="M866 330q-30 -36 -64 0l4 -15m-4 15l15 2" fill="none" stroke="#FFE03A" stroke-width="5" stroke-linecap="round"/>`);
    s.push(`<text x="196" y="428" font-family="Arial Black, Arial, sans-serif" font-size="22" fill="none" stroke="#FFFFFF" stroke-width="2.4" transform="rotate(-8 196 428)">RAP 30</text><text x="742" y="478" font-family="Arial Black, Arial, sans-serif" font-size="20" fill="none" stroke="#FF8AE0" stroke-width="2.4" transform="rotate(6 742 478)">FLOW</text>`);
    // ---- 5. LES CINQ VINYLES : chaque pilote au centre d'un disque, son nom sur une étiquette de ruban adhésif
    const PORTR = [], VX = [388, 464, 540, 616, 692], VY = 482;
    COULEURS_5.forEach((c, k) => { const x = VX[k];
      s.push(`<circle cx="${x + 4}" cy="${VY + 5}" r="35" fill="#000" opacity=".3"/><circle cx="${x}" cy="${VY}" r="35" fill="url(#gf-vinyle)" stroke="${INK}" stroke-width="2.4"/>`);
      s.push(`<circle cx="${x}" cy="${VY}" r="31" fill="none" stroke="#3A3844" stroke-width="1"/><path d="M${x - 24} ${VY - 18}a30 30 0 0 1 22 -11" fill="none" stroke="#FFFFFF" stroke-width="2.6" opacity=".35" stroke-linecap="round"/>`);
      s.push(rondP(x, VY, 25, c, INK));
      s.push(`<rect x="${x - 26}" y="${VY + 32}" width="52" height="15" rx="2" fill="#F4EED8" stroke="${INK}" stroke-width="1.4" transform="rotate(${k % 2 ? 3 : -3} ${x} ${VY + 40})"/>`, nomP(k, x, VY + 44, INK, "", 11));
      PORTR.push({ k, x, y: VY, r: 21 }); });
    // ---- 6. le trottoir et la rue
    s.push(`<rect x="-10" y="${SOL}" width="${W + 20}" height="34" fill="#8A8496" stroke="${INK}" stroke-width="3"/><path d="M-10 ${SOL + 4}H${W + 10}" stroke="#B8B2C4" stroke-width="3"/>`);
    for (let x = 20; x < W; x += 70) s.push(`<path d="M${x} ${SOL + 6}v26" stroke="#6A6476" stroke-width="2"/>`);
    s.push(`<rect x="-10" y="${SOL + 34}" width="${W + 20}" height="${H - SOL}" fill="url(#gf-rue)"/>`);
    [[300, 652], [790, 652]].forEach(([x, y]) => s.push(`<ellipse cx="${x}" cy="${y}" rx="34" ry="9" fill="#14121A" stroke="#5A5466" stroke-width="2.5"/><path d="M${x - 22} ${y}h44M${x - 14} ${y - 5}h28M${x - 14} ${y + 5}h28" stroke="#5A5466" stroke-width="1.6"/>`));
    // ---- 7. le gros poste à cassettes (à gauche) : ses deux haut-parleurs battent dans la couche vivante
    const BX = 258, BY = SOL - 50;
    s.push(`<rect x="${BX - 78}" y="${BY - 52}" width="156" height="104" rx="10" fill="#C8CCD8" stroke="${INK}" stroke-width="3.5"/><path d="M${BX - 56} ${BY - 52}V${BY - 70}H${BX + 56}V${BY - 52}" fill="none" stroke="${INK}" stroke-width="5"/>`);
    s.push(`<rect x="${BX - 30}" y="${BY - 40}" width="60" height="30" rx="3" fill="#2A2834" stroke="${INK}" stroke-width="2"/><circle cx="${BX - 13}" cy="${BY - 25}" r="7" fill="#C8CCD8"/><circle cx="${BX + 13}" cy="${BY - 25}" r="7" fill="#C8CCD8"/>`);
    for (let i = 0; i < 5; i++) s.push(`<rect x="${BX - 26 + i * 11}" y="${BY - 2}" width="8" height="10" rx="1.5" fill="${["#E8304A", "#2A2834", "#2A2834", "#2A2834", "#3AD86A"][i]}"/>`);
    [-48, 48].forEach(u => s.push(`<circle cx="${BX + u}" cy="${BY + 14}" r="27" fill="#2A2834" stroke="${INK}" stroke-width="3"/>`));
    // ---- 8. le panier de basket (à droite) et les bombes de peinture
    s.push(`<path d="M862 ${SOL}V318" stroke="#4A4458" stroke-width="9"/><rect x="814" y="300" width="96" height="62" rx="4" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/><rect x="842" y="322" width="40" height="28" fill="none" stroke="#E8304A" stroke-width="3"/>`);
    s.push(`<ellipse cx="862" cy="364" rx="22" ry="6" fill="none" stroke="#FF7A1A" stroke-width="4"/><path d="M842 365l6 26M852 368l3 24M862 370v23M872 368l-3 24M882 365l-6 26M846 378h32M850 388h24" stroke="#FFFFFF" stroke-width="1.6"/>`);
    s.push(`<g transform="translate(838 ${SOL - 14})"><circle r="15" fill="#FF7A1A" stroke="${INK}" stroke-width="2.4"/><path d="M-15 0H15M0 -15V15M-10 -11Q0 0 -10 11M10 -11Q0 0 10 11" fill="none" stroke="${INK}" stroke-width="1.6"/></g>`);
    [[748, "#3AE0FF", -8], [772, "#FF4FA0", 4], [796, "#FFD43B", -14]].forEach(([x, c, ang]) => s.push(`<g transform="translate(${x} ${SOL - 2}) rotate(${ang})"><rect x="-9" y="-40" width="18" height="40" rx="4" fill="${c}" stroke="${INK}" stroke-width="2.4"/><rect x="-5" y="-48" width="10" height="9" rx="2" fill="#E0E0E8" stroke="${INK}" stroke-width="2"/><path d="M-9 -28H9" stroke="#FFFFFF" stroke-width="2.4" opacity=".6"/></g>`));
    // ---- 9. la piste : la rue d'asphalte bordée de blanc, une ligne jaune pointillée
    K.route([[INK, 46, ` opacity=".35" filter="url(#gf-flou)"`], ["#F0EEF6", 38], ["#2E2A38", 32], ["#3A3646", 22, ` stroke-dasharray="3 9"`], ["#FFD43B", 2.6, ` stroke-dasharray="14 12"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // le métro qui passe sur le viaduc (caché derrière la piste aux deux bouts)
    { let rame = ""; for (let w = 0; w < 3; w++) { const x = w * 150; rame += `<rect x="${x}" y="214" width="144" height="34" rx="7" fill="#D8DCE8" stroke="${INK}" stroke-width="2.4"/><rect x="${x}" y="236" width="144" height="5" fill="#E8304A"/>`;
        for (let i = 0; i < 5; i++) rame += `<rect x="${x + 10 + i * 27}" y="220" width="18" height="12" rx="2" fill="#FFE89A"/>`; }
      a.push(`<clipPath id="gf-viad"><rect x="132" y="200" width="816" height="60"/></clipPath><g clip-path="url(#gf-viad)">${glisse(K, rame, "-480 0;1100 0", 13, `<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.62;.63;1" dur="13s" repeatCount="indefinite"/>`)}</g>`); }
    // les haut-parleurs du poste qui battent
    [-48, 48].forEach((u, q) => a.push(palpite(K, BX + u, BY + 14, `<circle r="22" fill="#4A4856" stroke="#16101E" stroke-width="2"/><circle r="9" fill="#8A8896"/><circle r="3.5" fill="#16101E"/>`, "1;1.14;1", .48, q * .24)));
    // des notes de musique qui montent du poste
    [[BX - 30, 0], [BX + 20, 1.1], [BX + 60, 2.2]].forEach(([x, b]) => a.push(`<g opacity="${K.anime ? 0 : .8}">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;14 -90" dur="3.3s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="3.3s" begin="${b}s" repeatCount="indefinite"/>` : ""}<path d="M${x} ${BY - 84}v-20l12 -4v20" fill="none" stroke="#FFE03A" stroke-width="3"/><circle cx="${x - 3}" cy="${BY - 84}" r="4" fill="#FFE03A"/><circle cx="${x + 9}" cy="${BY - 88}" r="4" fill="#FFE03A"/></g>`));
    // la vapeur des plaques d'égout
    [[300, 0], [790, 1.4]].forEach(([x, b]) => { for (let i = 0; i < 3; i++) a.push(`<circle cx="${x + (i - 1) * 10}" cy="644" r="${10 + i * 3}" fill="#E8E4F0" opacity="${K.anime ? 0 : .3}">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;${(i - 1) * 8} -46" dur="3s" begin="${(b + i * 1).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.45;0" dur="3s" begin="${(b + i * 1).toFixed(1)}s" repeatCount="indefinite"/>` : ""}</circle>`); });
    // la guirlande de lumières sur le haut du mur
    for (let i = 0; i < 13; i++) { const x = MX0 + 20 + i * 57; a.push(`<circle cx="${x}" cy="${MY - 2}" r="4.5" fill="${["#FF4FA0", "#3AE0FF", "#FFE03A"][i % 3]}">${clin(K, "1;.25;1", (1.4 + (i % 4) * .3).toFixed(1), (i * .17).toFixed(2))}</circle>`); }
    // les éclats qui brillent sur la fresque
    [[312, 346], [770, 350], [470, 448], [668, 316]].forEach(([x, y], i) => a.push(palpite(K, x, y, `<path d="${etoileN(13, .3, 4)}" fill="#FFFFFF"/>`, ".2;1.1;.2", 2.2, i * .55)));
    // quelques fenêtres qui s'allument
    FEN.slice(0, 8).forEach(([u, v], i) => a.push(`<rect x="${f(u)}" y="${f(v)}" width="7" height="9" fill="#FFE89A" opacity="0">${clin(K, "0;0;.95;.95;0", (6 + i).toFixed(0), i)}</rect>`));
    K.particules(6, "#FF8AE0", 2.2, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#gf-ciel)"/>`, "#3A1A5E", .05); RES.portraits = PORTR; RES.couleur = "#5E2A7A"; return RES;
  }

  /* =====================================================================
     Février 2030 · LE GRAND CASSE DE LA BANQUE (dans la salle des coffres, la nuit du casse)
     Une seule scène : la salle des coffres en acier riveté, la porte ronde géante grande ouverte sur des montagnes de lingots,
     la presse à billets à gauche, les chariots d'or à droite ; au milieu, cinq braqueurs en combinaison rouge : leur visage,
     ce sont les pilotes (portraits). Sol de marbre en damier. La piste est un tapis rouge bordé d'or (le chemin du butin).
     Vivant : la sirène qui tourne, les lasers qui clignotent, les billets qui pleuvent, le volant de la porte, l'or qui brille.
     ===================================================================== */
  function peindreCasse(T, Z, def) {
    const K = kit(T, def, 3002, "bq-"), { s, a, r, f, W, H } = K, INK = "#0E1218", SOL = 520;
    s.push(`<linearGradient id="bq-mur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A2A36"/><stop offset="1" stop-color="#2E4656"/></linearGradient>`);
    s.push(`<radialGradient id="bq-trou" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#5A4A1E"/><stop offset=".7" stop-color="#2A2210"/><stop offset="1" stop-color="#0E0C06"/></radialGradient>`);
    s.push(`<linearGradient id="bq-or" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0A0"/><stop offset=".45" stop-color="#F7C531"/><stop offset="1" stop-color="#B07A10"/></linearGradient>`);
    s.push(`<linearGradient id="bq-acier" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5A6A78"/><stop offset=".35" stop-color="#D8E0E8"/><stop offset=".6" stop-color="#9AA8B4"/><stop offset="1" stop-color="#4A5866"/></linearGradient>`);
    s.push(`<linearGradient id="bq-combi" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A1010"/><stop offset=".4" stop-color="#E8302A"/><stop offset="1" stop-color="#9A1414"/></linearGradient>`);
    s.push(`<pattern id="bq-damier" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#D6CEBC"/><rect width="30" height="30" fill="#3A4652"/><rect x="30" y="30" width="30" height="30" fill="#3A4652"/><path d="M4 26L26 4" stroke="#FFFFFF" stroke-width="1.4" opacity=".25"/></pattern>`);
    // ---- 1. le mur d'acier riveté, ses plaques et ses casiers
    for (let y = 0; y < SOL; y += 90) for (let x = (y / 90) % 2 ? -60 : 0; x < W; x += 120) { s.push(`<rect x="${x + 2}" y="${y + 2}" width="116" height="86" fill="none" stroke="#3E5A6C" stroke-width="2"/>`);
      [[8, 8], [110, 8], [8, 80], [110, 80]].forEach(([u, v]) => s.push(`<circle cx="${x + u}" cy="${y + v}" r="2.6" fill="#6A8494"/>`)); }
    // les casiers des coffres (à gauche et à droite), petites portes numérotées
    const casiers = (x0, y0, nx, ny) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = x0 + i * 44, y = y0 + j * 34;
      s.push(`<rect x="${x}" y="${y}" width="40" height="30" rx="2" fill="url(#bq-acier)" stroke="${INK}" stroke-width="1.6"/><circle cx="${x + 30}" cy="${y + 15}" r="3.4" fill="#2A3440"/><rect x="${x + 6}" y="${y + 6}" width="12" height="5" fill="#F7E7B0" opacity=".8"/>`); } };
    casiers(146, 210, 3, 5); casiers(806, 210, 3, 5);
    // ---- 2. LA PORTE RONDE DU COFFRE : l'ouverture (montagnes d'or et sacs) et la porte géante ouverte sur le côté
    const VX = 520, VY = 272, VR = 124, SIR = [[212, 186], [868, 186]];
    s.push(`<circle cx="${VX}" cy="${VY}" r="${VR + 20}" fill="#3E4E5C" stroke="${INK}" stroke-width="4"/><circle cx="${VX}" cy="${VY}" r="${VR + 8}" fill="url(#bq-acier)" stroke="${INK}" stroke-width="3"/>`);
    s.push(`<circle cx="${VX}" cy="${VY}" r="${VR}" fill="url(#bq-trou)" stroke="${INK}" stroke-width="4"/><clipPath id="bq-dans"><circle cx="${VX}" cy="${VY}" r="${VR - 2}"/></clipPath>`);
    { let d = ""; const lingot = (x, y) => { d += `<path d="M${x - 22} ${y}L${x - 16} ${y - 13}H${x + 16}L${x + 22} ${y}Z" fill="url(#bq-or)" stroke="#6A4A06" stroke-width="1.6"/><path d="M${x - 14} ${y - 10}H${x + 6}" stroke="#FFFBE0" stroke-width="1.6" opacity=".8"/>`; };
      [[VX - 70, 6], [VX + 70, 6], [VX, 8]].forEach(([cx, n], q) => { for (let l = 0; l < n; l++) for (let i = 0; i < n - l; i++) lingot(cx + (i - (n - l - 1) / 2) * 44, VY + 118 - l * 14 - q * 4); });
      const sac = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-26 0C-30 -30 -14 -40 -8 -44L-12 -52H12L8 -44C14 -40 30 -30 26 0Z" fill="#C8A870" stroke="#4A3410" stroke-width="2.4"/><path d="M-10 -46H10" stroke="#6A4A1A" stroke-width="3"/><text y="-12" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="22" fill="#4A3410">€</text></g>`;
      d += sac(VX - 96, VY + 58, 1) + sac(VX + 100, VY + 62, .9) + sac(VX - 20, VY + 22, .8);
      s.push(`<g clip-path="url(#bq-dans)"><path d="M${VX - VR} ${VY - 40}H${VX + VR}M${VX - VR} ${VY + 10}H${VX + VR}" stroke="#6A5A2A" stroke-width="5"/>${d}</g>`); }
    for (let i = 0; i < 16; i++) { const t = i / 16 * TAU; s.push(`<circle cx="${f(VX + Math.cos(t) * (VR + 14))}" cy="${f(VY + Math.sin(t) * (VR + 14))}" r="4" fill="#2A3440"/>`); }
    // la porte (vue de biais, ouverte vers la droite) : son épaisseur, ses verrous, le volant
    const DX = VX + VR + 92;
    s.push(`<ellipse cx="${DX + 12}" cy="${VY}" rx="58" ry="${VR + 12}" fill="#2E3A46" stroke="${INK}" stroke-width="3"/><ellipse cx="${DX}" cy="${VY}" rx="56" ry="${VR + 10}" fill="url(#bq-acier)" stroke="${INK}" stroke-width="4"/>`);
    s.push(`<ellipse cx="${DX}" cy="${VY}" rx="40" ry="${VR - 20}" fill="none" stroke="#5A6A78" stroke-width="3"/><path d="M${DX - 58} ${VY - 40}h-22M${DX - 58} ${VY}h-26M${DX - 58} ${VY + 40}h-22" stroke="#9AA8B4" stroke-width="10" stroke-linecap="round"/>`);
    s.push(`<path d="M${VX + VR + 4} ${VY - 60}L${DX - 50} ${VY - 70}M${VX + VR + 4} ${VY + 60}L${DX - 50} ${VY + 70}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`);
    // la sirène au-dessus de la porte
    SIR.forEach(([x, y]) => s.push(`<rect x="${x - 26}" y="${y}" width="52" height="14" rx="3" fill="#3A4450" stroke="${INK}" stroke-width="2.4"/><path d="M${x - 20} ${y}a20 22 0 0 1 40 0z" fill="#E8302A" stroke="${INK}" stroke-width="2.4"/>`));
    // ---- 3. la presse à billets (à gauche) et les chariots d'or (à droite)
    { const x = 268, y = SOL; s.push(`<rect x="${x - 70}" y="${y - 120}" width="140" height="120" rx="8" fill="#4A5A3A" stroke="${INK}" stroke-width="3.5"/><rect x="${x - 56}" y="${y - 104}" width="112" height="34" rx="4" fill="#2A3424" stroke="${INK}" stroke-width="2"/>`);
      s.push(`<circle cx="${x - 40}" cy="${y - 36}" r="16" fill="#8A9A6A" stroke="${INK}" stroke-width="2.4"/><circle cx="${x - 40}" cy="${y - 36}" r="5" fill="${INK}"/><rect x="${x - 12}" y="${y - 50}" width="66" height="26" rx="3" fill="#E8F0D0" stroke="${INK}" stroke-width="2"/>`);
      for (let i = 0; i < 3; i++) s.push(`<rect x="${x - 50 + i * 36}" y="${y - 98}" width="28" height="22" rx="2" fill="#7AC86A" stroke="#1E4A1A" stroke-width="1.4"/><circle cx="${x - 36 + i * 36}" cy="${y - 87}" r="5" fill="none" stroke="#1E4A1A" stroke-width="1.2"/>`);
      s.push(`<path d="M${x - 70} ${y - 120}h140" stroke="#8AA06A" stroke-width="4"/>`);
      for (let i = 0; i < 4; i++) s.push(`<rect x="${x - 112 + i * 6}" y="${y - 14 - i * 9}" width="44" height="22" rx="2" fill="#7AC86A" stroke="#1E4A1A" stroke-width="1.6" transform="rotate(${-6 + i * 5} ${x - 90} ${y - 4 - i * 9})"/>`); }
    { const chariot = (x, k) => { s.push(`<g transform="translate(${x} ${SOL}) scale(${k})"><path d="M-46 -12L-52 -58H52L46 -12Z" fill="#6A7A88" stroke="${INK}" stroke-width="3"/><circle cx="-30" cy="-6" r="8" fill="${INK}"/><circle cx="30" cy="-6" r="8" fill="${INK}"/>` +
        [[-30, -64], [0, -64], [30, -64], [-15, -78], [15, -78], [0, -92]].map(([u, v]) => `<path d="M${u - 16} ${v + 6}L${u - 11} ${v - 6}H${u + 11}L${u + 16} ${v + 6}Z" fill="url(#bq-or)" stroke="#6A4A06" stroke-width="1.6"/>`).join("") + `</g>`); };
      chariot(828, 1); chariot(900, .8); }
    // ---- 4. le sol de marbre en damier
    s.push(`<rect x="-10" y="${SOL}" width="${W + 20}" height="${H - SOL + 10}" fill="url(#bq-damier)"/><rect x="-10" y="${SOL}" width="${W + 20}" height="10" fill="#B8A878" stroke="${INK}" stroke-width="2.5"/>`);
    s.push(`<rect x="-10" y="${SOL + 10}" width="${W + 20}" height="${H - SOL}" fill="#1A2430" opacity=".18"/>`);
    // ---- 5. LES CINQ BRAQUEURS : la combinaison rouge, la capuche, le visage = le portrait du pilote, son nom sur le badge
    const PORTR = [], BX = [388, 464, 540, 616, 692], BY = 420;
    COULEURS_5.forEach((c, k) => { const x = BX[k], y = BY + (k % 2 ? 10 : 0);
      s.push(`<ellipse cx="${x}" cy="${SOL + 4}" rx="34" ry="7" fill="#000" opacity=".3"/>`);
      s.push(`<path d="M${x - 33} ${SOL}V${y + 52}Q${x - 33} ${y + 24} ${x} ${y + 22}Q${x + 33} ${y + 24} ${x + 33} ${y + 52}V${SOL}Z" fill="url(#bq-combi)" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<path d="M${x} ${y + 30}V${SOL - 4}" stroke="#5A0A0A" stroke-width="2.4"/><path d="M${x - 33} ${y + 64}l-10 34M${x + 33} ${y + 64}l10 34" stroke="${INK}" stroke-width="2.4"/>`);
      s.push(`<circle cx="${x}" cy="${y}" r="32" fill="#B01A1A" stroke="${INK}" stroke-width="3"/><path d="M${x - 26} ${y - 16}Q${x} ${y - 36} ${x + 26} ${y - 16}" fill="none" stroke="#E8504A" stroke-width="3" opacity=".7"/>`);
      s.push(rondP(x, y, 25, c, INK));
      s.push(`<rect x="${x - 25}" y="${y + 48}" width="50" height="16" rx="3" fill="#14181E" stroke="#F7C531" stroke-width="1.6"/>`, nomP(k, x, y + 60, "#FFFFFF", "", 11));
      PORTR.push({ k, x, y, r: 21 }); });
    // ---- 6. la piste : le tapis rouge du butin, bordé d'or
    K.route([[INK, 46, ` opacity=".4" filter="url(#bq-flou)"`], ["#F7C531", 38], ["#7A0E14", 33], ["#B81E24", 27], ["#F7C531", 1.6, ` stroke-dasharray="6 10" opacity=".8"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // la sirène qui tourne : son faisceau rouge balaie la salle
    SIR.forEach(([x, y], q) => { a.push(tourne(K, x, y - 8, `<path d="M0 0L-200 -34L-200 34Z" fill="#FF3030" opacity=".15"/><path d="M0 0L200 -34L200 34Z" fill="#FF3030" opacity=".15"/>`, q ? "360;0" : "0;360", 2.6));
      a.push(`<path d="M${x - 20} ${y}a20 22 0 0 1 40 0z" fill="#FF6A5A">${clin(K, "1;.3;1", .8, q * .4)}</path>`); });
    // les lasers de sécurité qui clignotent devant les casiers
    [[140, 300, 300, 230], [140, 250, 300, 340], [800, 300, 960, 230], [800, 250, 960, 340]].forEach(([x0, y0, x1, y1], i) => a.push(`<path d="M${x0} ${y0}L${x1} ${y1}" stroke="#FF2A2A" stroke-width="2.4" stroke-linecap="round" opacity=".8">${clin(K, ".85;.1;.85", 1.8, (i * .45).toFixed(2))}</path>`));
    // le volant de la porte qui tourne doucement
    a.push(tourne(K, DX, VY, `<circle r="34" fill="none" stroke="#5A6A78" stroke-width="5"/><path d="M-34 0H34M0 -34V34M-24 -24L24 24M24 -24L-24 24" stroke="#C8D0D8" stroke-width="5" stroke-linecap="round"/><circle r="9" fill="#9AA8B4" stroke="${INK}" stroke-width="2"/>`, "0;360", 12));
    // les billets qui s'envolent de la presse
    for (let i = 0; i < 7; i++) { const x = 200 + r() * 140, b = (i * .7).toFixed(1); a.push(`<g opacity="${K.anime ? 0 : (i < 3 ? .9 : 0)}">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;${f((r() - .5) * 80)} 140" dur="4.9s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.8;1" dur="4.9s" begin="${b}s" repeatCount="indefinite"/>` : ""}<g transform="translate(${f(x)} ${f(290 + i * 6)}) rotate(${f((r() - .5) * 60)})"><rect x="-18" y="-9" width="36" height="18" rx="2" fill="#8AD87A" stroke="#1E4A1A" stroke-width="1.4"/><circle r="5" fill="none" stroke="#1E4A1A" stroke-width="1.2"/></g></g>`); }
    // l'or qui brille dans le coffre et sur les chariots
    [[VX - 60, VY + 80], [VX + 50, VY + 70], [VX, VY + 40], [826, SOL - 84], [898, SOL - 70]].forEach(([x, y], i) => a.push(palpite(K, x, y, `<path d="${etoileN(12, .25, 4)}" fill="#FFFBE0"/>`, ".1;1;.1", 1.8, (i * .43).toFixed(2))));
    K.particules(12, "#FFE27A", 2, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#bq-mur)"/>`, "#1A2A3A", .05); RES.portraits = PORTR; RES.couleur = "#2E4656"; return RES;
  }

  /* =====================================================================
     Mars 2030 · LA FORÊT DU HÉROS VERT (une clairière enchantée, jeu d'aventure à l'épée)
     Une seule scène : les arbres millénaires et leurs racines, l'arche de pierre en ruine couverte de mousse, et au centre,
     dans un rayon de soleil, l'épée légendaire plantée dans son socle ; devant, cinq pierres rondes gravées où apparaissent
     les pilotes (portraits). Fougères, champignons lumineux, la petite cascade et sa mare. La piste est un sentier de terre
     bordé de pierres. Vivant : les fées qui volettent, les lucioles, les feuilles qui tombent, l'éclat de l'épée, la cascade.
     ===================================================================== */
  function peindreEpee(T, Z, def) {
    const K = kit(T, def, 3003, "ep-"), { s, a, r, f, W, H } = K, INK = "#10200E", SOL = 512;
    s.push(`<linearGradient id="ep-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E3A2A"/><stop offset=".5" stop-color="#2E6A3A"/><stop offset="1" stop-color="#6A9A3E"/></linearGradient>`);
    s.push(`<linearGradient id="ep-rayon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6C0" stop-opacity=".75"/><stop offset="1" stop-color="#FFF6C0" stop-opacity=".05"/></linearGradient>`);
    s.push(`<linearGradient id="ep-tronc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2A1A0E"/><stop offset=".4" stop-color="#6A4A2A"/><stop offset=".7" stop-color="#4A321A"/><stop offset="1" stop-color="#1E140A"/></linearGradient>`);
    s.push(`<linearGradient id="ep-pierre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C8CCC0"/><stop offset=".6" stop-color="#8A9488"/><stop offset="1" stop-color="#5A6458"/></linearGradient>`);
    s.push(`<linearGradient id="ep-lame" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9AB0C8"/><stop offset=".5" stop-color="#FFFFFF"/><stop offset="1" stop-color="#7A90A8"/></linearGradient>`);
    s.push(`<linearGradient id="ep-sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4E9A3A"/><stop offset="1" stop-color="#2A5A22"/></linearGradient>`);
    // ---- 1. la forêt lointaine : troncs bleutés, la lumière qui perce
    K.halo(540, 80, 360, "#FFF2B0", .55);
    for (let i = 0; i < 14; i++) { const x = r() * W, w = 16 + r() * 22; s.push(`<rect x="${f(x)}" y="0" width="${f(w)}" height="${SOL}" fill="#3A6A4A" opacity="${f(.35 + r() * .3)}"/>`); }
    for (let i = 0; i < 10; i++) s.push(`<circle cx="${f(r() * W)}" cy="${f(20 + r() * 120)}" r="${f(60 + r() * 50)}" fill="#1E5230" opacity=".7"/>`);
    // ---- 2. l'arche de pierre en ruine, couverte de mousse et de lierre
    { const x = 540, y = 214; s.push(`<path d="M${x - 150} ${SOL - 60}V${y + 60}A150 150 0 0 1 ${x + 150} ${y + 60}V${SOL - 60}H${x + 112}V${y + 64}A112 112 0 0 0 ${x - 112} ${y + 64}V${SOL - 60}Z" fill="url(#ep-pierre)" stroke="${INK}" stroke-width="3.5"/>`);
      for (let i = 0; i < 9; i++) { const t = PI + i / 8 * PI, x0 = x + Math.cos(t) * 112, y0 = y + 60 + Math.sin(t) * 112, x1 = x + Math.cos(t) * 150, y1 = y + 60 + Math.sin(t) * 150; s.push(`<path d="M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}" stroke="#5A6458" stroke-width="2"/>`); }
      s.push(`<path d="M${x - 150} ${y + 90}q30 -60 90 -110q50 -30 120 -10" fill="none" stroke="#3A8A2A" stroke-width="7" stroke-linecap="round"/><path d="M${x + 150} ${y + 140}q-10 -80 -60 -140" fill="none" stroke="#3A8A2A" stroke-width="6" stroke-linecap="round"/>`);
      for (let i = 0; i < 26; i++) { const t = PI + r() * PI, R = 112 + r() * 38; s.push(`<ellipse cx="${f(x + Math.cos(t) * R)}" cy="${f(y + 60 + Math.sin(t) * R)}" rx="7" ry="4" fill="${r() < .5 ? "#5ACB4A" : "#2E8A2A"}" transform="rotate(${f(r() * 180)} ${f(x + Math.cos(t) * R)} ${f(y + 60 + Math.sin(t) * R)})"/>`); } }
    // ---- 3. le rayon de soleil sur le socle
    s.push(`<path d="M480 0H600L700 ${SOL - 30}H380Z" fill="url(#ep-rayon)"/>`);
    // ---- 4. les deux arbres millénaires (bords), leurs racines, leur feuillage qui ferme le haut
    const arbre = (x, sens) => { s.push(`<path d="M${x - 44} ${SOL + 10}C${x - 40} 360 ${x - 50} 200 ${x - 30} 0H${x + 30}C${x + 46} 200 ${x + 40} 360 ${x + 44} ${SOL + 10}Z" fill="url(#ep-tronc)" stroke="${INK}" stroke-width="3.5"/>`);
      s.push(`<path d="M${x - 44} ${SOL + 6}q-40 0 -70 20M${x + 44} ${SOL + 6}q40 0 70 20M${x - 20} ${SOL + 8}q-10 14 -30 24" fill="none" stroke="#3A2414" stroke-width="12" stroke-linecap="round"/>`);
      s.push(`<path d="M${x - 14} 120q6 60 -4 140M${x + 12} 280q-6 60 4 120" stroke="#1E140A" stroke-width="3" fill="none"/><ellipse cx="${x + sens * 6}" cy="330" rx="12" ry="18" fill="#1E140A" stroke="#5A3A1E" stroke-width="2"/>`); };
    arbre(190, 1); arbre(890, -1);
    [[60, 40, 110], [190, 10, 130], [330, -10, 110], [750, -10, 110], [890, 10, 130], [1020, 40, 110], [470, -40, 80], [610, -40, 80]].forEach(([x, y, R]) => {
      s.push(`<circle cx="${x}" cy="${y + 8}" r="${R}" fill="#123A1E"/><circle cx="${x}" cy="${y}" r="${R}" fill="#1E5A2A"/><circle cx="${x - R * .3}" cy="${y - R * .2}" r="${R * .55}" fill="#2E7A36" opacity=".8"/>`); });
    // ---- 5. LE SOCLE ET L'ÉPÉE LÉGENDAIRE (garde dorée, pierre verte au pommeau)
    { const x = 540, y = 400; s.push(`<path d="M${x - 70} ${y + 40}L${x - 56} ${y}H${x + 56}L${x + 70} ${y + 40}Z" fill="url(#ep-pierre)" stroke="${INK}" stroke-width="3"/><path d="M${x - 46} ${y}L${x - 38} ${y - 26}H${x + 38}L${x + 46} ${y}Z" fill="url(#ep-pierre)" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<path d="M${x - 30} ${y - 12}h60M${x - 50} ${y + 22}h100" stroke="#5A6458" stroke-width="2" stroke-dasharray="6 6"/><path d="M${x - 60} ${y + 38}q20 -14 34 0M${x + 26} ${y + 38}q18 -16 36 0" fill="#3A8A2A"/>`);
      s.push(`<path d="M${x - 7} ${y - 26}V${y - 120}L${x} ${y - 132}L${x + 7} ${y - 120}V${y - 26}Z" fill="url(#ep-lame)" stroke="${INK}" stroke-width="2.4"/><path d="M${x} ${y - 124}V${y - 30}" stroke="#C8D8E8" stroke-width="1.4"/>`);
      s.push(`<path d="M${x - 30} ${y - 132}Q${x} ${y - 124} ${x + 30} ${y - 132}L${x + 26} ${y - 140}Q${x} ${y - 134} ${x - 26} ${y - 140}Z" fill="#F2C43C" stroke="#6A4A06" stroke-width="2"/>`);
      s.push(`<rect x="${x - 5}" y="${y - 170}" width="10" height="32" rx="3" fill="#3A5AA8" stroke="${INK}" stroke-width="2"/><path d="M${x - 5} ${y - 162}h10M${x - 5} ${y - 152}h10" stroke="#8AA8E8" stroke-width="1.6"/><circle cx="${x}" cy="${y - 176}" r="7" fill="#3ACB6A" stroke="#6A4A06" stroke-width="2.4"/><circle cx="${x - 2}" cy="${y - 178}" r="2" fill="#E0FFE8"/>`);
      K.halo(x, y - 100, 120, "#FFF6C0", .4); }
    // ---- 6. le sol de la clairière : herbe, fougères, champignons lumineux, la cascade et la mare (à gauche)
    s.push(`<path d="M-10 ${SOL}Q270 ${SOL - 18} 540 ${SOL - 6}T1090 ${SOL}V${H + 10}H-10Z" fill="url(#ep-sol)" stroke="${INK}" stroke-width="3"/>`);
    for (let i = 0; i < 60; i++) { const x = r() * W, y = SOL + 6 + r() * (H - SOL); s.push(`<path d="M${f(x)} ${f(y)}l-3 -9M${f(x)} ${f(y)}l1 -11M${f(x)} ${f(y)}l5 -8" stroke="#7ACB4A" stroke-width="1.8" opacity=".7"/>`); }
    const fougere = (x, y, k, sd) => { let d = `M${x} ${y}q${sd * 30 * k} -40 ${sd * 70 * k} -50`; for (let i = 1; i < 7; i++) { const u = x + sd * i * 10 * k, v = y - i * 7 * k - i * i * .6 * k; d += `M${f(u)} ${f(v)}l${f(sd * 4 * k)} ${f(-14 * k)}M${f(u)} ${f(v)}l${f(sd * 12 * k)} ${f(4 * k)}`; } s.push(`<path d="${d}" fill="none" stroke="#3AAA3A" stroke-width="${f(3.2 * k)}" stroke-linecap="round"/>`); };
    fougere(250, SOL + 4, 1.2, 1); fougere(250, SOL + 4, 1.2, -1); fougere(830, SOL + 2, 1.1, -1); fougere(830, SOL + 2, 1.1, 1); fougere(330, SOL - 4, .8, -1); fougere(752, SOL - 2, .8, 1);
    for (let i = 0; i < 40; i++) { const x = r() * W, y = SOL + 20 + r() * (H - SOL - 20), c = ["#FFFFFF", "#FFE36A", "#FF9AC8", "#9AC8FF"][i % 4]; s.push(`<circle cx="${f(x)}" cy="${f(y)}" r="3.4" fill="${c}" stroke="#2A5A22" stroke-width=".8"/><circle cx="${f(x)}" cy="${f(y)}" r="1.2" fill="#F2A43A"/>`); }
    const CHAMP = [[290, SOL - 2, 1], [312, SOL + 4, .7], [778, SOL, .9], [800, SOL + 6, .6], [244, SOL + 30, .7]];
    CHAMP.forEach(([x, y, k]) => s.push(`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-4" y="-18" width="8" height="18" rx="3" fill="#E8F0E0" stroke="${INK}" stroke-width="1.6"/><path d="M-16 -16a16 13 0 0 1 32 0z" fill="#3AD8E8" stroke="#0E4A5A" stroke-width="2"/><circle cx="-6" cy="-22" r="2.4" fill="#E0FFFF"/><circle cx="5" cy="-24" r="2" fill="#E0FFFF"/></g>`));
    { const x = 846, y = 380; s.push(`<path d="M${x - 50} ${y + 20}L${x - 56} ${y - 70}L${x - 30} ${y - 96}L${x + 6} ${y - 90}L${x + 40} ${y - 100}L${x + 58} ${y - 66}L${x + 52} ${y + 20}Z" fill="#6A7468" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="M${x - 46} ${y - 40}l14 -6M${x + 34} ${y - 30}l14 4M${x - 40} ${y}l10 6M${x + 40} ${y - 70}l8 8" stroke="#3E4840" stroke-width="2.4"/><path d="M${x - 50} ${y - 72}q20 -16 40 -10q24 -16 52 2" fill="none" stroke="#4AAA3A" stroke-width="6" stroke-linecap="round"/>` +
        `<path d="M${x - 20} ${y - 86}h40v108h-40z" fill="#7AD8F0" stroke="#2A7A9A" stroke-width="2"/><path d="M${x - 10} ${y - 80}v96M${x + 8} ${y - 76}v90" stroke="#E0FAFF" stroke-width="2.4" opacity=".7"/>`);
      s.push(`<ellipse cx="${x}" cy="${y + 30}" rx="74" ry="16" fill="#3AA8D8" stroke="#1E5A7A" stroke-width="3"/><ellipse cx="${x - 14}" cy="${y + 26}" rx="34" ry="5" fill="#B8F0FF" opacity=".6"/>`); }
    // ---- 7. LES CINQ PIERRES RONDES GRAVÉES : chaque pilote dans une pierre, son nom gravé dessous
    const PORTR = [], PX = [388, 464, 540, 616, 692], PY = 478;
    COULEURS_5.forEach((c, k) => { const x = PX[k], y = PY - (k === 2 ? 6 : 0);
      s.push(`<ellipse cx="${x + 4}" cy="${y + 36}" rx="34" ry="7" fill="#000" opacity=".3"/><circle cx="${x}" cy="${y}" r="34" fill="url(#ep-pierre)" stroke="${INK}" stroke-width="3"/>`);
      for (let i = 0; i < 8; i++) { const t = i / 8 * TAU + .2; s.push(`<path d="M${f(x + Math.cos(t) * 28)} ${f(y + Math.sin(t) * 28)}l${f(Math.cos(t) * 4)} ${f(Math.sin(t) * 4)}" stroke="#3ACB8A" stroke-width="2.4" stroke-linecap="round"/>`); }
      s.push(`<path d="M${x - 30} ${y - 14}q10 -18 26 -20" fill="none" stroke="#5ACB4A" stroke-width="5" stroke-linecap="round"/>`, rondP(x, y, 24, c, INK));
      s.push(`<rect x="${x - 26}" y="${y + 34}" width="52" height="15" rx="4" fill="#5A6458" stroke="${INK}" stroke-width="1.4"/>`, nomP(k, x, y + 46, "#E8FFE8", "", 11));
      PORTR.push({ k, x, y, r: 20 }); });
    // ---- 8. la piste : un sentier de terre bordé de petites pierres
    K.route([[INK, 44, ` opacity=".35" filter="url(#ep-flou)"`], ["#8A9488", 38], ["#6A4A2A", 32], ["#A87A4A", 26], ["#C8A070", 4, ` stroke-dasharray="3 16" opacity=".7"`]]);
    K.depart();
    s.push(`<radialGradient id="ep-lum" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#FFF6C8" stop-opacity=".3"/><stop offset=".6" stop-color="#FFF6C8" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#ep-lum)"/>`);
    // ---- LA COUCHE VIVANTE
    // les fées : une petite lumière et ses ailes, qui volettent autour de l'épée et des pierres
    const fee = (c) => `<circle r="10" fill="${c}" opacity=".35"/><circle r="4.5" fill="#FFFFFF"/><ellipse cx="-6" cy="-4" rx="6" ry="3.4" fill="#E0F8FF" opacity=".8"/><ellipse cx="6" cy="-4" rx="6" ry="3.4" fill="#E0F8FF" opacity=".8"/>`;
    [[470, 260, "#9AE8FF", "0 0;60 -30;110 10;40 40;0 0", 9], [620, 330, "#FFB8F0", "0 0;-50 -40;-100 0;-40 30;0 0", 11], [300, 420, "#B8FFB0", "0 0;40 -60;90 -20;30 10;0 0", 10]].forEach(([x, y, c, v, d]) =>
      a.push(`<g transform="translate(${x} ${y})">${glisse(K, fee(c), v, d)}</g>`));
    // l'éclat qui court sur la lame
    a.push(palpite(K, 540, 290, `<path d="${etoileN(18, .2, 4)}" fill="#FFFFFF"/>`, ".2;1.2;.2", 2.6));
    // les feuilles qui tombent en tournoyant
    for (let i = 0; i < 6; i++) { const x = 140 + r() * 800, b = (i * 1.3).toFixed(1), d = (7 + r() * 3).toFixed(1); a.push(`<g opacity="${K.anime ? 0 : .9}">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;${f((r() - .5) * 120)} 380" dur="${d}s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="${d}s" begin="${b}s" repeatCount="indefinite"/>` : ""}<path d="M${f(x)} ${f(90 + r() * 40)}q8 -8 16 0q-8 8 -16 0z" fill="${["#7ACB3A", "#F2B43A", "#5AAA2A"][i % 3]}" stroke="#2A4A10" stroke-width="1"/></g>`); }
    // la cascade qui coule (traits qui descendent) et les champignons qui luisent
    for (let i = 0; i < 3; i++) a.push(`<path d="M${832 + i * 14} 300v14" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".8">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 92" dur="1.2s" begin="${(i * .4).toFixed(1)}s" repeatCount="indefinite"/>` : ""}</path>`);
    CHAMP.forEach(([x, y, k], i) => a.push(`<circle cx="${x}" cy="${f(y - 20 * k)}" r="${f(16 * k)}" fill="#7AF8FF" opacity=".2">${clin(K, ".05;.35;.05", 2.4, (i * .5).toFixed(1))}</circle>`));
    K.particules(16, "#E8FF9A", 2.4, "derive");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#ep-ciel)"/>`, "#FFE8A0", .04); RES.portraits = PORTR; RES.couleur = "#2E6A3A"; return RES;
  }

  /* =====================================================================
     Avril 2030 · LE VILLAGE GAULOIS (le petit village qui résiste, un jour de banquet)
     Une seule scène : le ciel d'été, la forêt de chênes et, au loin sur la colline, le camp aux tentes carrées des légions ;
     les huttes rondes au toit de chaume, la palissade de rondins ; devant, la barrière où sont pendus cinq boucliers ronds :
     chaque bouclier porte un pilote (portrait). À gauche le menhir, à droite le grand chaudron sur le feu et le sanglier à la broche.
     La piste est un chemin de terre battue bordé d'herbe. Vivant : la fumée des huttes, les bulles du chaudron, les flammes,
     les oiseaux, le poisson qui saute dans la rivière.
     ===================================================================== */
  function peindreGaulois(T, Z, def) {
    const K = kit(T, def, 3004, "ga-"), { s, a, r, f, W, H } = K, INK = "#2A1A0A", SOL = 500;
    s.push(`<linearGradient id="ga-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A9AE8"/><stop offset=".6" stop-color="#8ED0F8"/><stop offset="1" stop-color="#E0F4FF"/></linearGradient>`);
    s.push(`<linearGradient id="ga-chaume" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2CE6A"/><stop offset="1" stop-color="#B8862E"/></linearGradient>`);
    s.push(`<linearGradient id="ga-mur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C8A070"/><stop offset=".5" stop-color="#F2DCB0"/><stop offset="1" stop-color="#B08A5A"/></linearGradient>`);
    s.push(`<linearGradient id="ga-rondin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6A3E1A"/><stop offset=".45" stop-color="#B07A44"/><stop offset="1" stop-color="#5A3214"/></linearGradient>`);
    s.push(`<linearGradient id="ga-pre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ACB4A"/><stop offset="1" stop-color="#3E8A2A"/></linearGradient>`);
    s.push(`<radialGradient id="ga-marmite" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#6A6A72"/><stop offset=".6" stop-color="#2A2A30"/><stop offset="1" stop-color="#101014"/></radialGradient>`);
    // ---- 1. le soleil, les nuages, les collines et le camp des légions au loin (à droite)
    K.halo(160, 70, 220, "#FFF6C8", .7); s.push(`<circle cx="160" cy="70" r="40" fill="#FFF2A8"/>`);
    s.push(nuageR(420, 80, .7, "#FFFFFF", "#CFE8F8", .95), nuageR(760, 60, .55, "#FFFFFF", "#CFE8F8", .9), nuageR(980, 130, .5, "#FFFFFF", "#CFE8F8", .85));
    s.push(`<path d="M-10 300Q200 210 420 270T820 230T1090 260V${SOL}H-10Z" fill="#8ACB6A" stroke="#5A9A4A" stroke-width="3"/>`);
    for (let i = 0; i < 5; i++) { const x = 760 + i * 44, y = 232 + (i % 2) * 6; s.push(`<path d="M${x - 18} ${y + 18}L${x} ${y - 6}L${x + 18} ${y + 18}Z" fill="#F4EEDC" stroke="#8A6A4A" stroke-width="1.6"/><path d="M${x} ${y - 6}L${x - 5} ${y + 18}H${x + 5}Z" fill="#8A6A4A"/><path d="M${x} ${y - 6}v-6" stroke="#C8302A" stroke-width="2"/>`); }
    s.push(`<path d="M980 230V196M972 200h16" stroke="#6A4A2A" stroke-width="3"/><circle cx="980" cy="192" r="6" fill="#F2C43C" stroke="#6A4A06" stroke-width="1.6"/><path d="M968 206h24v10h-24z" fill="#C8302A"/>`);
    // la forêt de chênes derrière le village
    for (let i = 0; i < 16; i++) { const x = -20 + i * 74 + r() * 20, y = 300 + r() * 20, R = 40 + r() * 16; s.push(`<rect x="${f(x - 5)}" y="${f(y)}" width="10" height="60" fill="#5A3A1A"/><circle cx="${f(x)}" cy="${f(y - 6)}" r="${f(R)}" fill="#2E7A2E"/><circle cx="${f(x - R * .3)}" cy="${f(y - R * .3)}" r="${f(R * .5)}" fill="#4AA03A"/>`); }
    // ---- 2. la palissade de rondins pointus
    { let d = ""; for (let x = 130; x < 960; x += 22) { const h = 70 + (x * 7 % 13); d += `<path d="M${x} ${SOL - 60}V${SOL - 60 - h + 14}L${x + 10} ${SOL - 60 - h}L${x + 20} ${SOL - 60 - h + 14}V${SOL - 60}Z" fill="url(#ga-rondin)" stroke="${INK}" stroke-width="2"/>`; }
      s.push(d + `<path d="M126 ${SOL - 100}H962M126 ${SOL - 80}H962" stroke="#4A2A10" stroke-width="4"/>`); }
    // ---- 3. les huttes rondes au toit de chaume (la grande hutte du chef au milieu)
    const HUT = [];
    const hutte = (x, y, w, h, porte) => { HUT.push([x, y - h * 1.05]);
      s.push(`<path d="M${x - w / 2} ${y}V${y - h * .45}H${x + w / 2}V${y}Z" fill="url(#ga-mur)" stroke="${INK}" stroke-width="3"/>`);
      if (porte) s.push(`<path d="M${x - 12} ${y}v-28a12 12 0 0 1 24 0v28z" fill="#5A3214" stroke="${INK}" stroke-width="2"/>`);
      s.push(`<path d="M${x - w / 2 - 14} ${y - h * .4}Q${x - w * .2} ${y - h * 1.1} ${x} ${y - h * 1.1}Q${x + w * .2} ${y - h * 1.1} ${x + w / 2 + 14} ${y - h * .4}Q${x} ${y - h * .5} ${x - w / 2 - 14} ${y - h * .4}Z" fill="url(#ga-chaume)" stroke="${INK}" stroke-width="3"/>`);
      for (let i = 0; i < 7; i++) { const u = x - w / 2 + i * w / 6; s.push(`<path d="M${f(u)} ${f(y - h * .44)}Q${f((u + x) / 2)} ${f(y - h * .8)} ${x} ${f(y - h * 1.06)}" stroke="#A8782A" stroke-width="1.6" fill="none"/>`); }
      s.push(`<path d="M${x - w / 2 - 12} ${y - h * .42}q${w * .25} 10 ${w / 2 + 12} 6q${w * .25} 4 ${w / 2 + 12} -6" fill="none" stroke="#FFE69A" stroke-width="2.4"/>`); };
    hutte(250, SOL - 50, 120, 150, true); hutte(400, SOL - 70, 100, 130, true); hutte(540, SOL - 76, 160, 190, true); hutte(690, SOL - 70, 100, 130, true); hutte(836, SOL - 50, 120, 150, true);
    // le poteau du chef, son sanglier sculpté
    s.push(`<path d="M540 ${SOL - 270}V${SOL - 220}" stroke="${INK}" stroke-width="5"/><path d="M526 ${SOL - 282}q14 -10 30 -2q4 8 -6 10h-20q-8 -2 -4 -8z" fill="#8A5A2A" stroke="${INK}" stroke-width="2"/>`);
    // ---- 4. le pré, la rivière (en bas à gauche)
    s.push(`<path d="M-10 ${SOL}Q300 ${SOL - 14} 540 ${SOL}T1090 ${SOL - 6}V${H + 10}H-10Z" fill="url(#ga-pre)" stroke="#2E6A1E" stroke-width="3"/>`);
    s.push(`<path d="M-10 640Q200 600 380 680T560 730H-10Z" fill="#4AA8E0" stroke="#2A6A9A" stroke-width="3"/><path d="M40 650q40 -10 80 0M200 660q40 -8 70 4" stroke="#C8F0FF" stroke-width="3" fill="none" stroke-linecap="round"/>`);
    for (let i = 0; i < 50; i++) { const x = r() * W, y = SOL + 10 + r() * 200; s.push(`<path d="M${f(x)} ${f(y)}l-3 -8M${f(x)} ${f(y)}l2 -9M${f(x)} ${f(y)}l5 -7" stroke="#9AE06A" stroke-width="1.8" opacity=".75"/>`); }
    // ---- 5. le menhir (à gauche), un peu penché, sa mousse
    s.push(`<path d="M196 ${SOL + 10}C186 440 190 370 214 330C236 320 250 340 256 380C262 430 260 480 252 ${SOL + 10}Z" fill="#B8BCC4" stroke="${INK}" stroke-width="3.5"/><path d="M210 350q10 -14 30 -6M206 420q8 6 18 0" stroke="#7A808A" stroke-width="3" fill="none"/><path d="M198 ${SOL}q20 -14 52 0" fill="#5AAA3A"/>`);
    // ---- 6. le chaudron sur le feu et le sanglier à la broche (à droite)
    const CX = 870, CY = SOL + 30;
    s.push(`<path d="M${CX - 60} ${CY + 30}L${CX - 40} ${CY - 70}M${CX + 60} ${CY + 30}L${CX + 40} ${CY - 70}M${CX - 46} ${CY - 66}H${CX + 46}" stroke="#5A3214" stroke-width="6" stroke-linecap="round"/><path d="M${CX} ${CY - 66}V${CY - 40}" stroke="#2A2A30" stroke-width="3"/>`);
    s.push(`<path d="M${CX - 34} ${CY + 26}l12 -10l10 8l12 -12l10 10l12 -6l12 12z" fill="#8A3A1A"/><path d="M${CX - 50} ${CY - 34}H${CX + 50}C${CX + 50} ${CY + 6} ${CX + 30} ${CY + 18} ${CX} ${CY + 18}S${CX - 50} ${CY + 6} ${CX - 50} ${CY - 34}Z" fill="url(#ga-marmite)" stroke="${INK}" stroke-width="3"/>`);
    s.push(`<ellipse cx="${CX}" cy="${CY - 34}" rx="50" ry="9" fill="#5AD86A" stroke="${INK}" stroke-width="2.4"/><ellipse cx="${CX - 12}" cy="${CY - 36}" rx="20" ry="3" fill="#C8FFB0" opacity=".7"/>`);
    { const x = 722, y = SOL + 70; s.push(`<path d="M${x - 70} ${y}H${x + 70}" stroke="#5A3214" stroke-width="5" stroke-linecap="round"/><path d="M${x - 62} ${y + 30}L${x - 56} ${y - 6}M${x + 62} ${y + 30}L${x + 56} ${y - 6}" stroke="#5A3214" stroke-width="5"/>`);
      s.push(`<path d="M${x - 24} ${y - 16}l-4 -14M${x - 6} ${y - 20}l-2 -14M${x + 14} ${y - 18}l2 -14M${x + 30} ${y - 14}l4 -12" stroke="#7A3A14" stroke-width="6" stroke-linecap="round"/>` +
        `<ellipse cx="${x + 4}" cy="${y}" rx="42" ry="22" fill="#B0602A" stroke="${INK}" stroke-width="2.6"/><circle cx="${x - 38}" cy="${y + 2}" r="17" fill="#B0602A" stroke="${INK}" stroke-width="2.4"/>` +
        `<ellipse cx="${x - 56}" cy="${y + 6}" rx="7" ry="8" fill="#D88A5A" stroke="${INK}" stroke-width="2"/><circle cx="${x - 58}" cy="${y + 4}" r="1.4" fill="${INK}"/><circle cx="${x - 55}" cy="${y + 9}" r="1.4" fill="${INK}"/>` +
        `<path d="M${x - 40} ${y - 12}l-2 -12l10 8z" fill="#8A4A1A" stroke="${INK}" stroke-width="1.6"/><path d="M${x - 46} ${y + 14}q-6 6 -12 4" stroke="#FFF4E0" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="${x - 40}" cy="${y - 2}" r="2" fill="${INK}"/>` +
        `<path d="M${x - 16} ${y - 14}q24 -8 48 2" stroke="#E8A060" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${x + 44} ${y - 4}q10 -6 8 4" stroke="${INK}" stroke-width="2" fill="none"/>`); }
    // ---- 7. LA BARRIÈRE ET LES CINQ BOUCLIERS : chaque pilote sur un bouclier rond (bois peint à sa couleur, umbo de fer)
    s.push(`<path d="M330 ${SOL + 10}V${SOL - 70}M750 ${SOL + 10}V${SOL - 70}" stroke="url(#ga-rondin)" stroke-width="12"/><path d="M322 ${SOL - 56}H758M322 ${SOL - 10}H758" stroke="#8A5A2A" stroke-width="9" stroke-linecap="round"/>`);
    const PORTR = [], SX = [388, 464, 540, 616, 692], SY = SOL - 34;
    COULEURS_5.forEach((c, k) => { const x = SX[k], y = SY;
      s.push(`<circle cx="${x + 3}" cy="${y + 4}" r="35" fill="#000" opacity=".25"/><circle cx="${x}" cy="${y}" r="35" fill="${mixHex(c, "#5A3214", .35)}" stroke="${INK}" stroke-width="3"/>`);
      for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; s.push(`<path d="M${f(x + Math.cos(t) * 26)} ${f(y + Math.sin(t) * 26)}L${f(x + Math.cos(t) * 33)} ${f(y + Math.sin(t) * 33)}" stroke="${mixHex(c, "#FFFFFF", .4)}" stroke-width="4"/>`); }
      s.push(`<circle cx="${x}" cy="${y}" r="35" fill="none" stroke="#9AA0A8" stroke-width="3"/>`);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([u, v]) => s.push(`<circle cx="${f(x + u * 22)}" cy="${f(y + v * 22)}" r="2.6" fill="#D0D4DC" stroke="${INK}" stroke-width="1"/>`));
      s.push(rondP(x, y, 24, c, INK));
      s.push(`<rect x="${x - 26}" y="${y + 36}" width="52" height="15" rx="3" fill="#F4E6C0" stroke="${INK}" stroke-width="1.4"/>`, nomP(k, x, y + 48, INK, "", 11));
      PORTR.push({ k, x, y, r: 20 }); });
    // ---- 8. la piste : un chemin de terre battue
    K.route([[INK, 44, ` opacity=".3" filter="url(#ga-flou)"`], ["#5A8A2A", 38], ["#C8965A", 32], ["#DDB078", 22], ["#B07A44", 3, ` stroke-dasharray="2 14"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // la fumée qui monte des huttes
    // (allégée le 09/12/2026 pour la fluidité ×4 : une bouffée de fumée sur trois huttes, trois bulles, les trois flammes d'un seul mouvement, moins d'étincelles)
    // la fumée qui monte des huttes
    HUT.filter((_, i) => i % 2 === 0).forEach(([x, y], i) => a.push(`<circle cx="${x}" cy="${f(y - 4)}" r="10" fill="#F4F4F8" opacity="${K.anime ? 0 : .4}">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;14 -64" dur="4.4s" begin="${(i * 1.4).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.6;0" dur="4.4s" begin="${(i * 1.4).toFixed(1)}s" repeatCount="indefinite"/>` : ""}</circle>`));
    // les bulles du chaudron
    for (let i = 0; i < 3; i++) a.push(`<circle cx="${CX - 24 + i * 24}" cy="${CY - 36}" r="${4 + i % 2}" fill="#9AF08A" stroke="#2A6A1E" stroke-width="1.4" opacity="${K.anime ? 0 : .9}">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;${(i - 1) * 3} -28" dur="1.8s" begin="${(i * .6).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="1.8s" begin="${(i * .6).toFixed(1)}s" repeatCount="indefinite"/>` : ""}</circle>`);
    // les flammes sous le chaudron (un seul mouvement pour les trois)
    a.push(palpite(K, CX, CY + 26, [[-14, "#FF6A1A"], [14, "#FF6A1A"], [0, "#FFB21A"]].map(([u, c]) => `<path d="M${u - 9} 0Q${u - 10} -16 ${u} -30Q${u + 10} -16 ${u + 9} 0Z" fill="${c}"/>`).join(""), "1 1;1 1.3;1 1", .6, 0));
    // les oiseaux qui passent
    { const o = (x, y) => `<path d="M${x - 10} ${y}q5 -6 10 0q5 -6 10 0" fill="none" stroke="#2A3A4A" stroke-width="2.4" stroke-linecap="round"/>`; a.push(glisse(K, o(300, 150) + o(326, 138) + o(344, 158), "-400 20;900 -30", 26)); }
    // le poisson qui saute dans la rivière
    a.push(`<g transform="translate(240 668)"><g>${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;30 -46;60 0;60 0" keyTimes="0;.15;.3;1" dur="5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.02;.28;.3;1" dur="5s" repeatCount="indefinite"/>` : ""}<path d="M-14 0q14 -10 26 0q-12 10 -26 0zM12 0l8 -6v12z" fill="#F2A43A" stroke="${INK}" stroke-width="1.6" opacity="${K.anime ? 1 : 0}"/></g></g>`);
    K.particules(4, "#FFF6B0", 2, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#ga-ciel)"/>`, "#FFE0A0", .05); RES.portraits = PORTR; RES.couleur = "#8ED0F8"; return RES;
  }

  /* =====================================================================
     Mai 2030 · L'ÎLE DES ANIMAUX (un village paisible au bord de la mer, jeu de vie tranquille)
     Une seule scène : la mer turquoise tout autour, l'île d'herbe tendre, la rivière et son petit pont de bois, les arbres
     fruitiers ronds (pommes, oranges, pêches), la place avec son panneau d'affichage et son lampadaire ; au milieu, cinq petites
     maisons aux toits de couleur : à chaque fenêtre ronde, un pilote (portrait). En bas la plage, ses coquillages et le ponton.
     La piste est un chemin de sable bordé de fleurs. Vivant : le ballon et son cadeau qui passent, les papillons, les vagues,
     le poisson qui saute, la fumée des cheminées, les fruits qui brillent.
     ===================================================================== */
  function peindreAnimaux(T, Z, def) {
    const K = kit(T, def, 3005, "an-"), { s, a, r, f, W, H } = K, INK = "#2A3A2A", HZ = 150;
    s.push(`<linearGradient id="an-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FCBF8"/><stop offset="1" stop-color="#D8F2FF"/></linearGradient>`);
    s.push(`<linearGradient id="an-mer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3AB8D8"/><stop offset="1" stop-color="#7AE0E8"/></linearGradient>`);
    s.push(`<linearGradient id="an-herbe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9AE06A"/><stop offset="1" stop-color="#6AC24A"/></linearGradient>`);
    s.push(`<linearGradient id="an-mur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6E4"/><stop offset="1" stop-color="#E8D8BA"/></linearGradient>`);
    s.push(`<pattern id="an-damier" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#8AD65A"/><rect width="12" height="12" fill="#98DE68"/><rect x="12" y="12" width="12" height="12" fill="#98DE68"/></pattern>`);
    // ---- 1. le ciel, les nuages ronds, la mer et ses petites îles au loin
    s.push(`<rect y="${HZ}" width="${W}" height="${H - HZ}" fill="url(#an-mer)"/>`);
    s.push(nuageR(200, 60, .55, "#FFFFFF", "#D8EEFA"), nuageR(560, 40, .45, "#FFFFFF", "#D8EEFA"), nuageR(900, 74, .6, "#FFFFFF", "#D8EEFA"));
    s.push(`<path d="M720 ${HZ}q30 -24 60 0zM820 ${HZ}q16 -12 32 0z" fill="#6AA87A"/>`);
    for (let i = 0; i < 14; i++) s.push(`<path d="M${f(r() * W)} ${f(HZ + 10 + r() * 40)}h${f(16 + r() * 20)}" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`);
    // ---- 2. l'île : la plage, puis l'herbe en damier doux (comme un terrain bien entretenu), ses falaises claires
    const ILE = `M60 ${HZ + 70}Q170 ${HZ + 34} 300 ${HZ + 52}T540 ${HZ + 40}T790 ${HZ + 54}T1030 ${HZ + 70}Q1070 400 1020 600Q900 690 540 690T60 600Q10 400 60 ${HZ + 70}Z`;
    s.push(`<path d="${ILE}" fill="#F4E2A8" stroke="#C8A86A" stroke-width="4" transform="translate(0 18)"/><path d="${ILE}" fill="url(#an-damier)" stroke="#4A9A3A" stroke-width="4"/>`);
    // ---- 3. la rivière (de la falaise du fond jusqu'à la mer, à gauche) et son pont de bois
    s.push(`<path d="M282 ${HZ + 40}C300 300 220 380 270 470S200 600 150 700" fill="none" stroke="#C8E8C8" stroke-width="54" stroke-linecap="round"/><path d="M282 ${HZ + 40}C300 300 220 380 270 470S200 600 150 700" fill="none" stroke="#4ABCE0" stroke-width="42" stroke-linecap="round"/>`);
    s.push(`<path d="M276 ${HZ + 80}q-6 20 4 40M262 360q-6 20 6 40" stroke="#C8F4FF" stroke-width="3" fill="none" stroke-linecap="round"/>`);
    { const y = 420; s.push(`<path d="M218 ${y}Q262 ${y - 16} 306 ${y}V${y + 26}Q262 ${y + 10} 218 ${y + 26}Z" fill="#C8905A" stroke="${INK}" stroke-width="2.6"/>`);
      for (let x = 226; x < 304; x += 12) s.push(`<path d="M${x} ${f(y + 2 - 12 * Math.sin((x - 218) / 88 * PI))}v24" stroke="#8A5A2A" stroke-width="1.6"/>`);
      s.push(`<path d="M218 ${y}Q262 ${y - 16} 306 ${y}" fill="none" stroke="#8A5A2A" stroke-width="4"/>`); }
    // ---- 4. les arbres fruitiers (ronds, généreux) et quelques pins
    const FRUITS = [];
    const arbre = (x, y, k, fr) => { s.push(`<ellipse cx="${x}" cy="${y + 4}" rx="${30 * k}" ry="${8 * k}" fill="#3A7A2A" opacity=".35"/><rect x="${x - 6 * k}" y="${y - 30 * k}" width="${12 * k}" height="${32 * k}" rx="3" fill="#A86A3A" stroke="${INK}" stroke-width="2"/>`);
      s.push(`<circle cx="${x}" cy="${y - 58 * k}" r="${38 * k}" fill="#3EA03A" stroke="${INK}" stroke-width="2.6"/><circle cx="${x - 12 * k}" cy="${y - 70 * k}" r="${18 * k}" fill="#6ACB4A"/>`);
      if (fr) [[-16, -48], [14, -66], [6, -40], [-4, -78], [22, -46]].forEach(([u, v]) => { s.push(`<circle cx="${f(x + u * k)}" cy="${f(y + v * k)}" r="${f(5.4 * k)}" fill="${fr}" stroke="${INK}" stroke-width="1.4"/>`); FRUITS.push([x + u * k, y + v * k]); }); };
    arbre(170, 330, 1, "#E8302A"); arbre(372, 300, .9, "#FF9A2A"); arbre(540, 290, 1.05, "#FFB0A0"); arbre(712, 300, .9, "#E8302A"); arbre(900, 330, 1, "#FF9A2A");
    arbre(132, 520, .8, null); arbre(960, 520, .85, "#FFB0A0");
    // la place : le panneau d'affichage et le lampadaire
    s.push(`<path d="M818 ${400}v40M866 400v40" stroke="#8A5A2A" stroke-width="5"/><rect x="806" y="368" width="72" height="44" rx="4" fill="#C8905A" stroke="${INK}" stroke-width="2.6"/><rect x="814" y="376" width="22" height="16" fill="#FFF6D0" transform="rotate(-6 825 384)"/><rect x="842" y="378" width="26" height="20" fill="#D8F0FF" transform="rotate(5 855 388)"/>`);
    s.push(`<path d="M196 470V400" stroke="#4A5A6A" stroke-width="5"/><path d="M184 400h24l-4 -16h-16z" fill="#FFF2A8" stroke="${INK}" stroke-width="2.4"/><path d="M190 384h12" stroke="${INK}" stroke-width="3"/>`);
    // ---- 5. LES CINQ MAISONNETTES : toit à la couleur du pilote, fenêtre ronde = son portrait, sa boîte aux lettres à son nom
    const PORTR = [], MX = [388, 464, 540, 616, 692], MY = 470, CHEM = [];
    COULEURS_5.forEach((c, k) => { const x = MX[k], y = MY + (k % 2 ? 8 : 0);
      s.push(`<ellipse cx="${x}" cy="${y + 6}" rx="40" ry="8" fill="#3A7A2A" opacity=".3"/><rect x="${x - 30}" y="${y - 58}" width="60" height="62" rx="4" fill="url(#an-mur)" stroke="${INK}" stroke-width="2.6"/>`);
      s.push(`<rect x="${x + 14}" y="${y - 96}" width="10" height="22" fill="#B87A5A" stroke="${INK}" stroke-width="2"/>`); CHEM.push([x + 19, y - 98]);
      s.push(`<path d="M${x - 40} ${y - 52}L${x} ${y - 92}L${x + 40} ${y - 52}Z" fill="${c}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${x - 28} ${y - 58}L${x} ${y - 84}" stroke="#FFFFFF" stroke-width="2.4" opacity=".45"/>`);
      s.push(`<path d="M${x - 8} ${y + 4}v-18a8 8 0 0 1 16 0v18z" fill="#A86A3A" stroke="${INK}" stroke-width="1.6" transform="translate(${k % 2 ? 14 : -14} 0)"/>`);
      s.push(rondP(x, y - 36, 24, c, INK));
      s.push(`<rect x="${x - 26}" y="${y + 10}" width="52" height="15" rx="7" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4"/>`, nomP(k, x, y + 22, INK, "", 11, "Trebuchet MS, Arial, sans-serif"));
      PORTR.push({ k, x, y: y - 36, r: 20 }); });
    // les fleurs du village, la plage et ses coquillages, le ponton
    for (let i = 0; i < 46; i++) { const x = 90 + r() * 900, y = 360 + r() * 300; if (Math.abs(x - 540) < 200 && y < 530) continue; const c = ["#FF6A8A", "#FFE36A", "#FFFFFF", "#B88AFF"][i % 4];
      s.push(`<g transform="translate(${f(x)} ${f(y)})"><circle cx="-3" r="3" fill="${c}"/><circle cx="3" r="3" fill="${c}"/><circle cy="-3" r="3" fill="${c}"/><circle cy="3" r="3" fill="${c}"/><circle r="2" fill="#F2A43A"/></g>`); }
    [[620, 686], [700, 690], [420, 692]].forEach(([x, y]) => s.push(`<path d="M${x - 8} ${y}q8 -14 16 0z" fill="#FFC8B8" stroke="${INK}" stroke-width="1.4"/><path d="M${x} ${y}v-9M${x - 4} ${y}l2 -8M${x + 4} ${y}l-2 -8" stroke="#E0907A" stroke-width="1"/>`));
    s.push(`<path d="M1000 470H1080M1000 494H1080" stroke="#8A5A2A" stroke-width="4"/><rect x="1000" y="470" width="90" height="24" fill="#C8905A" stroke="${INK}" stroke-width="2"/>`);
    // ---- 6. la piste : un chemin de sable clair bordé d'herbe foncée
    K.route([[INK, 42, ` opacity=".25" filter="url(#an-flou)"`], ["#4A9A3A", 36], ["#F2DCA8", 30], ["#FFF0CC", 18], ["#D8B878", 2.4, ` stroke-dasharray="2 12"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // le ballon et son cadeau qui traversent le ciel
    a.push(glisse(K, `<g transform="translate(120 110)"><path d="M0 -16v30" stroke="#6A6A6A" stroke-width="1.4"/><ellipse cy="-36" rx="16" ry="20" fill="#FF5A7A" stroke="${INK}" stroke-width="2"/><path d="M-6 -46q4 -6 10 -4" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="-11" y="12" width="22" height="18" rx="2" fill="#FFE36A" stroke="${INK}" stroke-width="2"/><path d="M0 12v18M-11 20h22" stroke="#3AA8E8" stroke-width="3"/></g>`,
      "-200 10;300 -10;600 10;900 -14;1200 10", 34));
    // les vagues qui viennent lécher la plage
    for (let i = 0; i < 4; i++) a.push(`<path d="M${120 + i * 240} 708q20 -8 40 0q20 8 40 0" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".7">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;10 -6;0 0" dur="${(3 + i * .4).toFixed(1)}s" repeatCount="indefinite"/>` : ""}</path>`);
    // la fumée des cheminées
    CHEM.forEach(([x, y], i) => a.push(`<circle cx="${x}" cy="${y}" r="6" fill="#FFFFFF" opacity="${K.anime ? 0 : .5}">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;8 -36" dur="3s" begin="${(i * .6).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="3s" begin="${(i * .6).toFixed(1)}s" repeatCount="indefinite"/>` : ""}</circle>`));
    // les papillons
    [[330, 560, "#FFB0E0", 0], [760, 540, "#FFE36A", 1], [600, 380, "#9AD8FF", 2]].forEach(([x, y, c, q]) => { const ailes = `<g>${K.anime ? `<animateTransform attributeName="transform" type="scale" values="1 1;.25 1;1 1" dur=".35s" repeatCount="indefinite"/>` : ""}<ellipse cx="-6" cy="-4" rx="7" ry="5" fill="${c}" stroke="${INK}" stroke-width="1.2"/><ellipse cx="6" cy="-4" rx="7" ry="5" fill="${c}" stroke="${INK}" stroke-width="1.2"/></g>`;
      a.push(`<g transform="translate(${x} ${y})">${glisse(K, ailes, `0 0;${q % 2 ? -40 : 36} -24;${q % 2 ? -10 : 60} 8;0 0`, 9 + q * 2)}</g>`); });
    // le poisson qui saute dans la rivière
    a.push(`<g transform="translate(244 560)"><g opacity="${K.anime ? 0 : 0}">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;18 -38;36 0;36 0" keyTimes="0;.12;.24;1" dur="6s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.02;.22;.24;1" dur="6s" repeatCount="indefinite"/>` : ""}<path d="M-12 0q12 -9 22 0q-10 9 -22 0zM10 0l7 -5v10z" fill="#5A8AC8" stroke="${INK}" stroke-width="1.4"/></g></g>`);
    // les fruits qui brillent
    FRUITS.filter((_, i) => i % 3 === 0).forEach(([x, y], i) => a.push(`<circle cx="${f(x - 1.6)}" cy="${f(y - 1.8)}" r="1.8" fill="#FFFFFF">${clin(K, "0;1;0", 2.4, (i * .4).toFixed(1))}</circle>`));
    K.particules(8, "#FFFFFF", 2, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#an-ciel)"/>`, "#FFF0C0", .04); RES.portraits = PORTR; RES.couleur = "#7AE0E8"; return RES;
  }

  /* =====================================================================
     Juin 2030 · L'ÎLE DU DERNIER SURVIVANT (le grand saut en parachute au-dessus de l'île, jeu de bataille royale)
     Une seule scène : le ciel du matin, l'île vue de loin (collines, petit bourg, phare, palmiers, cabane), la tempête violette
     qui se referme par la droite ; dans le ciel, cinq parachutes aux couleurs des pilotes : sous chaque voile, un pilote (portrait).
     La caisse de ravitaillement descend sous son ballon, une fumée de signal monte de la plage. La piste est une route de
     terre rouge bordée de blanc. Vivant : l'avion-cargo qui passe, la tempête qui gronde et ses éclairs, la caisse qui descend,
     les petits parachutistes au loin, la fumée de signal, les mouettes.
     ===================================================================== */
  function peindreSurvie(T, Z, def) {
    const K = kit(T, def, 3006, "su-"), { s, a, r, f, W, H } = K, INK = "#14202A", SOL = 500;
    s.push(`<linearGradient id="su-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A7AD8"/><stop offset=".55" stop-color="#8ACBF8"/><stop offset="1" stop-color="#FFE0B8"/></linearGradient>`);
    s.push(`<linearGradient id="su-tempete" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A3AE8" stop-opacity="0"/><stop offset=".25" stop-color="#8A3AE8" stop-opacity=".45"/><stop offset="1" stop-color="#4A1A8A" stop-opacity=".8"/></linearGradient>`);
    s.push(`<linearGradient id="su-mer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3AA0D8"/><stop offset="1" stop-color="#1E6AA8"/></linearGradient>`);
    s.push(`<linearGradient id="su-herbe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ACB4A"/><stop offset="1" stop-color="#3A8A2A"/></linearGradient>`);
    // ---- 1. le soleil du matin, quelques nuages, la mer
    K.halo(180, 420, 260, "#FFE8B0", .6);
    s.push(nuageR(240, 90, .6, "#FFFFFF", "#CFE4F8", .9), nuageR(620, 60, .5, "#FFFFFF", "#CFE4F8", .85), nuageR(840, 150, .45, "#FFFFFF", "#CFE4F8", .8));
    s.push(`<rect y="420" width="${W}" height="${H - 420}" fill="url(#su-mer)"/>`);
    // ---- 2. l'île : collines, petit bourg, phare, palmiers ; la plage
    s.push(`<path d="M-10 ${SOL}Q60 430 160 440Q260 380 380 420Q500 360 640 410Q760 380 860 430Q960 420 1090 450V${H + 10}H-10Z" fill="url(#su-herbe)" stroke="#2A6A1E" stroke-width="3"/>`);
    s.push(`<path d="M-10 ${SOL - 20}Q300 ${SOL - 34} 540 ${SOL - 20}T1090 ${SOL - 26}V${H + 10}H-10Z" fill="#8ACB5A" stroke="#4A8A2A" stroke-width="3"/>`);
    // le petit bourg sur la colline (maisons à toits rouges, château d'eau)
    [[560, 400, 40, 30], [604, 392, 34, 38], [648, 404, 44, 26], [700, 396, 30, 34]].forEach(([x, y, w, h]) => s.push(`<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="#F4EEDC" stroke="${INK}" stroke-width="2"/><path d="M${x - w / 2 - 4} ${y - h}L${x} ${y - h - 16}L${x + w / 2 + 4} ${y - h}Z" fill="#C8463A" stroke="${INK}" stroke-width="2"/><rect x="${x - 5}" y="${y - h + 8}" width="10" height="9" fill="#5A7AA8"/>`));
    s.push(`<path d="M470 404l6 -44M498 404l-6 -44" stroke="#6A7480" stroke-width="3"/><ellipse cx="484" cy="352" rx="20" ry="12" fill="#9AA4B0" stroke="${INK}" stroke-width="2"/>`);
    // le phare (à gauche, sur la pointe)
    s.push(`<path d="M150 440L158 340H178L186 440Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.6"/><path d="M154 400H182M156 370H180" stroke="#E8302A" stroke-width="9"/><rect x="154" y="324" width="28" height="18" fill="#FFE36A" stroke="${INK}" stroke-width="2.4"/><path d="M150 324L168 308L186 324Z" fill="#C8302A" stroke="${INK}" stroke-width="2.4"/>`);
    // les palmiers
    const palmier = (x, y, k) => { s.push(`<path d="M${x} ${y}q${6 * k} ${-40 * k} ${-4 * k} ${-80 * k}" stroke="#8A5A2A" stroke-width="${7 * k}" fill="none" stroke-linecap="round"/>`);
      for (let i = 0; i < 5; i++) { const t = -PI + i / 4 * PI; s.push(`<path d="M${f(x - 4 * k)} ${f(y - 80 * k)}q${f(Math.cos(t) * 20 * k)} ${f(-14 * k)} ${f(Math.cos(t) * 40 * k)} ${f(Math.abs(Math.sin(t)) * 6 * k + 12 * k)}" stroke="#2E9A3A" stroke-width="${f(6 * k)}" fill="none" stroke-linecap="round"/>`); } };
    palmier(250, 470, 1); palmier(290, 474, .8); palmier(820, 470, .9); palmier(860, 476, 1.1);
    // la cabane et le grand arbre (à droite), la fumée de signal sur la plage (couche vivante)
    s.push(`<rect x="900" y="${SOL - 34}" width="60" height="40" fill="#A8703A" stroke="${INK}" stroke-width="2.4"/><path d="M892 ${SOL - 34}L930 ${SOL - 60}L968 ${SOL - 34}Z" fill="#6A4A2A" stroke="${INK}" stroke-width="2.4"/><rect x="924" y="${SOL - 20}" width="14" height="26" fill="#4A2A10"/>`);
    // le pré du bas : herbes et rochers
    for (let i = 0; i < 40; i++) { const x = r() * W, y = SOL + 10 + r() * 200; s.push(`<path d="M${f(x)} ${f(y)}l-3 -8M${f(x)} ${f(y)}l2 -9M${f(x)} ${f(y)}l5 -7" stroke="#B8F08A" stroke-width="1.8" opacity=".7"/>`); }
    for (let i = 0; i < 12; i++) { const x = 330 + i * 46 + r() * 20, y = 450 + r() * 16; if (x > 760) break; s.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(13 + r() * 6)}" fill="#2E8A3A" stroke="#1E5A22" stroke-width="2"/><circle cx="${f(x - 4)}" cy="${f(y - 5)}" r="6" fill="#5ABF4A"/>`); }
    // la tour de guet en bois (sur la colline de gauche)
    s.push(`<path d="M330 452L344 380M378 452L364 380M334 430H374M338 404H370M334 430L370 404M374 430L338 404" stroke="#7A4A1E" stroke-width="4"/><rect x="334" y="368" width="40" height="14" fill="#A8703A" stroke="${INK}" stroke-width="2"/><path d="M330 368L354 346L378 368Z" fill="#6A4A2A" stroke="${INK}" stroke-width="2"/>`);
    // la zone d'atterrissage : la grande cible peinte dans le pré, et le coffre doré au milieu
    [[170, "#FFFFFF"], [138, "#E8443A"], [104, "#FFFFFF"], [70, "#E8443A"], [36, "#FFD43B"]].forEach(([R, c]) => s.push(`<ellipse cx="540" cy="548" rx="${R}" ry="${f(R * .22)}" fill="${c}" stroke="${INK}" stroke-width="2" opacity=".92"/>`));
    s.push(`<g transform="translate(540 544)"><rect x="-26" y="-22" width="52" height="30" rx="3" fill="#C8862A" stroke="${INK}" stroke-width="2.6"/><path d="M-26 -22Q0 -40 26 -22Z" fill="#E8A83A" stroke="${INK}" stroke-width="2.6"/><path d="M-26 -10H26M-14 -22V8M14 -22V8" stroke="#FFE36A" stroke-width="3"/><rect x="-5" y="-16" width="10" height="10" rx="2" fill="#FFE36A" stroke="${INK}" stroke-width="1.6"/></g>`);
    [[300, 590, 1], [800, 600, .8], [210, 560, .7]].forEach(([x, y, k]) => s.push(`<path d="M${x - 30 * k} ${y}q4 ${-28 * k} ${30 * k} ${-30 * k}q24 4 ${30 * k} ${30 * k}z" fill="#9AA0A8" stroke="${INK}" stroke-width="2.4"/>`));
    // ---- 3. la tempête violette qui se referme par la droite (son bord lumineux)
    s.push(`<path d="M820 0Q790 200 840 360T820 ${H}H${W + 10}V0Z" fill="url(#su-tempete)"/><path d="M820 0Q790 200 840 360T820 ${H}" fill="none" stroke="#D8A8FF" stroke-width="4" opacity=".7"/>`);
    // ---- 4. LES CINQ PARACHUTES : la voile à la couleur du pilote, les suspentes, le pilote (portrait), son nom sur le sac
    const PORTR = [], PX = [388, 464, 540, 616, 692], PY = [330, 296, 318, 290, 326];
    COULEURS_5.forEach((c, k) => { const x = PX[k], y = PY[k], cy = y - 78;
      s.push(`<path d="M${x - 22} ${y - 12}L${x - 34} ${cy + 4}M${x - 8} ${y - 18}L${x - 12} ${cy + 8}M${x + 8} ${y - 18}L${x + 12} ${cy + 8}M${x + 22} ${y - 12}L${x + 34} ${cy + 4}" stroke="#E8ECF0" stroke-width="1.6"/>`);
      s.push(`<path d="M${x - 36} ${cy + 6}C${x - 36} ${cy - 34} ${x + 36} ${cy - 34} ${x + 36} ${cy + 6}Q${x + 27} ${cy} ${x + 18} ${cy + 6}Q${x + 9} ${cy} ${x} ${cy + 6}Q${x - 9} ${cy} ${x - 18} ${cy + 6}Q${x - 27} ${cy} ${x - 36} ${cy + 6}Z" fill="${c}" stroke="${INK}" stroke-width="2.6"/>`);
      s.push(`<path d="M${x - 12} ${cy - 22}Q${x} ${cy - 26} ${x + 12} ${cy - 22}L${x + 6} ${cy + 4}H${x - 6}Z" fill="#FFFFFF" opacity=".55"/><path d="M${x - 26} ${cy - 10}q10 -12 22 -16" stroke="#FFFFFF" stroke-width="2.4" fill="none" opacity=".5" stroke-linecap="round"/>`);
      s.push(`<path d="M${x - 14} ${y + 18}L${x - 20} ${y + 40}M${x + 14} ${y + 18}L${x + 20} ${y + 40}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`);
      s.push(rondP(x, y, 24, c, INK));
      s.push(`<rect x="${x - 26}" y="${y + 24}" width="52" height="15" rx="4" fill="#3A4A2A" stroke="${INK}" stroke-width="1.4"/>`, nomP(k, x, y + 36, "#FFFFFF", "", 11, "Trebuchet MS, Arial, sans-serif"));
      PORTR.push({ k, x, y, r: 20 }); });
    // ---- 5. la piste : une route de terre rouge bordée de blanc
    K.route([[INK, 44, ` opacity=".3" filter="url(#su-flou)"`], ["#F4F0E8", 36], ["#B8603A", 30], ["#D07A4A", 20], ["#F4F0E8", 2.2, ` stroke-dasharray="12 12" opacity=".7"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // l'avion-cargo qui traverse le ciel (rampe ouverte)
    a.push(glisse(K, `<g transform="translate(0 150)"><path d="M0 0Q4 -16 30 -18H150Q176 -16 182 -4L196 -2Q200 8 186 10H20Q2 10 0 0Z" fill="#8A9AA8" stroke="${INK}" stroke-width="2.4"/><path d="M60 -6L110 -46H130L104 -6Z" fill="#6A7A88" stroke="${INK}" stroke-width="2"/><path d="M8 -16L-8 -40H8L24 -16Z" fill="#6A7A88" stroke="${INK}" stroke-width="2"/>` +
      [40, 60, 80, 100, 120, 140].map(x => `<circle cx="${x}" cy="-6" r="3" fill="#D8F0FF"/>`).join("") + `<path d="M-2 4L-24 18" stroke="#5A6A78" stroke-width="4"/></g>`, "-260 0;1300 -40", 22));
    // la tempête : son bord qui ondule et ses éclairs
    a.push(`<path d="M820 0Q790 200 840 360T820 ${H}" fill="none" stroke="#F0D8FF" stroke-width="6" opacity=".35">${clin(K, ".15;.55;.15", 2.2)}</path>`);
    [[930, 160, 0], [1000, 420, 1.7]].forEach(([x, y, b]) => a.push(`<path d="M${x} ${y}l-14 34h12l-16 40l30 -46h-12l12 -28z" fill="#FFF6FF" opacity="0">${K.anime ? `<animate attributeName="opacity" values="0;0;1;0;1;0;0" keyTimes="0;.8;.82;.85;.87;.9;1" dur="4.4s" begin="${b}s" repeatCount="indefinite"/>` : ""}</path>`));
    // la caisse de ravitaillement qui descend sous son ballon bleu
    a.push(glisse(K, `<g transform="translate(860 70)"><path d="M-10 18L0 40M10 18L0 40" stroke="#E8ECF0" stroke-width="1.4"/><ellipse cy="0" rx="18" ry="22" fill="#3AA8E8" stroke="${INK}" stroke-width="2"/><rect x="-12" y="40" width="24" height="20" rx="2" fill="#E8A83A" stroke="${INK}" stroke-width="2"/><path d="M-12 50h24M0 40v20" stroke="#8A5A10" stroke-width="2"/></g>`, "0 0;-10 120;0 240;-6 300", 16, `<animate attributeName="opacity" values="1;1;0" keyTimes="0;.9;1" dur="16s" repeatCount="indefinite"/>`));
    // les petits parachutistes au loin
    [[120, 200, 0], [300, 160, 3], [760, 120, 6]].forEach(([x, y, b]) => a.push(`<g transform="translate(${x} ${y})"><g>${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;10 160" dur="12s" begin="${b}s" repeatCount="indefinite"/>` : ""}<path d="M-9 0a9 7 0 0 1 18 0z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4"/><path d="M-8 0l7 10M8 0l-7 10" stroke="#E8ECF0" stroke-width="1"/><circle cy="12" r="2.6" fill="${INK}"/></g></g>`));
    // le coffre doré qui brille
    a.push(`<circle cx="540" cy="532" r="40" fill="#FFE36A" opacity=".2">${clin(K, ".05;.35;.05", 1.8)}</circle>`, palpite(K, 520, 524, `<path d="${etoileN(12, .25, 4)}" fill="#FFFFFF"/>`, ".2;1.1;.2", 1.6));
    // la fumée de signal sur la plage
    for (let i = 0; i < 3; i++) a.push(`<circle cx="760" cy="${SOL + 26}" r="${9 + i * 3}" fill="#FF5A9A" opacity="${K.anime ? 0 : .4}">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;${10 + i * 5} -80" dur="3.6s" begin="${(i * 1.2).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.7;0" dur="3.6s" begin="${(i * 1.2).toFixed(1)}s" repeatCount="indefinite"/>` : ""}</circle>`);
    s.push(`<rect x="756" y="${SOL + 26}" width="8" height="14" fill="#E8302A" stroke="${INK}" stroke-width="1.4"/>`);
    // les mouettes
    { const o = (x, y) => `<path d="M${x - 9} ${y}q4 -5 9 0q5 -5 9 0" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>`; a.push(glisse(K, o(200, 240) + o(226, 228), "0 0;300 -20;600 10", 30)); }
    K.particules(6, "#FFFFFF", 2, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#su-ciel)"/>`, "#FFE0A0", .04); RES.portraits = PORTR; RES.couleur = "#8ACBF8"; return RES;
  }

  /* =====================================================================
     Juillet 2030 · LE FAR WEST (la grand-rue d'une ville de l'Ouest, au coucher du soleil)
     Une seule scène : le ciel orange, les grandes buttes rouges du désert et le train à vapeur qui passe au loin ; la grand-rue
     et ses façades de bois (le saloon, le bureau du shérif, le magasin), le château d'eau et l'éolienne ; devant, le panneau
     des avis de recherche : cinq affiches « WANTED », chacune avec un pilote (portrait) et sa prime. Cactus, tonneaux, roue de
     chariot. La piste est une piste de terre poussiéreuse. Vivant : la boule d'herbe sèche qui roule, l'éolienne qui tourne,
     les vautours qui tournent, la fumée du train, la poussière, la lanterne du saloon.
     ===================================================================== */
  function peindreFarWest(T, Z, def) {
    const K = kit(T, def, 3007, "fw-"), { s, a, r, f, W, H } = K, INK = "#2A140A", SOL = 520;
    s.push(`<linearGradient id="fw-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2A6A"/><stop offset=".35" stop-color="#C8506A"/><stop offset=".7" stop-color="#FF9A4A"/><stop offset="1" stop-color="#FFD88A"/></linearGradient>`);
    s.push(`<linearGradient id="fw-butte" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8603A"/><stop offset="1" stop-color="#8A2A1E"/></linearGradient>`);
    s.push(`<linearGradient id="fw-sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8B070"/><stop offset="1" stop-color="#C8864A"/></linearGradient>`);
    s.push(`<linearGradient id="fw-bois" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A5428"/><stop offset=".5" stop-color="#B8783E"/><stop offset="1" stop-color="#7A4620"/></linearGradient>`);
    s.push(`<linearGradient id="fw-papier" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8EAC4"/><stop offset="1" stop-color="#E0C890"/></linearGradient>`);
    // ---- 1. le soleil couchant, les buttes, la voie ferrée au loin
    K.halo(540, 330, 320, "#FFE0A0", .6); s.push(`<circle cx="540" cy="300" r="80" fill="#FFE8A0" opacity=".9"/>`);
    s.push(`<path d="M-10 330H80V250L100 240H190L206 252V330H300V300L320 290H380L396 300V330H700V230L720 214H840L860 230V330H960V280L980 270H1090V${SOL}H-10Z" fill="url(#fw-butte)" stroke="#6A1E14" stroke-width="3"/>`);
    [[100, 250, 190], [320, 300, 380], [720, 230, 840], [980, 280, 1090]].forEach(([x0, y, x1]) => s.push(`<path d="M${x0 + 6} ${y + 14}H${x1 - 6}M${x0 + 10} ${y + 30}H${x1 - 14}" stroke="#F08A5A" stroke-width="3" opacity=".5"/>`));
    s.push(`<path d="M-10 340H${W + 10}" stroke="#5A2A14" stroke-width="3"/><path d="M-10 344H${W + 10}" stroke="#8A5A3A" stroke-width="2" stroke-dasharray="4 6"/>`);
    s.push(`<path d="M-10 ${SOL - 140}Q300 ${SOL - 170} 540 ${SOL - 150}T1090 ${SOL - 160}V${SOL}H-10Z" fill="#D89A5A"/>`);
    // ---- 2. LA GRAND-RUE : le saloon (au milieu), le bureau du shérif (à gauche), le magasin (à droite)
    const facade = (x, w, h, c, enseigne, taille) => { const y = SOL - 120;
      s.push(`<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h + 40}" fill="${c}" stroke="${INK}" stroke-width="3"/>`);
      for (let u = x - w / 2 + 12; u < x + w / 2; u += 12) s.push(`<path d="M${u} ${y - h + 2}V${y + 38}" stroke="${INK}" stroke-width="1" opacity=".25"/>`);
      s.push(`<rect x="${x - w / 2 + 12}" y="${y - h + 10}" width="${w - 24}" height="${taille + 12}" rx="3" fill="#F4E2B0" stroke="${INK}" stroke-width="2"/><text x="${x}" y="${y - h + 16 + taille}" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="${taille}" fill="${INK}" letter-spacing="2">${enseigne}</text>`);
      s.push(`<path d="M${x - w / 2 - 8} ${y - 34}H${x + w / 2 + 8}L${x + w / 2} ${y - 50}H${x - w / 2}Z" fill="#6A3A18" stroke="${INK}" stroke-width="2.4"/>`);
      [-w / 4, w / 4].forEach(u => s.push(`<rect x="${x + u - 14}" y="${y - h + taille + 34}" width="28" height="30" fill="#FFD88A" stroke="${INK}" stroke-width="2.4"/><path d="M${x + u} ${y - h + taille + 34}v30M${x + u - 14} ${y - h + taille + 49}h28" stroke="${INK}" stroke-width="1.6"/>`)); };
    facade(270, 150, 120, "#9A5A3A", "SHÉRIF", 18); facade(540, 210, 170, "#B8603A", "SALOON", 30); facade(810, 150, 130, "#7A6A4A", "MAGASIN", 16);
    // les portes battantes du saloon
    s.push(`<path d="M512 ${SOL - 104}h26v34h-26zM542 ${SOL - 104}h26v34h-26z" fill="url(#fw-bois)" stroke="${INK}" stroke-width="2"/><path d="M512 ${SOL - 94}h26M542 ${SOL - 94}h26" stroke="${INK}" stroke-width="1.4"/>`);
    // l'étoile du shérif
    s.push(`<g transform="translate(270 ${SOL - 160})"><path d="${etoileN(13, .5, 6)}" fill="#F2C43C" stroke="${INK}" stroke-width="2"/><circle r="4" fill="#B88A1A"/></g>`);
    // le château d'eau (à gauche) et l'éolienne (à droite) ; ses pales tournent dans la couche vivante
    s.push(`<path d="M160 ${SOL - 10}L170 300M224 ${SOL - 10}L214 300M164 420L220 360M220 420L164 360" stroke="#5A3214" stroke-width="5"/><path d="M152 300H232V240Q192 220 152 240Z" fill="url(#fw-bois)" stroke="${INK}" stroke-width="3"/><path d="M152 262H232M152 284H232" stroke="#4A2A10" stroke-width="3"/><path d="M148 240L192 214L236 240Z" fill="#6A3A18" stroke="${INK}" stroke-width="2.4"/>`);
    const EX = 930, EY = 300;
    s.push(`<path d="M${EX - 24} ${SOL - 10}L${EX - 4} ${EY}M${EX + 24} ${SOL - 10}L${EX + 4} ${EY}M${EX - 18} 450H${EX + 18}M${EX - 12} 380H${EX + 12}" stroke="#6A6A72" stroke-width="4"/><path d="M${EX + 6} ${EY}l40 -6v12z" fill="#C8302A" stroke="${INK}" stroke-width="2"/>`);
    // ---- 3. le sol de la rue, le trottoir de planches, cactus, tonneaux, roue
    s.push(`<path d="M-10 ${SOL}H${W + 10}V${H + 10}H-10Z" fill="url(#fw-sol)"/><rect x="170" y="${SOL - 82}" width="740" height="14" fill="url(#fw-bois)" stroke="${INK}" stroke-width="2"/>`);
    for (let i = 0; i < 40; i++) s.push(`<ellipse cx="${f(r() * W)}" cy="${f(SOL + 10 + r() * 200)}" rx="${f(4 + r() * 8)}" ry="2" fill="#A8703A" opacity=".5"/>`);
    const cactus = (x, y, k) => s.push(`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-8 -40H-24V-66M8 -54H22V-76" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8 -40H-24V-66M8 -54H22V-76" fill="none" stroke="#3E9A4A" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M-11 0V-90a11 11 0 0 1 22 0V0Z" fill="#3E9A4A" stroke="${INK}" stroke-width="3"/><path d="M-3 -88V-6M4 -84V-8M-24 -62v18M22 -72v16" stroke="#7ACB6A" stroke-width="1.6"/></g>`);
    cactus(140, SOL + 20, 1); cactus(990, SOL + 30, 1.1); cactus(860, 640, .6);
    [[226, SOL + 6], [252, SOL + 10]].forEach(([x, y]) => s.push(`<rect x="${x - 14}" y="${y - 36}" width="28" height="36" rx="5" fill="url(#fw-bois)" stroke="${INK}" stroke-width="2.4"/><path d="M${x - 14} ${y - 26}h28M${x - 14} ${y - 10}h28" stroke="#4A4A4A" stroke-width="2.6"/>`));
    s.push(`<g transform="translate(860 ${SOL + 4})"><circle r="26" fill="none" stroke="#6A3A18" stroke-width="5"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M0 0L${f(Math.cos(i * PI / 3) * 24)} ${f(Math.sin(i * PI / 3) * 24)}" stroke="#6A3A18" stroke-width="3"/>`).join("")}<circle r="5" fill="#4A2A10"/></g>`);
    s.push(`<path d="M330 640q10 -12 26 -6q6 -10 18 -4l-4 14q-20 6 -40 -4z" fill="#F4ECD8" stroke="${INK}" stroke-width="1.6"/><circle cx="350" cy="634" r="2.4" fill="${INK}"/>`);
    // ---- 4. LE PANNEAU DES AVIS DE RECHERCHE : cinq affiches « WANTED », un pilote sur chacune, sa prime
    s.push(`<path d="M336 ${SOL + 20}V400M744 ${SOL + 20}V400" stroke="url(#fw-bois)" stroke-width="12"/><rect x="330" y="404" width="420" height="104" fill="url(#fw-bois)" stroke="${INK}" stroke-width="3"/>`);
    const PORTR = [], AX = [388, 464, 540, 616, 692], AY = 456;
    COULEURS_5.forEach((c, k) => { const x = AX[k], y = AY, ang = [-3, 2, -1, 3, -2][k];
      s.push(`<g transform="rotate(${ang} ${x} ${y})"><rect x="${x - 33}" y="${y - 52}" width="66" height="104" fill="url(#fw-papier)" stroke="${INK}" stroke-width="2"/><path d="M${x - 33} ${y + 44}l8 8h-8zM${x + 33} ${y - 52}l-7 0l7 7z" fill="#C8A060"/>` +
        `<text x="${x}" y="${y - 35}" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="12" textLength="54" lengthAdjust="spacingAndGlyphs" fill="${INK}">WANTED</text><path d="M${x - 26} ${y - 30}h52" stroke="${INK}" stroke-width="1.2"/>` +
        rondP(x, y - 2, 24, c, INK) + nomP(k, x, y + 33, INK, "", 11) + `<text x="${x}" y="${y + 47}" text-anchor="middle" font-family="Georgia, serif" font-size="9" fill="#8A2A14">${(k + 1) * 1000} $</text><circle cx="${x}" cy="${y - 48}" r="2.6" fill="#6A6A72"/></g>`);
      PORTR.push({ k, x, y: y - 2, r: 20 }); });
    // ---- 5. la piste : une piste de terre battue, ornières
    K.route([[INK, 44, ` opacity=".3" filter="url(#fw-flou)"`], ["#8A5428", 36], ["#C8864A", 30], ["#DCA060", 20], ["#A86A34", 2, ` stroke-dasharray="20 8"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // le train à vapeur au loin et sa fumée
    { const tr = `<g transform="translate(0 310)"><rect x="0" y="0" width="60" height="22" rx="3" fill="#2A2A30"/><rect x="40" y="-14" width="20" height="16" fill="#2A2A30"/><path d="M8 0v-14h8v14" fill="#2A2A30"/><circle cx="12" cy="24" r="6" fill="#4A4A50"/><circle cx="46" cy="24" r="6" fill="#4A4A50"/>` + [70, 130].map(x => `<rect x="${x}" y="2" width="54" height="20" fill="#7A3A1E"/><circle cx="${x + 10}" cy="24" r="5" fill="#4A4A50"/><circle cx="${x + 44}" cy="24" r="5" fill="#4A4A50"/>`).join("") +
        [0, 1, 2].map(i => `<circle cx="12" cy="-20" r="${6 + i * 3}" fill="#F4ECE0" opacity="0">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;${-20 - i * 10} -30" dur="1.8s" begin="${(i * .6).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="1.8s" begin="${(i * .6).toFixed(1)}s" repeatCount="indefinite"/>` : ""}</circle>`).join("") + `</g>`;
      a.push(`<clipPath id="fw-voie"><rect x="348" y="290" width="84" height="60"/><rect x="648" y="290" width="84" height="60"/><rect x="236" y="290" width="40" height="0"/><rect x="886" y="290" width="62" height="60"/></clipPath><g clip-path="url(#fw-voie)">${glisse(K, `<g transform="scale(-1 1) translate(-200 0)">${tr}</g>`, "1100 0;-300 0", 24)}</g>`); }
    // les pales de l'éolienne
    a.push(tourne(K, EX, EY, [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M0 0L${f(Math.cos(i * PI / 4 - .12) * 36)} ${f(Math.sin(i * PI / 4 - .12) * 36)}L${f(Math.cos(i * PI / 4 + .12) * 36)} ${f(Math.sin(i * PI / 4 + .12) * 36)}Z" fill="#D8D8E0" stroke="#4A4A52" stroke-width="1.4"/>`).join("") + `<circle r="5" fill="#4A4A52"/>`, "0;360", 6));
    // la boule d'herbe sèche qui roule dans la rue
    { let d = ""; for (let i = 0; i < 9; i++) { const t = i / 9 * TAU; d += `M0 0Q${f(Math.cos(t + .8) * 22)} ${f(Math.sin(t + .8) * 22)} ${f(Math.cos(t) * 18)} ${f(Math.sin(t) * 18)}`; }
      const boule = `<g>${K.anime ? `<animateTransform attributeName="transform" type="rotate" values="0;360" dur="1.6s" repeatCount="indefinite"/>` : ""}<circle r="18" fill="none" stroke="#B8905A" stroke-width="2.4"/><path d="${d}" fill="none" stroke="#9A7040" stroke-width="2"/></g>`;
      a.push(`<g transform="translate(0 572)">${glisse(K, boule, "-60 0;300 -10;600 0;900 -12;1160 0", 14)}</g>`); }
    // les vautours qui tournent au-dessus des buttes
    [[780, 150, 40, 0], [820, 130, 30, 3]].forEach(([x, y, R, b]) => a.push(`<g transform="translate(${x} ${y})"><g>${K.anime ? `<animateTransform attributeName="transform" type="rotate" values="0;360" dur="11s" begin="-${b}s" repeatCount="indefinite"/>` : ""}<path d="M${R - 14} 0q7 -7 14 0q7 -7 14 0" fill="none" stroke="#2A1A2A" stroke-width="3" stroke-linecap="round"/></g></g>`));
    // la lanterne du saloon et la poussière
    a.push(`<circle cx="540" cy="${SOL - 128}" r="18" fill="#FFD86A" opacity=".3">${clin(K, ".2;.5;.25;.45;.2", 1.6)}</circle>`);
    s.push(`<path d="M532 ${SOL - 140}h16v18h-16z" fill="#FFE8A0" stroke="${INK}" stroke-width="2"/>`);
    K.particules(14, "#FFD8A0", 2.2, "derive");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#fw-ciel)"/>`, "#FF9A4A", .06); RES.portraits = PORTR; RES.couleur = "#C8506A"; return RES;
  }

  /* =====================================================================
     Août 2030 · LA MACHINE À REMONTER LE TEMPS (une nuit d'orage sur la place de l'horloge)
     Une seule scène : le ciel d'orage, la tour de l'horloge au milieu de la place et son paratonnerre, le câble tendu jusqu'au
     lampadaire ; à gauche, la voiture argentée aux portes relevées, ses traînées de feu sur le pavé ; sous l'horloge, le grand
     tableau de bord du voyage dans le temps : cinq cadrans, cinq années, un pilote dans chacun (portraits). À droite le café
     et son enseigne au néon. La piste est l'asphalte mouillé aux reflets bleus. Vivant : l'éclair qui frappe la tour, les
     aiguilles qui s'affolent, les traînées de feu, les lueurs du tableau de bord, l'étincelle qui court sur le câble, la pluie.
     ===================================================================== */
  function peindreTemps(T, Z, def) {
    const K = kit(T, def, 3008, "tp-"), { s, a, r, f, W, H } = K, INK = "#0A0E1A", SOL = 520, TX = 540;
    s.push(`<linearGradient id="tp-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A0E24"/><stop offset=".6" stop-color="#1E2A4E"/><stop offset="1" stop-color="#3A3A6A"/></linearGradient>`);
    s.push(`<linearGradient id="tp-tour" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6A5A4A"/><stop offset=".45" stop-color="#C8B89A"/><stop offset="1" stop-color="#5A4A3A"/></linearGradient>`);
    s.push(`<linearGradient id="tp-inox" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F6FA"/><stop offset=".45" stop-color="#A8B0BC"/><stop offset=".55" stop-color="#C8D0DA"/><stop offset="1" stop-color="#6A7480"/></linearGradient>`);
    s.push(`<linearGradient id="tp-sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2E44"/><stop offset="1" stop-color="#14162A"/></linearGradient>`);
    s.push(`<linearGradient id="tp-tableau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3E4A"/><stop offset="1" stop-color="#1A1C24"/></linearGradient>`);
    // ---- 1. les nuages d'orage
    for (let i = 0; i < 9; i++) s.push(nuageR(f(60 + i * 120 + r() * 40), f(40 + r() * 60), (.6 + r() * .3).toFixed(2), "#3A4268", "#262C4A", .9));
    // ---- 2. les immeubles de la place (à gauche et à droite), fenêtres jaunes
    [[110, 300, 150], [880, 290, 170], [1010, 320, 120]].forEach(([x, y, w]) => { s.push(`<rect x="${x - w / 2}" y="${y}" width="${w}" height="${SOL - y}" fill="#2A2A40" stroke="${INK}" stroke-width="2.4"/><path d="M${x - w / 2 - 6} ${y}h${w + 12}" stroke="#4A4A66" stroke-width="6"/>`);
      for (let u = x - w / 2 + 14; u < x + w / 2 - 14; u += 30) for (let v = y + 18; v < SOL - 90; v += 40) s.push(`<rect x="${u}" y="${v}" width="16" height="22" fill="${r() < .5 ? "#FFD86A" : "#3A3A58"}" stroke="${INK}" stroke-width="1.4"/>`); });
    // le café et son enseigne au néon (à droite)
    s.push(`<rect x="150" y="${SOL - 96}" width="180" height="96" fill="#3A2A3A" stroke="${INK}" stroke-width="2.4"/><rect x="166" y="${SOL - 70}" width="70" height="56" fill="#FFB86A" opacity=".85" stroke="${INK}" stroke-width="2"/><rect x="256" y="${SOL - 74}" width="34" height="74" fill="#5A3A2A" stroke="${INK}" stroke-width="2"/>`);
    s.push(`<path d="M140 ${SOL - 100}h200l-14 -20h-172z" fill="#C8302A" stroke="${INK}" stroke-width="2"/><path d="M150 ${SOL - 116}h176" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="14 10"/><text x="240" y="${SOL - 128}" text-anchor="middle" font-family="Trebuchet MS, Arial, sans-serif" font-weight="bold" font-size="26" fill="#FFD0F0" stroke="#FF3AA8" stroke-width="1.6" letter-spacing="3">CAFÉ</text>`);
    // ---- 3. LA TOUR DE L'HORLOGE : le corps, les colonnes, le grand cadran, le clocheton, le paratonnerre
    s.push(`<rect x="${TX - 150}" y="300" width="300" height="${SOL - 300}" fill="url(#tp-tour)" stroke="${INK}" stroke-width="3"/><path d="M${TX - 160} 300h320l-20 -22h-280z" fill="#8A7A64" stroke="${INK}" stroke-width="3"/>`);
    for (let i = 0; i < 6; i++) s.push(`<rect x="${TX - 136 + i * 52}" y="310" width="12" height="${SOL - 320}" fill="#E0D4BA" stroke="${INK}" stroke-width="1.6"/>`);
    s.push(`<rect x="${TX - 70}" y="176" width="140" height="104" fill="url(#tp-tour)" stroke="${INK}" stroke-width="3"/><path d="M${TX - 84} 176L${TX} 136L${TX + 84} 176Z" fill="#4A5A6A" stroke="${INK}" stroke-width="3"/>`);
    s.push(`<path d="M${TX} 136V116" stroke="#B8C0C8" stroke-width="3"/><circle cx="${TX}" cy="114" r="3.4" fill="#E8F0FF"/>`);
    s.push(`<circle cx="${TX}" cy="230" r="48" fill="#FFF6D8" stroke="${INK}" stroke-width="4"/><circle cx="${TX}" cy="230" r="41" fill="none" stroke="#8A7A64" stroke-width="2"/>`);
    for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; s.push(`<path d="M${f(TX + Math.cos(t) * 33)} ${f(230 + Math.sin(t) * 33)}L${f(TX + Math.cos(t) * 40)} ${f(230 + Math.sin(t) * 40)}" stroke="${INK}" stroke-width="${i % 3 ? 2 : 4}"/>`); }
    K.halo(TX, 230, 100, "#FFE8A0", .35);
    // le câble du paratonnerre jusqu'au lampadaire (à droite)
    s.push(`<path d="M${TX + 2} 118Q760 150 1000 236" fill="none" stroke="#1A1A22" stroke-width="2.4"/><path d="M1000 236V${SOL}" stroke="#3A3A4A" stroke-width="6"/><path d="M988 236h24l-4 -12h-16z" fill="#FFE8A0" stroke="${INK}" stroke-width="2"/>`);
    // ---- 4. la place pavée mouillée, ses reflets
    s.push(`<rect x="-10" y="${SOL}" width="${W + 20}" height="${H - SOL + 10}" fill="url(#tp-sol)"/>`);
    for (let y = SOL + 14; y < H; y += 24) s.push(`<path d="M-10 ${y}H${W + 10}" stroke="#3A3E5A" stroke-width="1.4" stroke-dasharray="20 6"/>`);
    s.push(`<rect x="${TX - 40}" y="${SOL + 4}" width="80" height="120" fill="#FFE8A0" opacity=".08"/>`);
    // ---- 5. LA VOITURE ARGENTÉE (portes relevées comme des ailes), ses bobines lumineuses, les traînées de feu derrière
    const CX = 812, CY = SOL + 32;
    s.push(`<path d="M${CX - 290} ${CY + 6}H${CX - 92}M${CX - 290} ${CY + 30}H${CX - 92}" stroke="#FF6A1A" stroke-width="8" stroke-linecap="round" opacity=".55"/>`);
    s.push(`<path d="M${CX - 96} ${CY + 18}L${CX - 92} ${CY - 18}L${CX - 40} ${CY - 28}L${CX - 6} ${CY - 54}H${CX + 50}L${CX + 74} ${CY - 26}L${CX + 104} ${CY - 20}L${CX + 108} ${CY + 18}Z" fill="url(#tp-inox)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
    s.push(`<path d="M${CX - 2} ${CY - 50}H${CX + 46}L${CX + 64} ${CY - 28}H${CX - 30}Z" fill="#2A3A5A" stroke="${INK}" stroke-width="2"/><path d="M${CX - 4} ${CY - 54}L${CX - 54} ${CY - 92}L${CX - 14} ${CY - 96}L${CX + 20} ${CY - 54}" fill="url(#tp-inox)" stroke="${INK}" stroke-width="2.4"/>`);
    s.push(`<path d="M${CX - 90} ${CY - 4}H${CX + 104}" stroke="${INK}" stroke-width="2"/><rect x="${CX + 96}" y="${CY - 14}" width="12" height="8" fill="#FFF6C0"/><rect x="${CX - 96}" y="${CY - 12}" width="8" height="8" fill="#FF3A3A"/>`);
    [CX - 56, CX + 66].forEach(x => s.push(`<circle cx="${x}" cy="${CY + 18}" r="17" fill="#14161E" stroke="#5A6070" stroke-width="3"/><circle cx="${x}" cy="${CY + 18}" r="6" fill="#A8B0BC"/>`));
    s.push(`<path d="M${CX - 92} ${CY - 18}L${CX - 120} ${CY - 26}M${CX - 92} ${CY - 10}L${CX - 124} ${CY - 12}" stroke="#A8B0BC" stroke-width="4" stroke-linecap="round"/>`);
    // ---- 6. LE TABLEAU DE BORD DU TEMPS : cinq cadrans, cinq années, un pilote dans chacun
    s.push(`<rect x="340" y="410" width="400" height="${SOL - 404}" rx="10" fill="url(#tp-tableau)" stroke="${INK}" stroke-width="3"/><path d="M350 418H730" stroke="#6A7080" stroke-width="2"/>`);
    const PORTR = [], DX = [388, 464, 540, 616, 692], DY = 470, ANS = ["1930", "1960", "1990", "2030", "2060"];
    COULEURS_5.forEach((c, k) => { const x = DX[k];
      s.push(`<circle cx="${x}" cy="${DY}" r="31" fill="#14161E" stroke="#8A92A0" stroke-width="3"/>`);
      for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; s.push(`<path d="M${f(x + Math.cos(t) * 27)} ${f(DY + Math.sin(t) * 27)}l${f(Math.cos(t) * 3)} ${f(Math.sin(t) * 3)}" stroke="${c}" stroke-width="2"/>`); }
      s.push(rondP(x, DY, 24, c, INK));
      s.push(`<rect x="${x - 24}" y="${DY - 56}" width="48" height="17" rx="3" fill="#0A0A10" stroke="#5A6070" stroke-width="1.4"/><text x="${x}" y="${DY - 43}" text-anchor="middle" font-family="Courier New, monospace" font-weight="bold" font-size="14" fill="#FF6A3A">${ANS[k]}</text>`);
      s.push(`<rect x="${x - 26}" y="${DY + 33}" width="52" height="14" rx="2" fill="#0A0A10"/>`, nomP(k, x, DY + 44, "#7AF0FF", "", 11, "Trebuchet MS, Arial, sans-serif"));
      PORTR.push({ k, x, y: DY, r: 20 }); });
    // ---- 7. la piste : l'asphalte mouillé, ses reflets bleus et sa ligne blanche
    K.route([[INK, 46, ` opacity=".45" filter="url(#tp-flou)"`], ["#5A6A9A", 36], ["#1E2236", 31], ["#2E3456", 18, ` opacity=".7"`], ["#FFFFFF", 2.2, ` stroke-dasharray="16 14" opacity=".75"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // l'éclair qui frappe le paratonnerre, et le ciel qui s'illumine
    if (K.anime) { a.push(`<rect width="${W}" height="${H}" fill="#C8D8FF" opacity="0"><animate attributeName="opacity" values="0;0;.22;0;.14;0;0" keyTimes="0;.7;.72;.75;.77;.8;1" dur="6s" repeatCount="indefinite"/></rect>`);
      a.push(`<path d="M${TX + 60} 20L${TX + 20} 66L${TX + 40} 70L${TX + 4} 114L${TX + 14} 80L${TX - 6} 78L${TX + 30} 20Z" fill="#FFFFFF" stroke="#9AC8FF" stroke-width="3" opacity="0"><animate attributeName="opacity" values="0;0;1;0;1;0;0" keyTimes="0;.7;.72;.75;.77;.8;1" dur="6s" repeatCount="indefinite"/></path>`); }
    // les aiguilles de l'horloge qui s'affolent
    a.push(tourne(K, TX, 230, `<path d="M0 6V-32" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`, "0;360", 3), tourne(K, TX, 230, `<path d="M0 4V-22" stroke="#8A1A1A" stroke-width="6" stroke-linecap="round"/><circle r="5" fill="${INK}"/>`, "0;360", 36));
    // les traînées de feu derrière la voiture
    [CY + 6, CY + 30].forEach((y, q) => a.push(`<path d="M${CX - 290} ${y}H${CX - 92}" stroke="#FFD21A" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="18 10">${K.anime ? `<animate attributeName="stroke-dashoffset" values="0;56" dur=".6s" repeatCount="indefinite"/>` : ""}</path>`));
    for (let i = 0; i < 5; i++) a.push(`<path d="M${CX - 280 + i * 40} ${CY + (i % 2 ? 30 : 6)}q4 -14 8 0" fill="#FF8A1A">${clin(K, "1;.2;1", (.4 + i * .07).toFixed(2), (i * .1).toFixed(1))}</path>`);
    // les bobines bleues de la voiture qui pulsent
    a.push(`<path d="M${CX - 84} ${CY - 2}H${CX + 96}" stroke="#7AE8FF" stroke-width="3" opacity=".8">${clin(K, ".9;.2;.9", .9)}</path>`);
    // les lueurs du tableau de bord : les années qui clignotent
    DX.forEach((x, i) => a.push(`<rect x="${x - 22}" y="${DY - 54}" width="44" height="13" rx="2" fill="#FF6A3A" opacity="0">${clin(K, "0;.25;0", (1.2 + i * .2).toFixed(1), (i * .3).toFixed(1))}</rect>`));
    // l'étincelle qui court sur le câble
    if (K.anime) a.push(`<g><animateMotion dur="2.4s" repeatCount="indefinite" path="M${TX + 2},118Q760,150 1000,236"/><circle r="7" fill="#BFE8FF" opacity=".5"/><circle r="3" fill="#FFFFFF"/></g>`);
    // la pluie fine
    for (let i = 0; i < 16; i++) { const x = r() * W, y = r() * 300; a.push(`<path d="M${f(x)} ${f(y)}l-5 16" stroke="#9AB0E0" stroke-width="1.6" opacity=".45">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;-40 ${f(200 + r() * 100)}" dur="${(1 + r() * .6).toFixed(2)}s" repeatCount="indefinite"/>` : ""}</path>`); }
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#tp-ciel)"/>`, "", 0); RES.portraits = PORTR; RES.couleur = "#1E2A4E"; return RES;
  }

  /* =====================================================================
     Septembre 2030 · LES ANNÉES 80 AU NÉON (paysage rétro-futuriste, musique synthétique)
     Une seule scène : le ciel violet, le grand soleil rayé jaune-rose qui se couche, les montagnes en fil de fer, les palmiers
     au néon ; le sol est une grille rose qui file vers l'horizon. Dessus, cinq bornes d'arcade : sur chaque écran, un pilote
     (portrait), son nom sur le fronton lumineux. À droite la cassette géante, à gauche les triangles de néon.
     La piste est une autoroute noire bordée de néon cyan. Vivant : la grille qui défile, les bandes du soleil qui montent,
     les étoiles et l'étoile filante, les frontons qui grésillent, les bobines de la cassette, les écrans qui scintillent.
     ===================================================================== */
  function peindreNeon(T, Z, def) {
    const K = kit(T, def, 3009, "ne-"), { s, a, r, f, W, H } = K, INK = "#0A0418", HZ = 350;
    s.push(`<linearGradient id="ne-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E0628"/><stop offset=".5" stop-color="#3A0A5A"/><stop offset=".85" stop-color="#A81E78"/><stop offset="1" stop-color="#FF6A5A"/></linearGradient>`);
    s.push(`<linearGradient id="ne-soleil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF26A"/><stop offset=".5" stop-color="#FF9A3A"/><stop offset="1" stop-color="#FF2A8A"/></linearGradient>`);
    s.push(`<linearGradient id="ne-sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A0640"/><stop offset="1" stop-color="#0A0218"/></linearGradient>`);
    s.push(`<linearGradient id="ne-borne" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1A1030"/><stop offset=".5" stop-color="#3A2860"/><stop offset="1" stop-color="#14082A"/></linearGradient>`);
    s.push(`<linearGradient id="ne-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8F8FF"/><stop offset=".48" stop-color="#7AB8F0"/><stop offset=".52" stop-color="#2A1A5A"/><stop offset="1" stop-color="#FF8AE0"/></linearGradient>`);
    // ---- 1. les étoiles, le grand soleil rayé
    for (let i = 0; i < 60; i++) s.push(`<circle cx="${f(r() * W)}" cy="${f(r() * 260)}" r="${f(.6 + r() * 1.4)}" fill="#FFFFFF" opacity="${f(.3 + r() * .6)}"/>`);
    K.halo(540, 260, 330, "#FF4AA8", .5);
    s.push(`<clipPath id="ne-sc"><rect x="300" y="0" width="480" height="${HZ}"/></clipPath><circle cx="540" cy="250" r="150" fill="url(#ne-soleil)" clip-path="url(#ne-sc)"/>`);
    for (let i = 0; i < 6; i++) s.push(`<rect x="380" y="${250 + i * 18}" width="320" height="${3 + i * 1.6}" fill="#3A0A5A"/>`);
    // ---- 2. les montagnes en fil de fer (gauche et droite)
    const mont = (pts, c) => { s.push(`<path d="M${pts.map(p => p.join(" ")).join("L")}Z" fill="#1A0838" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/>`);
      for (let i = 1; i < pts.length - 2; i++) s.push(`<path d="M${pts[i][0]} ${pts[i][1]}L${(pts[i][0] + pts[i + 1][0]) / 2} ${HZ}" stroke="${c}" stroke-width="1.4" opacity=".6"/>`); };
    mont([[-10, HZ], [60, 240], [140, 290], [220, 200], [310, 280], [380, HZ]], "#3AE0FF"); mont([[700, HZ], [770, 270], [850, 190], [930, 260], [1010, 220], [1090, HZ]], "#FF4FD8");
    // ---- 3. le sol : la grille rose qui file vers l'horizon
    s.push(`<rect y="${HZ}" width="${W}" height="${H - HZ}" fill="url(#ne-sol)"/><path d="M-10 ${HZ}H${W + 10}" stroke="#FF6AD8" stroke-width="4"/>`);
    { let d = ""; for (let i = -16; i <= 16; i++) d += `M${540 + i * 30} ${HZ}L${540 + i * 150} ${H + 20}`; s.push(`<path d="${d}" stroke="#FF3AC8" stroke-width="2" opacity=".75"/>`); }
    { let d = ""; for (let i = 0; i < 12; i++) { const y = HZ + 6 + i * i * 2.6; d += `M-10 ${f(y)}H${W + 10}`; } s.push(`<path d="${d}" stroke="#FF3AC8" stroke-width="2" opacity=".6"/>`); }
    // ---- 4. les palmiers au néon (à gauche), les triangles
    const palmier = (x, y, k, c) => { s.push(`<path d="M${x} ${y}q${8 * k} ${-60 * k} ${-6 * k} ${-130 * k}" stroke="${c}" stroke-width="${4 * k}" fill="none"/>`);
      for (let i = 0; i < 6; i++) { const t = -PI + i / 5 * PI; s.push(`<path d="M${f(x - 6 * k)} ${f(y - 130 * k)}q${f(Math.cos(t) * 34 * k)} ${f(-24 * k)} ${f(Math.cos(t) * 64 * k)} ${f(Math.abs(Math.sin(t)) * 10 * k + 22 * k)}" stroke="${c}" stroke-width="${f(3.4 * k)}" fill="none" stroke-linecap="round"/>`); } };
    palmier(200, 560, 1, "#3AE0FF"); palmier(260, 540, .75, "#FF4FD8");
    [[300, 470, 40, "#FFE03A"], [180, 300, 26, "#3AE0FF"]].forEach(([x, y, R, c]) => s.push(`<path d="M${x} ${y - R}L${f(x + R * .87)} ${f(y + R / 2)}L${f(x - R * .87)} ${f(y + R / 2)}Z" fill="none" stroke="${c}" stroke-width="3.4" stroke-linejoin="round"/>`));
    // ---- 5. la cassette géante (à droite), debout sur la grille ; ses bobines tournent dans la couche vivante
    const KX = 850, KY = 470;
    s.push(`<rect x="${KX - 90}" y="${KY - 58}" width="180" height="116" rx="10" fill="#2A2A3A" stroke="#3AE0FF" stroke-width="3.4"/><rect x="${KX - 74}" y="${KY - 46}" width="148" height="60" rx="6" fill="#FF4FD8"/><rect x="${KX - 74}" y="${KY - 46}" width="148" height="14" fill="#FFE03A"/>`);
    s.push(`<rect x="${KX - 50}" y="${KY - 26}" width="100" height="32" rx="14" fill="#14101E" stroke="${INK}" stroke-width="2"/><path d="M${KX - 60} ${KY + 58}L${KX - 48} ${KY + 28}H${KX + 48}L${KX + 60} ${KY + 58}" fill="#3A3A4A" stroke="${INK}" stroke-width="2"/>`);
    s.push(`<text x="${KX}" y="${KY - 35}" text-anchor="middle" font-family="Trebuchet MS, Arial, sans-serif" font-weight="bold" font-size="11" fill="#2A0640">FACE A · 1985</text>`);
    // ---- 6. LES CINQ BORNES D'ARCADE : l'écran montre le pilote, son nom sur le fronton lumineux
    const PORTR = [], BX = [388, 464, 540, 616, 692], BY = 440, FRONT = [];
    COULEURS_5.forEach((c, k) => { const x = BX[k], y = BY;
      s.push(`<path d="M${x - 31} ${y + 110}V${y + 40}L${x - 36} ${y + 26}V${y - 40}L${x - 30} ${y - 66}H${x + 30}L${x + 36} ${y - 40}V${y + 26}L${x + 31} ${y + 40}V${y + 110}Z" fill="url(#ne-borne)" stroke="${c}" stroke-width="3"/>`);
      s.push(`<rect x="${x - 28}" y="${y - 62}" width="56" height="18" rx="2" fill="${mixHex(c, "#FFFFFF", .35)}" stroke="${INK}" stroke-width="1.6"/>`, nomP(k, x, y - 49, INK, "", 11, "Trebuchet MS, Arial, sans-serif")); FRONT.push([x, y - 53, c]);
      s.push(`<rect x="${x - 28}" y="${y - 36}" width="56" height="58" rx="4" fill="#0A0A18" stroke="${INK}" stroke-width="2"/>`, rondP(x, y - 7, 24, c, INK));
      s.push(`<path d="M${x - 36} ${y + 26}H${x + 36}L${x + 31} ${y + 40}H${x - 31}Z" fill="#2A1A48" stroke="${c}" stroke-width="2"/><path d="M${x - 14} ${y + 32}v-10" stroke="#C8C8D8" stroke-width="3"/><circle cx="${x - 14}" cy="${y + 20}" r="4.5" fill="#FF3A3A"/><circle cx="${x + 6}" cy="${y + 33}" r="3.4" fill="#3AE0FF"/><circle cx="${x + 18}" cy="${y + 33}" r="3.4" fill="#FFE03A"/>`);
      s.push(`<rect x="${x - 10}" y="${y + 70}" width="20" height="14" rx="2" fill="#0A0A18" stroke="${c}" stroke-width="1.4"/>`);
      PORTR.push({ k, x, y: y - 7, r: 20 }); });
    // ---- 7. le titre chromé, sous le soleil
    s.push(`<text x="540" y="${HZ - 2}" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-style="italic" font-size="44" fill="url(#ne-chrome)" stroke="#FFFFFF" stroke-width="1.4" letter-spacing="4">VERSUS 80</text>`);
    // ---- 8. la piste : l'autoroute noire bordée de néon cyan, ligne rose au milieu
    K.route([["#3AE0FF", 46, ` opacity=".3" filter="url(#ne-flou8)"`], ["#3AE0FF", 36], ["#0A0618", 31], ["#1A1030", 21, ` stroke-dasharray="2 10"`], ["#FF4FD8", 2.4, ` stroke-dasharray="16 12"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // la grille qui défile vers nous (lignes horizontales, dans le sol seulement)
    { let d = ""; for (let i = 0; i < 9; i++) { const y = 600 + i * 40; d += `M-10 ${f(y)}H${W + 10}`; }
      a.push(`<clipPath id="ne-sol"><rect y="644" width="${W}" height="80"/></clipPath><g clip-path="url(#ne-sol)" opacity=".8"><path d="${d}" stroke="#FF3AC8" stroke-width="2" opacity=".7">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 40" dur="1.4s" repeatCount="indefinite"/>` : ""}</path></g>`); }
    // les bandes du soleil qui montent (dans le soleil seulement)
    a.push(`<clipPath id="ne-sc2"><circle cx="540" cy="250" r="150"/></clipPath>`);
    for (let i = 0; i < 3; i++) a.push(`<g clip-path="url(#ne-sc2)"><rect x="390" y="298" width="300" height="5" fill="#3A0A5A" opacity="0">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -100" dur="4.2s" begin="${(i * 1.4).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="4.2s" begin="${(i * 1.4).toFixed(1)}s" repeatCount="indefinite"/>` : ""}</rect></g>`);
    // les frontons qui grésillent
    FRONT.forEach(([x, y, c], i) => a.push(`<rect x="${x - 28}" y="${y - 9}" width="56" height="18" rx="2" fill="#FFFFFF" opacity="0">${K.anime ? `<animate attributeName="opacity" values="0;0;.45;0;.3;0;0" keyTimes="0;.6;.62;.64;.66;.68;1" dur="${(4 + i * .7).toFixed(1)}s" repeatCount="indefinite"/>` : ""}</rect>`));
    // les bobines de la cassette
    [-30, 30].forEach(u => a.push(tourne(K, KX + u, KY - 10, `<circle r="11" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M0 0L${f(Math.cos(i * PI / 3) * 9)} ${f(Math.sin(i * PI / 3) * 9)}" stroke="${INK}" stroke-width="2"/>`).join("")}<circle r="3.4" fill="${INK}"/>`, "0;360", 3)));
    // l'étoile filante
    if (K.anime) a.push(`<path d="M0 0l-60 20" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0"><animateTransform attributeName="transform" type="translate" values="900 40;600 140" dur="5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.05;.16;1" dur="5s" repeatCount="indefinite"/></path>`);
    // les palmiers et les triangles qui pulsent
    a.push(`<path d="M300 430L334.8 490L265.2 490Z" fill="none" stroke="#FFE03A" stroke-width="7" opacity=".25">${clin(K, ".05;.4;.05", 1.6)}</path>`);
    K.particules(14, "#FFFFFF", 1.8, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#ne-ciel)"/>`, "", 0); RES.portraits = PORTR; RES.couleur = "#3A0A5A"; return RES;
  }

  /* =====================================================================
     Octobre 2030 · LE LABO DU GÉNIE DU MAL (son repaire secret sous le volcan, et ses petits assistants jaunes)
     Une seule scène : la grotte de roche sombre, la lave qui rougeoie, le trou du plafond ouvert sur la lune ; le grand canon
     à rayon pointé vers elle, l'écran géant du plan secret, la fusée sur son pas de tir, le tapis roulant de bananes.
     Au milieu, cinq capsules de verre pleines de liquide vert : dans chacune, un pilote (portrait). Partout, de petits assistants
     jaunes en casque de chantier (dessinés par nous : ronds, deux yeux, ceinture à outils). La piste est une passerelle
     de métal à bandes jaunes et noires. Vivant : les assistants qui sautillent, les bananes qui avancent, les bulles des capsules,
     le canon qui se charge, les gyrophares, la lave qui bouillonne, l'écran qui clignote.
     ===================================================================== */
  function peindreLabo(T, Z, def) {
    const K = kit(T, def, 3010, "lb-"), { s, a, r, f, W, H } = K, INK = "#0C0A12", SOL = 528;
    s.push(`<radialGradient id="lb-grotte" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#3A3446"/><stop offset=".7" stop-color="#1E1A26"/><stop offset="1" stop-color="#0C0A12"/></radialGradient>`);
    s.push(`<linearGradient id="lb-lave" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD23A"/><stop offset=".4" stop-color="#FF6A1A"/><stop offset="1" stop-color="#A8140A"/></linearGradient>`);
    s.push(`<linearGradient id="lb-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4A5260"/><stop offset=".4" stop-color="#A8B0BC"/><stop offset="1" stop-color="#3A4250"/></linearGradient>`);
    s.push(`<linearGradient id="lb-verre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5AE88A" stop-opacity=".55"/><stop offset=".3" stop-color="#C8FFD8" stop-opacity=".75"/><stop offset="1" stop-color="#2AA85A" stop-opacity=".6"/></linearGradient>`);
    s.push(`<linearGradient id="lb-jaune" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E8B81A"/><stop offset=".4" stop-color="#FFE45A"/><stop offset="1" stop-color="#D8A010"/></linearGradient>`);
    s.push(`<pattern id="lb-danger" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="24" height="24" fill="#FFD23A"/><rect width="12" height="24" fill="#1A1A22"/></pattern>`);
    // ---- 1. la grotte : le trou du plafond et la lune, les roches, les stalactites
    s.push(`<path d="M720 -10Q760 90 860 110Q960 90 980 -10Z" fill="#1A2A5A"/><circle cx="872" cy="44" r="40" fill="#F4F0D8"/><circle cx="858" cy="34" r="8" fill="#D8D4BA"/><circle cx="886" cy="58" r="6" fill="#D8D4BA"/>`);
    for (let i = 0; i < 12; i++) s.push(`<circle cx="${f(740 + r() * 230)}" cy="${f(r() * 80)}" r="1.2" fill="#FFFFFF" opacity=".7"/>`);
    s.push(`<path d="M720 -10Q760 90 860 110Q960 90 980 -10" fill="none" stroke="#4A4458" stroke-width="10"/>`);
    for (let i = 0; i < 18; i++) { const x = r() * W; if (x > 700 && x < 1000) continue; const h = 20 + r() * 60; s.push(`<path d="M${f(x - 14)} -4L${f(x)} ${f(h)}L${f(x + 14)} -4Z" fill="#2A2634" stroke="#0C0A12" stroke-width="2"/>`); }
    for (let i = 0; i < 26; i++) s.push(`<ellipse cx="${f(r() * W)}" cy="${f(80 + r() * 380)}" rx="${f(20 + r() * 40)}" ry="${f(8 + r() * 14)}" fill="#3A3446" opacity=".5"/>`);
    // ---- 2. la lave, en bas des deux côtés (sous la passerelle)
    s.push(`<path d="M-10 ${SOL + 40}Q120 ${SOL + 20} 260 ${SOL + 50}V${H + 10}H-10Z M1090 ${SOL + 40}Q960 ${SOL + 20} 820 ${SOL + 50}V${H + 10}H1090Z" fill="url(#lb-lave)"/>`);
    K.halo(120, SOL + 80, 220, "#FF6A1A", .5); K.halo(960, SOL + 80, 220, "#FF6A1A", .5);
    // ---- 3. l'écran géant du plan secret (la lune dans la mire)
    s.push(`<g transform="translate(540 262) scale(.82) translate(-540 -225)">`);
    s.push(`<rect x="372" y="150" width="336" height="150" rx="8" fill="#1A1E28" stroke="${INK}" stroke-width="4"/><rect x="384" y="162" width="312" height="126" fill="#0A2A3A"/>`);
    s.push(`<circle cx="540" cy="225" r="40" fill="#3A5A6A" stroke="#5AE8FF" stroke-width="2"/><path d="M540 175v100M480 225h120" stroke="#FF3A3A" stroke-width="2"/><circle cx="540" cy="225" r="54" fill="none" stroke="#FF3A3A" stroke-width="2.4" stroke-dasharray="8 6"/>`);
    s.push(`<text x="396" y="182" font-family="Courier New, monospace" font-weight="bold" font-size="14" fill="#5AE8FF">PLAN N° 30</text><text x="684" y="280" text-anchor="end" font-family="Courier New, monospace" font-size="12" fill="#5AE8FF">LUNE : 99 %</text>`);
    for (let i = 0; i < 5; i++) s.push(`<rect x="${400 + i * 8}" y="${270 - i * 6}" width="5" height="${8 + i * 6}" fill="#3AE88A"/>`);
    s.push(`</g>`);
    // ---- 4. le grand canon à rayon (à gauche), pointé vers la lune
    { const x = 220, y = 330; s.push(`<path d="M${x - 50} ${SOL}L${x - 30} ${y + 40}H${x + 30}L${x + 50} ${SOL}Z" fill="url(#lb-metal)" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<g transform="rotate(-24 ${x} ${y})"><rect x="${x - 40}" y="${y - 30}" width="200" height="60" rx="14" fill="url(#lb-metal)" stroke="${INK}" stroke-width="3.5"/>` +
        [0, 1, 2, 3].map(i => `<rect x="${x + 4 + i * 30}" y="${y - 36}" width="14" height="72" rx="4" fill="#2A3240" stroke="${INK}" stroke-width="2"/>`).join("") +
        `<path d="M${x + 160} ${y - 22}L${x + 200} ${y - 34}V${y + 34}L${x + 160} ${y + 22}Z" fill="#6A7480" stroke="${INK}" stroke-width="3"/><circle cx="${x + 204}" cy="${y}" r="12" fill="#C8FFF0" stroke="${INK}" stroke-width="2.4"/></g>`);
      s.push(`<circle cx="${x}" cy="${y}" r="26" fill="#3A4250" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="10" fill="#FF3A3A"/>`); }
    // ---- 5. la fusée sur son pas de tir (à droite)
    { const x = 860, y = SOL - 6; s.push(`<path d="M${x - 70} ${y}H${x + 70}V${y - 20}H${x - 70}Z" fill="url(#lb-danger)" stroke="${INK}" stroke-width="3"/><path d="M${x - 64} ${y - 20}V${y - 200}M${x - 64} ${y - 80}H${x - 30}M${x - 64} ${y - 150}H${x - 30}" stroke="#6A7480" stroke-width="6"/>`);
      s.push(`<path d="M${x - 30} ${y - 30}V${y - 160}Q${x - 30} ${y - 230} ${x} ${y - 260}Q${x + 30} ${y - 230} ${x + 30} ${y - 160}V${y - 30}Z" fill="#E8ECF2" stroke="${INK}" stroke-width="3"/><path d="M${x - 30} ${y - 190}Q${x} ${y - 200} ${x + 30} ${y - 190}" fill="none" stroke="#C8302A" stroke-width="8"/>`);
      s.push(`<path d="M${x - 30} ${y - 80}L${x - 54} ${y - 30}H${x - 30}ZM${x + 30} ${y - 80}L${x + 54} ${y - 30}H${x + 30}Z" fill="#C8302A" stroke="${INK}" stroke-width="2.4"/><circle cx="${x}" cy="${y - 150}" r="13" fill="#5AE8FF" stroke="${INK}" stroke-width="3"/><path d="M${x - 14} ${y - 30}h28l-4 10h-20z" fill="#4A5260"/>`); }
    // ---- 6. le sol du labo (métal riveté) et le tapis roulant de bananes (devant les capsules)
    s.push(`<rect x="250" y="${SOL}" width="580" height="${H - SOL}" fill="#2A2E3A" stroke="${INK}" stroke-width="3"/><path d="M250 ${SOL + 3}H830" stroke="#5A6270" stroke-width="3"/>`);
    for (let x = 270; x < 830; x += 48) s.push(`<circle cx="${x}" cy="${SOL + 14}" r="2.6" fill="#5A6270"/>`);
    // ---- 7. LES CINQ CAPSULES DE VERRE : liquide vert, bulles, un pilote dans chacune, son nom sur le socle
    const PORTR = [], CX = [388, 464, 540, 616, 692], CY = 430;
    COULEURS_5.forEach((c, k) => { const x = CX[k];
      s.push(`<rect x="${x - 32}" y="${CY + 54}" width="64" height="${SOL - CY - 50}" rx="4" fill="url(#lb-metal)" stroke="${INK}" stroke-width="3"/><rect x="${x - 26}" y="${CY + 62}" width="52" height="15" rx="2" fill="#0A0A10"/>`, nomP(k, x, CY + 74, "#FFE45A", "", 11, "Trebuchet MS, Arial, sans-serif"));
      s.push(`<rect x="${x - 28}" y="${CY - 64}" width="56" height="120" rx="26" fill="url(#lb-verre)" stroke="${INK}" stroke-width="3"/><path d="M${x - 18} ${CY - 50}V${CY + 40}" stroke="#FFFFFF" stroke-width="4" opacity=".5" stroke-linecap="round"/>`);
      s.push(`<rect x="${x - 32}" y="${CY - 78}" width="64" height="20" rx="5" fill="url(#lb-metal)" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${CY - 84}" r="5" fill="${c}" stroke="${INK}" stroke-width="2"/>`);
      s.push(rondP(x, CY - 6, 24, c, INK));
      PORTR.push({ k, x, y: CY - 6, r: 20 }); });
    s.push(`<path d="M354 ${CY - 70}Q300 ${CY - 120} 300 ${CY - 170}M726 ${CY - 70}Q780 ${CY - 120} 780 ${CY - 170}" fill="none" stroke="#4A5260" stroke-width="7"/>`);
    // ---- 8. LES PETITS ASSISTANTS JAUNES (fond : ceux qui ne bougent pas) — rond jaune, casque de chantier, deux yeux, ceinture
    const aide = (x, y, k, bras) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-6 0v8M6 0v8" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M-17 -14v-14a17 17 0 0 1 34 0v14q0 14 -17 14t-17 -14z" fill="url(#lb-jaune)" stroke="${INK}" stroke-width="2.4"/>` +
      `<path d="M-17 -8h34v6h-34z" fill="#6A4A2A"/><rect x="-4" y="-9" width="8" height="8" rx="1" fill="#C8A040"/><circle cx="-6" cy="-26" r="3.4" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2"/><circle cx="6" cy="-26" r="3.4" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2"/><circle cx="-5.4" cy="-25.6" r="1.6" fill="${INK}"/><circle cx="6.6" cy="-25.6" r="1.6" fill="${INK}"/>` +
      `<path d="M-5 -18q5 4 10 0" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M-19 -36a19 16 0 0 1 38 0z" fill="#FF8A1A" stroke="${INK}" stroke-width="2.2"/><path d="M-22 -36h44" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M0 -51v15" stroke="#E86A0A" stroke-width="3"/>` +
      (bras ? `<path d="M-17 -14l-8 ${bras}M17 -14l8 ${-bras}" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>` : `<path d="M-17 -14l-7 8M17 -14l7 8" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`) + `</g>`;
    s.push(aide(296, SOL - 2, .9, 0), aide(780, SOL - 2, 1, -10), aide(258, 574, .75, 8));
    // ---- 9. la piste : une passerelle de métal à bandes jaunes et noires
    K.route([[INK, 46, ` opacity=".45" filter="url(#lb-flou)"`], ["url(#lb-danger)", 38], ["#3A404C", 30], ["#4A5262", 22, ` stroke-dasharray="3 9"`], ["#FFD23A", 1.6, ` stroke-dasharray="10 12" opacity=".7"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // les assistants qui sautillent (sur la passerelle du bas et près de la fusée), et celui qui fait coucou
    [[170, 236, 0], [664, 201, .3], [940, 470, .6]].forEach(([x, y, b], i) => a.push(`<g>${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -12;0 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".3 0 .6 1;.4 0 .7 1" dur="${(.7 + i * .12).toFixed(2)}s" begin="${b}s" repeatCount="indefinite"/>` : ""}${aide(x, y, .85, i === 1 ? -14 : 0)}</g>`));
    // les bananes sur le tapis roulant (en bas, entre les deux assistants)
    s.push(`<rect x="330" y="${SOL + 22}" width="420" height="18" rx="9" fill="#1A1E28" stroke="${INK}" stroke-width="2.4"/>`);
    { let b = ""; for (let i = 0; i < 9; i++) b += `<path d="M${340 + i * 50} ${SOL + 20}q12 10 26 -6q-4 12 -26 6z" fill="#FFE45A" stroke="#8A6A0A" stroke-width="1.6"/>`;
      a.push(`<clipPath id="lb-tapis"><rect x="332" y="${SOL}" width="416" height="40"/></clipPath><g clip-path="url(#lb-tapis)">${glisse(K, b, "0 0;50 0", 1.6)}</g>`); }
    // les bulles dans les capsules
    CX.forEach((x, i) => { for (let j = 0; j < 2; j++) a.push(`<circle cx="${x + (j ? 12 : -12)}" cy="${CY + 40}" r="3.4" fill="none" stroke="#E0FFE8" stroke-width="1.6" opacity="${K.anime ? 0 : .7}">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -96" dur="2.2s" begin="${(i * .3 + j * 1.1).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="2.2s" begin="${(i * .3 + j * 1.1).toFixed(1)}s" repeatCount="indefinite"/>` : ""}</circle>`); });
    // le canon qui se charge (la lentille qui grossit et pâlit)
    { const x = 220, y = 330, t = -24 * PI / 180, lx = x + Math.cos(t) * 204, ly = y + Math.sin(t) * 204; a.push(palpite(K, f(lx), f(ly), `<circle r="20" fill="#7AFFD8" opacity=".35"/><circle r="9" fill="#FFFFFF"/>`, ".6;1.4;.6", 1.4)); }
    // les gyrophares rouges et l'écran qui clignote
    [[300, 140], [780, 140]].forEach(([x, y], i) => { s.push(`<path d="M${x - 12} ${y}a12 12 0 0 1 24 0z" fill="#C8302A" stroke="${INK}" stroke-width="2"/><rect x="${x - 15}" y="${y}" width="30" height="7" fill="#4A5260"/>`);
      a.push(`<circle cx="${x}" cy="${y - 4}" r="22" fill="#FF3A3A" opacity="0">${clin(K, "0;.45;0", 1, i * .5)}</circle>`); });
    a.push(`<circle cx="540" cy="262" r="7" fill="#FF3A3A">${clin(K, "1;.1;1", 1.2)}</circle>`);
    // la lave qui bouillonne
    [[180, 662], [90, 668], [880, 664], [1004, 590]].forEach(([x, y], i) => a.push(palpite(K, x, y, `<circle r="10" fill="#FFD23A" stroke="#C8400A" stroke-width="2"/>`, ".2;1;.2", 2 + i * .3, i * .4)));
    K.particules(10, "#FF9A3A", 2.4, "monte");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#lb-grotte)"/>`, "", 0); RES.portraits = PORTR; RES.couleur = "#1E1A26"; return RES;
  }

  /* =====================================================================
     Novembre 2030 · LA VILLE JAUNE (une petite ville de dessin animé, un samedi ensoleillé)
     Une seule scène : le grand ciel bleu et ses nuages bien ronds, la ville au loin et la centrale aux deux tours qui fument,
     les maisons de banlieue et leurs pelouses, l'arbre, le bus scolaire ; au milieu, la boutique de beignets et son beignet géant
     sur le toit ; dans la vitrine, cinq beignets roses à vermicelles : dans le trou de chacun, un pilote (portrait).
     La piste est une rue grise aux trottoirs jaunes. Vivant : la vapeur des tours, les nuages qui glissent, le dirigeable
     qui passe, les vermicelles qui scintillent, l'enseigne qui clignote, les oiseaux.
     ===================================================================== */
  function peindreJaune(T, Z, def) {
    const K = kit(T, def, 3011, "jn-"), { s, a, r, f, W, H } = K, INK = "#2A1E10", SOL = 520;
    s.push(`<linearGradient id="jn-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A8AF0"/><stop offset="1" stop-color="#9AD0FF"/></linearGradient>`);
    s.push(`<linearGradient id="jn-rose" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA8D8"/><stop offset="1" stop-color="#F26AB0"/></linearGradient>`);
    s.push(`<linearGradient id="jn-pate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2C478"/><stop offset="1" stop-color="#C8863A"/></linearGradient>`);
    s.push(`<linearGradient id="jn-tour" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A9AA0"/><stop offset=".45" stop-color="#D8E0E2"/><stop offset="1" stop-color="#7A8A90"/></linearGradient>`);
    s.push(`<linearGradient id="jn-pelouse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7AD84A"/><stop offset="1" stop-color="#4AA83A"/></linearGradient>`);
    // ---- 1. les nuages bien ronds (style dessin animé : plats en dessous)
    const nuageP = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-80 20a26 26 0 0 1 20 -36a34 34 0 0 1 56 -14a30 30 0 0 1 52 8a24 24 0 0 1 32 42Z" fill="#FFFFFF"/><path d="M-80 20H80" stroke="#E0F0FF" stroke-width="4"/></g>`;
    s.push(nuageP(260, 110, .9), nuageP(700, 80, .7), nuageP(960, 160, .6), nuageP(120, 220, .5));
    // ---- 2. la ville au loin et la centrale aux deux tours (à droite)
    for (let x = 120; x < 760; x += 46) { const h = 50 + (x * 13 % 70); s.push(`<rect x="${x}" y="${330 - h}" width="40" height="${h}" fill="#9AB8D8"/><rect x="${x + 8}" y="${340 - h}" width="8" height="8" fill="#C8E0F8"/><rect x="${x + 24}" y="${352 - h}" width="8" height="8" fill="#C8E0F8"/>`); }
    [[820, 120], [920, 130]].forEach(([x, h]) => s.push(`<path d="M${x - 46} 360C${x - 30} ${360 - h * .6} ${x - 26} ${360 - h} ${x - 32} ${360 - h - 20}H${x + 32}C${x + 26} ${360 - h} ${x + 30} ${360 - h * .6} ${x + 46} 360Z" fill="url(#jn-tour)" stroke="${INK}" stroke-width="3"/><path d="M${x - 40} ${330}H${x + 40}" stroke="#B83A2A" stroke-width="5"/>`));
    s.push(`<rect x="760" y="320" width="220" height="44" fill="#C8B89A" stroke="${INK}" stroke-width="2.4"/><path d="M990 320V240M990 250h-14" stroke="#6A6A6A" stroke-width="5"/>`);
    // ---- 3. la pelouse, la rue du fond, les maisons de banlieue (à gauche), l'arbre, le bus
    s.push(`<path d="M-10 360H${W + 10}V${H + 10}H-10Z" fill="url(#jn-pelouse)"/><rect x="-10" y="360" width="${W + 20}" height="18" fill="#B8B8C0"/><path d="M-10 369H${W + 10}" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="14 10"/>`);
    const maison = (x, y, w, c, toit) => { s.push(`<rect x="${x - w / 2}" y="${y - 70}" width="${w}" height="70" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M${x - w / 2 - 12} ${y - 70}L${x} ${y - 120}L${x + w / 2 + 12} ${y - 70}Z" fill="${toit}" stroke="${INK}" stroke-width="3"/>`);
      s.push(`<rect x="${x - w / 2 + 12}" y="${y - 54}" width="24" height="22" fill="#C8E8FF" stroke="${INK}" stroke-width="2"/><rect x="${x + w / 2 - 36}" y="${y - 54}" width="24" height="22" fill="#C8E8FF" stroke="${INK}" stroke-width="2"/><rect x="${x - 10}" y="${y - 40}" width="20" height="40" fill="#8A5A2A" stroke="${INK}" stroke-width="2"/><circle cx="${x + 5}" cy="${y - 20}" r="1.8" fill="#F2C43C"/>`); };
    maison(210, 470, 120, "#9AD0E8", "#5A6A8A"); maison(880, 470, 120, "#F2D86A", "#8A4A3A");
    s.push(`<path d="M150 ${SOL}H270M820 ${SOL}H940" stroke="#E8E0C8" stroke-width="10"/>`);
    // la boîte aux lettres, l'arbre rond, le bus scolaire jaune garé au fond
    s.push(`<path d="M300 ${SOL}V476" stroke="#6A4A2A" stroke-width="4"/><rect x="290" y="462" width="22" height="16" rx="6" fill="#3A6AC8" stroke="${INK}" stroke-width="2"/><path d="M312 466h6v-8" stroke="#E8302A" stroke-width="2.4" fill="none"/>`);
    s.push(`<rect x="764" y="420" width="14" height="90" fill="#8A5A2A" stroke="${INK}" stroke-width="2"/><circle cx="770" cy="400" r="46" fill="#3EA83A" stroke="${INK}" stroke-width="3"/><circle cx="756" cy="386" r="20" fill="#6ACB4A"/>`);
    { const x = 300, y = 352; s.push(`<rect x="${x - 70}" y="${y - 36}" width="140" height="40" rx="6" fill="#FFCB1A" stroke="${INK}" stroke-width="2.6"/><path d="M${x - 70} ${y - 10}h140" stroke="${INK}" stroke-width="2"/>`);
      for (let i = 0; i < 5; i++) s.push(`<rect x="${x - 60 + i * 24}" y="${y - 30}" width="18" height="14" fill="#C8E8FF" stroke="${INK}" stroke-width="1.4"/>`);
      [x - 44, x + 44].forEach(u => s.push(`<circle cx="${u}" cy="${y + 4}" r="9" fill="#2A2A30"/>`)); }
    // ---- 4. LA BOUTIQUE DE BEIGNETS : la façade, l'auvent rayé, le beignet géant sur le toit, la vitrine et ses cinq beignets
    const BX = 540;
    s.push(`<rect x="${BX - 200}" y="350" width="400" height="${SOL - 350}" fill="#FFF0C8" stroke="${INK}" stroke-width="3.5"/><rect x="${BX - 200}" y="330" width="400" height="26" fill="#F26AB0" stroke="${INK}" stroke-width="3"/>`);
    s.push(`<text x="${BX}" y="350" text-anchor="middle" font-family="Trebuchet MS, Arial, sans-serif" font-weight="bold" font-size="20" fill="#FFFFFF" stroke="${INK}" stroke-width="3" paint-order="stroke" letter-spacing="2">LES BEIGNETS</text>`);
    { let d = ""; for (let i = 0; i < 10; i++) d += `<path d="M${BX - 200 + i * 40} 356h40v22a20 12 0 0 1 -40 0z" fill="${i % 2 ? "#FFFFFF" : "#F26AB0"}" stroke="${INK}" stroke-width="2"/>`; s.push(d); }
    s.push(`<rect x="${BX - 186}" y="394" width="372" height="110" rx="4" fill="#BFE6FF" stroke="${INK}" stroke-width="3"/><path d="M${BX - 176} 404l40 -6M${BX + 120} 402l50 -4" stroke="#FFFFFF" stroke-width="4" opacity=".7"/><rect x="${BX - 190}" y="496" width="380" height="10" fill="#C8863A" stroke="${INK}" stroke-width="2"/>`);
    // le beignet géant sur le toit, ses supports
    s.push(`<path d="M${BX - 40} 330L${BX - 20} 290M${BX + 40} 330L${BX + 20} 290" stroke="#6A6A72" stroke-width="7"/>`);
    const beignet = (x, y, R, rTrou, glacage) => { const d = `M${x - R} ${y}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0ZM${x - rTrou} ${y}a${rTrou} ${rTrou} 0 1 1 ${2 * rTrou} 0a${rTrou} ${rTrou} 0 1 1 ${-2 * rTrou} 0Z`;
      let g = `<path d="${d}" fill="url(#jn-pate)" stroke="${INK}" stroke-width="${f(R / 14)}" fill-rule="evenodd"/>`;
      let gl = ""; for (let i = 0; i <= 36; i++) { const t = i / 36 * TAU, l = R * (.84 + .07 * Math.sin(t * 7 + 1)); gl += (i ? "L" : "M") + f(x + Math.cos(t) * l) + " " + f(y + Math.sin(t) * l); }
      g += `<path d="${gl}Z M${x - rTrou * 1.2} ${y}a${rTrou * 1.2} ${rTrou * 1.2} 0 1 1 ${2 * rTrou * 1.2} 0a${rTrou * 1.2} ${rTrou * 1.2} 0 1 1 ${-2 * rTrou * 1.2} 0Z" fill="${glacage}" fill-rule="evenodd" stroke="${INK}" stroke-width="${f(R / 22)}"/>`;
      for (let i = 0; i < 14; i++) { const t = i / 14 * TAU + .2, l = (rTrou * 1.2 + R * .82) / 2 + (i % 2 ? -1 : 1) * R * .08, c = ["#FFFFFF", "#3AC8F0", "#FFE03A", "#7AE05A", "#B86AF0"][i % 5]; g += `<rect x="${f(x + Math.cos(t) * l - R * .07)}" y="${f(y + Math.sin(t) * l - R * .025)}" width="${f(R * .14)}" height="${f(R * .05)}" rx="${f(R * .025)}" fill="${c}" transform="rotate(${f(i * 47)} ${f(x + Math.cos(t) * l)} ${f(y + Math.sin(t) * l)})"/>`; }
      return g; };
    s.push(beignet(BX, 232, 74, 26, "url(#jn-rose)"));
    // les cinq beignets de la vitrine : le pilote dans le trou
    const PORTR = [], DX = [388, 464, 540, 616, 692], DY = 448;
    COULEURS_5.forEach((c, k) => { const x = DX[k];
      s.push(beignet(x, DY, 37, 25, "url(#jn-rose)"));
      s.push(`<circle cx="${x}" cy="${DY}" r="24" fill="#FFF8E6" stroke="${c}" stroke-width="4"/>`);
      s.push(`<rect x="${x - 26}" y="${DY + 40}" width="52" height="14" rx="7" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4"/>`, nomP(k, x, DY + 51, INK, "", 11, "Trebuchet MS, Arial, sans-serif"));
      PORTR.push({ k, x, y: DY, r: 20 }); });
    s.push(`<rect x="${BX - 220}" y="${SOL}" width="440" height="22" fill="#D8D4C8" stroke="${INK}" stroke-width="2"/>`);
    [[330, SOL + 10, 1], [750, SOL + 10, 1], [420, SOL + 50, .7], [660, SOL + 48, .7]].forEach(([x, y, k]) => s.push(`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-40 14a14 14 0 0 1 10 -24a18 18 0 0 1 30 -6a16 16 0 0 1 28 8a12 12 0 0 1 12 22z" fill="#3E9A3A" stroke="${INK}" stroke-width="2.4"/><circle cx="-20" cy="-4" r="3" fill="#FF6A9A"/><circle cx="6" cy="-10" r="3" fill="#FFE03A"/><circle cx="22" cy="2" r="3" fill="#FF6A9A"/></g>`));
    s.push(`<g transform="translate(860 ${SOL + 40})"><rect x="-9" y="-26" width="18" height="26" rx="4" fill="#E8302A" stroke="${INK}" stroke-width="2"/><path d="M-12 -26h24" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><rect x="-15" y="-18" width="30" height="7" rx="3" fill="#C8201A" stroke="${INK}" stroke-width="1.6"/><path d="M-6 -30a6 6 0 0 1 12 0z" fill="#E8302A" stroke="${INK}" stroke-width="2"/></g>`);
    for (let i = 0; i < 30; i++) { const x = 140 + r() * 800, y = SOL + 30 + r() * 60; s.push(`<path d="M${f(x)} ${f(y)}l-3 -8M${f(x)} ${f(y)}l2 -9M${f(x)} ${f(y)}l5 -7" stroke="#2E8A2A" stroke-width="1.8" opacity=".6"/>`); }
    // ---- 5. la piste : une rue grise, ses trottoirs jaunes
    K.route([[INK, 44, ` opacity=".3" filter="url(#jn-flou)"`], ["#FFD21A", 38], ["#7A7A84", 30], ["#8A8A94", 20], ["#FFFFFF", 2.4, ` stroke-dasharray="14 12"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // la vapeur qui sort des deux tours
    [[820, 220], [920, 210]].forEach(([x, y], q) => { for (let j = 0; j < 3; j++) a.push(`<circle cx="${x}" cy="${y}" r="${18 + j * 4}" fill="#FFFFFF" opacity="${K.anime ? 0 : .5}">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 0;${-20 - j * 6} -90" dur="4.2s" begin="${(q * .7 + j * 1.4).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.85;0" dur="4.2s" begin="${(q * .7 + j * 1.4).toFixed(1)}s" repeatCount="indefinite"/>` : ""}</circle>`); });
    // deux nuages qui glissent
    a.push(glisse(K, nuageP(420, 170, .55), "0 0;60 0;0 0", 40), glisse(K, nuageP(620, 190, .45), "0 0;-50 0;0 0", 34));
    // le dirigeable et sa banderole
    a.push(glisse(K, `<g transform="translate(0 70)"><ellipse cx="60" rx="60" ry="22" fill="#D8D8E0" stroke="${INK}" stroke-width="2.4"/><path d="M110 0l18 -14v28z" fill="#B8B8C8" stroke="${INK}" stroke-width="2"/><rect x="44" y="18" width="30" height="10" rx="3" fill="#8A8A94" stroke="${INK}" stroke-width="1.6"/><path d="M-4 0h-20" stroke="${INK}" stroke-width="1.4"/><rect x="-114" y="-9" width="90" height="18" fill="#FFE03A" stroke="${INK}" stroke-width="1.6"/><text x="-69" y="5" text-anchor="middle" font-family="Trebuchet MS, Arial, sans-serif" font-weight="bold" font-size="11" fill="${INK}">VERSUS 2030</text></g>`, "1200 0;-200 10", 30));
    // l'enseigne qui clignote et les vermicelles qui scintillent
    a.push(`<rect x="${BX - 200}" y="330" width="400" height="26" fill="#FFFFFF" opacity="0">${clin(K, "0;0;.35;0", 2.4)}</rect>`);
    [[BX - 40, 200], [BX + 50, 250], [BX - 10, 290], [430, 420], [650, 470]].forEach(([x, y], i) => a.push(palpite(K, x, y, `<path d="${etoileN(10, .25, 4)}" fill="#FFFFFF"/>`, ".1;1;.1", 1.8, (i * .37).toFixed(2))));
    // les oiseaux
    { const o = (x, y) => `<path d="M${x - 8} ${y}q4 -5 8 0q4 -5 8 0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`; a.push(glisse(K, o(150, 290) + o(172, 280), "0 0;400 -40;800 0", 24)); }
    K.particules(6, "#FFFFFF", 2, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#jn-ciel)"/>`, "#FFE070", .06); RES.portraits = PORTR; RES.couleur = "#9AD0FF"; return RES;
  }

  /* =====================================================================
     Décembre 2030 · LE MONDE EN BRIQUES (tout est construit en briques à emboîter, avec leurs picots)
     Une seule scène : le ciel et ses nuages en briques, le soleil à picots ; sur la grande plaque verte à picots, le château
     de briques grises et ses tours, les sapins en cônes empilés, la maison à toit rouge, la grue qui monte une brique,
     l'arc-en-ciel de briques ; devant, cinq grosses briques aux couleurs des pilotes : sur chacune, un pilote (portrait).
     La piste est faite de plaques grises lisses, bordées de jaune. Vivant : la brique qui tombe et s'emboîte, le chariot de la grue
     qui roule et son crochet qui se balance, le petit train de briques qui fait le tour, deux petits bonshommes en briques (l'un salue,
     l'autre sautille ; un troisième pousse sa brouette), les drapeaux, les nuages qui glissent, l'avion de briques, les picots qui brillent.
     ===================================================================== */
  function peindreBriques(T, Z, def) {
    const K = kit(T, def, 3012, "br-"), { s, a, r, f, W, H } = K, INK = "#1A1A22", SOL = 500;
    s.push(`<linearGradient id="br-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A9AF0"/><stop offset="1" stop-color="#A8DCFF"/></linearGradient>`);
    s.push(`<pattern id="br-plaque" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#3AAA3A"/><circle cx="12" cy="13.5" r="7" fill="#24822A"/><circle cx="12" cy="12" r="7" fill="#4ACB4A"/><path d="M7.5 9.5a6 6 0 0 1 6 -2.5" stroke="#9AF08A" stroke-width="1.6" fill="none"/></pattern>`);
    /** une brique vue de face : w × h, n picots dessus, couleur c (reflet en haut, ombre en bas) */
    const brique = (x, y, w, h, c, n) => { let g = ""; const pw = w / n;
      for (let i = 0; i < n; i++) { const u = x + pw * (i + .5); g += `<rect x="${f(u - pw * .3)}" y="${f(y - 7)}" width="${f(pw * .6)}" height="9" fill="${mixHex(c, "#000000", .18)}" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${f(u)}" cy="${f(y - 7)}" rx="${f(pw * .3)}" ry="2.6" fill="${mixHex(c, "#FFFFFF", .25)}" stroke="${INK}" stroke-width="1.4"/>`; }
      return g + `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="2" fill="${c}" stroke="${INK}" stroke-width="2.2"/><path d="M${f(x + 3)} ${f(y + 3)}H${f(x + w - 3)}" stroke="${mixHex(c, "#FFFFFF", .4)}" stroke-width="2.4"/><path d="M${f(x + 3)} ${f(y + h - 2.5)}H${f(x + w - 3)}" stroke="${mixHex(c, "#000000", .25)}" stroke-width="2.4"/>`; };
    // ---- 1. le soleil à picots, les nuages en briques blanches
    K.halo(150, 90, 180, "#FFF4B0", .6);
    s.push(`<circle cx="150" cy="90" r="44" fill="#FFD43B" stroke="${INK}" stroke-width="3"/>` + [[-16, -14], [14, -14], [-16, 14], [14, 14]].map(([u, v]) => `<circle cx="${150 + u}" cy="${90 + v}" r="8" fill="#FFE46A" stroke="#C8A010" stroke-width="1.6"/>`).join(""));
    const nuageB = (x, y) => brique(x, y + 24, 120, 26, "#FFFFFF", 6) + brique(x + 24, y, 72, 24, "#FFFFFF", 3);
    s.push(nuageB(330, 70), nuageB(780, 110), nuageB(560, 40));
    // ---- 2. les collines au loin, l'arc-en-ciel de briques (à droite, derrière la grue)
    s.push(`<path d="M-10 ${SOL}V360Q120 300 260 350T540 330T820 350T1090 320V${SOL}Z" fill="#7ACB6A" stroke="#3A8A3A" stroke-width="3"/>`);
    ["#E8302A", "#FF8A1A", "#FFD43B", "#3ABF4A", "#3A8AE8", "#8A4ADB"].forEach((c, i) => { const R = 150 - i * 18; for (let j = 0; j < 7; j++) { const t0 = PI + j / 7 * PI, t1 = PI + (j + 1) / 7 * PI;
      s.push(`<path d="M${f(860 + Math.cos(t0) * R)} ${f(440 + Math.sin(t0) * R)}A${R} ${R} 0 0 1 ${f(860 + Math.cos(t1) * R)} ${f(440 + Math.sin(t1) * R)}L${f(860 + Math.cos(t1) * (R - 18))} ${f(440 + Math.sin(t1) * (R - 18))}A${R - 18} ${R - 18} 0 0 0 ${f(860 + Math.cos(t0) * (R - 18))} ${f(440 + Math.sin(t0) * (R - 18))}Z" fill="${c}" stroke="${INK}" stroke-width="1.6"/>`); } });
    // ---- 3. LE CHÂTEAU DE BRIQUES GRISES : murs, créneaux, tours, porte, drapeaux (qui flottent dans la couche vivante)
    { const G = "#9AA4B0"; let d = "";
      for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) { const x = 404 + i * 30 - (j % 2 ? 15 : 0), y = 290 + j * 26; if (x < 390 || x > 666) continue; d += `<rect x="${x}" y="${y}" width="30" height="26" fill="${j % 3 === 1 && i % 3 === 0 ? "#B8C0CA" : G}" stroke="${INK}" stroke-width="1.6"/>`; }
      s.push(`<clipPath id="br-mur"><rect x="400" y="290" width="280" height="156"/></clipPath><g clip-path="url(#br-mur)">${d}</g><rect x="400" y="290" width="280" height="156" fill="none" stroke="${INK}" stroke-width="2.6"/>`);
      for (let i = 0; i < 5; i++) s.push(brique(404 + i * 58, 266, 36, 24, G, 2));
      [[380, 220], [700, 220]].forEach(([x, y], q) => { let t = ""; for (let j = 0; j < 9; j++) t += `<rect x="${x - 30 + (j % 2 ? 10 : 0)}" y="${y + j * 26}" width="${j % 2 ? 40 : 60}" height="26" fill="${G}" stroke="${INK}" stroke-width="1.6"/>`;
        s.push(t + `<rect x="${x - 30}" y="${y}" width="60" height="234" fill="none" stroke="${INK}" stroke-width="2.6"/>` + brique(x - 34, y - 26, 68, 26, "#5A6A7A", 3) + (q ? `<path d="M${x} ${y - 32}V${y - 72}" stroke="${INK}" stroke-width="3"/>` : "")); });
      s.push(`<path d="M512 446V390a28 28 0 0 1 56 0V446Z" fill="#6A3A1A" stroke="${INK}" stroke-width="2.6"/><path d="M512 404h56M512 422h56M540 362v84" stroke="#4A2410" stroke-width="2"/><rect x="462" y="330" width="22" height="30" fill="#2A3240" stroke="${INK}" stroke-width="2"/><rect x="596" y="330" width="22" height="30" fill="#2A3240" stroke="${INK}" stroke-width="2"/>`); }
    // ---- 4. la plaque verte à picots (le sol)
    s.push(`<rect x="-10" y="${SOL - 54}" width="${W + 20}" height="${H - SOL + 70}" fill="url(#br-plaque)" stroke="#1E6A22" stroke-width="3"/>`);
    for (let i = 0; i < 14; i++) { const x = 160 + r() * 740, y = 534 + r() * 34; if (x > 340 && x < 740) continue; s.push(brique(x - 20, y, 40, 16, ["#E8302A", "#FFD43B", "#3A8AE8", "#FFFFFF", "#FF8A1A"][i % 5], 2)); }
    [[180, 560], [860, 570], [440, 584], [640, 586]].forEach(([x, y], i) => s.push(`<path d="M${x} ${y}v-26" stroke="#2E9A3A" stroke-width="5"/><rect x="${x - 4}" y="${y - 20}" width="10" height="6" fill="#2E9A3A" stroke="${INK}" stroke-width="1.2"/>` + [0, 1, 2, 3].map(j => `<circle cx="${f(x + Math.cos(j * PI / 2) * 8)}" cy="${f(y - 34 + Math.sin(j * PI / 2) * 8)}" r="6" fill="${["#FF6A9A", "#FFD43B", "#FFFFFF", "#8A4ADB"][i]}" stroke="${INK}" stroke-width="1.4"/>`).join("") + `<circle cx="${x}" cy="${y - 34}" r="5" fill="#FFD43B" stroke="${INK}" stroke-width="1.4"/>`));
    // ---- 5. les sapins en cônes empilés (à gauche), la maison à toit rouge
    const sapin = (x, y, k) => s.push(`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-8" y="-20" width="16" height="20" fill="#8A5A2A" stroke="${INK}" stroke-width="2"/>` +
      [[0, -20, 64], [0, -50, 50], [0, -76, 36]].map(([u, v, w]) => `<path d="M${u - w / 2} ${v}L${u - w / 4} ${v - 34}H${u + w / 4}L${u + w / 2} ${v}Z" fill="#2E9A3A" stroke="${INK}" stroke-width="2.2"/><path d="M${u - w / 4 + 3} ${v - 31}H${u + w / 4 - 3}" stroke="#7AE06A" stroke-width="2.4"/>`).join("") + `<rect x="-6" y="-118" width="12" height="9" fill="#2E9A3A" stroke="${INK}" stroke-width="1.6"/></g>`);
    sapin(160, SOL - 30, 1); sapin(240, SOL - 40, .8); sapin(970, SOL - 30, .9);
    { const x = 262, y = SOL - 54; s.push(brique(x - 50, y - 60, 100, 30, "#FFF2C8", 4) + brique(x - 50, y - 30, 100, 30, "#FFF2C8", 4) + `<rect x="${x - 12}" y="${y - 50}" width="24" height="50" fill="#3A8AE8" stroke="${INK}" stroke-width="2"/><rect x="${x + 22}" y="${y - 52}" width="20" height="18" fill="#A8DCFF" stroke="${INK}" stroke-width="2"/>`);
      s.push(`<path d="M${x - 62} ${y - 60}L${x} ${y - 106}L${x + 62} ${y - 60}Z" fill="#E8302A" stroke="${INK}" stroke-width="2.6"/><path d="M${x - 44} ${y - 74}h88M${x - 24} ${y - 90}h48" stroke="#A81E1A" stroke-width="2.4"/>`); }
    // ---- 6. la grue (à droite) : son mât en treillis, sa flèche ; le crochet et sa brique dans la couche vivante
    const GX = 800, GT = 170;
    { let d = `M${GX - 12} ${SOL - 54}V${GT}M${GX + 12} ${SOL - 54}V${GT}`; for (let y = SOL - 54; y > GT; y -= 24) d += `M${GX - 12} ${y}L${GX + 12} ${y - 24}M${GX - 12} ${y}H${GX + 12}`;
      s.push(`<path d="${d}" stroke="#FFC81A" stroke-width="4"/><path d="M${GX - 70} ${GT}H${GX + 110}M${GX - 70} ${GT + 14}H${GX + 110}" stroke="#FFC81A" stroke-width="6"/><rect x="${GX - 80}" y="${GT - 4}" width="34" height="26" fill="#6A6A72" stroke="${INK}" stroke-width="2"/><rect x="${GX - 16}" y="${GT + 16}" width="32" height="28" fill="#E8302A" stroke="${INK}" stroke-width="2"/>`); }
    // ---- 7. LES CINQ GROSSES BRIQUES : chacune à la couleur d'un pilote, son portrait sur une pièce ronde, son nom imprimé
    const PORTR = [], BX = [388, 464, 540, 616, 692], BY = 470;
    COULEURS_5.forEach((c, k) => { const x = BX[k], y = BY - (k === 2 ? 8 : 0);
      s.push(`<rect x="${x - 30}" y="${y + 44}" width="64" height="8" fill="#000" opacity=".25"/>`, brique(x - 32, y - 36, 64, 82, c, 2));
      s.push(`<circle cx="${x}" cy="${y}" r="27" fill="${mixHex(c, "#000000", .25)}" stroke="${INK}" stroke-width="2"/>`, rondP(x, y, 24, mixHex(c, "#FFFFFF", .3), INK));
      s.push(nomP(k, x, y + 40, "#FFFFFF", INK, 11, "Trebuchet MS, Arial, sans-serif"));
      PORTR.push({ k, x, y, r: 20 }); });
    // ---- 8. la piste : des plaques grises lisses bordées de jaune
    K.route([[INK, 44, ` opacity=".35" filter="url(#br-flou)"`], ["#FFD43B", 38], [INK, 32], ["#8A94A0", 30], ["#9AA4B0", 18], ["#FFFFFF", 2, ` stroke-dasharray="8 16" opacity=".7"`]]);
    K.depart();
    // ---- LA COUCHE VIVANTE
    // le chariot de la grue qui roule doucement le long de la flèche, et son crochet qui se balance, avec sa brique
    a.push(glisse(K, `<rect x="${GX + 82}" y="${GT + 2}" width="24" height="14" rx="2" fill="#E8302A" stroke="${INK}" stroke-width="1.8"/>` +
      tourne(K, GX + 94, GT + 14, `<path d="M0 0V96" stroke="${INK}" stroke-width="2.4"/><path d="M-6 96h12l-6 10z" fill="#6A6A72" stroke="${INK}" stroke-width="1.6"/>${brique(-26, 116, 52, 26, "#3A8AE8", 2)}`, "-6;6;-6", 4), "0 0;-56 0;-56 0;0 0;0 0", 12));
    // LE PETIT TRAIN DE BRIQUES qui fait le tour sur la piste (vu de dessus, comme les voitures : la locomotive et ses deux wagons à picots)
    { const picots = (x0, y0, nx, ny, c) => { let g = ""; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) g += `<circle cx="${f(x0 + i * 7)}" cy="${f(y0 + j * 7)}" r="2.4" fill="${mixHex(c, "#FFFFFF", .3)}" stroke="${mixHex(c, "#000000", .35)}" stroke-width=".8"/>`; return g; };
      const loco = `<rect x="-16" y="-8" width="32" height="16" rx="2" fill="#E8302A" stroke="${INK}" stroke-width="1.6"/><rect x="-16" y="-8" width="12" height="16" rx="2" fill="#3A8AE8" stroke="${INK}" stroke-width="1.6"/>` +
        picots(-13, -3.5, 2, 2, "#3A8AE8") + picots(-.5, -3.5, 2, 2, "#E8302A") + `<circle cx="11" cy="0" r="4.4" fill="#2A2A30" stroke="${INK}" stroke-width="1.2"/><path d="M16 -7L21 0L16 7Z" fill="#FFD43B" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
      const wagon = c => `<rect x="-12" y="-7" width="24" height="14" rx="2" fill="${c}" stroke="${INK}" stroke-width="1.6"/>` + picots(-7, -3.5, 3, 2, c) + `<path d="M12 0H17" stroke="${INK}" stroke-width="2"/>`;
      [[loco, .8], [wagon("#FFD43B"), .4], [wagon("#3ABF4A"), 0]].forEach(([g, d]) => a.push(K.surPiste(.03 + d / 34, g, 34, 20 + d))); }
    // trois petits bonshommes en briques sur la plaque : l'un salue, l'un sautille, le troisième pousse sa brouette de briques (immobile)
    { const bonhomme = (c, chap) => `<rect x="-7" y="-14" width="14" height="14" fill="#2A4A8A" stroke="${INK}" stroke-width="1.6"/><path d="M0 -12V0" stroke="${INK}" stroke-width="1.4"/>` +
        `<rect x="-9" y="-30" width="18" height="16" rx="1.5" fill="${c}" stroke="${INK}" stroke-width="1.6"/><rect x="-13" y="-29" width="5" height="12" rx="1.5" fill="${c}" stroke="${INK}" stroke-width="1.4"/>` +
        `<rect x="-6" y="-42" width="12" height="12" rx="1.5" fill="#F2C8A0" stroke="${INK}" stroke-width="1.6"/><circle cx="-2.4" cy="-37" r="1.1" fill="${INK}"/><circle cx="2.4" cy="-37" r="1.1" fill="${INK}"/><path d="M-2.6 -34Q0 -32 2.6 -34" stroke="${INK}" stroke-width="1" fill="none"/>` +
        `<rect x="-7" y="-48" width="14" height="6" rx="1" fill="${chap}" stroke="${INK}" stroke-width="1.4"/>`;
      const bras = c => `<rect x="-2.5" y="0" width="5" height="12" rx="1.5" fill="${c}" stroke="${INK}" stroke-width="1.4"/>`;
      // celui qui salue (à côté de la maison) : son bras droit s'agite
      a.push(`<g transform="translate(336 ${SOL + 54}) scale(1.4)">${bonhomme("#FF8A1A", "#E8302A")}${tourne(K, 10.5, -28, bras("#FF8A1A"), "-20;-150;-120;-150;-20", 2.4)}</g>`);
      // celui qui sautille (devant la grue)
      a.push(`<g transform="translate(760 ${SOL + 50}) scale(1.4)">${K.anime ? `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -12;0 0;0 0" keyTimes="0;.15;.3;1" dur="1.8s" repeatCount="indefinite"/>` : "<g>"}${bonhomme("#8A4ADB", "#FFD43B")}<g transform="translate(10.5 -28)">${bras("#8A4ADB")}</g></g></g>`);
      // celui qui pousse une brouette de briques (à gauche, près des sapins)
      a.push(`<g transform="translate(112 ${SOL + 50}) scale(1.4)">${bonhomme("#3ABF4A", "#3A8AE8")}<g transform="translate(10.5 -28) rotate(-60)">${bras("#3ABF4A")}</g><path d="M18 -18H40L36 -6H22Z" fill="#9AA4B0" stroke="${INK}" stroke-width="1.6"/>${brique(22, -26, 14, 8, "#E8302A", 1)}<circle cx="29" cy="-3" r="4" fill="#2A2A30" stroke="${INK}" stroke-width="1.2"/></g>`); }
    // la brique qui tombe du ciel et s'emboîte sur la tour (puis recommence)
    a.push(`<g opacity="${K.anime ? 0 : 0}">${K.anime ? `<animateTransform attributeName="transform" type="translate" values="0 -200;0 0;0 0" keyTimes="0;.3;1" calcMode="spline" keySplines=".5 0 1 1;0 0 1 1" dur="5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;1;0" keyTimes="0;.05;.3;.85;1" dur="5s" repeatCount="indefinite"/>` : ""}${brique(352, 164, 56, 22, "#FF8A1A", 2)}</g>`);
    // les drapeaux des tours
    [[700, 148]].forEach(([x, y], i) => a.push(`<path d="M${x} ${y}L${x + 34} ${y + 8}L${x} ${y + 18}Z" fill="${i ? "#3A8AE8" : "#E8302A"}" stroke="${INK}" stroke-width="2">${K.anime ? `<animate attributeName="d" values="M${x} ${y}Q${x + 18} ${y - 4} ${x + 34} ${y + 8}Q${x + 18} ${y + 12} ${x} ${y + 18}Z;M${x} ${y}Q${x + 16} ${y + 8} ${x + 34} ${y + 4}Q${x + 16} ${y + 20} ${x} ${y + 18}Z;M${x} ${y}Q${x + 18} ${y - 4} ${x + 34} ${y + 8}Q${x + 18} ${y + 12} ${x} ${y + 18}Z" dur="1.6s" begin="${i * .4}s" repeatCount="indefinite"/>` : ""}</path>`));
    // l'avion de briques qui passe
    a.push(glisse(K, `<g transform="translate(0 210)">${brique(0, 0, 80, 22, "#E8302A", 4)}${brique(26, -24, 28, 16, "#A8DCFF", 1)}<rect x="20" y="22" width="40" height="8" fill="#FFD43B" stroke="${INK}" stroke-width="1.6"/><rect x="-14" y="-14" width="14" height="30" fill="#FFD43B" stroke="${INK}" stroke-width="1.6"/><rect x="80" y="4" width="6" height="14" fill="${INK}"/></g>`, "-160 0;1240 -30", 20));
    // deux nuages qui glissent, les picots qui brillent
    a.push(glisse(K, nuageB(950, 200), "0 0;-80 0;0 0", 30));
    [[388, 428], [616, 428], [540, 420], [420, 262], [676, 262]].forEach(([x, y], i) => a.push(palpite(K, x - 8, y - 6, `<path d="${etoileN(9, .25, 4)}" fill="#FFFFFF"/>`, ".1;1;.1", 2, (i * .4).toFixed(1))));
    K.particules(6, "#FFFFFF", 2, "scintille");
    const RES = K.fin(`<rect width="${W}" height="${H}" fill="url(#br-ciel)"/>`, "#FFF0C0", .04); RES.portraits = PORTR; RES.couleur = "#A8DCFF"; return RES;
  }


  /* =====================================================================
     LE CALENDRIER 2030 : un univers par mois (id = clé du circuit ET du dessin).
     Les tracés sont propres à chaque carte (1 point = 3 unités de la carte ; plan de 360 × 240).
     ===================================================================== */
  const CAL_2030 = [
    { mois: 1, id: "graffiti30", nom: "La ville graffiti du rap", drap: "🎤", txt: "Le métro passe sur le viaduc, le poste à cassettes fait trembler la rue : cinq vinyles attendent sous la grande fresque.",
      pts: polyg([[36, 206], [324, 206], [324, 62], [246, 62], [246, 34], [114, 34], [114, 62], [36, 62]], 16), peindre: peindreGraffiti },
    { mois: 2, id: "casse30", nom: "Le grand casse de la banque", drap: "💰", txt: "La porte du coffre est ouverte, la sirène tourne : cinq braqueurs en combinaison rouge filent sur le tapis du butin.",
      pts: polyg([[40, 206], [320, 206], [328, 122], [306, 36], [54, 36], [32, 122]], 22), peindre: peindreCasse },
    { mois: 3, id: "epee30", nom: "La forêt du héros vert", drap: "🗡️", txt: "Dans la clairière enchantée, l'épée légendaire attend dans son socle : cinq pierres gravées gardent les pilotes.",
      pts: polyg([[40, 204], [180, 214], [320, 204], [328, 140], [302, 58], [222, 36], [138, 36], [58, 58], [32, 140]], 24), peindre: peindreEpee },
    { mois: 4, id: "gaulois30", nom: "Le village gaulois", drap: "🛡️", txt: "Huttes de chaume, menhir et chaudron qui bouillonne : le petit village résiste, cinq boucliers pendus à la barrière.",
      pts: polyg([[36, 206], [324, 206], [326, 128], [292, 52], [204, 34], [156, 34], [68, 52], [34, 128]], 22), peindre: peindreGaulois },
    { mois: 5, id: "animaux30", nom: "L'île des animaux", drap: "🍃", txt: "Arbres fruitiers, rivière et petit pont : sur l'île tranquille, cinq maisonnettes ont un pilote à la fenêtre.",
      pts: polyg([[44, 200], [150, 214], [270, 204], [326, 150], [318, 70], [254, 40], [160, 46], [70, 38], [32, 120]], 24), peindre: peindreAnimaux },
    { mois: 6, id: "survie30", nom: "L'île du dernier survivant", drap: "🪂", txt: "Grand saut au-dessus de l'île pendant que la tempête se referme : cinq parachutes aux couleurs des pilotes descendent.",
      pts: polyg([[40, 206], [320, 206], [326, 110], [282, 36], [78, 36], [34, 110]], 22), peindre: peindreSurvie },
    { mois: 7, id: "farwest30", nom: "Le Far West", drap: "🤠", txt: "Grand-rue poussiéreuse, saloon et buttes rouges au soleil couchant : cinq avis de recherche, une prime par pilote.",
      pts: polyg([[36, 206], [324, 206], [324, 64], [264, 36], [96, 36], [36, 64]], 20), peindre: peindreFarWest },
    { mois: 8, id: "temps30", nom: "La machine à remonter le temps", drap: "⏱️", txt: "Nuit d'orage sur la place de l'horloge : la voiture argentée laisse deux traînées de feu, cinq cadrans affichent cinq années.",
      pts: polyg([[36, 206], [324, 206], [326, 120], [300, 40], [60, 40], [34, 120]], 24), peindre: peindreTemps },
    { mois: 9, id: "neon30", nom: "Les années 80 au néon", drap: "🌆", txt: "Soleil rayé, montagnes en fil de fer et grille rose à l'infini : cinq bornes d'arcade montrent les pilotes.",
      pts: polyg([[36, 206], [324, 206], [324, 126], [286, 40], [74, 40], [36, 126]], 18), peindre: peindreNeon },
    { mois: 10, id: "labo30", nom: "Le labo du génie du mal", drap: "🍌", txt: "Sous le volcan, le canon vise la lune et les petits assistants jaunes s'affairent : cinq capsules gardent les pilotes.",
      pts: polyg([[36, 206], [324, 206], [326, 126], [300, 40], [216, 40], [198, 56], [162, 56], [144, 40], [60, 40], [34, 126]], 16), peindre: peindreLabo },
    { mois: 11, id: "jaune30", nom: "La ville jaune", drap: "🍩", txt: "Nuages tout ronds, centrale qui fume et beignet géant sur le toit : cinq beignets roses ont un pilote au milieu.",
      pts: polyg([[36, 206], [324, 206], [326, 120], [292, 36], [68, 36], [34, 120]], 24), peindre: peindreJaune },
    { mois: 12, id: "briques30", nom: "Le monde en briques", drap: "🧩", txt: "Château, sapins et arc-en-ciel à emboîter sur la grande plaque à picots : cinq grosses briques portent les pilotes.",
      pts: polyg([[36, 206], [324, 206], [324, 40], [36, 40]], 30), peindre: peindreBriques }
  ];
  const MOIS_2030 = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  CAL_2030.forEach(c => window.Piste.atelier.ajouter(c.id, { pts: c.pts, decor: "parc", heure: "jour", peint: c.id, an: 2030, reperes: [] }, c.peindre));
  /** les 12 mois de 2030 : { mois, nom du mois, et, si la carte existe : id, nom, drapeau, phrase } */
  window.CARTES_2030 = MOIS_2030.map((m, i) => Object.assign({ mois: i + 1, moisNom: m }, (({ id, nom, drap, txt }) => ({ id, nom, drap, txt }))(CAL_2030.find(c => c.mois === i + 1) || {})));

  /* =====================================================================
     🎭 LES ACCESSOIRES DE TÊTE 2030 (un par univers, même clé que la carte) : même format et mêmes règles que ceux de 2028
     (js/cartes-2028.js) : dans le repère 40 × 40 de la tête dessinée (js/5-plateau.js › svgTete), f(c = couleur du pilote) → { fond?, cache?, dessus } ;
     tout reste dans le cercle de la tête (rayon 20 autour de 20,20), rien ne cache les yeux ni la bouche.
     Chaque accessoire est rangé en deux : ce qui colle au visage (reste) et la COIFFE (parts), chacune avec son point d'appui a (le bas de la coiffe)
     et son agrandissement s : sur les portraits de la carte et sur les pastilles de la course, l'aperçu la dessine EN GRAND (window.COIFFE_2030).
     L'aperçu admin les ajoute à ACCESSOIRES_TETE à l'ouverture ; aucun joueur ne les télécharge.
     ===================================================================== */
  const MIROIR = x => `<g transform="matrix(-1 0 0 1 40 0)">${x}</g>`;
  const ACC = {
    // janvier · la casquette à l'envers (à sa couleur, visière vers l'arrière) et la chaîne dorée
    graffiti30: { nom: "la casquette à l'envers", reste: () => '<path d="M12.6 32.6Q20 37.4 27.4 32.6" fill="none" stroke="#F2C43C" stroke-width="1.1" stroke-dasharray="1.2 .5"/><circle cx="20" cy="35.4" r="1.4" fill="#F2C43C" stroke="#8A6A0A" stroke-width=".3"/>',
      parts: [{ a: [20, 13.4], s: 1.9, d: c => '<path d="M10.8 12.6L5.6 11.6Q4.8 13.2 6.4 14.2L11 14Z" fill="' + c + '" stroke="rgba(0,0,0,.55)" stroke-width=".5"/>' +
        '<path d="M10.6 13.4C10.4 6.6 14.6 3.6 20 3.6S29.6 6.6 29.4 13.4Q20 11.6 10.6 13.4Z" fill="' + c + '" stroke="rgba(0,0,0,.55)" stroke-width=".5"/><path d="M14.4 6.4Q17 4.6 20 4.4" stroke="#FFFFFF" stroke-width=".8" fill="none" opacity=".5" stroke-linecap="round"/>' +
        '<path d="M11 12.4Q20 10.6 29 12.4" fill="none" stroke="rgba(0,0,0,.45)" stroke-width=".7"/><circle cx="20" cy="4" r="1.1" fill="' + c + '" stroke="rgba(0,0,0,.55)" stroke-width=".4"/><path d="M17.4 9.2H22.6" stroke="#FFFFFF" stroke-width="1.1" stroke-linecap="round"/>' }] },
    // février · la capuche rouge du braqueur (elle encadre le visage)
    casse30: { nom: "la capuche du braqueur", cache: true, fond: '<path d="M7.6 30C6.6 16 9.6 4.8 20 4C30.4 4.8 33.4 16 32.4 30Z" fill="#A81A1A"/>',
      parts: [{ a: [20, 13.4], s: 1.75, d: () => '<path d="M9.6 15C9.6 7 14 3.6 20 3.6S30.4 7 30.4 15C28 11.6 24.4 10.6 20 10.6S12 11.6 9.6 15Z" fill="#D8302A" stroke="#5A0A0A" stroke-width=".5"/>' +
        '<path d="M13 7.4Q16 4.8 20 4.6" stroke="#FF8A7A" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M20 3.8V10.4" stroke="#8A1010" stroke-width=".6"/>' }] },
    // mars · le bonnet pointu vert de l'aventurier (la pointe retombe vers l'arrière)
    epee30: { nom: "le bonnet d'aventurier", cache: true, parts: [{ a: [20, 13.6], s: 1.85, d: () => '<path d="M10.6 13.6C10.4 7.4 14.4 4.4 20 4.4C24.8 4.4 28 6 29.6 8.4L33.4 6.4Q35 7.2 34.2 8.8L29.6 12.6Q20 11.6 10.6 13.6Z" fill="#3AAA3A" stroke="#14501A" stroke-width=".55" stroke-linejoin="round"/>' +
      '<path d="M10.8 12.6Q20 10.8 29.4 11.8" fill="none" stroke="#2A7A2A" stroke-width="1.2"/><path d="M14 7.6Q16.6 5.4 20 5.2" stroke="#9AE88A" stroke-width=".9" fill="none" stroke-linecap="round"/>' }] },
    // avril · le casque à ailes blanches
    gaulois30: { nom: "le casque ailé", cache: true, parts: [{ a: [20, 14], s: 1.8, d: () => { const aile = '<path d="M11.4 9.8C8.4 8.6 6.4 6 7.2 3.6C8.6 5.2 10 5.6 11.2 5.4C10.4 6.6 11 8 12.6 8.6Z" fill="#FFFFFF" stroke="#6A6A7A" stroke-width=".45"/><path d="M8.4 5.6L10.6 7.4M9.6 4.8L11.4 6.4" stroke="#B8BCC8" stroke-width=".4"/>';
      return aile + MIROIR(aile) + '<path d="M10.8 13.6C10.4 6.6 14.6 3.6 20 3.6S29.6 6.6 29.2 13.6Z" fill="#B8C0CA" stroke="#3A4450" stroke-width=".5"/><path d="M13.2 7Q15.6 4.8 18.4 4.4" stroke="#F4F8FC" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
        '<path d="M10.4 12.2H29.6V14H10.4Z" fill="#F2C43C" stroke="#6A4A06" stroke-width=".4"/>' + [13, 17, 23, 27].map(x => `<circle cx="${x}" cy="13.1" r=".45" fill="#8A6A0A"/>`).join(""); } }] },
    // mai · le chapeau de paille et sa fleur
    animaux30: { nom: "le chapeau de paille fleuri", parts: [{ a: [20, 13.6], s: 1.8, d: () => '<g transform="translate(0 -1.6)"><path d="M5.6 13.4Q20 9.6 34.4 13.4Q20 16.6 5.6 13.4Z" fill="#F2CE6A" stroke="#8A6A2A" stroke-width=".5"/>' +
      '<path d="M12.6 12.2C12.4 6.4 15.6 4.6 20 4.6S27.6 6.4 27.4 12.2Q20 10.8 12.6 12.2Z" fill="#F7DC86" stroke="#8A6A2A" stroke-width=".5"/><path d="M12.6 11.2Q20 9.6 27.4 11.2L27.4 12.2Q20 10.8 12.6 12.2Z" fill="#3AA8E8"/>' +
      '<path d="M15 7.6l1 1M18 6.4l1 1M21 6.4l1 1M24 7.6l1 1M9 13l1 -.6M30 13l1 .6" stroke="#C8A050" stroke-width=".4"/>' +
      [[25.4, 8.6], [26.8, 9.8], [24, 9.8], [25.4, 11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#FF7AA8" stroke="#A83A6A" stroke-width=".25"/>`).join("") + '<circle cx="25.4" cy="9.8" r=".8" fill="#FFE36A"/></g>' }] },
    // juin · le casque de parachutiste et ses lunettes (sur le casque, au-dessus des yeux) ; la jugulaire reste le long des joues
    survie30: { nom: "le casque de parachutiste", cache: true, reste: () => '<path d="M10.8 14.4Q11.2 23 15.4 27M29.2 14.4Q28.8 23 24.6 27" fill="none" stroke="#3A3A2A" stroke-width=".8"/>',
      parts: [{ a: [20, 14.2], s: 1.85, d: () => '<path d="M10.4 14C10 6.6 14.4 3.4 20 3.4S30 6.6 29.6 14Z" fill="#6A7A44" stroke="#2A3214" stroke-width=".5"/><path d="M13 6.8Q15.4 4.6 18.4 4.2" stroke="#9AAA6A" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
        '<path d="M10.4 10.8Q20 8.6 29.6 10.8" fill="none" stroke="#3A3A2A" stroke-width="1.2"/><circle cx="16" cy="10" r="2.5" fill="#7AD8F0" stroke="#2A2A22" stroke-width=".7"/><circle cx="24" cy="10" r="2.5" fill="#7AD8F0" stroke="#2A2A22" stroke-width=".7"/>' +
        '<path d="M15 9.2Q15.6 8.4 16.6 8.4M23 9.2Q23.6 8.4 24.6 8.4" stroke="#FFFFFF" stroke-width=".5" fill="none"/>' }] },
    // juillet · le chapeau de cowboy
    farwest30: { nom: "le chapeau de cowboy", cache: true, parts: [{ a: [20, 14.4], s: 1.8, d: () => '<path d="M5.4 10.4Q8 13.2 20 13.2T34.6 10.4Q33 14 20 14.4T5.4 10.4Z" fill="#A8703A" stroke="#4A2A10" stroke-width=".5"/>' +
      '<path d="M12.6 12.6C11.8 7.4 12.6 3.8 15.6 3.2Q18 4.4 20 4Q22 4.4 24.4 3.2C27.4 3.8 28.2 7.4 27.4 12.6Q20 11.6 12.6 12.6Z" fill="#B8804A" stroke="#4A2A10" stroke-width=".5"/>' +
      '<path d="M12.4 10.6Q20 9.4 27.6 10.6L27.5 12.4Q20 11.2 12.5 12.4Z" fill="#4A2A10"/><path d="M14.6 6.6Q15.4 4.8 16.8 4.4" stroke="#E0B080" stroke-width=".7" fill="none" stroke-linecap="round"/>' }] },
    // août · les lunettes du voyageur du temps (sur le front) et leur éclair
    temps30: { nom: "les lunettes du voyageur du temps", parts: [{ a: [20, 13], s: 2.1, d: () => '<path d="M10.4 10.6Q20 7.6 29.6 10.6L29.6 12.4Q20 9.6 10.4 12.4Z" fill="#4A4A52" stroke="#1A1A22" stroke-width=".4"/>' +
      '<circle cx="15.6" cy="9.4" r="3.2" fill="#C8D0D8" stroke="#2A2A32" stroke-width=".5"/><circle cx="24.4" cy="9.4" r="3.2" fill="#C8D0D8" stroke="#2A2A32" stroke-width=".5"/><circle cx="15.6" cy="9.4" r="2.2" fill="#FF8A3A"/><circle cx="24.4" cy="9.4" r="2.2" fill="#FF8A3A"/>' +
      '<path d="M14.6 8.6Q15.2 7.8 16.2 7.8M23.4 8.6Q24 7.8 25 7.8" stroke="#FFFFFF" stroke-width=".5" fill="none"/><path d="M21 2L17.8 6.2H20.2L18.8 8.6L22.6 4.6H20.2Z" fill="#FFE03A" stroke="#8A6A0A" stroke-width=".3"/>' }] },
    // septembre · le bandeau éponge (à sa couleur) et les lunettes néon relevées
    neon30: { nom: "le bandeau et les lunettes néon", parts: [{ a: [20, 13], s: 2, d: c => '<path d="M10.6 13C14 10.6 26 10.6 29.4 13V10.2C26 7.8 14 7.8 10.6 10.2Z" fill="' + c + '" stroke="rgba(0,0,0,.5)" stroke-width=".45"/><path d="M11 11.2Q20 8.6 29 11.2" stroke="#FFFFFF" stroke-width=".6" fill="none"/>' +
      '<path d="M12.8 5.6H18.4Q18.4 8.6 15.6 8.6Q12.8 8.6 12.8 5.6ZM21.6 5.6H27.2Q27.2 8.6 24.4 8.6Q21.6 8.6 21.6 5.6Z" fill="#FF4FD8" stroke="#3AE0FF" stroke-width=".6"/><path d="M18.4 6H21.6" stroke="#3AE0FF" stroke-width=".7"/><path d="M13.8 6.4L15 7.6M22.6 6.4L23.8 7.6" stroke="#FFFFFF" stroke-width=".5"/>' }] },
    // octobre · le casque de chantier orange (comme les petits assistants)
    labo30: { nom: "le casque de chantier", cache: true, parts: [{ a: [20, 14], s: 1.85, d: () => '<path d="M10.8 12.6C10.6 6 14.6 3.4 20 3.4S29.4 6 29.2 12.6Z" fill="#FF8A1A" stroke="#6A3206" stroke-width=".5"/><path d="M20 3.6V12.4M16.4 4.6Q15.6 8 15.8 12.4M23.6 4.6Q24.4 8 24.2 12.4" stroke="#E86A0A" stroke-width=".8" fill="none"/>' +
      '<path d="M8.6 12.4H31.4Q31.4 14 29.8 14H10.2Q8.6 14 8.6 12.4Z" fill="#FF9A2A" stroke="#6A3206" stroke-width=".5"/><path d="M13 6.6Q14.4 4.8 16 4.4" stroke="#FFD0A0" stroke-width=".8" fill="none" stroke-linecap="round"/>' }] },
    // novembre · le beignet rose posé sur la tête
    jaune30: { nom: "le beignet rose", parts: [{ a: [20, 13], s: 2.4, d: () => '<ellipse cx="20" cy="9.4" rx="8.6" ry="3.6" fill="#C8863A" stroke="#5A3410" stroke-width=".45"/>' +
      '<path d="M11.8 8.6Q11.6 5 20 5Q28.4 5 28.2 8.6Q27 10.6 20 10.6Q13 10.6 11.8 8.6Z" fill="#FF8AC8" stroke="#A83A7A" stroke-width=".4"/><ellipse cx="20" cy="7.8" rx="2.8" ry="1.2" fill="#8A4A1A"/>' +
      [[14.6, 7], [17, 9.2], [23.4, 9.4], [25.6, 7.2], [22.4, 6], [16.6, 5.8]].map(([x, y], i) => `<rect x="${x - .6}" y="${y - .25}" width="1.2" height=".5" rx=".25" fill="${["#FFFFFF", "#3AC8F0", "#FFE03A", "#7AE05A", "#B86AF0", "#FFFFFF"][i]}" transform="rotate(${i * 50} ${x} ${y})"/>`).join("") }] },
    // décembre · la brique à picots (à sa couleur) posée sur la tête
    briques30: { nom: "la brique à picots", parts: [{ a: [20, 13], s: 2.1, d: c => '<path d="M14.2 6.6V4.4H17.6V6.6M22.4 6.6V4.4H25.8V6.6" fill="' + c + '" stroke="rgba(0,0,0,.55)" stroke-width=".4"/><ellipse cx="15.9" cy="4.4" rx="1.7" ry=".6" fill="' + c + '" stroke="rgba(0,0,0,.55)" stroke-width=".35"/><ellipse cx="24.1" cy="4.4" rx="1.7" ry=".6" fill="' + c + '" stroke="rgba(0,0,0,.55)" stroke-width=".35"/>' +
      '<path d="M12.6 6.4H27.4V13H12.6Z" fill="' + c + '" stroke="rgba(0,0,0,.55)" stroke-width=".5"/><path d="M13.2 7.2H26.8" stroke="#FFFFFF" stroke-width=".6" opacity=".55"/><path d="M13.2 12.2H26.8" stroke="#000000" stroke-width=".6" opacity=".25"/>' }] }
  };
  /** l'accessoire complet, en petit, dans la tête (format de ACCESSOIRES_TETE) : ce qui colle au visage, puis la coiffe (marquée acc28-cf : sur les cartes, elle est redessinée en grand) */
  window.ACCESSOIRES_2030 = Object.fromEntries(Object.entries(ACC).map(([k, A]) => [k, { nom: A.nom, parts: A.parts,
    f: c => ({ fond: A.fond, cache: !!A.cache, dessus: (A.reste ? A.reste(c) : "") + '<g class="acc28-cf">' + A.parts.map(P => P.d(c)).join("") + "</g>" }) }]));
  /** 🎩 la coiffe EN GRAND, pour un cadre rond de 40 × 40 (même dessin que window.COIFFE_2028) : chaque partie grandit autour de son point d'appui ;
      dessous, sa silhouette sombre (classe c28-cf-ombre, déjà dans css/versus.css). mini = pastille de la course : la coiffe seule, posée sur le rond. */
  window.COIFFE_2030 = (k, c, mini) => { const A = ACC[k]; if (!A) return "";
    const g = P => { const [x, y] = P.a, s = mini ? P.s * .9 : P.s; return '<g transform="translate(' + x + " " + y + ") scale(" + s + ") translate(" + (-x) + " " + (-y) + ')">' + P.d(c) + "</g>"; };
    const tout = (mini ? A.parts.slice(0, 1) : A.parts).map(g).join(""), o = '<g class="c28-cf-ombre">' + tout + "</g>" + tout;
    return mini ? '<g transform="translate(' + (-A.parts[0].a[0]) + " " + (-A.parts[0].a[1]) + ')">' + o + "</g>" : o; };
})();
