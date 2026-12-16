/* v21.90 · plaques émaillées (directeur artistique, validé par Théo le 03/12/2026 ; allumées par STYLE_PLAQUE dans js/3-podium.js). */
/* ---------- Plaques émaillées (proposition du directeur artistique, 03/12/2026) ----------
   Une plaque = un médaillon gravé (SVG, dessiné par nous, aucun emoji) + un cartouche émaillé (CSS) qui porte le NOM EN ENTIER.
   Paliers : n1 Série (acier) < n2 Rare (argent émaillé) < n3 Épique (or, guilloché) < n4 Légende (or massif, double filet, chanfreins, reflet qui passe).
   PE_DEF[id] = { n, metal: "ar"|"or", email, medaillon, nom?, tag? } ; peHtml(id, { deux: true }) = sur deux lignes (cases étroites). */
let PE_UID = 0;
const PE_OR = [[0, "#FFF8D6"], [.18, "#FFD95C"], [.42, "#B47A14"], [.58, "#FFE79A"], [.8, "#C8901E"], [1, "#5E3A07"]];
const PE_AR = [[0, "#FFFFFF"], [.2, "#E6ECF2"], [.45, "#8C97A4"], [.6, "#F6F8FB"], [.82, "#A6B0BC"], [1, "#46505B"]];
const PE_AC = [[0, "#E9EDF1"], [.5, "#A9B1BA"], [1, "#5D6671"]];
const PE_BR = [[0, "#FFE2C4"], [.2, "#E3A06A"], [.45, "#8A4A1C"], [.6, "#F2BE8C"], [.82, "#A8622C"], [1, "#4A230A"]];   // 🏁 D (16/12/2026) : le bronze
function peLg(u, k, st, att) { return '<linearGradient id="' + u + k + '" ' + (att || 'x1="0" y1="0" x2=".4" y2="1"') + ">" + st.map(([o, c, a]) => '<stop offset="' + o + '" stop-color="' + c + '"' + (a !== undefined ? ' stop-opacity="' + a + '"' : "") + "/>").join("") + "</linearGradient>"; }
function peRg(u, k, st, att) { return '<radialGradient id="' + u + k + '" ' + (att || 'cx=".38" cy=".3" r=".8"') + ">" + st.map(([o, c, a]) => '<stop offset="' + o + '" stop-color="' + c + '"' + (a !== undefined ? ' stop-opacity="' + a + '"' : "") + "/>").join("") + "</radialGradient>"; }
const peF = n => +n.toFixed(2);
/** étoile à b branches (rayon ext R, int r), centrée */
function peEtoile(cx, cy, R, r, b, rot) { let d = ""; for (let i = 0; i < b * 2; i++) { const a = (rot || -90) * Math.PI / 180 + i * Math.PI / b, q = i % 2 ? r : R; d += (i ? "L" : "M") + peF(cx + q * Math.cos(a)) + " " + peF(cy + q * Math.sin(a)); } return d + "Z"; }
/** petit éclat de lumière à 4 branches */
function peEclat(x, y, r, op) { const k = r * .2; return '<path d="M' + x + " " + (y - r) + "L" + (x + k) + " " + (y - k) + "L" + (x + r) + " " + y + "L" + (x + k) + " " + (y + k) + "L" + x + " " + (y + r) + "L" + (x - k) + " " + (y + k) + "L" + (x - r) + " " + y + "L" + (x - k) + " " + (y - k) + 'Z" fill="#FFFDF2" opacity="' + (op || 1) + '"/>'; }

/* ---- le médaillon : anneau de métal (argent ou or), gorge, disque d'émail, emblème, vernis ---- */
function peMedaillon(u, d, emb) {
  const or = d.metal === "or", br = d.metal === "br", m = "url(#" + u + "m)", sombre = or ? "#4A2C05" : br ? "#3A1C06" : "#39424D";
  let s = '<svg class="pe-med" viewBox="0 0 40 40" aria-hidden="true"><defs>' + peLg(u, "m", or ? PE_OR : br ? PE_BR : d.n === 1 ? PE_AC : PE_AR) + peLg(u, "mi", (or ? PE_OR : br ? PE_BR : PE_AR).slice().reverse().map(([o, c]) => [1 - o, c]), 'x1="0" y1="0" x2=".4" y2="1"') +
    peRg(u, "e", d.disque) + '<clipPath id="' + u + 'c"><circle cx="20" cy="20" r="14.6"/></clipPath>' + (emb.defs ? emb.defs(u) : "") + "</defs>";
  if (emb.forme) s += emb.forme(u, m, sombre);   // un médaillon qui n'est pas rond (le sceau de cire)
  else {
    s += '<circle cx="20" cy="20" r="19.2" fill="' + m + '" stroke="' + sombre + '" stroke-width=".7"/>';
    if (d.n >= 3) for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; s += '<circle cx="' + peF(20 + 17.4 * Math.cos(a)) + '" cy="' + peF(20 + 17.4 * Math.sin(a)) + '" r=".62" fill="' + (i % 2 ? "#FFF6D0" : sombre) + '" opacity="' + (i % 2 ? .9 : .55) + '"/>'; }   // perles ciselées
    s += '<circle cx="20" cy="20" r="15.6" fill="url(#' + u + 'mi)" stroke="' + sombre + '" stroke-width=".5"/>' +   // la gorge (métal inversé = creux)
      '<circle cx="20" cy="20" r="14.6" fill="url(#' + u + 'e)"/>' +
      '<g clip-path="url(#' + u + 'c)">' + emb.dessin(u, m, sombre) +
      '<path d="M5 17C7 9 14 5.4 22 5.6 15 7.4 9.6 11.4 7.4 18Z" fill="#fff" opacity=".22"/></g>' +   // le vernis de l'émail
      '<circle cx="20" cy="20" r="14.6" fill="none" stroke="rgba(0,0,0,.35)" stroke-width=".8"/>';
  }
  if (d.n >= 4) s += peEclat(31.5, 8.5, 3.6) + peEclat(8, 31, 2, .8);
  else if (d.n === 3) s += peEclat(31, 9, 2.8);
  return s + "</svg>";
}

