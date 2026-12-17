/* 🌀 Incursion d'octobre 2027 (🍬 la chaîne à bonbons, la Chocolaterie) : le Monde à l'envers (l'univers d'août) s'infiltre dans l'atelier :
   des lianes noires s'enroulent autour des sucres d'orge, des spores flottent le long des murs, une guirlande d'ampoules clignote toute seule.
   DÉCOR SEULEMENT : sur les murs et les bords (jamais sur les tubes, les aiguillages, les bonbons ni les boîtes).
   Chargé par js/42-incursions.js, seulement à partir du 22 octobre (ou dans l'aperçu de l'admin). */
"use strict";
(function () {
  const M = 202710, COUL = ["#FF4A4A", "#FFD23A", "#4AD0FF", "#7CFF6A", "#FF7AD8"];
  /* les ampoules de la guirlande : deux bouts, de part et d'autre de la machine, au-dessus des vitrines */
  const AMP = []; for (const [a, b] of [[2, 94], [266, 358]]) for (let i = 0; i <= 6; i++) { const u = i / 6, x = a + (b - a) * u; AMP.push([x, 2 + Math.sin(u * Math.PI) * 9]); }
  /** les lianes du Monde à l'envers autour des deux sucres d'orge (dessinées une fois) */
  function lianes(k) {
    return incToile(360, 400, k, g => {
      g.lineCap = "round";
      for (const [cx, sg] of [[16, 1], [344, -1]]) {
        g.strokeStyle = "#140A12"; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - sg * 10, 400);
        for (let y = 400; y >= 40; y -= 8) g.lineTo(cx + Math.sin(y / 22) * 11, y); g.stroke();
        g.strokeStyle = "rgba(160,40,60,.55)"; g.lineWidth = 1.4; g.stroke();
        g.strokeStyle = "#140A12"; g.lineWidth = 2.2;
        for (let i = 0; i < 9; i++) { const y = 360 - i * 38, x = cx + Math.sin(y / 22) * 11, d = (i % 2 ? 1 : -1) * sg; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d * 14, y - 10, x + d * 8, y - 22); g.arc(x + d * 5, y - 22, 3, 0, Math.PI * 1.5, d < 0); g.stroke(); }
        g.fillStyle = "rgba(255,90,90,.6)"; for (let i = 0; i < 6; i++) { const y = 340 - i * 55, x = cx + Math.sin(y / 22) * 11 + sg * 6; g.beginPath(); g.arc(x, y, 1.8, 0, 6.283); g.fill(); }
      }
    });
  }
  INCURSIONS[M] = {
    phrase: "le Monde à l'envers grimpe aux sucres d'orge ; une guirlande clignote seule.",
    notif: "Une faille s'est ouverte : des lianes noires montent aux sucres d'orge !",   // 🌀 le message du 22 (Théo, 17/12/2026 : « le texte, le modifier pour qu'il soit bien ») : dire tout de suite qu'une faille s'est ouverte et ce qu'on y voit, sans nommer un autre univers
    /** g : la toile du jeu (repère du terrain 360 × 640, déjà posé) ; ts : le temps qui passe (secondes) */
    dessiner(g, J, ts) {
      g.drawImage(incSprite(J, "lianes", J.dpr * J.s, lianes), 0, 170, 360, 400);
      // des spores qui montent doucement, le long des murs seulement
      if (!J.reduit) { g.fillStyle = "rgba(230,220,235,.55)"; for (let i = 0; i < 10; i++) { const bord = i % 2 ? 328 : 4, x = bord + ((i * 37) % 28) + Math.sin(ts * .8 + i) * 4, y = 560 - ((ts * (9 + i % 4 * 3) + i * 61) % 380); g.fillRect(x, y, 2.2, 2.2); } }
      // la guirlande : le fil, puis les ampoules qui s'allument une à une (toutes allumées avec « animations réduites »)
      g.strokeStyle = "#1A1218"; g.lineWidth = 1.4; g.beginPath();
      for (let i = 0; i < AMP.length; i++) { const [x, y] = AMP[i]; if (i % 7 === 0) g.moveTo(x, y - 4); else g.lineTo(x, y - 4); } g.stroke();
      const n = Math.floor(ts * 6) % (AMP.length + 4);
      for (let i = 0; i < AMP.length; i++) { const [x, y] = AMP[i], on = J.reduit || i === n || i === n - 1 || (Math.floor(ts * 1.3 + i * 7.3) % 5 === 0), c = COUL[i % COUL.length];
        if (on) { g.globalAlpha = .38; g.fillStyle = c; g.beginPath(); g.arc(x, y + 2, 9, 0, 6.283); g.fill(); g.globalAlpha = 1; }
        g.fillStyle = "#1A1218"; g.fillRect(x - 1.6, y - 4, 3.2, 3);
        g.fillStyle = on ? c : "#4A3A40"; g.beginPath(); g.ellipse(x, y + 2, 3.6, 5, 0, 0, 6.283); g.fill(); }
    }
  };
})();
