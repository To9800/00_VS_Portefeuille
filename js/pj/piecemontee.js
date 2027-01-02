/* Versus · 🎂 LA PIÈCE MONTÉE (petit jeu de juillet 2027, du 16 à la fin du mois · univers « Petit Chef ») · base commune : js/23-pj.js
   🎭 Un HABILLAGE du « Château de cartes » (js/pj/cartes.js, chargé avant ce fichier) : même moteur, mêmes gestes, même rythme ; seuls le
   décor, les mots et les dessins changent (pjHabiller). La nuit, dans la cuisine du grand restaurant parisien : les étages de gâteau se
   balancent au bout de leurs rubans, au-dessus du présentoir ; touche pour lâcher, ce qui dépasse est coupé et tombe.
   👨‍🍳 Tous les 10 étages, l'étage du chef (chocolat et or) tourne sur lui-même : lâché de face et au milieu = 3 étages.
   Le serveur rejoue la partie avec le moteur du château de cartes (app_scripts/versus/PJ_Cartes.js, VS_PJ.piecemontee) ; classement à part (202707-1). */
"use strict";

/* ---------- 🎨 le décor : la cuisine la nuit (carreaux verts de bistrot), la fenêtre ronde sur Paris, les casseroles de cuivre, le plan de travail ---------- */
function pmFond(G) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), o = document.createElement("canvas"); o.width = G.W * dpr; o.height = G.H * dpr;
  const c = o.getContext("2d"); c.scale(dpr, dpr);
  const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#14262B"); g.addColorStop(.6, "#1F3A40"); g.addColorStop(1, "#2A2A2E");
  c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
  // les carreaux de bistrot (joints clairs, très discrets : les étages restent bien visibles)
  c.strokeStyle = "rgba(200,235,225,.07)"; c.lineWidth = 1; for (let y = 150; y < 340; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(320, y); c.stroke(); for (let x = (y / 14) % 2 ? 0 : 14; x < 320; x += 28) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 14); c.stroke(); } }
  // la lampe chaude au-dessus du plan de travail
  const l = c.createRadialGradient(160, 120, 10, 160, 200, 200); l.addColorStop(0, "rgba(255,200,120,.22)"); l.addColorStop(1, "rgba(255,200,120,0)"); c.fillStyle = l; c.fillRect(0, 60, 320, 300);
  // la fenêtre ronde sur Paris, la nuit (la tour illuminée)
  c.fillStyle = "#0B1430"; c.beginPath(); c.arc(62, 84, 34, 0, 7); c.fill();
  const r = pjAlea_("étoiles·cuisine"); c.fillStyle = "#FFF3D6"; for (let i = 0; i < 12; i++) { c.globalAlpha = .3 + r() * .5; c.fillRect(36 + r() * 52, 56 + r() * 30, 1.1, 1.1); } c.globalAlpha = 1;
  c.fillStyle = "#1A2240"; c.fillRect(30, 100, 64, 18); [[34, 96, 10], [48, 92, 12], [70, 95, 14]].forEach(([x, y, w]) => c.fillRect(x, y, w, 20));   // les toits
  c.fillStyle = "#FFC94A"; c.beginPath(); c.moveTo(62, 58); c.lineTo(70, 112); c.lineTo(54, 112); c.closePath(); c.fill(); c.fillStyle = "#0B1430"; c.beginPath(); c.moveTo(62, 92); c.lineTo(66, 112); c.lineTo(58, 112); c.fill(); c.fillRect(57, 82, 10, 2);   // la tour
  c.strokeStyle = "#B8732E"; c.lineWidth = 4; c.beginPath(); c.arc(62, 84, 34, 0, 7); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(28, 84); c.lineTo(96, 84); c.moveTo(62, 50); c.lineTo(62, 118); c.stroke();
  // les casseroles de cuivre pendues à droite
  c.strokeStyle = "#6A4A2A"; c.lineWidth = 2; c.beginPath(); c.moveTo(200, 60); c.lineTo(310, 60); c.stroke();
  [[216, 12], [246, 15], [280, 11], [304, 9]].forEach(([x, rr]) => { c.strokeStyle = "#8A5A2A"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, 60); c.lineTo(x, 72); c.stroke(); c.fillStyle = "#B8732E"; c.beginPath(); c.arc(x, 72 + rr, rr, 0, 7); c.fill(); c.fillStyle = "#E3A060"; c.beginPath(); c.arc(x - rr * .35, 72 + rr * .7, rr * .3, 0, 7); c.fill(); });
  // le plan de travail (marbre) et le petit chef rat, toque sur la tête, qui regarde
  c.fillStyle = "#D8D4CC"; c.fillRect(0, 368, 320, 32); c.fillStyle = "#B9B4AA"; c.fillRect(0, 366, 320, 3);
  c.strokeStyle = "rgba(120,115,110,.35)"; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(r() * 320, 372); c.quadraticCurveTo(r() * 320, 384, r() * 320, 398); c.stroke(); }
  const x = 38, y = 366; c.fillStyle = "#8A8E96"; c.beginPath(); c.ellipse(x, y - 9, 9, 8, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 8, y - 15, 6, 5, .3, 0, 7); c.fill();   // le corps, la tête
  c.fillStyle = "#C9A0A8"; c.beginPath(); c.arc(x + 4, y - 21, 3, 0, 7); c.fill(); c.fillStyle = "#1A1A1E"; c.beginPath(); c.arc(x + 11, y - 16, 1.2, 0, 7); c.fill(); c.fillStyle = "#E0A0A8"; c.beginPath(); c.arc(x + 14, y - 13, 1.4, 0, 7); c.fill();
  c.fillStyle = "#FFFFFF"; c.fillRect(x + 2, y - 30, 9, 6); c.beginPath(); c.arc(x + 6.5, y - 31, 5.5, 0, 7); c.fill();   // la toque
  c.strokeStyle = "#8A8E96"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 8, y - 4); c.quadraticCurveTo(x - 20, y - 2, x - 18, y - 14); c.stroke();   // la queue
  return o;
}
/** un étage de gâteau vu de profil : génoise, crème, glaçage rose qui coule ; chef = l'étage du chef (chocolat, feuille d'or) */
function pmEtage(c, x0, x1, y, chef, eclat) {
  const w = x1 - x0, h = PJC.FH; if (w <= .5) return;
  c.fillStyle = chef ? "#5A3220" : "#E9C68A"; c.fillRect(x0, y, w, h);                                           // la génoise
  c.fillStyle = chef ? "#F2C84B" : "#FFF6E6"; c.fillRect(x0, y + 6, w, 2);                                       // la crème
  c.fillStyle = chef ? "#7A4630" : "#F4A6C0"; c.fillRect(x0, y, w, 3);                                           // le glaçage
  if (w > 10) for (let k = x0 + 5; k < x1 - 4; k += 11) { c.beginPath(); c.arc(k, y + 3, 1.8, 0, Math.PI); c.fill(); }   // ses gouttes
  if (chef && w > 8) { c.fillStyle = "#FFE58A"; for (let k = x0 + 6; k < x1 - 4; k += 13) c.fillRect(k, y + 9, 2, 1.5); }   // la feuille d'or
  c.strokeStyle = eclat ? "#FFF3B0" : "rgba(90,50,30,.75)"; c.lineWidth = eclat ? 2 : 1; c.strokeRect(x0 + .5, y + .5, w - 1, h - 1);
}
/** le présentoir d'argent (le pied de la pièce montée), à la hauteur ty */
function pmPresentoir(c, M, ty) {
  c.fillStyle = "#AEB4BE"; c.fillRect(M.X0 - M.TABLE / 2 - 8, ty, M.TABLE + 16, 7); c.fillStyle = "#EEF1F5"; c.fillRect(M.X0 - M.TABLE / 2 - 8, ty, M.TABLE + 16, 2);
  c.fillStyle = "#8E95A0"; c.fillRect(M.X0 - 5, ty + 7, 10, 26); c.fillStyle = "#AEB4BE"; c.beginPath(); c.ellipse(M.X0, ty + 34, 30, 5, 0, 0, 7); c.fill();
}
/** la barre de cuivre où glissent les rubans */
function pmRail(c, G) { c.fillStyle = "#B8732E"; c.fillRect(0, PJC.RAIL - 1, G.W, 3); c.fillStyle = "#E3A060"; c.fillRect(0, PJC.RAIL - 1, G.W, 1); }
pjHabiller("piecemontee", "cartes", {
  regles: ["🎂 Touche l'écran pour lâcher l'étage qui se balance : il tombe tout droit sur ta pièce montée.",
    "✂️ Ce qui dépasse est coupé et tombe. Bien au milieu (★) : l'étage reprend toute sa largeur. Étage à côté = −1 ❤️",
    "💨 Ça accélère, les étages rapetissent, puis la hotte souffle l'étage vers la flèche : vise un peu à l'opposé.",
    "👨‍🍳 Tous les 10 étages, l'étage du chef tourne : de face et au milieu = 3 étages ; de profil, il est étroit."],
  skin: { fond: pmFond, carte: pmEtage, table: pmPresentoir, rail: pmRail,
    txt: { ruban: "rgba(255,240,220,.8)", feuilles: "rgba(255,255,255,.45)", couronne: "👨‍🍳",
      get aide1() { return pjOrdi() ? ["Clique pour lâcher l'étage :", "il tombe tout droit sur la pièce montée"] : ["Touche l'écran pour lâcher l'étage :", "il tombe tout droit sur la pièce montée"]; },   // 💻 (10/12/2026) mots de la souris sur ordinateur
      aide2: ["Ce qui dépasse est coupé et tombe :", "bien au milieu (★), l'étage reprend sa largeur"],
      reine: ["👨‍🍳 L'étage du chef tourne sur lui-même :", "de face = 3 étages ; de profil, il est étroit"], vent: ["💨 La hotte souffle l'étage vers la flèche :", "vise un peu à l'opposé"] } },
  evenement(G, ev) {
    const V = G.V, FH = PJC.FH, yTop = PJC.TABLE_Y - (G.E.n) * FH + V.cam;
    if (ev.k === "lache") pjSon("lancer");
    else if (ev.k === "pose") { V.etages.push({ a: ev.a, b: ev.b, reine: ev.reine, parfait: ev.parfait, h: G.horloge });
      if (!ev.parfait) { if (ev.ca < ev.a) cartesDebris(G, ev.ca, ev.a, yTop, ev.reine, -60); if (ev.cb > ev.b) cartesDebris(G, ev.b, ev.cb, yTop, ev.reine, 60); }
      V.msg = ev.parfait ? { txt: ev.reine ? "👨‍🍳 ★ ÉTAGE DU CHEF · +3 étages" : "★ PARFAIT : toute sa largeur", col: "#FFE27A", h: G.horloge } : { txt: "✓ +1 étage", col: "#BFE6FF", h: G.horloge };
      if (ev.parfait) { pjSon("parfait"); if (ev.reine) pjSon("ralenti", .08); } else pjSon("touche"); }
    else if (ev.k === "tombe") { cartesDebris(G, ev.ca, ev.cb, yTop - FH, ev.reine, ev.ca + ev.cb > 320 ? 50 : -50); V.flash = .35; V.msg = { txt: "✗ À côté de la pièce montée : −1 ❤️", col: "#FFB27A", h: G.horloge }; pjSon("rate"); pjSon("boum", .05); pjVibrer(ev.vies === 1 ? [60, 40, 120] : 40); }
  },
  bilan(G) { const E = G.E, pl = n => n > 1 ? "s" : ""; return "🎂 " + E.n + " étage" + pl(E.n) + " posé" + pl(E.n) + " · ★ " + E.parfaits + " parfait" + pl(E.parfaits) + " · 👨‍🍳 " + E.royales + " du chef" + (E.royales ? " (+" + 2 * E.royales + " étages)" : ""); }
});
