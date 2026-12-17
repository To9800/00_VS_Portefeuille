/* 🌀 Incursion d'août 2027 (🔦 la fuite, le Monde à l'envers) : des bougies du Château aux sortilèges (l'univers de février) flottent dans le ciel,
   au-dessus des toits de la ville. DÉCOR SEULEMENT : seulement dans le ciel, au-dessus des immeubles (jamais sur la rue, les piles ni les créatures ;
   ce ne sont pas des piles et elles n'éclairent pas la rue). Chargé par js/42-incursions.js, seulement à partir du 22 août (ou dans l'aperçu de l'admin). */
"use strict";
(function () {
  const M = 202708;
  /* [x, hauteur relative (0 = en haut du ciel visible, 1 = juste au-dessus des toits), phase] */
  const BOUGIES = [[26, .2, 0], [74, .7, 1.7], [128, .35, 3.1], [176, .85, .6], [226, .15, 2.4], [262, .6, 4.4], [316, .3, 5.2], [344, .8, 1.1]];
  /** une bougie (cire claire, coulures), sa flamme et son halo doré (dessinés une fois) */
  function bougie(k, envers) {
    return incToile(30, 46, k, g => {
      const h = g.createRadialGradient(15, 12, 1, 15, 12, 15); h.addColorStop(0, envers ? "rgba(255,120,120,.55)" : "rgba(255,214,120,.6)"); h.addColorStop(1, "rgba(255,200,110,0)"); g.fillStyle = h; g.fillRect(0, 0, 30, 30);
      g.fillStyle = envers ? "#E8C8C8" : "#F6EEDA"; g.fillRect(11, 18, 8, 26); g.fillStyle = envers ? "#C9A0A0" : "#D9CDB0"; g.fillRect(17, 18, 2, 26);
      g.beginPath(); g.arc(13, 24, 2, 0, 6.283); g.arc(16, 22, 1.6, 0, 6.283); g.fill();   // des coulures de cire
      g.fillStyle = envers ? "#FF8A7A" : "#FFC24A"; g.beginPath(); g.moveTo(15, 7); g.quadraticCurveTo(19.5, 13, 15, 17.5); g.quadraticCurveTo(10.5, 13, 15, 7); g.fill();
      g.fillStyle = "#FFF6D8"; g.beginPath(); g.ellipse(15, 14, 1.6, 2.6, 0, 0, 6.283); g.fill();
    });
  }
  INCURSIONS[M] = {
    phrase: "des bougies du Château aux sortilèges flottent au-dessus des toits.",
    notif: "Une faille s'est ouverte : des bougies flottent au-dessus des toits !",   // 🌀 le message du 22 (Théo, 17/12/2026 : « le texte, le modifier pour qu'il soit bien ») : dire tout de suite qu'une faille s'est ouverte et ce qu'on y voit, sans nommer un autre univers
    /** g : la toile du jeu ; ts : le temps qui passe (secondes) ; env : 1 dans le monde à l'envers. Le repère du terrain (la rue commence à y = 0) est posé ici */
    dessiner(g, J, ts, env) {
      const s = J.s, haut = Math.max(-150, (58 - J.oy) / s), bas = -60;   // le ciel visible sous les compteurs, au-dessus des plus hauts toits
      if (bas - haut < 14) return;
      g.setTransform(J.dpr * s, 0, 0, J.dpr * s, J.dpr * J.ox, J.dpr * J.oy);
      const b0 = incSprite(J, "b0", J.dpr * s, k => bougie(k, 0)), b1 = incSprite(J, "b1", J.dpr * s, k => bougie(k, 1)), sp = env ? b1 : b0;   // les deux mondes, dès l'écran d'entrée
      for (const [x, v, ph] of BOUGIES) { const y = haut + v * (bas - haut) + (J.reduit ? 0 : Math.sin(ts * .9 + ph) * 3), fl = J.reduit ? 1 : .8 + .2 * Math.sin(ts * 7 + ph * 3);
        g.globalAlpha = fl; g.drawImage(sp, x - 11, y - 17, 22, 34); }
      g.globalAlpha = 1; g.setTransform(J.dpr, 0, 0, J.dpr, 0, 0);
    }
  };
})();