/* ---- les emblèmes, gravés en métal sur l'émail ---- */
const PE_EMB = {
  /* A · la carte au trésor et sa loupe */
  carte: { dessin: (u, m, k) => {
    let s = '<path d="M4 25C9 23 11 27 15 25.6S20 20.4 24.6 22 30 26 36 23.4V40H4Z" fill="#000" opacity=".1"/>' +   // une côte
      '<path d="M8 29C11 28 12 24 15.6 24.4S19 21 21.6 19.4" fill="none" stroke="' + k + '" stroke-width="1" stroke-dasharray="1.6 1.3" stroke-linecap="round" opacity=".85"/>' +   // le chemin
      '<path d="M9.6 12.6L12 8.4 14.4 12.6H13.2L15 15.6H9L10.8 12.6Z" fill="' + m + '" stroke="' + k + '" stroke-width=".4" stroke-linejoin="round"/>' +   // un petit sapin gravé
      '<path d="M6 20.6Q8.4 19.4 10.4 20.4" fill="none" stroke="' + k + '" stroke-width=".5" opacity=".6"/>';
    // la loupe : la croix grossie sous le verre
    s += '<circle cx="23.6" cy="17" r="6.8" fill="rgba(255,255,255,.26)"/>' +
      '<path d="M20.6 14L26.6 20M26.6 14L20.6 20" stroke="#B0182C" stroke-width="2.1" stroke-linecap="round"/><path d="M20.6 14L26.6 20M26.6 14L20.6 20" stroke="#FF6B7C" stroke-width=".6" stroke-linecap="round" transform="translate(-.3 -.3)"/>' +
      '<path d="M28.4 22.2L34 28" stroke="' + k + '" stroke-width="4" stroke-linecap="round"/><path d="M28.4 22.2L34 28" stroke="' + m + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="23.6" cy="17" r="6.8" fill="none" stroke="' + k + '" stroke-width="3"/><circle cx="23.6" cy="17" r="6.8" fill="none" stroke="' + m + '" stroke-width="1.9"/>' +
      '<path d="M19.6 14.4A5 5 0 0 1 23 11.4" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".85"/>';
    return s; } },
  /* B · la boussole dont la rose est l'étoile de Noël */
  boussole: { dessin: (u, m, k, rubis) => {
    let s = "";
    for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16, r1 = i % 4 ? 13.2 : 12, x1 = 20 + r1 * Math.cos(a), y1 = 20 + r1 * Math.sin(a), x2 = 20 + 14.4 * Math.cos(a), y2 = 20 + 14.4 * Math.sin(a); s += '<path d="M' + peF(x1) + " " + peF(y1) + "L" + peF(x2) + " " + peF(y2) + '" stroke="' + m + '" stroke-width="' + (i % 4 ? .35 : .7) + '"/>'; }
    const pointe = (ang, L, l, clair, fonce) => { const a = ang * Math.PI / 180, tx = 20 + L * Math.cos(a), ty = 20 + L * Math.sin(a), g = a - Math.PI / 2, d = a + Math.PI / 2;
      const gx = 20 + l * Math.cos(g), gy = 20 + l * Math.sin(g), dx = 20 + l * Math.cos(d), dy = 20 + l * Math.sin(d);
      return '<path d="M20 20L' + peF(gx) + " " + peF(gy) + "L" + peF(tx) + " " + peF(ty) + 'Z" fill="' + clair + '"/><path d="M20 20L' + peF(dx) + " " + peF(dy) + "L" + peF(tx) + " " + peF(ty) + 'Z" fill="' + fonce + '"/>'; };
    [45, 135, 225, 315].forEach(a => { s += pointe(a, 8.2, 1.9, m, k); });
    [90, 180, 0].forEach(a => { s += pointe(a, 12.6, 2.6, m, k); });
    s += pointe(-90, 12.6, 2.6, rubis ? "#FF5A6E" : "#E0213A", rubis ? "#8E0A1E" : "#7A0A18");   // le nord en rouge
    s += '<circle cx="20" cy="20" r="2" fill="' + m + '" stroke="' + k + '" stroke-width=".5"/><circle cx="19.4" cy="19.4" r=".6" fill="#fff"/>';
    return s; } },
  /* C · le sceau de cire (un médaillon à bord coulé, rubans derrière) */
  sceau: { forme: (u, m, k, d) => "" },
  /* Hiver 2026 · le flocon ciselé */
  flocon: { dessin: (u, m, k) => {
    let g = ""; [0, 60, 120].forEach(a => { g += '<path d="M20 7.4V32.6M20 11.4 17 8.6M20 11.4 23 8.6M20 28.6 17 31.4M20 28.6 23 31.4M20 15.4 16.4 12.6M20 15.4 23.6 12.6M20 24.6 16.4 27.4M20 24.6 23.6 27.4" transform="rotate(' + a + ' 20 20)"/>'; });
    return '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="' + k + '" stroke-width="2.4" transform="translate(.4 .5)" opacity=".55">' + g + '</g><g stroke="' + m + '" stroke-width="1.6">' + g + "</g></g>" +
      '<path d="' + peEtoile(20, 20, 3.4, 1.6, 6, -90) + '" fill="' + m + '" stroke="' + k + '" stroke-width=".4"/>'; } },
  /* Roi de Noël · le sapin d'or (plaque A déjà validée par Théo : même dessin, posé sur le médaillon) */
  sapin: { dessin: (u, m, k) =>
    '<path d="M20 6.4L25.4 14H23.2L28.6 20.8H25.8L31.4 28.2H8.6L14.2 20.8H11.4L16.8 14H14.6Z" fill="' + m + '" stroke="' + k + '" stroke-width=".7" stroke-linejoin="round"/>' +
    '<path d="M20 6.4 15.4 13.6M18.2 14.4 12.6 21M16.6 21 10.4 27.8" stroke="#FFFBE6" stroke-width=".7" opacity=".85"/><rect x="18.2" y="28.2" width="3.6" height="3.4" fill="' + k + '"/>' +
    '<circle cx="23" cy="17.6" r="1.5" fill="url(#' + u + 'gr)"/><circle cx="16.6" cy="23.6" r="1.5" fill="url(#' + u + 'gs)"/><circle cx="25.2" cy="25" r="1.5" fill="url(#' + u + 'gr)"/><circle cx="19.6" cy="20.6" r="1.1" fill="url(#' + u + 'gv)"/>' +
    peEclat(20, 5.4, 3.2), defs: u => peRg(u, "gr", [[0, "#FFB3BE"], [.45, "#E0113F"], [1, "#5A0018"]]) + peRg(u, "gs", [[0, "#B8DBFF"], [.45, "#1F64D1"], [1, "#0A1F55"]]) + peRg(u, "gv", [[0, "#C8FFD9"], [.45, "#1E9A52"], [1, "#0A3A1E"]]) },
  /* Ticket d'or · le ticket doré, perforé, étoile au centre */
  ticket: { dessin: (u, m, k) =>
    '<g transform="rotate(-14 20 20)"><path d="M6 13H34V17.4A2.6 2.6 0 0 0 34 22.6V27H6V22.6A2.6 2.6 0 0 0 6 17.4Z" fill="' + k + '" transform="translate(.6 .8)" opacity=".5"/>' +
    '<path d="M6 13H34V17.4A2.6 2.6 0 0 0 34 22.6V27H6V22.6A2.6 2.6 0 0 0 6 17.4Z" fill="' + m + '" stroke="' + k + '" stroke-width=".6"/>' +
    '<path d="M12 13.6V26.4" stroke="' + k + '" stroke-width=".7" stroke-dasharray="1.2 1"/><rect x="14.4" y="15.4" width="17.4" height="9.2" rx=".8" fill="none" stroke="' + k + '" stroke-width=".45" opacity=".8"/>' +
    '<path d="' + peEtoile(23.1, 20, 3.6, 1.5, 5) + '" fill="#FFF6D0" stroke="' + k + '" stroke-width=".4"/><path d="M8 16.6V23.4" stroke="#FFF6D0" stroke-width=".5" opacity=".7"/></g>' },
  /* 🥇 Le Doublé (v22.41 ; avant : le Coup de la saison, supprimé) · couronne de lauriers ouverte et l'éclair */
  laurier: { dessin: (u, m, k) => {
    let s = ""; const feuille = (x, y, a) => '<path d="M0 0C1.2-1.6 3.6-1.8 4.8 0 3.6 1.8 1.2 1.6 0 0Z" transform="translate(' + peF(x) + " " + peF(y) + ") rotate(" + a + ')" fill="' + m + '" stroke="' + k + '" stroke-width=".35"/>';
    let g = ""; for (let i = 0; i < 7; i++) { const t = 104 + i * 19, r = t * Math.PI / 180, x = 20 + 11.6 * Math.cos(r), y = 21 + 11.6 * Math.sin(r);
      g += feuille(x, y, t + 90 + (i % 2 ? -34 : 30)); }
    s += '<path d="M17.4 32.4A11.6 11.6 0 0 1 11 12" fill="none" stroke="' + m + '" stroke-width=".7"/>' + g;
    s += '<g transform="translate(40 0) scale(-1 1)"><path d="M17.4 32.4A11.6 11.6 0 0 1 11 12" fill="none" stroke="' + m + '" stroke-width=".7"/>' + g + "</g>";
    s += '<path d="M12 31.6Q20 35 28 31.6" fill="none" stroke="' + m + '" stroke-width="1"/>';
    s += '<path d="M22.4 8.4L14.6 21.4H19.4L16.8 31.6 26 17.4H21L22.4 8.4Z" fill="' + k + '" transform="translate(.5 .6)" opacity=".5"/><path d="M22.4 8.4L14.6 21.4H19.4L16.8 31.6 26 17.4H21L22.4 8.4Z" fill="url(#' + u + 'ec)" stroke="' + k + '" stroke-width=".5" stroke-linejoin="round"/>' +
      '<path d="M21.6 10.6 16.6 19.6" stroke="#fff" stroke-width=".6" opacity=".9"/>';
    return s; }, defs: u => peLg(u, "ec", [[0, "#FFFFFF"], [.4, "#FFE680"], [1, "#E0A21A"]]) },
  /* meilleur du mois · janvier, les yeux de l'Épice sur la dune */
  dune: { dessin: (u, m, k) =>
    '<circle cx="12" cy="10" r="2.2" fill="#FFF1D0" opacity=".9"/><circle cx="16.6" cy="8.2" r="1.2" fill="#FFF1D0" opacity=".75"/>' +
    '<path d="M4 25C10 20.6 15 23.4 21 22.2S31 18.4 37 21V40H4Z" fill="#C27A34"/><path d="M4 29.6C11 26.6 18 29.6 25 27.6S33 25.6 37 26.6V40H4Z" fill="#8A4A1A"/><path d="M6 24.4C11 21.6 15 22.8 20 22.2" fill="none" stroke="' + m + '" stroke-width=".8"/>' +
    '<path d="M10.4 16Q20 6.6 29.6 16Q20 24.6 10.4 16Z" fill="url(#' + u + 'sc)" stroke="' + k + '" stroke-width=".7"/><circle cx="20" cy="15.8" r="4.3" fill="url(#' + u + 'ir)"/><circle cx="20" cy="15.8" r="1.7" fill="#04123A"/><circle cx="18.6" cy="14.4" r=".9" fill="#fff"/>' +
    '<path d="M9.6 12.6Q20 4.4 30.4 12.6" fill="none" stroke="' + m + '" stroke-width="1" stroke-linecap="round"/>',
    defs: u => peRg(u, "sc", [[0, "#E8F3FF"], [.7, "#8DBBFF"], [1, "#3F72D8"]], 'cx=".5" cy=".45" r=".6"') + peRg(u, "ir", [[0, "#9FE0FF"], [.5, "#1F7BFF"], [1, "#0A2A8A"]], 'cx=".45" cy=".4" r=".6"') },
  /* février · la volière : la chouette effraie (masque en cœur) qui porte la lettre */
  chouette: { dessin: (u, m, k) =>
    '<path d="M10.6 33C8.6 25 9.4 15.4 13 11.4 15.6 8.6 24.4 8.6 27 11.4 30.6 15.4 31.4 25 29.4 33Z" fill="#9A7448" stroke="' + k + '" stroke-width=".6"/>' +
    '<path d="M12.4 26Q14 31 16.6 32.6M27.6 26Q26 31 23.4 32.6" fill="none" stroke="#6A4A26" stroke-width=".8"/><circle cx="14.6" cy="28" r=".45" fill="#F4E4C4"/><circle cx="25.4" cy="28" r=".45" fill="#F4E4C4"/><circle cx="13.6" cy="24.4" r=".45" fill="#F4E4C4"/><circle cx="26.4" cy="24.4" r=".45" fill="#F4E4C4"/>' +
    '<path d="M20 13.6C17.8 10.6 12.6 11 12.8 15.6 13 20 16.8 23.4 20 25 23.2 23.4 27 20 27.2 15.6 27.4 11 22.2 10.6 20 13.6Z" fill="#FFF6E6" stroke="' + m + '" stroke-width="1"/>' +
    '<circle cx="16.8" cy="17" r="1.6" fill="#1A1206"/><circle cx="23.2" cy="17" r="1.6" fill="#1A1206"/><circle cx="16.3" cy="16.5" r=".5" fill="#fff"/><circle cx="22.7" cy="16.5" r=".5" fill="#fff"/><path d="M20 18.4V21.4" stroke="#C8901E" stroke-width="1.1" stroke-linecap="round"/>' +
    '<g transform="rotate(-8 20 31)"><rect x="14.4" y="28.4" width="11.2" height="7.2" rx=".5" fill="#FBF3DC" stroke="' + k + '" stroke-width=".5"/><path d="M14.4 28.4L20 32.4 25.6 28.4" fill="none" stroke="' + k + '" stroke-width=".5"/><circle cx="20" cy="32.6" r="1.2" fill="#B0182C"/></g>' },
  /* juillet · la toque d'or */
  toque: { dessin: (u, m, k) =>
    '<path d="M12.6 30V22.4Q7 21 8.2 16 9.6 11.4 14 12.6 15.4 8 20 8.4 24.6 8 26 12.6 30.4 11.4 31.8 16 33 21 27.4 22.4V30Z" fill="#FFFFFF" stroke="' + k + '" stroke-width=".7" stroke-linejoin="round"/>' +
    '<path d="M16 22.6V14.6M20 22.6V12.6M24 22.6V14.6" stroke="#C8CDD6" stroke-width=".7"/><path d="M12.6 25.4H27.4V30H12.6Z" fill="' + m + '" stroke="' + k + '" stroke-width=".6"/><path d="M12.6 27.2H27.4" stroke="#FFF6D0" stroke-width=".5"/>' },
  /* mars · le sourire du Chat : un croissant de dents qui flotte, deux yeux verts, sur des rayures violettes et roses */
  sourire: { dessin: (u, m, k) => {
    let r = ""; for (let i = -3; i < 9; i++) r += '<path d="M' + (i * 5) + ' 40L' + (i * 5 + 16) + ' 0" stroke="#E08AD8" stroke-width="2.2" opacity=".55"/>';
    return r + '<path d="M7.6 20.6Q20 33.4 32.4 20.6Q20 27.4 7.6 20.6Z" fill="#FFFDF6" stroke="' + k + '" stroke-width=".7"/>' +
      '<path d="M11 22.6V25M14.4 24.2V27.6M18 25V28.8M22 25V28.8M25.6 24.2V27.6M29 22.6V25" stroke="#B8A8C8" stroke-width=".55"/>' +
      '<path d="M7.6 20.6Q20 33.4 32.4 20.6" fill="none" stroke="' + m + '" stroke-width="1.1"/>' +
      '<path d="M10.4 13.4Q14 9.8 17.6 13.4Q14 16.2 10.4 13.4Z" fill="url(#' + u + 'yv)" stroke="' + k + '" stroke-width=".5"/><path d="M14 10.8V16" stroke="#0A1A06" stroke-width="1.1" stroke-linecap="round"/>' +
      '<path d="M22.4 13.4Q26 9.8 29.6 13.4Q26 16.2 22.4 13.4Z" fill="url(#' + u + 'yv)" stroke="' + k + '" stroke-width=".5"/><path d="M26 10.8V16" stroke="#0A1A06" stroke-width="1.1" stroke-linecap="round"/>'; },
    defs: u => peRg(u, "yv", [[0, "#F4FFB0"], [.6, "#B6E62E"], [1, "#5A7A0A"]]) },
  /* avril · l'Anneau, vu de face : or massif parfaitement rond, chanfreins et reflets, l'inscription qui rougeoie le long de l'anneau, sur l'émail sombre */
  anneau: { dessin: (u, m, k) => {
    let glyphes = "";
    const formes = ["M-.9 .5C-.9-.6.2-.9.6-.3", "M-.7-.6V.6M-.7 0C0-.7.8-.2.6.5", "M-.8.4C-.2-.8.6-.8.8.2M0 .2V.7", "M-.6-.7C.6-.5.6.6-.4.6", "M-.8 0C-.4-.8.4.8.8 0", "M-.5.7V-.4C-.5-.9.6-.9.6-.2"];
    for (let i = 0; i < 21; i++) { const t = -90 + i * 360 / 21, a = t * Math.PI / 180, x = peF(20 + 10.25 * Math.cos(a)), y = peF(20 + 10.25 * Math.sin(a));
      glyphes += '<path d="' + formes[(i * 7 + 3) % formes.length] + (i % 4 === 1 ? "M.9-.8h.01" : "") + '" transform="translate(' + x + " " + y + ") rotate(" + peF(t + 90) + ')"/>'; }
    return '<circle cx="20" cy="20" r="16" fill="url(#' + u + 'lu)"/><circle cx="20" cy="20" r="8.3" fill="url(#' + u + 'nf)"/>' +
      '<circle cx="20.5" cy="21" r="10.3" fill="none" stroke="#000" stroke-width="4.4" opacity=".45"/>' +                       // l'ombre portée sur l'émail
      '<circle cx="20" cy="20" r="10.3" fill="none" stroke="url(#' + u + 'or)" stroke-width="4.2"/>' +                          // l'anneau
      '<circle cx="20" cy="20" r="12.35" fill="none" stroke="#5E3A07" stroke-width=".45"/><circle cx="20" cy="20" r="8.25" fill="none" stroke="#5E3A07" stroke-width=".45"/>' +
      '<circle cx="20" cy="20" r="11.7" fill="none" stroke="url(#' + u + 'ch)" stroke-width=".7"/><circle cx="20" cy="20" r="8.9" fill="none" stroke="url(#' + u + 'ci)" stroke-width=".7"/>' +   // les deux chanfreins
      '<g fill="none" stroke="#FF2A00" stroke-width="1.15" stroke-linecap="round" opacity=".8" filter="url(#' + u + 'fl)">' + glyphes + "</g>" +   // la lueur de l'inscription
      '<g fill="none" stroke="#FFE7A0" stroke-width=".45" stroke-linecap="round">' + glyphes + "</g>" +
      '<path d="M11.6 13.6A10.3 10.3 0 0 1 19 9.7" fill="none" stroke="#FFFDF0" stroke-width="1.1" stroke-linecap="round" opacity=".9"/>' +      // les reflets
      '<path d="M28.6 25.2A10.3 10.3 0 0 1 25.4 28.8" fill="none" stroke="#FFF3C0" stroke-width=".7" stroke-linecap="round" opacity=".6"/>' + peEclat(12.4, 12.6, 2.4); },
    defs: u => peRg(u, "lu", [[0, "#000", 0], [.5, "#000", 0], [.68, "#FF4A10", .55], [.85, "#7A1A04", .35], [1, "#200602", 0]], 'cx=".5" cy=".5" r=".5"') + peRg(u, "nf", [[0, "#3A0E04"], [.7, "#120402"], [1, "#000"]], 'cx=".45" cy=".4" r=".6"') +
      peLg(u, "or", [[0, "#FFF8D2"], [.22, "#FFDA5E"], [.48, "#B88014"], [.62, "#FFE899"], [.85, "#CC961F"], [1, "#6E4708"]], 'x1="0" y1="0" x2="1" y2="1"') +
      peLg(u, "ch", [[0, "#FFFBE6"], [.5, "#E0A21A"], [1, "#5E3A07"]], 'x1="0" y1="0" x2="1" y2="1"') + peLg(u, "ci", [[0, "#5E3A07"], [.5, "#C8901E"], [1, "#FFF3C0"]], 'x1="0" y1="0" x2="1" y2="1"') +
      '<filter id="' + u + 'fl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".45"/></filter>' },
  /* octobre · la Chocolaterie : le toboggan de chocolat qui coule en S, et la tablette à moitié dans sa feuille d'or */
  chocolat: { dessin: (u, m, k) => {
    let carres = "";
    for (let c = 0; c < 3; c++) for (let l = 0; l < 2; l++) { const x = -7.4 + c * 4.6, y = -4.4 + l * 4.5;
      carres += '<rect x="' + peF(x) + '" y="' + peF(y) + '" width="4" height="3.9" rx=".35" fill="url(#' + u + 'cb)"/><path d="M' + peF(x + .3) + " " + peF(y + 3.5) + "V" + peF(y + .35) + "H" + peF(x + 3.7) + '" fill="none" stroke="#C98A55" stroke-width=".45" opacity=".8"/>'; }
    return '<path d="M12.6 3C10.4 10.6 25.8 12 24.6 19.8 23.8 25 15.6 25.6 11.4 31L13 37 20.4 37C21.6 31.6 31.4 28.4 31 20.4 30.6 11.6 18 10.4 20.4 3Z" fill="url(#' + u + 'cf)"/>' +   // le toboggan de chocolat
      '<path d="M14.6 3.4C13.6 9.6 27.8 11.4 26.6 19.6" fill="none" stroke="#F6D2A8" stroke-width=".9" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M17.4 8.6C19.6 10 22 10.4 23.6 11.8M22.4 15.4C24 16.6 25.4 17 26.6 18.6" fill="none" stroke="#2A1004" stroke-width=".55" stroke-linecap="round" opacity=".55"/>' +   // les vaguelettes                                     // le reflet de la coulée
      '<path d="M25.8 24.4C23.6 27.4 17.6 28.6 14.6 32.4" fill="none" stroke="#F2C79A" stroke-width=".6" stroke-linecap="round" opacity=".55"/>' +
      '<g transform="translate(21.6 27) rotate(-16)">' +
        '<rect x="-8.2" y="-5.2" width="16.4" height="10.4" rx=".9" fill="#2A1206" opacity=".55" transform="translate(.6 .9)"/>' +   // l'ombre de la tablette
        '<rect x="-8.2" y="-5.2" width="16.4" height="10.4" rx=".9" fill="#4A2410" stroke="#1E0C04" stroke-width=".4"/>' + carres +
        '<path d="M2.2 -5.6L8.8 -5.6 8.8 5.6 1.4 5.6 2.6 4 1.2 2.4 2.8 .6 1.4 -1.2 2.9 -2.8 1.5 -4.2Z" fill="' + m + '" stroke="' + k + '" stroke-width=".4"/>' +   // la feuille d'or, déchirée
        '<path d="M4 -4.4L7.6 -4.4M3.6 -1.6L7.6 -1.6M3.8 1.2L7.6 1.2M3.4 4L7.6 4" stroke="#FFF6D0" stroke-width=".35" opacity=".7"/>' +
      "</g>" +
      '<path d="M27.6 17.6C28.4 19.6 28.6 21.4 27.8 22.4 27 21.4 27 19.6 27.6 17.6Z" fill="#6A3414"/><circle cx="9.4" cy="28.6" r=".9" fill="#6A3414"/><circle cx="31.4" cy="27.4" r=".6" fill="#6A3414"/>' + peEclat(17, 8.6, 1.6, .85); },
    defs: u => peLg(u, "cf", [[0, "#7A3E18"], [.45, "#4E220A"], [1, "#2A1004"]], 'x1="0" y1="0" x2="1" y2="1"') +
      peLg(u, "cb", [[0, "#8A4E24"], [1, "#4A2410"]], 'x1="0" y1="0" x2="1" y2="1"') },
  /* décembre · le Multivers (la finale) : un portail qui s'ouvre en tunnel d'univers (cyan, magenta, or), l'émail fendu, des éclats d'autres mondes */
  multivers: { dessin: (u, m, k) => {
    const anneaux = [[12.4, 22, 18.6, "#3FE0FF"], [9.6, 22.6, 18.2, "#FF3FD2"], [7.1, 23.1, 17.9, "#FFC83F"], [4.9, 23.5, 17.6, "#9A6BFF"], [3, 23.8, 17.4, "#E8FDFF"]];
    const fentes = "M11.4 22.6L8.6 24.4 7.6 27.6 5 29.4M12.8 15.4L9.8 13.6 8.6 9.8M17.6 31.6L16.2 34.6M30.6 26.8L33.6 28.4";
    return [[30.5, 9], [9, 32], [33, 21], [14, 6.5], [27, 33]].map(([x, y], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + (i % 2 ? .45 : .6) + '" fill="#fff" opacity=".85"/>').join("") +
      '<circle cx="22.6" cy="18.2" r="12.6" fill="url(#' + u + 'tu)"/>' +
      anneaux.map(([r, x, y, c], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="' + (2.6 - i * .3) + '" opacity=".55" filter="url(#' + u + 'fl)"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="' + peF(1.05 - i * .12) + '"/>').join("") +
      '<circle cx="23.8" cy="17.4" r="1.9" fill="#FFFFFF"/>' + peEclat(23.8, 17.4, 4.4, .95) +
      '<path d="' + fentes + '" fill="none" stroke="#C9F6FF" stroke-width="1.3" opacity=".5" filter="url(#' + u + 'fl)"/><path d="' + fentes + '" fill="none" stroke="#FFFFFF" stroke-width=".4" stroke-linejoin="bevel"/>' +   // l'émail fendu
      '<path d="M7.4 17.2L9.6 15.6 9 18.4Z" fill="#3FE0FF"/><path d="M27.4 32L30 30.6 29.2 33.2Z" fill="#FF3FD2"/><path d="M31.6 12.4L33.4 11.6 32.8 13.8Z" fill="#FFC83F"/>'; },   // des éclats d'autres mondes
    defs: u => peRg(u, "tu", [[0, "#FFFFFF", .9], [.25, "#C08CFF", .7], [.6, "#3A1A8A", .35], [1, "#05020F", 0]], 'cx=".6" cy=".45" r=".5"') +
      '<filter id="' + u + 'fl" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation=".7"/></filter>' },
  /* 👑 décembre 2027 · le Roi des Failles (Théo, 09/12/2026) : une couronne d'or fendue en deux par une faille de lumière (cyan, magenta), deux gemmes, des éclats */
  couronnefr: { dessin: (u, m, k) => {
    const f = "M20.2 7.4 19.4 13 21 17 19.6 21.4 20.8 25.6 20 32.6";
    return [[30.5, 9], [9, 32], [33, 21], [27, 33]].map(([x, y], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + (i % 2 ? .45 : .6) + '" fill="#fff" opacity=".85"/>').join("") +
      '<path d="M8.4 27.4L7.6 14.4 12.6 19.6 16.4 11 19.2 17.6 18.2 20.6 19.6 23.6 18.6 27.4Z" fill="' + m + '" stroke="' + k + '" stroke-width=".55" stroke-linejoin="round"/>' +
      '<path d="M21.8 26.4L20.8 22.6 22.4 19.6 21.2 16.4 24 9.8 27.6 18.6 32.6 13.4 31.8 26.4Z" fill="' + m + '" stroke="' + k + '" stroke-width=".55" stroke-linejoin="round"/>' +
      '<path d="M8.2 24.2H19.2M21.4 23.2H31.9" stroke="' + k + '" stroke-width=".7" opacity=".55"/>' +
      '<circle cx="13.4" cy="22.2" r="1.35" fill="#FF3FD2" stroke="' + k + '" stroke-width=".35"/><circle cx="26.8" cy="21.4" r="1.35" fill="#3FE0FF" stroke="' + k + '" stroke-width=".35"/>' +
      '<path d="' + f + '" fill="none" stroke="#3FE0FF" stroke-width="2.4" opacity=".4" stroke-linecap="round"/><path d="' + f + '" fill="none" stroke="#FF3FD2" stroke-width="1.1" opacity=".7" stroke-linecap="round"/><path d="' + f + '" fill="none" stroke="#FFFFFF" stroke-width=".5" stroke-linecap="round"/>' +
      peEclat(26.6, 7.6, 1.8, .9) + peEclat(12.6, 8.2, 1.2, .75); } },
  /* mai · l'arbre aux âmes : tronc et ramure dans la nuit, lianes lumineuses qui tombent, graines qui flottent */
  arbre: { dessin: (u, m, k) => {
    let s = '<ellipse cx="20" cy="34" rx="11" ry="2.4" fill="#7CF7FF" opacity=".3"/>' +
      '<path d="M16.4 35C17.8 30 18 25 17 19.6L14 15.4M23.6 35C22.2 30 22 25 23 19.6L26 15.4M20 35V17" fill="none" stroke="#8C7AB8" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M5.6 16.4C9 8.6 31 8.6 34.4 16.4C29 13.6 11 13.6 5.6 16.4Z" fill="#3A2C66" stroke="#7CF7FF" stroke-width=".7" style="filter:drop-shadow(0 0 1px #7CF7FF)"/>';
    [[7.4, 15.6, 23], [10.6, 14.6, 27], [14, 14, 25], [26, 14, 25], [29.4, 14.6, 27], [32.6, 15.6, 23]].forEach(([x, y, f]) => {
      s += '<path d="M' + x + " " + y + "Q" + (x + .6) + " " + ((y + f) / 2) + " " + x + " " + f + '" fill="none" stroke="#7CF7FF" stroke-width=".9" style="filter:drop-shadow(0 0 .8px #7CF7FF)"/><circle cx="' + x + '" cy="' + f + '" r=".9" fill="#E8FFFF"/>'; });
    return s + [[12, 7.4], [28, 7], [20, 5.6], [6, 26], [34, 25]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r=".8" fill="#E8FFFF" opacity=".95"/>').join(""); } },
  /* juin · les Étoiles : deux sabres laser croisés, un bleu et un rouge ; lames lumineuses (halo, cœur blanc), poignées de métal */
  sabres: { dessin: (u, m, k) => {
    const sabre = (rot, c1, c2, cid) => '<g transform="translate(20 21) rotate(' + rot + ')">' +
      '<path d="M0 3.2V-16.4" stroke="' + c1 + '" stroke-width="5" stroke-linecap="round" opacity=".55" filter="url(#' + u + 'hb)"/>' +       // le halo
      '<path d="M0 3.2V-16.4" stroke="' + c2 + '" stroke-width="2.3" stroke-linecap="round"/><path d="M0 3.2V-16.2" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round"/>' +
      '<rect x="-1.55" y="3.2" width="3.1" height="9.4" rx=".5" fill="url(#' + u + 'mh)" stroke="#1A1D22" stroke-width=".35"/>' +              // la poignée
      '<rect x="-1.95" y="2.6" width="3.9" height="1.6" rx=".3" fill="url(#' + u + 'mh)" stroke="#1A1D22" stroke-width=".35"/>' +            // l'émetteur
      '<path d="M-1.55 6H1.55M-1.55 7.2H1.55M-1.55 8.4H1.55M-1.55 9.6H1.55" stroke="#1A1D22" stroke-width=".45"/><rect x="-.5" y="4.6" width="1" height=".9" fill="' + cid + '"/>' +
      '<rect x="-1.3" y="12.6" width="2.6" height="1.3" rx=".4" fill="#3A3F48" stroke="#1A1D22" stroke-width=".3"/></g>';
    return [[8, 9], [31, 11], [9, 31], [27, 6], [33, 26], [14, 5]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r=".5" fill="#fff" opacity=".85"/>').join("") +
      sabre(-42, "#2E8BFF", "#7FC4FF", "#FF3B3B") + sabre(42, "#FF2A2A", "#FF7A7A", "#3B8BFF") +
      '<circle cx="20" cy="16.4" r="2.2" fill="#fff" opacity=".35" filter="url(#' + u + 'hb)"/>'; },
    defs: u => peLg(u, "mh", [[0, "#F4F6F8"], [.45, "#9AA3AD"], [.55, "#5D6671"], [1, "#C9D0D7"]], 'x1="0" y1="0" x2="1" y2="0"') +
      '<filter id="' + u + 'hb" x="-100%" y="-30%" width="300%" height="160%"><feGaussianBlur stdDeviation="1.1"/></filter>' },
  /* août · la guirlande de Joyce : les ampoules qui s'allument sur le fil, sur le papier peint */
  guirlande: { dessin: (u, m, k) => {
    let s = ""; for (let i = 0; i < 6; i++) s += '<path d="M' + (4 + i * 6.4) + ' 4V36" stroke="#C9B89A" stroke-width="2.4" opacity=".14"/>';
    s += '<path d="M3 13Q20 25 37 13" fill="none" stroke="#1A1A1A" stroke-width=".9"/><path d="M3 24Q20 34 37 24" fill="none" stroke="#1A1A1A" stroke-width=".9"/>';
    const b = (x, y, c, a) => '<g transform="translate(' + x + " " + y + ") rotate(" + a + ')"><rect x="-.9" y="-.6" width="1.8" height="1.6" fill="#3A3A3A"/><path d="M0 .8C-1.7 1.6-1.9 3.6-1.1 4.8-.6 5.6.6 5.6 1.1 4.8 1.9 3.6 1.7 1.6 0 .8Z" fill="' + c + '" style="filter:drop-shadow(0 0 1.4px ' + c + ')"/><circle cx="-.5" cy="2.6" r=".45" fill="#fff" opacity=".8"/></g>';
    [[7, 15.4, "#FF3B3B", -10], [13.4, 18.4, "#3BD16F", -5], [20, 19.2, "#F7CF55", 0], [26.6, 18.4, "#3B8BFF", 5], [33, 15.4, "#FF8A2B", 10], [9.4, 26.6, "#3B8BFF", -8], [16, 28.8, "#FF3B3B", -3], [24, 28.8, "#3BD16F", 3], [30.6, 26.6, "#F7CF55", 8]].forEach(([x, y, c, a]) => { s += b(x, y, c, a); });
    return s; } },
  /* septembre · le navire d'Ulysse sur la mer couleur de vin */
  navire: { dessin: (u, m, k) =>
    '<path d="M0 27Q5 25 10 27T20 27 30 27 40 27V40H0Z" fill="#0B2E55"/><path d="M0 31Q5 29 10 31T20 31 30 31 40 31" fill="none" stroke="' + m + '" stroke-width=".6" opacity=".8"/>' +
    '<path d="M6.4 23.4H33.6L30.6 28.6H10Z" fill="#7A4A22" stroke="' + k + '" stroke-width=".6"/><path d="M8 25.4H32" stroke="' + m + '" stroke-width=".6"/><path d="M33.6 23.4Q36 21 35 18.6" fill="none" stroke="#7A4A22" stroke-width="1.4" stroke-linecap="round"/>' +
    [11, 14.4, 17.8, 21.2, 24.6, 28].map(x => '<path d="M' + x + ' 28L' + (x - 1.6) + ' 32" stroke="#5A3412" stroke-width=".6"/>').join("") +
    '<path d="M20 23.4V6" stroke="' + k + '" stroke-width="1.1"/><path d="M12.6 8.4Q20 6.8 27.4 8.4L26.4 20.4Q20 19.2 13.6 20.4Z" fill="#F4EBD6" stroke="' + k + '" stroke-width=".55"/>' +
    '<path d="M13.4 12.4H26.6M13.4 16.4H26.6" stroke="#B0182C" stroke-width="1.2" opacity=".85"/><circle cx="20" cy="14.4" r="1.7" fill="none" stroke="' + m + '" stroke-width=".7"/>' },
  /* novembre · les ailes de la liberté : l'aile blanche et l'aile bleue, plumes festonnées, qui se rejoignent au centre */
  ailes: { dessin: (u, m, k) => {
    const aile = (c, t) => '<path d="M21 29C21 21 18.6 12.6 5 8.6Q5.4 13.4 8.4 15.6Q8.4 19.2 11.6 20.4Q12 23.6 15.2 24.4Q16.4 27.8 21 29Z" fill="' + c + '" stroke="' + t + '" stroke-width=".7" stroke-linejoin="round"/>' +
      '<path d="M8.4 15.6 14.6 13.4M11.6 20.4 17.2 17M15.2 24.4 19.6 21.2" fill="none" stroke="' + t + '" stroke-width=".55"/><path d="M8 10.4C13 11.6 17 14 19 18" fill="none" stroke="' + t + '" stroke-width=".4" opacity=".6"/>';
    return '<g transform="translate(0 1)">' + aile("#FFFFFF", "#2A4A8A") + '<g transform="translate(40 0) scale(-1 1)">' + aile("#2F63C4", "#E8F0FF") + "</g></g>"; } },
  /* titres 2027 */
  drapeau: { dessin: (u, m, k) =>
    '<path d="M11 8V33" stroke="' + k + '" stroke-width="2.6" stroke-linecap="round"/><path d="M11 8V33" stroke="' + m + '" stroke-width="1.6" stroke-linecap="round"/><circle cx="11" cy="7.4" r="1.7" fill="' + m + '" stroke="' + k + '" stroke-width=".4"/>' +
    '<path d="M12.2 9.4C17 7 21 12 25.6 10.4S31 8.6 32.4 9.4V21.6C30 20.2 28.4 20.8 25.6 22S17 20 12.2 22.6Z" fill="url(#' + u + 'df)" stroke="' + k + '" stroke-width=".6"/>' +
    '<path d="M12.2 9.4C17 7 21 12 25.6 10.4S31 8.6 32.4 9.4V21.6C30 20.2 28.4 20.8 25.6 22S17 20 12.2 22.6Z" fill="url(#' + u + 'dd)" opacity=".9"/>', defs: u => peLg(u, "df", [[0, "#FF6A70"], [.5, "#D21F2E"], [1, "#7E1018"]], 'x1="0" y1="0" x2="1" y2=".2"') +
    '<pattern id="' + u + 'dd" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="skewY(-8)"><rect width="2" height="2" fill="#fff" opacity=".85"/><rect x="2" y="2" width="2" height="2" fill="#fff" opacity=".85"/><rect x="2" width="2" height="2" fill="#111" opacity=".55"/><rect y="2" width="2" height="2" fill="#111" opacity=".55"/></pattern>' },
  flamme: { dessin: (u, m, k) =>
    '<path d="M20 34C12.4 34 9 28.6 10 22.6 11 17.4 15.4 14.6 15.2 9.2 18.6 11.8 19.6 15.6 18.6 19 21.2 17.2 23 12.8 22 6.4 29 10.8 31.2 19 30.2 24.4 29.2 29.8 26 34 20 34Z" fill="url(#' + u + 'fl)" stroke="' + k + '" stroke-width=".7"/>' +
    '<path d="M20 31.4C16.6 31.4 15.2 28.6 15.8 25.8 16.4 23 18.6 21.6 18.6 18.8 21.4 20.6 22.6 23.8 22 26.4 23.2 25.6 24 24 24 22.4 25.8 24.6 26 27.6 24.8 29.6 23.8 30.8 22.2 31.4 20 31.4Z" fill="url(#' + u + 'fc)"/>', defs: u => peLg(u, "fl", [[0, "#FFE38A"], [.45, "#FF8A1A"], [1, "#B8300A"]], 'x1="0" y1="1" x2="0" y2="0"') + peLg(u, "fc", [[0, "#FFFFFF"], [1, "#FFE38A"]], 'x1="0" y1="1" x2="0" y2="0"') },
  oeil: { dessin: (u, m, k) => {
    let s = ""; for (let i = 0; i < 7; i++) { const a = (-150 + i * 20) * Math.PI / 180; s += '<path d="M' + peF(20 + 10.6 * Math.cos(a)) + " " + peF(21 + 10.6 * Math.sin(a)) + "L" + peF(20 + 13.6 * Math.cos(a)) + " " + peF(21 + 13.6 * Math.sin(a)) + '" stroke="' + m + '" stroke-width="1.1" stroke-linecap="round"/>'; }
    return s + '<path d="M7.6 21Q20 9.4 32.4 21Q20 32.6 7.6 21Z" fill="#E9FFFB" stroke="' + m + '" stroke-width="1.4"/><circle cx="20" cy="21" r="5.4" fill="url(#' + u + 'ir)" stroke="' + k + '" stroke-width=".5"/>' +
      '<path d="' + peEtoile(20, 21, 3, 1.1, 4, -90) + '" fill="#0A1F1D"/><circle cx="18.2" cy="19.2" r="1.1" fill="#fff"/>'; }, defs: u => peRg(u, "ir", [[0, "#9FFFF0"], [.6, "#14A89A"], [1, "#0A4A44"]]) },
  /* 🚀 la Fusée 2027 : une fusée qui décolle, flamme d'émail */
  fusee: { dessin: (u, m, k) =>
    '<path d="M15 30C13.4 32 11 33 8.4 33.2 8.6 30.6 9.6 28.2 11.4 26.6" fill="url(#' + u + 'fz)" stroke="' + k + '" stroke-width=".6"/>' +
    '<path d="M12.6 22 8 21 11.6 15.6 17 16.4Z M18.4 27.6 19.4 32 24.6 28.4 23.6 23Z" fill="' + m + '" stroke="' + k + '" stroke-width=".6"/>' +
    '<path d="M12.6 27.6C11.4 21.6 16.6 11 31 8.6 28.6 23.4 18.6 28.6 12.6 27.6Z" fill="' + m + '" stroke="' + k + '" stroke-width=".8"/>' +
    '<circle cx="22.6" cy="17.6" r="3" fill="#2A1660" stroke="' + k + '" stroke-width=".6"/><circle cx="21.8" cy="16.8" r=".9" fill="#fff" opacity=".85"/>',
    defs: u => peLg(u, "fz", [[0, "#FFF6D6"], [.45, "#FFB23D"], [1, "#E0400A"]], 'x1="1" y1="0" x2="0" y2="1"') },
  /* série (palier 1) : une roue de course estampée */
  roue: { dessin: (u, m, k) => {
    let s = '<circle cx="20" cy="20" r="10" fill="none" stroke="' + k + '" stroke-width="3.4" opacity=".55"/><circle cx="20" cy="20" r="10" fill="none" stroke="' + m + '" stroke-width="2.4"/>';
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; s += '<path d="M20 20L' + peF(20 + 9 * Math.cos(a)) + " " + peF(20 + 9 * Math.sin(a)) + '" stroke="' + m + '" stroke-width="1.6"/>'; }
    return s + '<circle cx="20" cy="20" r="2.6" fill="' + m + '" stroke="' + k + '" stroke-width=".5"/>'; } },
  /* 💎 v22.41 (Théo, 08/12/2026) · les emblèmes des nouvelles Légendes */
  /* 🔥 Remontada : la flèche qui remonte du fond, jusqu'au sommet */
  fleche: { dessin: (u, m, k) =>
    '<path d="M9 31C13 31 15 27 17 22S21 13 26 11" fill="none" stroke="' + k + '" stroke-width="4.2" stroke-linecap="round" opacity=".5" transform="translate(.5 .7)"/>' +
    '<path d="M9 31C13 31 15 27 17 22S21 13 26 11" fill="none" stroke="url(#' + u + 'fr)" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M22.6 7.6 31.6 9.4 26.8 17.2Z" fill="' + m + '" stroke="' + k + '" stroke-width=".6" stroke-linejoin="round"/><circle cx="9" cy="31" r="2.2" fill="' + m + '" stroke="' + k + '" stroke-width=".5"/>',
    defs: u => peLg(u, "fr", [[0, "#B8300A"], [.5, "#FF8A1A"], [1, "#FFE38A"]], 'x1="0" y1="1" x2="1" y2="0"') },
  /* 🔮 Le Devin : la boule de cristal sur son socle, une étoile qui y brille */
  cristal: { dessin: (u, m, k) =>
    '<path d="M12.4 30.6H27.6L25.6 26.4H14.4Z" fill="' + m + '" stroke="' + k + '" stroke-width=".6" stroke-linejoin="round"/><path d="M11 33H29" stroke="' + m + '" stroke-width="2.2" stroke-linecap="round"/>' +
    '<circle cx="20" cy="17.6" r="9.6" fill="url(#' + u + 'cb)" stroke="' + k + '" stroke-width=".7"/><path d="' + peEtoile(20, 18, 3.6, 1.3, 4, -90) + '" fill="#FFF6D0"/>' +
    '<path d="M14 13.4C15.4 10.6 18 9.4 20.6 9.6" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" opacity=".85"/>',
    defs: u => peRg(u, "cb", [[0, "#E8DCFF"], [.55, "#8A5CFF"], [1, "#2A0E6E"]]) },
  /* 🎩 Grand Chelem : le haut-de-forme et son ruban */
  chapeau: { dessin: (u, m, k) =>
    '<path d="M8 28.4C12 31.2 28 31.2 32 28.4 31 26.6 9 26.6 8 28.4Z" fill="' + m + '" stroke="' + k + '" stroke-width=".6"/>' +
    '<path d="M13 27.4V12.2C16 10.6 24 10.6 27 12.2V27.4C24 28.6 16 28.6 13 27.4Z" fill="url(#' + u + 'ch)" stroke="' + k + '" stroke-width=".6"/>' +
    '<path d="M13 22.6C16 24 24 24 27 22.6V25.4C24 26.8 16 26.8 13 25.4Z" fill="' + m + '" stroke="' + k + '" stroke-width=".5"/><path d="M15 13.4V21" stroke="#fff" stroke-width=".8" opacity=".35"/>',
    defs: u => peLg(u, "ch", [[0, "#4A505C"], [.5, "#1A1D24"], [1, "#05060A"]], 'x1="0" y1="0" x2="1" y2="0"') },
  /* 🕵️ Détective : la loupe sur une empreinte */
  loupe: { dessin: (u, m, k) =>
    [[13.2, 26, 1.6], [12, 22.6, 1.1], [14.6, 22.2, 1.1], [16.6, 23.4, 1]].map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + m + '" opacity=".7"/>').join("") +
    '<path d="M24.4 24.4 31.4 31.4" stroke="' + k + '" stroke-width="4.6" stroke-linecap="round"/><path d="M24.4 24.4 31.4 31.4" stroke="' + m + '" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="19.4" cy="19.4" r="7.4" fill="url(#' + u + 'lp)" stroke="' + m + '" stroke-width="2.2"/><path d="M15.6 16.6C16.6 14.8 18.4 14 20.2 14.2" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round"/>',
    defs: u => peRg(u, "lp", [[0, "#E9FFFB", .9], [1, "#9FE3D8", .55]]) },
  /* ⭐ La Perfection : l'étoile à cinq branches, pleine, et son éclat */
  parfaite: { dessin: (u, m, k) =>
    '<path d="' + peEtoile(20.5, 21.3, 12, 5, 5) + '" fill="' + k + '" opacity=".5"/><path d="' + peEtoile(20, 20.6, 12, 5, 5) + '" fill="' + m + '" stroke="' + k + '" stroke-width=".6" stroke-linejoin="round"/>' +
    '<path d="' + peEtoile(20, 20.6, 5.4, 2.2, 5) + '" fill="#FFFFFF" opacity=".85"/>' },
  /* 🏆 La Coupe reforgée : la coupe à anses, et la soudure dorée qui la traverse (là où elle était brisée) */
  coupe: { dessin: (u, m, k) =>
    '<path d="M12.6 13.2C8.4 12.6 7.8 19.6 13.4 20.6M27.4 13.2C31.6 12.6 32.2 19.6 26.6 20.6" fill="none" stroke="' + k + '" stroke-width="3" stroke-linecap="round" opacity=".5"/>' +
    '<path d="M12.6 13.2C8.4 12.6 7.8 19.6 13.4 20.6M27.4 13.2C31.6 12.6 32.2 19.6 26.6 20.6" fill="none" stroke="' + m + '" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M11.6 10.6H28.4V14.2C28.4 20.8 24.8 24.6 20 24.6C15.2 24.6 11.6 20.8 11.6 14.2Z" fill="' + m + '" stroke="' + k + '" stroke-width=".7"/>' +
    '<path d="M18.6 24.4H21.4L21 28.4H19Z" fill="' + m + '" stroke="' + k + '" stroke-width=".5"/><path d="M14.2 31.6H25.8L24.6 28.2H15.4Z" fill="' + m + '" stroke="' + k + '" stroke-width=".6"/>' +
    '<path d="M16.8 10.8 18.8 14.8 17.4 17.8 20.6 22.4" fill="none" stroke="#FFF6CC" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.6 12.6Q14 17.6 16.6 20.6" fill="none" stroke="#fff" stroke-width=".8" opacity=".45" stroke-linecap="round"/>' },
  /* recrue : deux chevrons */
  /* 🧤 Gant de l'infini complet (15-16/12/2026) · le gantelet d'or levé, ses 6 pierres serties (5 sur les doigts et le pouce, la violette au cœur) */
  gant: { dessin: (u, m, k) => {
    const PC = ["#9B5CFF", "#3D8BFF", "#FF3B4E", "#FFD23D", "#2FD16A", "#FF8A2B"], gem = (x, y, r, c) => '<path d="M' + x + " " + peF(y - r * 1.3) + "L" + peF(x + r) + " " + y + "L" + x + " " + peF(y + r * 1.3) + "L" + peF(x - r) + " " + y + 'Z" fill="' + c + '" stroke="#FFF6D0" stroke-width=".3"/>';
    const main = "M12.2 17.6V10.4A1.8 1.8 0 0 1 15.8 10.4V16.2V8.6A1.8 1.8 0 0 1 19.4 8.6V16V8.4A1.8 1.8 0 0 1 23 8.4V16.2V9.6A1.8 1.8 0 0 1 26.6 9.6V21.6C26.6 26.6 24.4 29.6 20 29.6C15.4 29.6 12.6 27.4 11.6 24.2L8.4 18.4A1.7 1.7 0 0 1 11.2 16.8Z";
    return '<path d="' + main + '" fill="' + k + '" opacity=".5" transform="translate(.6 .7)"/><path d="' + main + '" fill="' + m + '" stroke="' + k + '" stroke-width=".55"/>' +
      '<path d="M13 29.4H27V33.6H13Z" fill="' + m + '" stroke="' + k + '" stroke-width=".5"/><path d="M13 31.4H27" stroke="' + k + '" stroke-width=".4" opacity=".7"/>' +
      '<path d="M15.8 16.2V12M19.4 16V11.6M23 16.2V12" stroke="' + k + '" stroke-width=".4" opacity=".6"/>' +
      gem(14, 12.2, 1.15, PC[1]) + gem(17.6, 10.6, 1.15, PC[2]) + gem(21.2, 10.4, 1.15, PC[3]) + gem(24.8, 11.6, 1.15, PC[4]) + gem(10.6, 19, 1.1, PC[5]) +
      '<circle cx="20" cy="22.6" r="3.6" fill="none" stroke="' + k + '" stroke-width=".5"/>' + gem(20, 22.6, 2.3, PC[0]) + '<circle cx="19.2" cy="21.4" r=".55" fill="#fff"/>'; } },
  /* 💰 souvenir du 2e au 5e millionnaire (15-16/12/2026) · une pile de pièces gravées et une étoile (aucun chiffre : jamais un montant) */
  pieces: { dessin: (u, m, k) => {
    let s = "";
    [[16.6, 29.6], [16.6, 26.2], [16.6, 22.8], [16.6, 19.4]].forEach(([x, y]) => {
      s += '<path d="M' + peF(x - 7.4) + " " + y + "V" + peF(y + 2.6) + "A7.4 2.6 0 0 0 " + peF(x + 7.4) + " " + peF(y + 2.6) + "V" + y + 'Z" fill="' + m + '" stroke="' + k + '" stroke-width=".45"/>' +
        '<ellipse cx="' + x + '" cy="' + y + '" rx="7.4" ry="2.6" fill="' + m + '" stroke="' + k + '" stroke-width=".45"/><ellipse cx="' + x + '" cy="' + y + '" rx="4.6" ry="1.5" fill="none" stroke="' + k + '" stroke-width=".4" opacity=".7"/>'; });
    s += '<g transform="rotate(12 27.4 22)"><ellipse cx="27.4" cy="22" rx="3.4" ry="7.2" fill="' + k + '" opacity=".45" transform="translate(.6 .6)"/><ellipse cx="27.4" cy="22" rx="3.4" ry="7.2" fill="' + m + '" stroke="' + k + '" stroke-width=".45"/>' +
      '<ellipse cx="27.4" cy="22" rx="2" ry="4.8" fill="none" stroke="' + k + '" stroke-width=".4" opacity=".7"/></g>';
    return s + '<path d="' + peEtoile(27.6, 10.6, 3.4, 1.4, 5) + '" fill="#FFF6D0" stroke="' + k + '" stroke-width=".35"/>'; } },
  chevrons: { dessin: (u, m, k) => '<path d="M11 19 20 13 29 19M11 26 20 20 29 26" fill="none" stroke="' + k + '" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" opacity=".5" transform="translate(.4 .6)"/><path d="M11 19 20 13 29 19M11 26 20 20 29 26" fill="none" stroke="' + m + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' }
};
/* le sceau de cire : un bord coulé, un cachet pressé, des rubans derrière */
function peSceau(u, d) {
  const or = d.metal === "or";
  let bord = ""; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, r = 17.6 + 1.1 * Math.sin(a * 7 + .6) + .6 * Math.sin(a * 13); bord += (i ? "L" : "M") + peF(20 + r * Math.cos(a)) + " " + peF(20 + r * Math.sin(a)); }
  const cire = or ? [[0, "#FFF2B8"], [.35, "#F2C440"], [.75, "#A8700E"], [1, "#5E3A07"]] : [[0, "#FF7A8C"], [.35, "#D21F3A"], [.8, "#7E0A1C"], [1, "#4A0410"]];
  const ruban = or ? ["#B0182C", "#6E0A18"] : ["#1E7A4A", "#0B3A22"];
  let s = '<svg class="pe-med pe-sceau" viewBox="0 0 40 40" aria-hidden="true"><defs>' + peRg(u, "w", cire, 'cx=".36" cy=".3" r=".85"') + peRg(u, "wi", cire.slice().reverse().map(([o, c]) => [1 - o, c]), 'cx=".6" cy=".7" r=".9"') + peLg(u, "m", or ? PE_OR : PE_AR) + "</defs>" +
    '<path d="M14 26L8 39 12 37.4 13.6 40.6 19 29Z" fill="' + ruban[0] + '" stroke="' + ruban[1] + '" stroke-width=".5"/><path d="M26 26L32 39 28 37.4 26.4 40.6 21 29Z" fill="' + ruban[0] + '" stroke="' + ruban[1] + '" stroke-width=".5"/>' +
    '<path d="' + bord + 'Z" fill="url(#' + u + 'w)" stroke="' + (or ? "#5E3A07" : "#3A0208") + '" stroke-width=".6"/>' +
    '<circle cx="20" cy="20" r="12.2" fill="url(#' + u + 'wi)"/><circle cx="20" cy="20" r="12.2" fill="none" stroke="' + (or ? "#FFF6D0" : "#FF9AA8") + '" stroke-width=".5" opacity=".7" transform="translate(.4 .5)"/><circle cx="20" cy="20" r="10.6" fill="none" stroke="rgba(0,0,0,.3)" stroke-width=".5" stroke-dasharray=".8 .9"/>';
  const etoile = peEtoile(20, 20, 8.4, 3.4, 5);
  let perles = ""; for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; perles += '<circle cx="' + peF(20 + 10.4 * Math.cos(a)) + '" cy="' + peF(20 + 10.4 * Math.sin(a)) + '" r=".5" fill="' + (or ? "#FFF0B0" : "#FF9AA8") + '" opacity=".8"/>'; }
  s += perles + '<path d="' + etoile + '" fill="rgba(0,0,0,.45)" transform="translate(.6 .7)"/><path d="' + etoile + '" fill="' + (or ? "#FFF0B0" : "#FF8C9C") + '" transform="translate(-.4 -.4)"/><path d="' + etoile + '" fill="url(#' + u + 'w)"/>' +
    '<circle cx="20" cy="20.4" r="1.3" fill="' + (or ? "#E0113F" : "#FFD95C") + '" stroke="rgba(0,0,0,.35)" stroke-width=".3"/>' +
    '<path d="M7 15C8.6 9.6 13 6.4 18.6 5.8" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".45"/>';
  if (d.n >= 4) s += peEclat(31.5, 8.5, 3.6) + peEclat(9, 30, 2, .8);
  return s + "</svg>";
}

/* ---- le catalogue ---- */
const PE_DISQUE = {
  parchemin: [[0, "#FFF4D6"], [.6, "#E8CF98"], [1, "#B98E4E"]],
  sapin: [[0, "#3FA36A"], [.6, "#17603A"], [1, "#08321C"]],
  nuit: [[0, "#3B5FA8"], [.6, "#152C5E"], [1, "#070F26"]],
  glace: [[0, "#CFF0FF"], [.5, "#4FA6DE"], [1, "#163F78"]],
  rubis: [[0, "#FF5A6E"], [.55, "#B0122C"], [1, "#4A0410"]],
  choco: [[0, "#8A5A34"], [.6, "#4A2A14"], [1, "#22110A"]],
  amethyste: [[0, "#B48CFF"], [.55, "#5A2AA8"], [1, "#220A4A"]],
  sable: [[0, "#FFE0A6"], [.6, "#E0A458"], [1, "#9C5A22"]],
  nuitbleue: [[0, "#4A5BA8"], [.6, "#1E2A5E"], [1, "#0A102A"]],
  azur: [[0, "#7FB8FF"], [.6, "#2A5DB0"], [1, "#0E2A5E"]],
  braise: [[0, "#5C2C0C"], [.6, "#2E1406"], [1, "#160802"]],
  sarcelle: [[0, "#2EC4B6"], [.6, "#0F5A54"], [1, "#062A27"]],
  ardoise: [[0, "#6E7C8A"], [.6, "#34404C"], [1, "#161D24"]],
  rose: [[0, "#C97BE0"], [.6, "#7B3FB8"], [1, "#3A1460"]],
  feu: [[0, "#5A1E0A"], [.6, "#2A0C04"], [1, "#120402"]],
  pandora: [[0, "#2A3A7A"], [.6, "#121A44"], [1, "#060A20"]],
  espace: [[0, "#2A3040"], [.6, "#11151F"], [1, "#05070C"]],
  papier: [[0, "#6A5440"], [.6, "#3A2C22"], [1, "#1E1612"]],
  mer: [[0, "#7FC4FF"], [.55, "#2E7DB8"], [1, "#0A2A44"]],
  terre: [[0, "#8A7A5A"], [.6, "#4A3E2A"], [1, "#221C12"]],
  cacao: [[0, "#FFE2B4"], [.5, "#D9984E"], [1, "#7A3E16"]],
  multivers: [[0, "#4A2A8A"], [.6, "#180C3A"], [1, "#05020F"]],
  acier: [[0, "#F4F6F8"], [.6, "#C3CAD2"], [1, "#7D8692"]]
};
const PE_DEF = {
  serie: { n: 1, metal: "ar", disque: "acier", emb: "roue", email: "acier", nom: "Série" },
  /* 🎁 Chercheur de Noël : B (la boussole) choisi par Théo le 03/12/2026 ; A (carte au trésor) et C (sceau de cire) gardés, NON attribués, pour une future récompense */
  chA: { n: 2, metal: "ar", disque: "parchemin", emb: "carte", email: "sapin", nom: "Chercheur de Noël" },
  chAor: { n: 4, metal: "or", disque: "parchemin", emb: "carte", email: "sapin", nom: "Chercheur de Noël", or: true },
  chB: { n: 2, metal: "ar", disque: "nuit", emb: "boussole", email: "nuit", nom: "Chercheur de Noël" },
  chBor: { n: 4, metal: "or", disque: "nuit", emb: "boussole", email: "nuit", nom: "Chercheur de Noël", or: true },
  chC: { n: 2, metal: "ar", sceau: true, email: "rubis", nom: "Chercheur de Noël" },
  chCor: { n: 4, metal: "or", sceau: true, email: "rubis", nom: "Chercheur de Noël", or: true },
  hiver26: { n: 2, metal: "ar", disque: "glace", emb: "flocon", email: "glace", nom: "Hiver 2026" },
  hiverrecrue: { n: 2, metal: "ar", disque: "glace", emb: "flocon", email: "glace", nom: "Hiver 2026", tag: "Recrue" },
  hiverdore: { n: 3, metal: "or", disque: "glace", emb: "flocon", email: "glace", nom: "Hiver 2026", or: true },
  roinoel26: { n: 4, metal: "or", disque: "rubis", emb: "sapin", email: "rubis", nom: "Roi de Noël 2026" },
  ticketor: { n: 4, metal: "or", disque: "choco", emb: "ticket", email: "choco", nom: "Ticket d'or" },
  /* 💎 v22.41 (Théo, 08/12/2026) · les plaques des nouvelles Légendes (n4 : or massif). Le 🗳️ Coup de la saison est supprimé (personne ne l'avait). */
  doublee: { n: 4, metal: "or", disque: "amethyste", emb: "laurier", email: "amethyste", nom: "Le Doublé" },
  comeback: { n: 4, metal: "or", disque: "braise", emb: "fleche", email: "braise", nom: "Remontada", serre: true },
  devin: { n: 4, metal: "or", disque: "nuitbleue", emb: "cristal", email: "nuitbleue", nom: "Le Devin", l2: true },
  chelem: { n: 4, metal: "or", disque: "rubis", emb: "chapeau", email: "rubis", nom: "Grand Chelem" },
  detective27: { n: 4, metal: "or", disque: "sarcelle", emb: "loupe", email: "sarcelle", nom: "Détective 2027" },
  explorateur: { n: 4, metal: "or", disque: "parchemin", emb: "carte", email: "sapin", nom: "Explorateur", serre: true },
  perfection: { n: 4, metal: "or", disque: "azur", emb: "parfaite", email: "azur", nom: "La Perfection" },
  reforgee: { n: 4, metal: "or", disque: "multivers", emb: "coupe", email: "multivers", nom: "La Coupe reforgée", serre: true },   // 🏆 Théo, 08/12/2026 : le plus rapide à ouvrir le coffre de la Coupe
  /* 🎮 « Meilleur du mois » : une plaque, douze émaux (un par mini-jeu, MJ_OBJETS de js/9-minijeux.js ; les identifiants d'avant restent ses variantes) */
  epice: { n: 3, metal: "or", disque: "sable", emb: "dune", email: "sable", nom: "Meilleur de janvier" },
  voliere: { n: 3, metal: "or", disque: "nuitbleue", emb: "chouette", email: "nuitbleue", nom: "Meilleur de février" },
  cheshire: { n: 3, metal: "or", disque: "rose", emb: "sourire", email: "rose", nom: "Meilleur de mars" },
  precieux: { n: 3, metal: "or", disque: "feu", emb: "anneau", email: "feu", nom: "Meilleur d'avril" },
  eywa: { n: 3, metal: "or", disque: "pandora", emb: "arbre", email: "pandora", nom: "Meilleur de mai" },
  kyber: { n: 3, metal: "or", disque: "espace", emb: "sabres", email: "espace", nom: "Meilleur de juin" },
  toquedor: { n: 3, metal: "or", disque: "azur", emb: "toque", email: "azur", nom: "Meilleur de juillet" },
  joyce: { n: 3, metal: "or", disque: "papier", emb: "guirlande", email: "papier", nom: "Meilleur d'août" },
  ithaque: { n: 3, metal: "or", disque: "mer", emb: "navire", email: "mer", nom: "Meilleur de septembre" },
  bataillon: { n: 3, metal: "or", disque: "terre", emb: "ailes", email: "terre", nom: "Meilleur de novembre" },
  /* octobre (Chocolaterie, 202710) et décembre (Multivers, 202712) : mini-jeux décidés par Théo le 03/12/2026 ; décembre 2027 n'aura finalement PAS de grand jeu
     (Théo, 05/12/2026 : la guerre des Failles) : l'émail « multivers » reste dessiné, jamais branché.
     Émaux prêts pour l'affichage seulement : à brancher avec le mini-jeu (MJ_OBJETS de js/9-minijeux.js, ITEMS.plaque de js/3-podium.js, liste des objets du serveur). */
  chocolat: { n: 3, metal: "or", disque: "cacao", emb: "chocolat", email: "cacao", nom: "Meilleur d'octobre" },
  multivers: { n: 3, metal: "or", disque: "multivers", emb: "multivers", email: "multivers", nom: "Meilleur de décembre" },
  drapeau2027: { n: 3, metal: "or", disque: "ardoise", emb: "drapeau", email: "rubis", nom: "Drapeau 2027" },
  flamme2027: { n: 3, metal: "or", disque: "braise", emb: "flamme", email: "braise", nom: "Flamme 2027" },
  fusee2027: { n: 3, metal: "or", disque: "nuit", emb: "fusee", email: "amethyste", nom: "Fusée 2027" },   // 🚀 Théo, 12/12/2026 (à la place du Flair)
  recrue: { n: 2, metal: "ar", disque: "glace", emb: "flocon", email: "glace", nom: "Hiver 2026", tag: "Recrue" },   // 🔰 Recrue 2026 = la mention « Recrue » de la plaque Hiver 2026
  /* médaillon gardé pour une future récompense (non attribué) : les chevrons de l'ancienne Recrue */
  roifailles27: { n: 4, metal: "or", disque: "multivers", emb: "couronnefr", email: "multivers", nom: "Roi des Failles 2027" },   // 👑 le Roi des Failles 2027 (js/3-podium.js, serveur RoiFailles.js)
  invasion27: { n: 3, metal: "or", disque: "multivers", emb: "multivers", email: "rubis", nom: "Invasion 2027" },   // ⚡ guerre des Failles 2027 : défi commun du 8 décembre (js/30-failles-evts.js)
  chevrons: { n: 2, metal: "ar", disque: "ardoise", emb: "chevrons", email: "ardoise", nom: "Recrue" },
  gantinfini: { n: 4, metal: "or", disque: "amethyste", emb: "gant", email: "amethyste", nom: "Gant de l'infini" },   // 🧤 Gant complet (js/3-podium.js : GANT.gain)
  /* 💰 souvenirs des 2e à 5e millionnaires (js/3-podium.js : GAINS_MILLION_RANG) : argent, plus modestes que les Légendes du 1er (or massif) ; le 2e a les perles ciselées */
  million2: { n: 3, metal: "ar", disque: "sapin", emb: "pieces", email: "sapin", nom: "2e millionnaire" },
  million3: { n: 2, metal: "ar", disque: "sapin", emb: "pieces", email: "sapin", nom: "3e millionnaire" },
  million4: { n: 2, metal: "ar", disque: "sapin", emb: "pieces", email: "sapin", nom: "4e millionnaire" },
  million5: { n: 2, metal: "ar", disque: "sapin", emb: "pieces", email: "sapin", nom: "5e millionnaire" },
  /* 🏁 D (Théo, 16/12/2026) · « Vainqueur de Grand Prix 2027 » : le drapeau à damier, émail azur (pas le rubis du titre Drapeau 2027) ; le métal monte avec les mois gagnés */
  gp27acier: { n: 1, metal: "ar", disque: "azur", emb: "drapeau", email: "azur", nom: "Vainqueur de Grand Prix 2027", l2: true },
  gp27bronze: { n: 2, metal: "br", disque: "azur", emb: "drapeau", email: "azur", nom: "Vainqueur de Grand Prix 2027", l2: true },
  gp27argent: { n: 2, metal: "ar", disque: "azur", emb: "drapeau", email: "azur", nom: "Vainqueur de Grand Prix 2027", l2: true },
  gp27or: { n: 3, metal: "or", disque: "azur", emb: "drapeau", email: "azur", nom: "Vainqueur de Grand Prix 2027", l2: true },
  /* 🏅 E (Théo, 16/12/2026) · les médaillons gardés « pour une future récompense » reprennent du service : les chevrons (Premier sang), la carte (Stratège), le sceau d'or (Mur des 10 %) */
  galon: { n: 2, metal: "ar", disque: "rubis", emb: "chevrons", email: "rubis", nom: "Premier sang" },
  stratege: { n: 2, metal: "ar", disque: "nuitbleue", emb: "carte", email: "nuitbleue", nom: "Stratège" },
  mur10: { n: 3, metal: "or", sceau: true, email: "sarcelle", nom: "Mur des 10 %" }
};
/** la couleur de chaque émail (la voiture 3D peint la plaque sur les dérives de l'aileron : js/6-voiture3d.js) */
const PE_EMAIL_HEX = { acier: "#C9D0D7", sapin: "#237A4C", nuit: "#24427F", rubis: "#C8203A", glace: "#3A8FD0", choco: "#5A341A", amethyste: "#6A34C2", sable: "#A8692E", nuitbleue: "#2E3C80", azur: "#2F6CC4",
  braise: "#6A300C", sarcelle: "#17736A", ardoise: "#4A5866", rose: "#8E4FC4", feu: "#7A260A", pandora: "#1E2C6A", espace: "#262C3C", papier: "#54402E", mer: "#22679E", terre: "#5A4C34", cacao: "#6E3A16", multivers: "#2A1660" };
/** [fond, liseré] de la plaque sur la voiture 3D : l'émail et son métal (version dorée : l'or, liseré de l'émail) */
function pe3D(id) { const d = PE_DEF[id]; if (!d) return null; const e = PE_EMAIL_HEX[d.email] || "#C9D0D7"; return d.or ? ["#F2C440", e] : [e, d.metal === "or" ? "#F2C440" : d.metal === "br" ? "#C9813F" : "#E6ECF2"]; }
function peEsc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); }
/** la plaque complète. o.deux = nom sur deux lignes (case étroite de l'écurie) ; o.nom = autre texte */
function peHtml(id, o) {
  o = o || {}; const d = PE_DEF[id]; if (!d) return "";
  const u = "pe" + (++PE_UID), dd = Object.assign({}, d, { disque: PE_DISQUE[d.disque] || PE_DISQUE.acier });
  const med = d.sceau ? peSceau(u, d) : peMedaillon(u, dd, Object.assign({}, PE_EMB[d.emb], { dessin: (uu, m, k) => PE_EMB[d.emb].dessin(uu, m, k, d.or) }));
  const cls = "pe pe-n" + d.n + " pe-" + d.metal + " pe-em-" + d.email + (d.or ? " pe-dor" : "") + (o.deux && ((o.nom || d.nom).length > (o.max || 10) || d.tag || d.l2) ? " pe-2l" : "") + (d.serre && !o.nom ? " pe-serre" : "") + (o.cls ? " " + o.cls : "");
  return '<span class="' + cls + '">' + med + '<span class="pe-cadre"><span class="pe-champ"><span class="pe-nom">' + peEsc(o.nom || d.nom) + "</span>" +
    (d.tag ? '<span class="pe-tag">' + peEsc(d.tag) + "</span>" : "") + "</span></span></span>";
}
if (typeof module !== "undefined") module.exports = { peHtml, PE_DEF, pe3D };
