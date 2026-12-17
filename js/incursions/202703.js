/* 🌀 Incursion de mars 2027 (🦩 le croquet de la Reine, Pays des merveilles) : un petit chef perdu, venu des cuisines de Paris (l'univers de juillet),
   traverse l'allée de gravier avec son chariot de gâteaux. DÉCOR SEULEMENT : il passe en bas, hors du terrain, jamais sur la pelouse ni devant une balle.
   Chargé par js/42-incursions.js, seulement à partir du 22 mars (ou dans l'aperçu de l'admin). */
"use strict";
(function () {
  const M = 202703, CW = 64, CH = 84, KW = 96, KH = 80, TOUR = 22;   // TOUR : il revient toutes les 22 s (14 s de traversée)
  /** le petit chef, de profil (vers la droite), deux pas */
  function chef(pas, k) {
    return incToile(CW, CH, k, g => {
      g.lineJoin = g.lineCap = "round"; g.strokeStyle = "#2B1D14"; g.lineWidth = 1.6;
      // les jambes (deux pas)
      g.fillStyle = "#2E2A3A"; const a = pas ? 7 : -5;
      g.beginPath(); g.moveTo(28, 60); g.lineTo(28 + a, 78); g.lineTo(34 + a, 78); g.lineTo(34, 60); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(32, 60); g.lineTo(32 - a, 78); g.lineTo(38 - a, 78); g.lineTo(38, 60); g.closePath(); g.fill(); g.stroke();
      // la veste blanche à double rangée de boutons
      g.fillStyle = "#FBF8F2"; g.beginPath(); g.moveTo(22, 34); g.quadraticCurveTo(33, 28, 44, 34); g.lineTo(46, 62); g.lineTo(20, 62); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#2B1D14"; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(38, 40 + i * 7, 1.2, 0, 6.283); g.fill(); }
      // les bras tendus vers le chariot
      g.strokeStyle = "#2B1D14"; g.lineWidth = 5.5; g.beginPath(); g.moveTo(36, 40); g.lineTo(54, 47); g.stroke(); g.strokeStyle = "#FBF8F2"; g.lineWidth = 3.6; g.stroke();
      g.fillStyle = "#F2C9A6"; g.beginPath(); g.arc(56, 47, 3, 0, 6.283); g.fill();
      // le foulard rouge, la tête, la moustache, la toque
      g.fillStyle = "#C8283A"; g.beginPath(); g.moveTo(26, 33); g.lineTo(40, 33); g.lineTo(34, 40); g.closePath(); g.fill();
      g.fillStyle = "#F2C9A6"; g.strokeStyle = "#2B1D14"; g.lineWidth = 1.6; g.beginPath(); g.arc(33, 24, 9, 0, 6.283); g.fill(); g.stroke();
      g.fillStyle = "#2B1D14"; g.beginPath(); g.arc(37, 22, 1.3, 0, 6.283); g.fill(); g.beginPath(); g.ellipse(38, 28, 4, 1.6, -.2, 0, 6.283); g.fill();
      g.fillStyle = "#FFFFFF"; g.beginPath(); g.moveTo(24, 17); g.lineTo(42, 17); g.lineTo(44, 7); g.arc(40, 6, 5, 0, Math.PI, true); g.arc(33, 4, 6, 0, Math.PI, true); g.arc(26, 6, 5, 0, Math.PI, true); g.lineTo(24, 17); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(24, 14); g.lineTo(42, 14); g.stroke();
    });
  }
  /** le chariot de gâteaux : une pièce montée rose, un gâteau au chocolat, des choux */
  function chariot(k) {
    return incToile(KW, KH, k, g => {
      g.lineJoin = "round"; g.strokeStyle = "#2B1D14"; g.lineWidth = 1.6;
      // les roues et le plateau doré
      for (const x of [16, 78]) { g.fillStyle = "#3A2A1E"; g.beginPath(); g.arc(x, 72, 6, 0, 6.283); g.fill(); g.fillStyle = "#C9A24A"; g.beginPath(); g.arc(x, 72, 2.2, 0, 6.283); g.fill(); }
      g.fillStyle = "#D9B24E"; g.fillRect(4, 58, 88, 6); g.strokeRect(4, 58, 88, 6); g.fillStyle = "#B58A2E"; g.fillRect(8, 64, 3, 8); g.fillRect(84, 64, 3, 8);
      g.strokeStyle = "#8A6A2A"; g.lineWidth = 2; g.beginPath(); g.moveTo(4, 58); g.lineTo(0, 44); g.stroke();   // la poignée (côté du chef)
      g.strokeStyle = "#2B1D14"; g.lineWidth = 1.4;
      // la pièce montée rose, trois étages, une cerise
      [[26, 46, 34, 12, "#F7B6CF"], [30, 36, 26, 10, "#FAD0E0"], [34, 28, 18, 8, "#FFE6EF"]].forEach(([x, y, w, h, c]) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h);
        g.fillStyle = "#FFFFFF"; for (let i = 0; i < w; i += 5) { g.beginPath(); g.arc(x + i + 2.5, y, 2.4, 0, Math.PI); g.fill(); } });
      g.fillStyle = "#D2143A"; g.beginPath(); g.arc(43, 25, 3, 0, 6.283); g.fill(); g.stroke();
      // le gâteau au chocolat, des choux
      g.fillStyle = "#5A3020"; g.fillRect(64, 44, 22, 14); g.strokeRect(64, 44, 22, 14); g.fillStyle = "#3A1C10"; g.beginPath(); g.moveTo(64, 44); for (let i = 0; i <= 22; i += 4) g.lineTo(64 + i, 47 + (i % 8 ? 2 : 0)); g.lineTo(86, 44); g.fill();
      g.fillStyle = "#E8C27A"; for (const [x, y] of [[10, 53], [17, 53], [13.5, 47]]) { g.beginPath(); g.arc(x, y, 3.6, 0, 6.283); g.fill(); g.stroke(); }
    });
  }
  INCURSIONS[M] = {
    phrase: "un petit chef perdu traverse l'allée avec son chariot de gâteaux.",
    notif: "Une faille s'est ouverte : un petit chef passe avec ses gâteaux !",   // 🌀 le message du 22 (Théo, 17/12/2026 : « le texte, le modifier pour qu'il soit bien ») : dire tout de suite qu'une faille s'est ouverte et ce qu'on y voit, sans nommer un autre univers
    /** g : la toile du jeu en pixels d'écran ; by : le haut de l'allée de gravier (sous le terrain) ; tt : le temps qui passe (secondes) */
    dessiner(g, J, by, tt) {
      const haut = J.H - by; if (haut < 56) return;
      incSprite(J, "chef0", J.dpr, k => chef(0, k)); incSprite(J, "chef1", J.dpr, k => chef(1, k)); incSprite(J, "chariot", J.dpr, chariot);   // dessinés tous dès l'écran d'entrée (aucun à-coup en jeu)   // pas d'allée sous le terrain (écran très large) : il reste en cuisine
      const z = Math.min(.9, haut / 110), sol = J.H - 10, L = (CW + KW - 6) * z;   // tout en bas de l'allée (les bulles de la Reine passent au-dessus)
      let x, pas = 0;
      if (J.reduit) x = J.W * .62 - L / 2;
      else { const u = (tt % TOUR) / 14; if (u > 1) return; x = -L - 10 + u * (J.W + L + 20); pas = Math.floor(tt * 4) % 2; }
      const C0 = incSprite(J, "chef0", J.dpr, k => chef(0, k)), C1 = incSprite(J, "chef1", J.dpr, k => chef(1, k)), C = pas ? C1 : C0, K = incSprite(J, "chariot", J.dpr, chariot), b = J.reduit ? 0 : Math.abs(Math.sin(tt * 8)) * 1.5 * z;
      g.fillStyle = "rgba(60,40,20,.25)"; g.beginPath(); g.ellipse(x + L / 2, sol - 2 * z, L / 2, 5 * z, 0, 0, 6.283); g.fill();   // l'ombre sur le gravier
      g.drawImage(C, x, sol - CH * z - b, CW * z, CH * z);
      g.drawImage(K, x + (CW - 6) * z, sol - KH * z, KW * z, KH * z);
    }
  };
})();
