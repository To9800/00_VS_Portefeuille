/* Versus · ⚔️ LE SABRE LANCÉ (petit jeu de juin 2027, du 16 à la fin du mois · univers « Les Étoiles », juin = le mois du Côté obscur) · base commune : js/23-pj.js
   🎭 Un HABILLAGE de « L'embuscade » (js/pj/embuscade.js, chargé avant ce fichier) : même moteur, mêmes gestes, même rythme ; seuls le décor,
   les mots et les dessins changent (pjHabiller). Sur une lune rocheuse, un rebelle lance son sabre laser sur les chasseurs de l'Empire qui
   traversent le ciel ; en plein cœur, la Force ralentit le temps ; plus tard, le Côté obscur dévie le sabre (la flèche du haut).
   Les chasseurs sont dessinés DANS la zone de touche du moteur (le test outils-tests/embuscade-touche.js le vérifie avec ces dessins-ci).
   Le serveur rejoue la partie avec le moteur de l'embuscade (app_scripts/versus/PJ_Embuscade.js, VS_PJ.sabrelance) ; classement à part (202706-1). */
"use strict";

/* ---------- 🎨 le décor : l'espace (nébuleuse rouge du Côté obscur), la station de combat, un croiseur, la lune rocheuse ---------- */
function sabreFondImage(G) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), o = document.createElement("canvas"); o.width = G.W * dpr; o.height = G.H * dpr;
  const c = o.getContext("2d"); c.scale(dpr, dpr);
  const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#05060F"); g.addColorStop(.5, "#141032"); g.addColorStop(.74, "#2A1430"); g.addColorStop(1, "#1A0E1C");
  c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
  const neb = c.createRadialGradient(70, 210, 10, 70, 210, 150); neb.addColorStop(0, "rgba(200,40,60,.32)"); neb.addColorStop(1, "rgba(200,40,60,0)"); c.fillStyle = neb; c.fillRect(0, 60, 320, 300);   // la nébuleuse du Côté obscur
  const r = pjAlea_("étoiles·sabre"); c.fillStyle = "#F2F4FF"; for (let i = 0; i < 70; i++) { c.globalAlpha = .2 + r() * .6; const s = r() < .1 ? 1.8 : 1.1; c.fillRect(r() * G.W, r() * 300, s, s); } c.globalAlpha = 1;
  // la station de combat (une lune grise, sa tranchée, sa coupole)
  c.fillStyle = "#4A4E5A"; c.beginPath(); c.arc(258, 92, 30, 0, 7); c.fill();
  c.fillStyle = "#2E313A"; c.fillRect(228, 90, 60, 3); c.beginPath(); c.arc(247, 80, 8, 0, 7); c.fill(); c.fillStyle = "#3C404A"; c.beginPath(); c.arc(247, 80, 4, 0, 7); c.fill();
  c.fillStyle = "rgba(10,10,20,.45)"; c.beginPath(); c.arc(270, 100, 30, 0, 7); c.fill();
  // le croiseur en triangle, au loin
  c.fillStyle = "#3A3E4A"; c.beginPath(); c.moveTo(30, 150); c.lineTo(112, 138); c.lineTo(112, 152); c.closePath(); c.fill(); c.fillStyle = "#2A2D36"; c.fillRect(94, 132, 10, 6);
  c.fillStyle = "#9AC8FF"; c.globalAlpha = .7; c.fillRect(111, 142, 2, 6); c.globalAlpha = 1;
  // la lune rocheuse : crêtes grises, puis le sol
  c.fillStyle = "#3A3446"; c.beginPath(); c.moveTo(0, 296); c.lineTo(40, 270); c.lineTo(78, 284); c.lineTo(122, 256); c.lineTo(166, 280); c.lineTo(214, 262); c.lineTo(262, 284); c.lineTo(320, 266); c.lineTo(320, 400); c.lineTo(0, 400); c.fill();
  c.fillStyle = "#57506A"; c.beginPath(); c.moveTo(0, 320); c.quadraticCurveTo(110, 300, 200, 318); c.quadraticCurveTo(270, 332, 320, 312); c.lineTo(320, 400); c.lineTo(0, 400); c.fill();
  for (let i = 0; i < 14; i++) { c.fillStyle = "rgba(20,16,30,.35)"; c.beginPath(); c.ellipse(r() * 320, 330 + r() * 60, 6 + r() * 8, 2 + r() * 2, 0, 0, 7); c.fill(); }   // les cratères
  return o;
}
function sabreFond(G, c) { const V = G.V; if (!V.fondS) V.fondS = sabreFondImage(G); c.drawImage(V.fondS, 0, 0, G.W, G.H); }
/** un chasseur de l'Empire vu de face (|-o-| : deux ailes en hexagone, une cabine ronde) ; dir = 1 vers la droite (il penche dans son sens).
    Tout le dessin tient dans la zone de touche du moteur (ZONE : 21 devant, 31 derrière, 21 dessus, 13 dessous). */
