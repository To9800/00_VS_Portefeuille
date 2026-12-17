/* 🌀 Incursion de novembre 2027 (🪝 le grappin, le Mur des titans) : au-delà du Mur, une tour noire de la Terre de l'Anneau (l'univers d'avril)
   s'est dressée, son œil de feu allumé. DÉCOR SEULEMENT : très loin, derrière le Mur (qui cache son pied) et derrière les toits, les anneaux et le coursier.
   Chargé par js/42-incursions.js, seulement à partir du 22 novembre (ou dans l'aperçu de l'admin). */
"use strict";
(function () {
  const M = 202711, TW = 70, TH = 230;
  /** la tour noire et ses deux cornes (l'Œil est dessiné à part : il vit) */
  function tour(k) {
    return incToile(TW, TH, k, g => {
      const cx = TW / 2, gr = g.createLinearGradient(0, 0, TW, 0); gr.addColorStop(0, "#1A1214"); gr.addColorStop(.6, "#2E2226"); gr.addColorStop(1, "#140C0E");
      g.fillStyle = gr; g.beginPath(); g.moveTo(cx - 26, TH); g.lineTo(cx - 14, 46); g.lineTo(cx - 24, 8); g.lineTo(cx - 9, 30); g.lineTo(cx, 22); g.lineTo(cx + 9, 30); g.lineTo(cx + 24, 8); g.lineTo(cx + 14, 46); g.lineTo(cx + 26, TH); g.closePath(); g.fill();
      g.strokeStyle = "rgba(255,120,60,.35)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx + 14, 46); g.lineTo(cx + 26, TH); g.stroke();
      g.fillStyle = "rgba(255,150,70,.5)"; for (let i = 0; i < 5; i++) g.fillRect(cx - 3 + (i % 2) * 4, 70 + i * 26, 2, 4);   // des meurtrières allumées
    });
  }
  /** l'Œil de feu et son halo (dessinés une fois) */
  function oeil(k) {
    return incToile(64, 44, k, g => {
      const h = g.createRadialGradient(32, 22, 2, 32, 22, 30); h.addColorStop(0, "rgba(255,170,70,.8)"); h.addColorStop(1, "rgba(255,90,20,0)"); g.fillStyle = h; g.fillRect(0, 0, 64, 44);
      g.fillStyle = "#FF7A22"; g.beginPath(); g.ellipse(32, 22, 15, 7.5, 0, 0, 6.283); g.fill();
      g.fillStyle = "#FFD27A"; g.beginPath(); g.ellipse(32, 22, 9, 4, 0, 0, 6.283); g.fill();
      g.fillStyle = "#1A0502"; g.beginPath(); g.ellipse(32, 22, 1.8, 6, 0, 0, 6.283); g.fill();
    });
  }
  INCURSIONS[M] = {
    phrase: "au-delà du Mur, une tour noire et son œil de feu veillent.",
    notif: "Une faille s'est ouverte : une tour noire et son œil de feu veillent !",   // 🌀 le message du 22 (Théo, 17/12/2026 : « le texte, le modifier pour qu'il soit bien ») : dire tout de suite qu'une faille s'est ouverte et ce qu'on y voit, sans nommer un autre univers
    /** g : la toile du jeu, en pixels d'écran ; yL : le haut de la bande lointaine (le haut du Mur est à yL + 120·s) ; ts : le temps qui passe.
        Très loin : elle reste à sa place, comme le soleil (le Mur, devant, cache son pied) */
    dessiner(g, J, yL, ts) {
      const s = J.s * 1.2, w = TW * s, h = TH * s, x = J.W * .19, ty = yL + 120 * J.s - h + 80 * s;
      g.drawImage(incSprite(J, "tour", J.dpr * s, tour), x - w / 2, ty, w, h);
      const p = J.reduit ? 1 : .85 + .15 * Math.sin(ts * 2.3); g.globalAlpha = p; g.drawImage(incSprite(J, "oeil", J.dpr * s, oeil), x - 32 * s, ty + 5.6 * s, 64 * s, 44 * s); g.globalAlpha = 1;
    }
  };
})();
