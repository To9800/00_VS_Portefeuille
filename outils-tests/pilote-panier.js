/* 🥕 le pilote automatique du panier du chef, DANS la page (repris par pj-habillage.js pour tpj-juillet.js) : un doigt posé qui glisse ; il va sous le
   prochain ingrédient (sa colonne d'arrivée, avec une erreur de sig px), s'écarte des bottes ; après stop s, il ne bouge plus. viol : un mot posé
   sur la zone où l'on attrape, ou un panier dessiné ailleurs que là où il compte. */
const piloter = (p, o) => p.evaluate(o => new Promise(fin => {
  const ov = document.querySelector(".sem-ov"), h = ov.jeu, cv = ov.querySelector("canvas"), M = h.moteur(), r = hasardPilote(o.seed || 3), viol = [], vus = new WeakMap();
  const ev = (type, x, y) => { const b = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: b.left + x * b.width / 320, clientY: b.top + y * b.height / 400, pointerType: "touch", pointerId: 7, isPrimary: true })); };
  let G0 = null, pose = false;
  function image() {
    if (!ov.isConnected || !cv.isConnected) return fin({ arrete: true, score: -1, fin: 0, gestes: 0, vies: -1, viol: viol.slice(0, 5), E: {} });
    let G = null; try { G = h.etat(); } catch (e) { G = null; }
    if (G0 && G !== G0) return fin({ arrete: true, score: -1, fin: 0, gestes: 0, vies: -1, viol: viol.slice(0, 5), E: {} });
    if (!G || !G.E) return requestAnimationFrame(image); if (G.enJeu) G0 = G;
    if (G.fin) return fin({ score: G.E.score, fin: G.E.fin, gestes: G.gestes.length, vies: G.E.vies, viol: viol.slice(0, 5), E: { pris: G.E.pris, chefs: G.E.chefs, bottes: G.E.bottes } });
    if (G.enJeu) { const E = G.E, t = E.t; if (!pose) { ev("pointerdown", 160, 300); pose = true; }
      if (t < o.stop * 1000) { E.l.forEach(q => { if (!vus.has(q)) vus.set(q, (r() - .5) * 2 * (o.sig || 0)); });
        const a = E.l.filter(q => !q.botte).sort((x, y) => x.T1 - y.T1)[0], b = E.l.filter(q => q.botte && (!a || q.T1 < a.T1)).sort((x, y) => x.T1 - y.T1)[0]; let x = a ? a.x + vus.get(a) : 160;
        if (b && Math.abs(x - b.x) < M.DEMIB + 12) x = b.x + (x >= b.x ? 1 : -1) * (M.DEMIB + 12); ev("pointermove", Math.max(2, Math.min(318, x)), 300); } }
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}), o);
