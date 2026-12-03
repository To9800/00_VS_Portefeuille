/* v21.90 · plaques émaillées (directeur artistique, validé par Théo le 03/12/2026 ; allumées par STYLE_PLAQUE dans js/3-podium.js). */
/* ---------- Plaques émaillées (proposition du directeur artistique, 03/12/2026) ----------
   Une plaque = un médaillon gravé (SVG, dessiné par nous, aucun emoji) + un cartouche émaillé (CSS) qui porte le NOM EN ENTIER.
   Paliers : n1 Série (acier) < n2 Rare (argent émaillé) < n3 Épique (or, guilloché) < n4 Légende (or massif, double filet, chanfreins, reflet qui passe).
   PE_DEF[id] = { n, metal: "ar"|"or", email, medaillon, nom?, tag? } ; peHtml(id, { deux: true }) = sur deux lignes (cases étroites). */
let PE_UID = 0;
const PE_OR = [[0, "#FFF8D6"], [.18, "#FFD95C"], [.42, "#B47A14"], [.58, "#FFE79A"], [.8, "#C8901E"], [1, "#5E3A07"]];
const PE_AR = [[0, "#FFFFFF"], [.2, "#E6ECF2"], [.45, "#8C97A4"], [.6, "#F6F8FB"], [.82, "#A6B0BC"], [1, "#46505B"]];
const PE_AC = [[0, "#E9EDF1"], [.5, "#A9B1BA"], [1, "#5D6671"]];
function peLg(u, k, st, att) { return '<linearGradient id="' + u + k + '" ' + (att || 'x1="0" y1="0" x2=".4" y2="1"') + ">" + st.map(([o, c, a]) => '<stop offset="' + o + '" stop-color="' + c + '"' + (a !== undefined ? ' stop-opacity="' + a + '"' : "") + "/>").join("") + "</linearGradient>"; }
function peRg(u, k, st, att) { return '<radialGradient id="' + u + k + '" ' + (att || 'cx=".38" cy=".3" r=".8"') + ">" + st.map(([o, c, a]) => '<stop offset="' + o + '" stop-color="' + c + '"' + (a !== undefined ? ' stop-opacity="' + a + '"' : "") + "/>").join("") + "</radialGradient>"; }
const peF = n => +n.toFixed(2);
/** étoile à b branches (rayon ext R, int r), centrée */
function peEtoile(cx, cy, R, r, b, rot) { let d = ""; for (let i = 0; i < b * 2; i++) { const a = (rot || -90) * Math.PI / 180 + i * Math.PI / b, q = i % 2 ? r : R; d += (i ? "L" : "M") + peF(cx + q * Math.cos(a)) + " " + peF(cy + q * Math.sin(a)); } return d + "Z"; }
/** petit éclat de lumière à 4 branches */
function peEclat(x, y, r, op) { const k = r * .2; return '<path d="M' + x + " " + (y - r) + "L" + (x + k) + " " + (y - k) + "L" + (x + r) + " " + y + "L" + (x + k) + " " + (y + k) + "L" + x + " " + (y + r) + "L" + (x - k) + " " + (y + k) + "L" + (x - r) + " " + y + "L" + (x - k) + " " + (y - k) + 'Z" fill="#FFFDF2" opacity="' + (op || 1) + '"/>'; }

