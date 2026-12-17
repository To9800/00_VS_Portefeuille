/* 🌀 Incursion de septembre 2027 (⛵ la traversée, l'Odyssée) : un ver de la Mer de dunes (l'univers de janvier) a creusé jusqu'aux îles :
   il sort la tête sur leurs plages. DÉCOR SEULEMENT : posé sur les îles (qui sont déjà la côte à éviter), jamais sur l'eau libre ; il ne bouge pas
   la galère et ne touche rien. Chargé par js/42-incursions.js, seulement à partir du 22 septembre (ou dans l'aperçu de l'admin). */
"use strict";
(function () {
  const M = 202709, VW = 92, VH = 74;
  /** le ver vu du dessus (comme dans le jeu de janvier) : la bosse de sable soulevé, les anneaux du dos, la gueule ronde aux dents claires (vers la gauche) */
  function ver(k) {
    return incToile(VW, VH, k, g => {
      const cy = VH / 2, sab = g.createRadialGradient(56, cy, 6, 56, cy, 42); sab.addColorStop(0, "rgba(255,226,170,.95)"); sab.addColorStop(.6, "rgba(221,174,110,.85)"); sab.addColorStop(1, "rgba(200,150,90,0)");
      g.fillStyle = sab; g.beginPath(); g.ellipse(52, cy, 42, 34, 0, 0, 6.283); g.fill();
      for (let i = 0; i < 4; i++) { const x = 80 - i * 13, r = 10 + i * 1.6; g.fillStyle = i % 2 ? "#7A4836" : "#8F5A40"; g.beginPath(); g.arc(x, cy, r, 0, 6.283); g.fill();
        g.strokeStyle = "rgba(60,30,25,.55)"; g.lineWidth = 1.6; g.beginPath(); g.arc(x, cy, r * .88, Math.PI - 1.2, Math.PI + 1.2); g.stroke(); }
      const hx = 30; g.fillStyle = "#5A2C22"; g.beginPath(); g.arc(hx, cy, 17, 0, 6.283); g.fill(); g.fillStyle = "#1E0C0E"; g.beginPath(); g.arc(hx - 2, cy, 11.5, 0, 6.283); g.fill();
      g.fillStyle = "#F7E6CC"; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.moveTo(hx - 2 + Math.cos(a) * 11.5, cy + Math.sin(a) * 11.5); g.lineTo(hx - 2 + Math.cos(a + .2) * 7, cy + Math.sin(a + .2) * 7); g.lineTo(hx - 2 + Math.cos(a + .5) * 11.5, cy + Math.sin(a + .5) * 11.5); g.fill(); }
      g.fillStyle = "rgba(255,240,210,.85)"; for (let i = 0; i < 7; i++) { const a = Math.PI - .9 + i * .3; g.beginPath(); g.arc(hx + Math.cos(a) * 26, cy + Math.sin(a) * 28, 2 + (i % 3), 0, 6.283); g.fill(); }   // le sable qui gicle
    });
  }
  INCURSIONS[M] = {
    phrase: "un ver de la Mer de dunes sort la tête sur la plage des îles.",
    notif: "Une faille s'est ouverte : un ver géant sort du sable des îles !",   // 🌀 le message du 22 (Théo, 17/12/2026 : « le texte, le modifier pour qu'il soit bien ») : dire tout de suite qu'une faille s'est ouverte et ce qu'on y voit, sans nommer un autre univers
    /** une île vient d'être dessinée : (x, y) son centre, cote = 1 si l'île est à droite (sa plage regarde à gauche), n son numéro ; ts : le temps qui passe */
    ile(g, J, x, y, cote, n, ts) {
      const sp = incSprite(J, "ver", J.k, ver), q = J.reduit ? 1 : 1 + Math.sin(ts * 2.2 + n) * .05;
      g.save(); g.translate(x - cote * 100, y + (n % 2 ? 22 : -46)); if (cote < 0) g.scale(-1, 1); g.rotate(-.25); g.scale(q, q); g.drawImage(sp, -VW * .36, -VH / 2, VW, VH); g.restore();
    }
  };
})();
