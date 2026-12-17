/* 🌀 Incursion de février 2027 (🦉 le hibou postal, Château aux sortilèges) : des montagnes flottantes de Pandora (l'univers de mai)
   dérivent dans le ciel, au-dessus du lac. DÉCOR SEULEMENT : derrière le château, les tours et tout ce qui compte (lettres, fenêtres, chauves-souris).
   Chargé par js/42-incursions.js, seulement à partir du 22 février (ou dans l'aperçu de l'admin). */
"use strict";
(function () {
  const M = 202702, BANDE = 560;
  /* [x dans la bande, y, largeur, hauteur, phase] : trois îles de taille différente (la plus grande devant la lune) */
  const ILES = [[70, 214, 132, 92, 0], [262, 160, 92, 64, 2.1], [440, 244, 64, 46, 4.2]];
  /** une montagne flottante, de nuit : herbe sombre, roche violette, lianes et plantes qui luisent, un filet de cascade (dessinée une fois) */
  function ile(w, h, k) {
    const L = w + 16, Hh = h + 70;
    return incToile(L, Hh, k, g => {
      const cx = L / 2, top = 10;
      // le dessous : une roche en pointe
      const r = g.createLinearGradient(0, top, 0, top + h); r.addColorStop(0, "#3A3A78"); r.addColorStop(1, "#141633");
      g.fillStyle = r; g.beginPath(); g.moveTo(8, top + 8);
      const pts = [[.08, .25], [.2, .5], [.32, .62], [.42, .9], [.5, 1], [.58, .86], [.7, .6], [.84, .42], [.96, .2]];
      for (const [u, v] of pts) g.lineTo(8 + u * w, top + v * h);
      g.lineTo(8 + w, top + 8); g.closePath(); g.fill();
      g.strokeStyle = "rgba(150,140,255,.35)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(8 + w * .22, top + h * .18); g.lineTo(8 + w * .36, top + h * .55); g.moveTo(8 + w * .66, top + h * .2); g.lineTo(8 + w * .58, top + h * .7); g.stroke();
      // le dessus : la jungle (bosses sombres)
      g.fillStyle = "#123E44"; g.beginPath(); g.ellipse(cx, top + 8, w / 2, 9, 0, 0, 6.283); g.fill();
      g.fillStyle = "#17525A"; for (let i = 0; i < 6; i++) { const x = 8 + w * (.1 + i * .16); g.beginPath(); g.arc(x, top + 4 - (i % 2) * 3, w * .085, 0, 6.283); g.fill(); }
      // les lianes qui pendent et luisent
      g.strokeStyle = "rgba(95,242,230,.75)"; g.lineWidth = 1.4; g.beginPath();
      for (let i = 0; i < 7; i++) { const x = 8 + w * (.12 + i * .13), lg = h * (.35 + (i % 3) * .2); g.moveTo(x, top + 10); g.quadraticCurveTo(x + 4, top + 10 + lg * .5, x - 2, top + 10 + lg); } g.stroke();
      g.fillStyle = "#9FFFF4"; for (let i = 0; i < 7; i++) { const x = 8 + w * (.12 + i * .13) - 2, y = top + 10 + h * (.35 + (i % 3) * .2); g.beginPath(); g.arc(x, y, 1.8, 0, 6.283); g.fill(); }
      // les plantes du dessus qui s'allument (rose et turquoise)
      for (let i = 0; i < 5; i++) { const x = 8 + w * (.18 + i * .16), c = i % 2 ? "rgba(255,120,220," : "rgba(120,255,240,";
        const lu = g.createRadialGradient(x, top + 2, 0, x, top + 2, 9); lu.addColorStop(0, c + ".85)"); lu.addColorStop(1, c + "0)"); g.fillStyle = lu; g.fillRect(x - 9, top - 7, 18, 18); }
      // un filet de cascade qui tombe et se perd dans la nuit
      const cg = g.createLinearGradient(0, top + 10, 0, Hh); cg.addColorStop(0, "rgba(190,235,255,.7)"); cg.addColorStop(1, "rgba(190,235,255,0)");
      g.fillStyle = cg; g.fillRect(8 + w * .8, top + 10, 3, Hh - top - 10);
    });
  }
  INCURSIONS[M] = {
    phrase: "des montagnes flottantes de Pandora dérivent au-dessus du lac.",
    notif: "Une faille s'est ouverte : des rochers flottent au-dessus du lac !",   // 🌀 le message du 22 (Théo, 17/12/2026 : « le texte, le modifier pour qu'il soit bien ») : dire tout de suite qu'une faille s'est ouverte et ce qu'on y voit, sans nommer un autre univers
    /** g : la toile du jeu (repère 360 × 640) ; cam : la caméra ; tt : le temps qui passe (secondes) */
    dessiner(g, J, cam, tt) {
      const off = -((cam * .06) % BANDE + BANDE) % BANDE;
      for (let i = 0; i < ILES.length; i++) { const [x, y, w, h, ph] = ILES[i], sp = incSprite(J, "ile" + i, J.cache || 2, k => ile(w, h, k)), b = J.reduit ? 0 : Math.sin(tt * .7 + ph) * 5;
        for (const d of [0, BANDE]) { const X = x + off + d; if (X + w < -20 || X - 20 > 360) continue; g.drawImage(sp, X - 8, y - 10 + b, w + 16, h + 70); } }
    }
  };
})();
