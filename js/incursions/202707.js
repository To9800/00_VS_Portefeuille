/* 🌀 Incursion de juillet 2027 (🍳 le coup de feu, le Petit Chef) : le sourire du chat du Pays des merveilles (l'univers de mars) flotte dans le ciel de Paris,
   derrière la fenêtre de la cuisine, et s'efface comme il est venu ; une tasse de thé vole à côté. DÉCOR SEULEMENT : dans le ciel, au-dessus du passe
   (jamais sur les tickets, les bacs ni les plats). Chargé par js/42-incursions.js, seulement à partir du 22 juillet (ou dans l'aperçu de l'admin). */
"use strict";
(function () {
  const M = 202707, SW = 96, SH = 70, TOUR = 12;
  /** le chat : seulement ses yeux et son grand sourire (et l'ombre rayée de sa tête, à peine visible) */
  function sourire(k) {
    return incToile(SW, SH, k, g => {
      g.save(); g.beginPath(); g.ellipse(48, 36, 44, 32, 0, 0, 6.283); g.clip();
      g.fillStyle = "rgba(170,90,190,.28)"; g.fillRect(0, 0, SW, SH); g.fillStyle = "rgba(255,150,210,.22)"; for (let i = -2; i < 9; i++) { g.beginPath(); g.moveTo(i * 13, 0); g.lineTo(i * 13 + 6, 0); g.lineTo(i * 13 + 22, SH); g.lineTo(i * 13 + 16, SH); g.closePath(); g.fill(); }
      g.restore();
      g.fillStyle = "rgba(170,90,190,.3)"; for (const sg of [-1, 1]) { g.beginPath(); g.moveTo(48 + sg * 38, 18); g.lineTo(48 + sg * 30, 0); g.lineTo(48 + sg * 20, 10); g.closePath(); g.fill(); }   // les oreilles
      for (const sg of [-1, 1]) { g.fillStyle = "#D8F25A"; g.beginPath(); g.ellipse(48 + sg * 16, 26, 8, 6, 0, 0, 6.283); g.fill(); g.fillStyle = "#1A0E22"; g.beginPath(); g.ellipse(48 + sg * 16, 26, 1.8, 5, 0, 0, 6.283); g.fill(); }
      // le grand sourire : un croissant de dents blanches
      g.fillStyle = "#FFFFFF"; g.strokeStyle = "#3A1A40"; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(14, 40); g.quadraticCurveTo(48, 68, 82, 40); g.quadraticCurveTo(48, 54, 14, 40); g.closePath(); g.fill(); g.stroke();
      g.lineWidth = 1; g.beginPath(); for (let i = 1; i < 9; i++) { const x = 14 + i * 7.6, y1 = 40 + Math.sin(i / 9 * Math.PI) * 9.5, y2 = 40 + Math.sin(i / 9 * Math.PI) * 18; g.moveTo(x, y1); g.lineTo(x, y2); } g.stroke();
    });
  }
  /** une tasse de thé qui vole (soucoupe, anse, petite fumée) */
  function tasse(k) {
    return incToile(34, 30, k, g => {
      g.strokeStyle = "#3A1A40"; g.lineWidth = 1.2; g.fillStyle = "#F6F0FF";
      g.beginPath(); g.ellipse(17, 25, 14, 3.5, 0, 0, 6.283); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(7, 12); g.lineTo(27, 12); g.quadraticCurveTo(26, 24, 17, 24); g.quadraticCurveTo(8, 24, 7, 12); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.arc(28, 16, 3.5, -1.2, 1.4); g.stroke();
      g.fillStyle = "#E0507A"; g.fillRect(10, 15, 14, 2.5);
      g.strokeStyle = "rgba(255,255,255,.6)"; g.beginPath(); g.moveTo(15, 9); g.quadraticCurveTo(12, 5, 16, 2); g.moveTo(20, 9); g.quadraticCurveTo(23, 5, 19, 1); g.stroke();
    });
  }
  INCURSIONS[M] = {
    phrase: "le sourire du chat du Pays des merveilles flotte sur Paris.",
    notif: "Une faille s'est ouverte : un sourire de chat flotte sur Paris !",   // 🌀 le message du 22 (Théo, 17/12/2026 : « le texte, le modifier pour qu'il soit bien ») : dire tout de suite qu'une faille s'est ouverte et ce qu'on y voit, sans nommer un autre univers
    /** g : la toile du jeu ; ts : le temps qui passe (secondes). Le repère du terrain (360 × 640, la barre du passe à y = 4) est posé ici */
    dessiner(g, J, ts) {
      g.setTransform(J.dpr * J.s, 0, 0, J.dpr * J.s, J.dpr * J.ox, J.dpr * J.oy);
      incSprite(J, "sourire", J.dpr * J.s, sourire);   // dès l'écran d'entrée (aucun à-coup en jeu)
      const u = ts % TOUR, a = J.reduit ? .9 : u < 1.5 ? u / 1.5 : u < 8.5 ? 1 : u < 10 ? (10 - u) / 1.5 : 0;
      if (a > 0) { const f = J.reduit ? 0 : Math.sin(ts * .8) * 2; g.globalAlpha = a; g.drawImage(incSprite(J, "sourire", J.dpr * J.s, sourire), 10, -68 + f, SW * .78, SH * .78); g.globalAlpha = 1; }
      const tx = J.reduit ? 104 : 98 + Math.sin(ts * .5) * 8, ty = J.reduit ? -18 : -18 + Math.sin(ts * 1.1) * 3;
      g.save(); g.translate(tx, ty); if (!J.reduit) g.rotate(Math.sin(ts * .7) * .25); g.drawImage(incSprite(J, "tasse", J.dpr * J.s, tasse), -13, -12, 26, 23); g.restore();
      g.setTransform(J.dpr, 0, 0, J.dpr, 0, 0);
    }
  };
})();