function sabreTie(c, x, y, dir, h, ralenti) {
  c.save(); c.translate(x, y); c.scale(dir, 1);
  c.fillStyle = "#4A505C"; c.fillRect(-15, -2.5, 30, 5);                                                         // les bras
  [-15.5, 15.5].forEach(w => { c.fillStyle = "#3A404B"; c.beginPath(); c.moveTo(w - 4.5, -15); c.lineTo(w, -20); c.lineTo(w + 4.5, -15); c.lineTo(w + 4.5, 9); c.lineTo(w, 12); c.lineTo(w - 4.5, 9); c.closePath(); c.fill();   // les ailes (larges, bordées de clair : elles se voient sur le ciel noir)
    c.strokeStyle = "#A9B1BE"; c.lineWidth = 1; c.stroke(); c.fillStyle = "#7C8592"; c.fillRect(w - .7, -16, 1.4, 26); });
  c.fillStyle = "#A3AAB6"; c.beginPath(); c.arc(0, 0, 8.5, 0, 7); c.fill();                                     // la cabine
  c.fillStyle = "#1A1F28"; c.beginPath(); c.arc(1.5, 0, 4.4, 0, 7); c.fill();
  c.fillStyle = "#3A3F48"; c.fillRect(-2, -1, 7, 2); c.fillRect(1, -4, 1, 8);                                   // la vitre en croisillons
  c.fillStyle = "#FF6A4A"; c.globalAlpha = ralenti ? .5 : .85; c.fillRect(-8, -1, 2, 2); c.globalAlpha = 1;       // le moteur, derrière
  c.restore();
}
/** le sabre laser en vol (lame bleue, poignée argent) : il tourne sur lui-même */
function sabreLame(c, x, y, a) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.strokeStyle = "rgba(90,170,255,.45)"; c.lineWidth = 6; c.beginPath(); c.moveTo(-4, 0); c.lineTo(10, 0); c.stroke();   // la lueur
  c.strokeStyle = "#DDF1FF"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-4, 0); c.lineTo(11, 0); c.stroke();             // la lame
  c.fillStyle = "#B9C0CA"; c.fillRect(-11, -2, 7, 4); c.fillStyle = "#2B2F36"; c.fillRect(-9, -2, 1.5, 4);               // la poignée
  c.restore();
}
/** le rebelle derrière son rocher (combinaison orange, casque à la couleur du pilote), le bras tendu qui lance */
function sabreRebelle(G, c) {
  const x = 160, y = 360, V = G.V, k = V.bras > 0 ? V.bras / .18 : 0;
  c.fillStyle = "#2E2838"; c.beginPath(); c.moveTo(116, 400); c.lineTo(126, 372); c.lineTo(150, 362); c.lineTo(196, 366); c.lineTo(208, 400); c.fill();   // le rocher
  c.fillStyle = "#D9772E"; avRond(c, x - 10, y - 14, 20, 26, 8); c.fill();
  c.fillStyle = "#F2E6D0"; c.fillRect(x - 4, y - 12, 8, 10);                                                    // le gilet
  c.fillStyle = G.couleur; c.beginPath(); c.arc(x, y - 21, 9, 0, 7); c.fill(); c.fillStyle = "#F0E8DA"; c.fillRect(x - 9, y - 21, 18, 2.4);   // le casque
  c.fillStyle = "#2A2230"; c.beginPath(); c.arc(x, y - 18, 4.2, 0, 7); c.fill();
  c.save(); c.translate(x + 8, y - 12); c.rotate(-.6 - k * 1.2); c.fillStyle = "#D9772E"; c.fillRect(0, -2.5, 16, 5); c.restore();   // le bras qui lance
}
function sabreEclats(G, x, y, col, n) { if (reduit) return; for (let i = 0; i < n; i++) G.V.ecl.push({ x, y, vx: (Math.random() - .5) * 240, vy: -40 - Math.random() * 140, v: .5 + Math.random() * .4, col }); }
pjHabiller("sabrelance", "embuscade", {
  regles: ["⚔️ Touche un chasseur de l'Empire : ton sabre laser y vole. S'il le touche, même en chemin, le chasseur explose.",
    "🎯 Ils accélèrent vite : touche un peu devant eux. En plein cœur : 2 points, et la Force ralentit le temps.",
    "🌑 Plus tard, le Côté obscur dévie ton sabre : vise contre la flèche du haut.",
    "✗ Sabre perdu ou chasseur échappé : un sabre se barre en haut à gauche. 3 barrés d'affilée = une vie."],
  skin: { fond: sabreFond, cible: sabreTie, couteau: sabreLame, tireur: sabreRebelle,
    txt: { grains: "rgba(200,215,255,.4)", trainee: "rgba(255,120,90,.55)", fumee: "rgba(255,150,70,.45)", ralenti: "⏳ LA FORCE", voile: "rgba(120,170,255,.12)",
      aide: ["⚔️ Touche un chasseur", "ton sabre y vole aussitôt"], vite: ["⚡ Ils accélèrent !", "touche un peu devant eux, dans leur sens"],
      vent: ["🌑 Le Côté obscur dévie ton sabre :", "vise à l'opposé de la flèche (en haut)"], ventIco: "🌑" } },
  evenement(G, ev) {
    const V = G.V;
    if (ev.k === "tir") { V.bras = .18; pjSon("lancer"); }
    else if (ev.k === "abattu" || ev.k === "coeur") { const c = ev.k === "coeur"; V.msg = { txt: c ? "★ EN PLEIN CŒUR +2" : "✓ +1", col: c ? "#FFD36E" : "#BFE6FF", x: avBorne(ev.x, 95, 225), y: avBorne(ev.y, 125, 290), h: G.horloge };
      sabreEclats(G, ev.x, ev.y, c ? "#FFD36E" : "#FF8A5A", c ? 18 : 10); pjSon("touche"); pjSon("boum", .05); if (c) pjSon("ralenti", .1); }
    else if (ev.k === "perdu" || ev.k === "fuite") { V.msg = { txt: ev.k === "fuite" ? "✗ ÉCHAPPÉ" : "✗ MANQUÉ", col: "#FFB27A", x: avBorne(ev.x, 95, 225), y: avBorne(ev.y, 125, 290), h: G.horloge }; pjSon("rate"); }
    else if (ev.k === "vie") { V.flash = .35; pjSon("boum"); pjVibrer(ev.vies === 1 ? [60, 40, 120] : 40); }
  },
  bilan(G) { const E = G.E, pl = E.abattus > 1 ? "s" : ""; return "⚔️ " + E.abattus + " chasseur" + pl + " abattu" + pl + " · ★ " + E.coeurs + " en plein cœur"; }
});
