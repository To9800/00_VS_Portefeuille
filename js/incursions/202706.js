/* 🌀 Incursion de juin 2027 (🚀 l'assaut du croiseur, les Étoiles) : l'ascenseur de verre de la Chocolaterie (l'univers d'octobre)
   dérive lentement entre les étoiles. DÉCOR SEULEMENT : sous le croiseur, les tirs et ton chasseur ; il ne touche rien et ne se touche pas.
   Chargé par js/42-incursions.js, seulement à partir du 22 juin (ou dans l'aperçu de l'admin). */
"use strict";
(function () {
  const M = 202706, AW = 58, AH = 74, TOUR = 48;
  /** l'ascenseur de verre : une cabine de verre bleuté, montants dorés, un tableau de boutons, une lueur rose à l'intérieur */
  function ascenseur(k) {
    return incToile(AW, AH, k, g => {
      const lu = g.createRadialGradient(29, 40, 2, 29, 40, 30); lu.addColorStop(0, "rgba(255,170,220,.45)"); lu.addColorStop(1, "rgba(255,170,220,0)"); g.fillStyle = lu; g.fillRect(0, 0, AW, AH);
      g.fillStyle = "rgba(170,225,255,.30)"; g.fillRect(8, 12, 42, 54);
      g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.moveTo(12, 16); g.lineTo(22, 16); g.lineTo(12, 40); g.closePath(); g.fill();   // un reflet sur la vitre
      g.strokeStyle = "#E3B04A"; g.lineWidth = 3; g.strokeRect(8, 12, 42, 54);
      g.lineWidth = 1.5; g.beginPath(); g.moveTo(29, 12); g.lineTo(29, 66); g.moveTo(8, 39); g.lineTo(50, 39); g.stroke();
      // le toit et son crochet, le plancher
      g.fillStyle = "#C98A2E"; g.beginPath(); g.moveTo(5, 12); g.lineTo(29, 3); g.lineTo(53, 12); g.closePath(); g.fill(); g.fillRect(5, 66, 48, 5);
      g.fillStyle = "#FFE39A"; g.beginPath(); g.arc(29, 4, 2.5, 0, 6.283); g.fill();
      // le tableau de boutons de toutes les couleurs
      const cs = ["#FF5FA2", "#2FCB92", "#FFD030", "#6E7BFF", "#FF7A3A", "#9A5530"]; for (let i = 0; i < 6; i++) { g.fillStyle = cs[i]; g.beginPath(); g.arc(37 + (i % 2) * 6, 46 + Math.floor(i / 2) * 6, 2, 0, 6.283); g.fill(); }
    });
  }
  INCURSIONS[M] = {
    phrase: "l'ascenseur de verre de la Chocolaterie dérive entre les étoiles.",
    notif: "Une faille s'est ouverte : un ascenseur de verre flotte là-haut !",   // 🌀 le message du 22 (Théo, 17/12/2026 : « le texte, le modifier pour qu'il soit bien ») : dire tout de suite qu'une faille s'est ouverte et ce qu'on y voit, sans nommer un autre univers
    /** g : la toile du jeu, en pixels d'écran ; ts : le temps qui passe (secondes) */
    dessiner(g, J, ts) {
      const s = J.s, u = J.reduit ? .35 : (ts % TOUR) / TOUR;
      // de bas à droite vers le haut à gauche, en douceur, sur tout le terrain (sous le croiseur)
      const x = J.ox + (340 - u * 360) * s, y = J.oy + (560 - u * 420 + Math.sin(u * 9) * 14) * s, a = J.reduit ? 0 : Math.sin(ts * .6) * .18;
      g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = .9; g.drawImage(incSprite(J, "asc", J.dpr, ascenseur), -AW * s * .5, -AH * s * .5, AW * s, AH * s); g.restore();
    }
  };
})();
