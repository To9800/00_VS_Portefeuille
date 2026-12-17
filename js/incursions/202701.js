/* 🌀 Incursion de janvier 2027 (🪱 le ver des sables, Mer de dunes) : une épave de vaisseau tombée d'une galaxie lointaine (l'univers de juin),
   à moitié enfouie au bord du désert. DÉCOR SEULEMENT : dessinée sous tout le reste (rochers, proies, ver), au bord de l'écran, jamais un obstacle.
   Chargé par js/42-incursions.js, seulement à partir du 22 janvier (ou dans l'aperçu de l'admin). */
"use strict";
(function () {
  const M = 202701, W = 390, H = 640, EW = 190, EH = 136;
  /* les épaves le long du parcours : [distance, côté (-1 gauche, 1 droite)] ; la 1re se voit dès l'écran d'entrée */
  const OU = [[560, -1], [4300, 1], [8900, -1], [13600, 1], [18700, -1], [24300, 1], [29200, -1]];
  /** l'épave vue du dessus, nez vers la droite (dessinée une fois) */
  function epave(k) {
    return incToile(EW, EH, k, g => {
      // son ombre sur le sable
      g.fillStyle = "rgba(120,72,36,.30)"; g.beginPath(); g.moveTo(26, 52); g.lineTo(176, 74); g.lineTo(26, 110); g.closePath(); g.fill();
      // la coque : un coin de métal gris, nez à droite
      const c = g.createLinearGradient(0, 34, 0, 104); c.addColorStop(0, "#C9CDD4"); c.addColorStop(.5, "#8E939E"); c.addColorStop(1, "#555A66");
      g.fillStyle = c; g.beginPath(); g.moveTo(18, 34); g.lineTo(150, 60); g.lineTo(172, 68); g.lineTo(150, 76); g.lineTo(18, 104); g.lineTo(8, 69); g.closePath(); g.fill();
      g.strokeStyle = "#3C404A"; g.lineWidth = 2; g.stroke();
      // les plaques et l'arête du milieu
      g.strokeStyle = "rgba(40,44,54,.55)"; g.lineWidth = 1.2; g.beginPath();
      for (const x of [44, 70, 96, 122]) { const d = (x - 8) / 164 * 34; g.moveTo(x, 34 + d * .8 + 2); g.lineTo(x, 104 - d * .8 - 2); }
      g.moveTo(14, 69); g.lineTo(166, 68); g.stroke();
      // la passerelle (bloc surélevé) et ses hublots
      g.fillStyle = "#6A707C"; g.fillRect(30, 56, 40, 26); g.strokeStyle = "#2E323B"; g.lineWidth = 1.5; g.strokeRect(30, 56, 40, 26);
      g.fillStyle = "#A9E4FF"; for (let i = 0; i < 4; i++) g.fillRect(35 + i * 9, 62, 5, 3);
      // la bande rouge de l'escadrille et l'aile arrachée
      g.fillStyle = "#B4322C"; g.beginPath(); g.moveTo(80, 50); g.lineTo(140, 61); g.lineTo(140, 64); g.lineTo(80, 55); g.closePath(); g.fill();
      g.fillStyle = "#7A7F8A"; g.beginPath(); g.moveTo(60, 100); g.lineTo(84, 98); g.lineTo(72, 128); g.lineTo(58, 124); g.closePath(); g.fill(); g.strokeStyle = "#3C404A"; g.lineWidth = 1.5; g.stroke();
      g.strokeStyle = "#2A2D33"; g.lineWidth = 1; g.beginPath(); g.moveTo(84, 98); g.lineTo(88, 103); g.lineTo(82, 106); g.stroke();
      // les réacteurs (éteints), à l'arrière
      for (const y of [52, 69, 86]) { g.fillStyle = "#2B2E36"; g.beginPath(); g.arc(12, y, 8, 0, 6.283); g.fill(); g.fillStyle = "#4B4F5A"; g.beginPath(); g.arc(12, y, 4, 0, 6.283); g.fill(); }
      // le sable qui recouvre l'arrière : l'épave est à moitié enfouie
      const s1 = g.createRadialGradient(18, 76, 6, 18, 76, 62); s1.addColorStop(0, "rgba(221,174,110,1)"); s1.addColorStop(.62, "rgba(221,174,110,.96)"); s1.addColorStop(1, "rgba(221,174,110,0)");
      g.fillStyle = s1; g.beginPath(); g.ellipse(18, 76, 62, 70, 0, 0, 6.283); g.fill();
      const s2 = g.createRadialGradient(112, 108, 4, 112, 108, 40); s2.addColorStop(0, "rgba(226,182,118,1)"); s2.addColorStop(.6, "rgba(226,182,118,.9)"); s2.addColorStop(1, "rgba(226,182,118,0)");
      g.fillStyle = s2; g.beginPath(); g.ellipse(112, 112, 46, 30, 0, 0, 6.283); g.fill();
      g.strokeStyle = "rgba(255,236,196,.6)"; g.lineWidth = 1.3; g.beginPath();
      for (const [x0, y0] of [[4, 40], [10, 100], [36, 118], [96, 124]]) { g.moveTo(x0, y0); for (let x = 0; x <= 44; x += 4) g.lineTo(x0 + x, y0 + Math.sin(x / 9) * 2.5); } g.stroke();
    });
  }
  INCURSIONS[M] = {
    phrase: "une épave de vaisseau d'une galaxie lointaine dort au bord des dunes.",
    notif: "Une faille s'est ouverte : une épave de vaisseau dort sur les dunes !",   // 🌀 le message du 22 (Théo, 17/12/2026 : « le texte, le modifier pour qu'il soit bien ») : dire tout de suite qu'une faille s'est ouverte et ce qu'on y voit, sans nommer un autre univers
    /** g : la toile du jeu (repère du désert 390 × 640, déjà posé) ; dist : la distance parcourue ; Y : distance → hauteur à l'écran */
    dessiner(g, J, dist, Y) {
      let sp = null;
      for (const [s, cote] of OU) { const y = Y(s); if (y < -EH || y > H + EH) continue;
        sp = sp || incSprite(J, "epave", J.k, epave);
        g.save(); g.translate(cote < 0 ? 58 : W - 58, y); g.rotate(cote < 0 ? -.35 : .35); if (cote > 0) g.scale(-1, 1); g.scale(1.3, 1.3);
        g.drawImage(sp, -EW * .62, -EH / 2, EW, EH);
        // un voyant qui clignote encore au bout du nez (fixe avec « animations réduites »)
        const a = J.reduit ? .8 : .35 + .65 * Math.max(0, Math.sin(J.t * 3 + s));
        g.globalAlpha = a; g.fillStyle = "#FF4A3A"; g.fillRect(164 - EW * .62 - 2, 66 - EH / 2 - 2, 4, 4); g.globalAlpha = 1;
        g.restore(); }
    }
  };
})();
