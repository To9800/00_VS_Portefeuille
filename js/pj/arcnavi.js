/* Versus · 🏹 L'ARC DES NA'VI (petit jeu de mai 2027, du 16 à la fin du mois · univers « Pandora ») · base commune : js/23-pj.js
   🎭 Un HABILLAGE des « Flèches de l'elfe » (js/pj/fleches.js, chargé avant ce fichier) : même moteur, mêmes gestes, même rythme ; seuls le
   décor, les mots et les dessins changent (pjHabiller). La nuit sur Pandora : un Na'vi défend l'Arbre-Maison à l'arc, depuis ses racines,
   contre les machines de la RDA (des exosquelettes, puis des bulldozers qui demandent plusieurs flèches).
   Le geste : DEUX TOUCHERS, UN TIR (① fige la ligne d'or, ② tire là où la bleue la croise). Le serveur rejoue la partie avec le moteur des
   flèches (app_scripts/versus/PJ_Fleches.js, VS_PJ.arcnavi) ; classement à part (petit jeu de mai, clé 202705-1). */
"use strict";

/* ---------- 🎨 le décor : la jungle de Pandora la nuit (lueurs bleues et roses), la planète géante dans le ciel, les racines de l'Arbre-Maison ---------- */
function arcFond(G) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), o = document.createElement("canvas"); o.width = G.W * dpr; o.height = G.H * dpr;
  const c = o.getContext("2d"); c.scale(dpr, dpr);
  const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#071126"); g.addColorStop(.27, "#12395A"); g.addColorStop(.33, "#1D5560"); g.addColorStop(.35, "#0F2C2A"); g.addColorStop(1, "#08191A");
  c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
  const r = pjAlea_("étoiles·pandora"); c.fillStyle = "#EAF6FF"; for (let i = 0; i < 30; i++) { c.globalAlpha = .2 + r() * .5; c.fillRect(r() * G.W, r() * 100, 1.2, 1.2); } c.globalAlpha = 1;
  // la planète géante (bandes pâles) qui se lève derrière la jungle
  c.save(); c.beginPath(); c.arc(258, 64, 40, 0, 7); c.clip();
  c.fillStyle = "#6FA9C8"; c.fillRect(210, 20, 100, 90); c.fillStyle = "#93C6D8"; [30, 48, 66, 84].forEach((y, i) => c.fillRect(210, y + 18, 100, 5 + i % 2 * 3));
  c.fillStyle = "rgba(7,17,38,.55)"; c.beginPath(); c.arc(240, 54, 40, 0, 7); c.fill(); c.restore();
  // deux montagnes flottantes, leurs lianes pendantes
  [[64, 70, 26], [160, 46, 16]].forEach(([x, y, w]) => { c.fillStyle = "#16304A"; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - w * .5, x + w, y); c.lineTo(x + w * .3, y + w * .9); c.lineTo(x - w * .4, y + w * .7); c.closePath(); c.fill();
    c.strokeStyle = "rgba(60,120,110,.6)"; c.lineWidth = 1; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * w * .25, y + 4); c.lineTo(x + k * w * .25 + 2, y + 14 + r() * 16); c.stroke(); } });
  // la jungle au loin : de grands arbres ronds (silhouettes), quelques lueurs
  c.fillStyle = "#0B2A2E"; c.beginPath(); c.moveTo(0, 140); for (let x = 0; x <= 330; x += 22) { const hh = 14 + r() * 22; c.quadraticCurveTo(x + 4, 136 - hh, x + 11, 136 - hh * .8); c.quadraticCurveTo(x + 18, 136 - hh, x + 22, 140); } c.lineTo(320, 146); c.lineTo(0, 146); c.fill();
  for (let i = 0; i < 18; i++) { c.fillStyle = r() < .6 ? "#5EF2E6" : "#E36BFF"; c.globalAlpha = .35 + r() * .4; c.beginPath(); c.arc(r() * 320, 112 + r() * 26, .9 + r(), 0, 7); c.fill(); } c.globalAlpha = 1;
  // le sol de la forêt : des fougères sombres et quelques plantes qui luisent (petites : rien ne gêne les lignes de visée)
  for (let i = 0; i < 26; i++) { const x = r() * 320, y = 150 + r() * 180, s = 4 + r() * 6; c.fillStyle = "rgba(20,60,50,.55)"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - s, y - s * 1.4, x - s * 1.6, y - s * .3); c.quadraticCurveTo(x - s * .6, y - s * .2, x, y); c.quadraticCurveTo(x + s * .6, y - s * .2, x + s * 1.6, y - s * .3); c.quadraticCurveTo(x + s, y - s * 1.4, x, y); c.fill(); }
  for (let i = 0; i < 40; i++) { c.fillStyle = r() < .65 ? "#5EF2E6" : "#E36BFF"; c.globalAlpha = .18 + r() * .3; c.fillRect(r() * 320, 148 + r() * 184, 1.6, 1.6); } c.globalAlpha = 1;
  // les racines de l'Arbre-Maison (le rempart) : des arches brunes veinées de lueurs bleues
  c.fillStyle = "#3B2A26"; c.fillRect(0, 338, 320, 24);
  c.fillStyle = "#4E3830"; for (let x = -10; x < 330; x += 40) { c.beginPath(); c.moveTo(x, 344); c.quadraticCurveTo(x + 20, 326, x + 40, 344); c.lineTo(x + 40, 350); c.quadraticCurveTo(x + 20, 336, x, 350); c.fill(); }
  c.strokeStyle = "rgba(94,242,230,.55)"; c.lineWidth = 1.2; for (let x = 6; x < 320; x += 40) { c.beginPath(); c.moveTo(x, 356); c.quadraticCurveTo(x + 14, 344, x + 28, 352); c.stroke(); }
  c.fillStyle = "#21170F"; c.fillRect(0, 360, 320, 40);
  return o;
}
/** une machine de la RDA : un exosquelette (vitre orange allumée, canon) ; un bulldozer (cabine, chenilles, lame) */
function arcEnnemi(c, o, x, y, h) {
  if (o.gros) {
    c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(x, y + 22, 30, 5, 0, 0, 7); c.fill();
    c.fillStyle = "#24262A"; avRond(c, x - 26, y + 8, 52, 14, 6); c.fill();                                  // les chenilles
    c.fillStyle = "#5A5E64"; for (let k = -18; k <= 18; k += 12) { c.beginPath(); c.arc(x + k, y + 15, 3.4, 0, 7); c.fill(); }
    c.fillStyle = "#D9A21E"; c.fillRect(x - 22, y - 8, 44, 17);                                                // la caisse jaune
    c.fillStyle = "#1E1E22"; for (let k = -20; k < 20; k += 8) c.fillRect(x + k, y + 5, 4, 3);                // les rayures noires
    c.fillStyle = "#B5841A"; c.fillRect(x - 12, y - 24, 22, 16); c.fillStyle = "#9BD3F0"; c.fillRect(x - 9, y - 21, 16, 7);   // la cabine
    c.fillStyle = "#8C9096"; c.fillRect(x - 28, y + 19, 56, 6); c.fillStyle = "#B8BCC2"; c.fillRect(x - 28, y + 19, 56, 2);   // la lame, devant
    return;
  }
  c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(x, y + 13, 11, 3, 0, 0, 7); c.fill();
  c.fillStyle = "#3C4046"; c.fillRect(x - 8, y + 2, 4, 11); c.fillRect(x + 4, y + 2, 4, 11);                   // les jambes
  c.fillStyle = "#6E7468"; avRond(c, x - 10, y - 14, 20, 17, 4); c.fill();                                       // le corps
  c.fillStyle = "#FFB347"; c.fillRect(x - 6, y - 11, 12, 6); c.fillStyle = "#FFE0A8"; c.fillRect(x - 5, y - 10, 4, 2);   // la vitre allumée
  c.fillStyle = "#E8C23A"; c.fillRect(x - 10, y - 2, 20, 2);                                                     // la bande jaune
  c.fillStyle = "#2C2F34"; c.fillRect(x + 9, y - 6, 7, 3);                                                       // le canon
}
/** le Na'vi sur les racines (peau bleue rayée, natte, points qui luisent, grand arc) ; r = la recharge (0 → 1) */
function arcNavi(c, r, h) {
  const x = 160, y = 352;
  c.fillStyle = "#1A1016"; c.beginPath(); c.moveTo(x - 2, y - 26); c.quadraticCurveTo(x - 12, y - 14, x - 9, y + 2); c.lineTo(x - 6, y + 2); c.quadraticCurveTo(x - 8, y - 12, x + 1, y - 24); c.fill();   // la natte
  c.fillStyle = "#3E7FD0"; c.beginPath(); c.moveTo(x - 7, y + 8); c.lineTo(x - 4, y - 14); c.lineTo(x + 4, y - 14); c.lineTo(x + 7, y + 8); c.fill();   // le corps, élancé
  c.fillStyle = "#6FA8EA"; c.fillRect(x - 3, y - 10, 1.4, 6); c.fillRect(x + 1.6, y - 6, 1.4, 6);                 // les rayures claires
  c.fillStyle = "#3E7FD0"; c.beginPath(); c.ellipse(x, y - 19, 4.6, 5.6, 0, 0, 7); c.fill();                     // la tête
  c.beginPath(); c.moveTo(x - 4, y - 21); c.lineTo(x - 8, y - 26); c.lineTo(x - 3, y - 23); c.fill(); c.beginPath(); c.moveTo(x + 4, y - 21); c.lineTo(x + 8, y - 26); c.lineTo(x + 3, y - 23); c.fill();   // les oreilles
  c.fillStyle = "#FFE27A"; c.fillRect(x - 2.6, y - 20, 1.6, 1.4); c.fillRect(x + 1, y - 20, 1.6, 1.4);         // les yeux d'or
  c.fillStyle = "#9FF8EE"; c.globalAlpha = reduit ? .8 : .6 + .3 * Math.sin((h || 0) * 3); c.fillRect(x - 3.4, y - 17, 1, 1); c.fillRect(x + 2.4, y - 17, 1, 1); c.globalAlpha = 1;   // les points qui luisent
  c.strokeStyle = "#8A5A2E"; c.lineWidth = 2.4; c.beginPath(); c.arc(x + 4, y - 9, 14, -1.25, 1.25); c.stroke();   // le grand arc
  c.strokeStyle = "rgba(230,240,255,.7)"; c.lineWidth = .8; c.beginPath(); c.moveTo(x + 8.4, y - 22.3); c.lineTo(x + 8.4, y + 4.3); c.stroke();
  if (r < 1) { c.strokeStyle = "rgba(160,250,240,.8)"; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 6, 19, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * r); c.stroke(); }   // l'arc se recharge
}
pjHabiller("arcnavi", "fleches", {
  regles: ["① Touche n'importe où pour figer la ligne d'or (horizontale), ② touche encore : la flèche part là où la bleue la croise.",
    "🎯 Au but = 1 point, en plein centre (★) = 2. Une machine qui atteint les racines de l'Arbre-Maison = −1 ❤️.",
    "🏹 3 centres d'affilée = une rafale de 3 flèches offertes. Après chaque tir, l'arc se recharge un instant ; un tir raté ne coûte rien.",
    "🚜 Puis des lignes plus vives, des machines qui zigzaguent, et des bulldozers : plusieurs flèches (leur jauge le montre)."],
  skin: { fond: arcFond, ennemi: arcEnnemi, tireur: arcNavi,
    txt: { gros: ["🚜 Un bulldozer : plusieurs flèches !", "sa jauge (sur sa caisse) : les flèches qu'il lui faut encore"], zig: ["↔️ Les machines zigzaguent maintenant :", "vise là où elle sera quand la ligne bleue passe"], fleche: "#E8F6FF" } },
  evenement(G, ev) {
    const V = G.V;
    if (ev.k === "fige") pjSon("battement");
    else if (ev.k === "touche") { V.auBut = (V.auBut || 0) + 1; V.tirs.push({ x: ev.x, y: ev.y, h: G.horloge, gros: ev.gros, mot: ev.centre ? "★" : "✓", col: ev.centre ? "#FFE27A" : "#BFF6F0" });
      V.msg = { txt: ev.gros ? (ev.mort ? "🚜 Bulldozer arrêté ! +" + ev.pts : "🚜 Touché ! +" + ev.pts + " (jauge : " + ev.hp + ")") : ev.centre ? "★ En plein centre : +2" : "✓ Touché : +1", col: ev.centre ? "#FFE27A" : "#BFF6F0", h: G.horloge };
      pjSon(ev.centre ? "parfait" : "touche"); }
    else if (ev.k === "rafale") { V.rafale = G.horloge; ev.cibles.forEach((q, i) => V.tirs.push({ x: q.x, y: q.y, h: G.horloge + .12 * (i + 1), gros: q.gros, mot: "🏹", col: "#FFE27A" })); V.msg = { txt: "🏹🏹🏹 Rafale : +" + ev.cibles.length + (ev.reserve ? " · " + ev.reserve + " en réserve" : ""), col: "#FFE27A", h: G.horloge + .4 }; pjSon("lancer"); pjSon("lancer", .12); pjSon("lancer", .24); }
    else if (ev.k === "reserve") { V.tirs.push({ x: ev.x, y: ev.y, h: G.horloge, gros: ev.gros, mot: "🏹", col: "#FFE27A" }); V.msg = { txt: "🏹 Flèche de réserve : +1" + (ev.reste ? " · encore " + ev.reste : ""), col: "#FFE27A", h: G.horloge }; pjSon("lancer"); }
    else if (ev.k === "rate") { V.tirs.push({ x: ev.x, y: ev.y, h: G.horloge, mot: "✗", col: "#FFB27A" }); V.msg = { txt: "✗ Raté (ça ne coûte rien)", col: "#FFB27A", h: G.horloge }; pjSon("lancer"); }
    else if (ev.k === "rempart") { V.flash = .35; V.msg = { txt: (ev.gros ? "🚜" : "🌳") + " Les racines sont touchées : −1 ❤️", col: "#FFB27A", h: G.horloge }; pjSon("boum"); }
  },
  bilan(G) { const E = G.E, pl = n => n > 1 ? "s" : "", auBut = G.V.auBut || 0; return "🎯 " + auBut + " au but sur " + E.tirs + " tir" + pl(E.tirs) + " · ★ " + E.centres + " centre" + pl(E.centres) + " · 🏹 " + E.rafales + " rafale" + pl(E.rafales) + " · 🚜 " + E.olifants + " bulldozer" + pl(E.olifants); }
});
