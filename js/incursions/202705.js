/* 🌀 Incursion de mai 2027 (🪨 les montagnes flottantes, Pandora) : les courants marins de l'Odyssée (l'univers de septembre) coulent dans le ciel,
   entre les îles, et une galère y navigue au loin. DÉCOR SEULEMENT : derrière les rochers (ils ne poussent rien, ne portent rien).
   Chargé par js/42-incursions.js, seulement à partir du 22 mai (ou dans l'aperçu de l'admin). */
"use strict";
(function () {
  const M = 202705, BW = 720, BH = 120, GW = 64, GH = 50;
  /** une bande de courant : deux rubans de vagues, avec les boucles de l'Odyssée (dessinée une fois, puis recopiée en boucle) */
  function courant(k, teinte) {
    return incToile(BW, BH, k, g => {
      g.lineCap = g.lineJoin = "round";
      for (const [y0, a, l, c] of [[44, 14, 2.4, teinte + ".55)"], [74, 10, 1.6, teinte + ".26)"]]) {
        g.strokeStyle = c; g.lineWidth = l; g.beginPath();
        for (let x = 0; x <= BW; x += 6) { const y = y0 + Math.sin(x / BW * Math.PI * 4) * a; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      // les boucles (le motif des vagues de l'Odyssée)
      g.strokeStyle = teinte + ".7)"; g.lineWidth = 2;
      for (let i = 0; i < 6; i++) { const x = 40 + i * 120, y = 44 + Math.sin(x / BW * Math.PI * 4) * 14; g.beginPath(); g.moveTo(x - 22, y); g.quadraticCurveTo(x - 6, y - 4, x, y - 12); g.arc(x - 6, y - 12, 6, 0, Math.PI * 1.6, true); g.stroke(); }
      g.fillStyle = teinte + ".85)"; for (let i = 0; i < 14; i++) { const x = 20 + i * 52, y = 74 + Math.sin(x / BW * Math.PI * 4) * 10; g.fillRect(x, y - 1, 2, 2); }   // de l'écume qui brille
    });
  }
  /** la galère (de profil, voile rayée, rames), toute petite au loin */
  function galere(k) {
    return incToile(GW, GH, k, g => {
      g.lineJoin = "round"; g.fillStyle = "#3A2418"; g.beginPath(); g.moveTo(4, 34); g.lineTo(60, 34); g.quadraticCurveTo(56, 44, 46, 45); g.lineTo(14, 45); g.quadraticCurveTo(6, 42, 4, 34); g.closePath(); g.fill();
      g.strokeStyle = "#E8B530"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(8, 37); g.lineTo(56, 37); g.stroke();
      g.strokeStyle = "#5A3A24"; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 6; i++) { g.moveTo(14 + i * 7, 42); g.lineTo(10 + i * 7, 49); } g.stroke();
      g.fillStyle = "#5A3A24"; g.fillRect(31, 6, 2, 28);
      g.fillStyle = "#F4ECDC"; g.fillRect(19, 8, 26, 22); g.fillStyle = "#C8283A"; for (let i = 0; i < 3; i++) g.fillRect(19, 11 + i * 7, 26, 3);
      g.fillStyle = "#3A2418"; g.beginPath(); g.moveTo(60, 34); g.quadraticCurveTo(66, 26, 62, 20); g.lineTo(58, 33); g.fill();   // la proue relevée
    });
  }
  INCURSIONS[M] = {
    phrase: "les courants de l'Odyssée coulent dans le ciel ; une galère passe au loin.",
    notif: "Une faille s'est ouverte : la mer coule dans le ciel des montagnes !",   // 🌀 le message du 22 (Théo, 17/12/2026 : « le texte, le modifier pour qu'il soit bien ») : dire tout de suite qu'une faille s'est ouverte et ce qu'on y voit, sans nommer un autre univers
    /** g : la toile du jeu, en pixels d'écran ; ts : le temps qui passe (secondes) */
    dessiner(g, J, ts) {
      const W = J.W, H = J.H, s = J.s, dr = J.reduit ? 0 : ts;
      // deux courants à deux profondeurs : ils glissent doucement vers la droite (et suivent un peu la caméra)
      for (const [y, v, f, z, cle, t] of [[.42, 16, .06, 1, "c1", "rgba(150,225,255,"], [.6, 26, .14, 1.25, "c2", "rgba(120,255,230,"]]) {
        const C = incSprite(J, cle, J.dpr, k => courant(k, t)), w = BW * s * z, off = ((dr * v - J.cx * f * s) % w + w) % w;
        for (let x = off - w; x < W; x += w) g.drawImage(C, x, H * y - BH * s * z / 2, w, BH * s * z); }
      // la galère, au loin, sur le courant du haut
      const gw = GW * s * .9, gx = J.reduit ? W * .16 : ((dr * 9) % (W + gw * 2)) - gw, gy = H * .42 - GH * s * .9 * .8 + (J.reduit ? 0 : Math.sin(ts * 1.3) * 2);
      g.drawImage(incSprite(J, "galere", J.dpr, galere), gx, gy, gw, GH * s * .9);
    }
  };
})();