/* ---- le médaillon : anneau de métal (argent ou or), gorge, disque d'émail, emblème, vernis ---- */
function peMedaillon(u, d, emb) {
  const or = d.metal === "or", m = "url(#" + u + "m)", sombre = or ? "#4A2C05" : "#39424D";
  let s = '<svg class="pe-med" viewBox="0 0 40 40" aria-hidden="true"><defs>' + peLg(u, "m", or ? PE_OR : d.n === 1 ? PE_AC : PE_AR) + peLg(u, "mi", (or ? PE_OR : PE_AR).slice().reverse().map(([o, c]) => [1 - o, c]), 'x1="0" y1="0" x2=".4" y2="1"') +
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
  /* Coup de la saison · couronne de lauriers ouverte et l'éclair du coup de génie */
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
  /* avril · l'anneau : de l'or vu de biais, l'inscription de feu, la lueur */
  anneau: { dessin: (u, m, k) =>
    '<ellipse cx="20" cy="21" rx="13" ry="9" fill="url(#' + u + 'lu)"/>' +
    '<ellipse cx="20" cy="21" rx="11" ry="6.6" fill="none" stroke="' + k + '" stroke-width="4.6"/><ellipse cx="20" cy="21" rx="11" ry="6.6" fill="none" stroke="' + m + '" stroke-width="3.6"/>' +
    '<ellipse cx="20" cy="21" rx="11" ry="6.6" fill="none" stroke="#FF8A2B" stroke-width=".7" stroke-dasharray="1.6 .8 .6 .8" opacity=".95"/>' +
    '<path d="M10.4 18.4Q14 14.8 20 14.4" fill="none" stroke="#FFFBE6" stroke-width=".9" stroke-linecap="round"/>',
    defs: u => peRg(u, "lu", [[0, "#FF8A2B", .55], [.6, "#FF4A0A", .18], [1, "#000", 0]], 'cx=".5" cy=".5" r=".5"') },
  /* mai · l'arbre aux âmes : tronc et ramure dans la nuit, lianes lumineuses qui tombent, graines qui flottent */
  arbre: { dessin: (u, m, k) => {
    let s = '<ellipse cx="20" cy="34" rx="11" ry="2.4" fill="#7CF7FF" opacity=".3"/>' +
      '<path d="M16.4 35C17.8 30 18 25 17 19.6L14 15.4M23.6 35C22.2 30 22 25 23 19.6L26 15.4M20 35V17" fill="none" stroke="#8C7AB8" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M5.6 16.4C9 8.6 31 8.6 34.4 16.4C29 13.6 11 13.6 5.6 16.4Z" fill="#3A2C66" stroke="#7CF7FF" stroke-width=".7" style="filter:drop-shadow(0 0 1px #7CF7FF)"/>';
    [[7.4, 15.6, 23], [10.6, 14.6, 27], [14, 14, 25], [26, 14, 25], [29.4, 14.6, 27], [32.6, 15.6, 23]].forEach(([x, y, f]) => {
      s += '<path d="M' + x + " " + y + "Q" + (x + .6) + " " + ((y + f) / 2) + " " + x + " " + f + '" fill="none" stroke="#7CF7FF" stroke-width=".9" style="filter:drop-shadow(0 0 .8px #7CF7FF)"/><circle cx="' + x + '" cy="' + f + '" r=".9" fill="#E8FFFF"/>'; });
    return s + [[12, 7.4], [28, 7], [20, 5.6], [6, 26], [34, 25]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r=".8" fill="#E8FFFF" opacity=".95"/>').join(""); } },
  /* juin · le cristal kyber : une gemme taillée qui luit, dans le noir étoilé */
  cristal: { dessin: (u, m, k) =>
    [[8, 9], [31, 12], [10, 30], [30, 30], [25, 6]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r=".55" fill="#fff" opacity=".8"/>').join("") +
    '<ellipse cx="20" cy="20" rx="8" ry="13" fill="url(#' + u + 'ha)"/>' +
    '<path d="M20 5.6L25.4 12.6V27.4L20 34.4 14.6 27.4V12.6Z" fill="url(#' + u + 'kc)" stroke="#BFF0FF" stroke-width=".6"/>' +
    '<path d="M20 5.6V34.4M14.6 12.6 20 16 25.4 12.6M14.6 27.4 20 24 25.4 27.4" fill="none" stroke="#E8FBFF" stroke-width=".45" opacity=".8"/><path d="M20 5.6 14.6 12.6V27.4L20 34.4Z" fill="#fff" opacity=".18"/>' +
    peEclat(17.4, 11, 1.8),
    defs: u => peLg(u, "kc", [[0, "#D8F6FF"], [.4, "#5AC8FF"], [1, "#0A4A8A"]], 'x1="0" y1="0" x2="1" y2="1"') + peRg(u, "ha", [[0, "#7FD3FF", .7], [1, "#7FD3FF", 0]], 'cx=".5" cy=".5" r=".5"') },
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
  /* série (palier 1) : une roue de course estampée */
  roue: { dessin: (u, m, k) => {
    let s = '<circle cx="20" cy="20" r="10" fill="none" stroke="' + k + '" stroke-width="3.4" opacity=".55"/><circle cx="20" cy="20" r="10" fill="none" stroke="' + m + '" stroke-width="2.4"/>';
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; s += '<path d="M20 20L' + peF(20 + 9 * Math.cos(a)) + " " + peF(20 + 9 * Math.sin(a)) + '" stroke="' + m + '" stroke-width="1.6"/>'; }
    return s + '<circle cx="20" cy="20" r="2.6" fill="' + m + '" stroke="' + k + '" stroke-width=".5"/>'; } },
  /* recrue : deux chevrons */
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
  coupsaison: { n: 4, metal: "or", disque: "amethyste", emb: "laurier", email: "amethyste", nom: "Coup de la saison" },
  /* 🎲 « Meilleur du mois » : une plaque, dix émaux (un par mini-jeu, MJ_OBJETS de js/9-minijeux.js ; les identifiants d'avant restent ses variantes) */
  epice: { n: 3, metal: "or", disque: "sable", emb: "dune", email: "sable", nom: "Meilleur de janvier" },
  voliere: { n: 3, metal: "or", disque: "nuitbleue", emb: "chouette", email: "nuitbleue", nom: "Meilleur de février" },
  cheshire: { n: 3, metal: "or", disque: "rose", emb: "sourire", email: "rose", nom: "Meilleur de mars" },
  precieux: { n: 3, metal: "or", disque: "feu", emb: "anneau", email: "feu", nom: "Meilleur d'avril" },
  eywa: { n: 3, metal: "or", disque: "pandora", emb: "arbre", email: "pandora", nom: "Meilleur de mai" },
  kyber: { n: 3, metal: "or", disque: "espace", emb: "cristal", email: "espace", nom: "Meilleur de juin" },
  toquedor: { n: 3, metal: "or", disque: "azur", emb: "toque", email: "azur", nom: "Meilleur de juillet" },
  joyce: { n: 3, metal: "or", disque: "papier", emb: "guirlande", email: "papier", nom: "Meilleur d'août" },
  ithaque: { n: 3, metal: "or", disque: "mer", emb: "navire", email: "mer", nom: "Meilleur de septembre" },
  bataillon: { n: 3, metal: "or", disque: "terre", emb: "ailes", email: "terre", nom: "Meilleur de novembre" },
  drapeau2027: { n: 3, metal: "or", disque: "ardoise", emb: "drapeau", email: "rubis", nom: "Drapeau 2027" },
  flamme2027: { n: 3, metal: "or", disque: "braise", emb: "flamme", email: "braise", nom: "Flamme 2027" },
  flair2027: { n: 3, metal: "or", disque: "sarcelle", emb: "oeil", email: "sarcelle", nom: "Flair 2027" },
  recrue: { n: 2, metal: "ar", disque: "glace", emb: "flocon", email: "glace", nom: "Hiver 2026", tag: "Recrue" },   // 🔰 Recrue 2026 = la mention « Recrue » de la plaque Hiver 2026
  /* médaillon gardé pour une future récompense (non attribué) : les chevrons de l'ancienne Recrue */
  chevrons: { n: 2, metal: "ar", disque: "ardoise", emb: "chevrons", email: "ardoise", nom: "Recrue" }
};
function peEsc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); }
/** la plaque complète. o.deux = nom sur deux lignes (case étroite de l'écurie) ; o.nom = autre texte */
function peHtml(id, o) {
  o = o || {}; const d = PE_DEF[id]; if (!d) return "";
  const u = "pe" + (++PE_UID), dd = Object.assign({}, d, { disque: PE_DISQUE[d.disque] || PE_DISQUE.acier });
  const med = d.sceau ? peSceau(u, d) : peMedaillon(u, dd, Object.assign({}, PE_EMB[d.emb], { dessin: (uu, m, k) => PE_EMB[d.emb].dessin(uu, m, k, d.or) }));
  const cls = "pe pe-n" + d.n + " pe-" + d.metal + " pe-em-" + d.email + (d.or ? " pe-dor" : "") + (o.deux && ((o.nom || d.nom).length > (o.max || 10) || d.tag) ? " pe-2l" : "") + (o.cls ? " " + o.cls : "");
  return '<span class="' + cls + '">' + med + '<span class="pe-cadre"><span class="pe-champ"><span class="pe-nom">' + peEsc(o.nom || d.nom) + "</span>" +
    (d.tag ? '<span class="pe-tag">' + peEsc(d.tag) + "</span>" : "") + "</span></span></span>";
}
if (typeof module !== "undefined") module.exports = { peHtml, PE_DEF };
