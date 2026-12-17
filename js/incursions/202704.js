/* 🌀 Incursion d'avril 2027 (💍 l'Anneau invisible, Terre de l'Anneau) : la silhouette d'un Titan du Mur (l'univers de novembre) se dresse
   au loin, derrière les collines de cendres, et se retourne de temps en temps. DÉCOR SEULEMENT : derrière les collines, les faisceaux et le voyageur.
   Chargé par js/42-incursions.js, seulement à partir du 22 avril (ou dans l'aperçu de l'admin). */
"use strict";
(function () {
  const M = 202704, TW = 128, TH = 250, TOUR = 15, FACE = 5;   // il se retourne toutes les 15 s et nous regarde 5 s
  /** le Titan : de dos (face = false) ou tourné vers nous (yeux pâles, grand sourire) ; une silhouette sombre, liseré de lave à droite */
  function titan(face, k) {
    return incToile(TW, TH, k, g => {
      const cx = TW / 2, sil = "#120606";   // plus sombre que le ciel : une silhouette nette, comme la tour
      g.fillStyle = sil; g.lineJoin = "round";
      // le corps : épaules larges, bras ballants, torse qui s'affine (les jambes sont cachées par les collines)
      g.beginPath(); g.moveTo(cx - 14, 46); g.quadraticCurveTo(cx - 46, 50, cx - 52, 70);
      g.lineTo(cx - 60, 150); g.quadraticCurveTo(cx - 62, 176, cx - 50, 182); g.lineTo(cx - 44, 150); g.lineTo(cx - 38, 96);
      g.lineTo(cx - 34, TH); g.lineTo(cx + 34, TH); g.lineTo(cx + 38, 96);
      g.lineTo(cx + 44, 150); g.lineTo(cx + 50, 182); g.quadraticCurveTo(cx + 62, 176, cx + 60, 150); g.lineTo(cx + 52, 70);
      g.quadraticCurveTo(cx + 46, 50, cx + 14, 46); g.closePath(); g.fill();
      // la tête et les cheveux
      g.beginPath(); g.ellipse(cx, 30, 18, 22, 0, 0, 6.283); g.fill();
      g.fillStyle = "#1A0A06"; g.beginPath(); g.ellipse(cx, 18, 19, 12, 0, Math.PI, 0); g.fill();
      // le liseré de la lave (côté de la montagne de feu) et des côtes à peine visibles
      g.strokeStyle = "rgba(255,130,60,.75)"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx + 15, 14); g.quadraticCurveTo(cx + 20, 30, cx + 14, 46); g.quadraticCurveTo(cx + 46, 50, cx + 52, 70); g.lineTo(cx + 60, 150); g.stroke();
      g.strokeStyle = "rgba(255,140,80,.16)"; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(cx - 24, 104 + i * 14); g.quadraticCurveTo(cx, 110 + i * 14, cx + 24, 104 + i * 14); } g.stroke();
      if (face) {   // tourné vers nous : deux yeux pâles et un grand sourire figé
        for (const sg of [-1, 1]) { g.fillStyle = "#FFE7C2"; g.beginPath(); g.ellipse(cx + sg * 7, 30, 3.6, 2.6, 0, 0, 6.283); g.fill(); g.fillStyle = "#2A0E06"; g.beginPath(); g.arc(cx + sg * 7, 30.4, 1.3, 0, 6.283); g.fill(); }
        g.strokeStyle = "#FFD9A8"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - 11, 40); g.quadraticCurveTo(cx, 46, cx + 11, 40); g.stroke();
        g.strokeStyle = "rgba(255,217,168,.7)"; g.lineWidth = 1; g.beginPath(); for (let i = -8; i <= 8; i += 4) { g.moveTo(cx + i, 41.5 + Math.abs(i) * -.12); g.lineTo(cx + i, 44 - Math.abs(i) * .2); } g.stroke();
      } else { g.fillStyle = "#1A0A06"; g.beginPath(); g.ellipse(cx, 26, 17, 14, 0, 0, 6.283); g.fill(); }   // de dos : la nuque sous les cheveux
    });
  }
  INCURSIONS[M] = {
    phrase: "un Titan du Mur se dresse derrière les collines… et se retourne.",
    notif: "Une faille s'est ouverte : un géant se dresse derrière les collines !",   // 🌀 le message du 22 (Théo, 17/12/2026 : « le texte, le modifier pour qu'il soit bien ») : dire tout de suite qu'une faille s'est ouverte et ce qu'on y voit, sans nommer un autre univers
    /** g : la toile du jeu (repère posé ici) ; GY : la ligne du sol ; tt : le temps qui passe (secondes) */
    dessiner(g, J, GY, tt) {
      g.setTransform(J.dpr * J.s, 0, 0, J.dpr * J.s, 0, J.dpr * J.oy);
      const x = Math.max(8, J.vw * .17 - TW / 2), y = GY - 34 - TH, k = J.k;
      const u = J.reduit ? FACE / 2 : tt % TOUR, a = u < .6 ? u / .6 : u > FACE - .6 && u < FACE ? (FACE - u) / .6 : u < FACE ? 1 : 0, face = J.reduit ? 1 : Math.max(0, Math.min(1, a));
      const sway = J.reduit ? 0 : Math.sin(tt * .5) * 1.5;
      incSprite(J, "dos", k, kk => titan(false, kk)); incSprite(J, "face", k, kk => titan(true, kk));   // les deux, dès l'écran d'entrée (aucun à-coup en jeu)
      if (face < 1) g.drawImage(incSprite(J, "dos", k, kk => titan(false, kk)), x + sway, y, TW, TH);
      if (face > 0) { g.globalAlpha = face; g.drawImage(incSprite(J, "face", k, kk => titan(true, kk)), x + sway, y, TW, TH); g.globalAlpha = 1; }
    }
  };
})();
