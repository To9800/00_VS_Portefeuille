/* ============================================================
   Versus · 🔋 le mode repos (02/12/2026, Devlin : « l'appli bouffe énormément de batterie »)
   Mesure : sur la page de la course, la piste 2D (svg.p2-svg, ~110 petites animations : drapeaux, foule, lueurs) et les têtes des pilotes
   faisaient travailler le téléphone ~70 % du temps, même sans y toucher. Tout mis en pause : 0 %.
   Règle : 10 s sans toucher l'écran → les animations décoratives s'arrêtent (rien ne disparaît, tout reste affiché) ; le moindre geste les relance.
   Une piste 2D sortie de l'écran (on a défilé plus bas) est aussi mise en pause tout de suite.
   Jamais pendant un jeu (une grande toile de jeu à l'écran, une case de l'Avent ouverte, la course 3D en plein écran).
   Test : outils-tests/trepos.js
   ============================================================ */
(() => {
  const REPOS_MS = 10000;   // v21.61 (Théo, 02/12) : 10 s au lieu de 20 s
  let dernier = Date.now(), dort = false;
  window.REPOS = false;
  const enJeu = () => {
    try {
      if (document.querySelector(".av-case, .gp-plein")) return true;
      return [].slice.call(document.querySelectorAll("canvas")).some(c => { const r = c.getBoundingClientRect(); return r.width >= 150 && r.height >= 150 && r.bottom > 0 && r.top < innerHeight; });
    } catch (e) { return true; }
  };
  const visible = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  const svgs = () => [].slice.call(document.querySelectorAll("svg.p2-svg"));
  function endormir() {
    if (dort) return; dort = true; window.REPOS = true;
    document.body.classList.add("repos");
    svgs().forEach(s => { try { s.pauseAnimations(); } catch (e) { } });
  }
  function reveiller() {
    dernier = Date.now();
    if (!dort) return; dort = false; window.REPOS = false;
    document.body.classList.remove("repos");
    svgs().forEach(s => { try { if (visible(s)) s.unpauseAnimations(); } catch (e) { } });
  }
  ["pointerdown", "touchstart", "keydown", "wheel"].forEach(t => document.addEventListener(t, reveiller, { capture: true, passive: true }));
  document.addEventListener("scroll", reveiller, { capture: true, passive: true });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) reveiller(); });
  setInterval(() => {
    try {
      if (document.hidden) return;
      if (!dort && Date.now() - dernier > REPOS_MS && !enJeu()) endormir();
      if (!dort) svgs().forEach(s => { try { const v = visible(s), p = s.animationsPaused(); if (!v && !p) s.pauseAnimations(); else if (v && p) s.unpauseAnimations(); } catch (e) { } });
      else svgs().forEach(s => { try { if (!s.animationsPaused()) s.pauseAnimations(); } catch (e) { } });   // une piste redessinée pendant le repos reste au repos
    } catch (e) { /* jamais bloquant */ }
  }, 2000);
})();
