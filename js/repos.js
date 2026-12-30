/* ============================================================
   Versus · 🔋 la batterie : le mode repos (v21.59) et le réglage « 🔋 Animations » (v21.64)
   Mesure (02/12/2026, Devlin : « l'appli bouffe énormément de batterie ») : sur la page de la course, la piste 2D (svg.p2-svg, ~110 petites
   animations : drapeaux, foule, lueurs) et les têtes des pilotes faisaient travailler le téléphone ~70 % du temps, même sans y toucher.

   Réglage « 🔋 Animations » (Réglages › Affichage, gardé sur l'appareil : versus.anim) :
     - « complet » (Toutes) : tout bouge tout le temps, comme avant la v21.59 (pas de repos) ;
     - « eco » (Économie, par défaut) : voir plus bas ;
     - « aucune » (Aucune) : toutes les animations décoratives sont figées (piste, têtes, étincelles, décors des cartes, rotation des vitrines) ;
       rien ne disparaît. Les jeux (Avent, mini-jeux, ver, plein écran) ne sont jamais touchés.
   Économie :
     1. Le décor de la course (piste 2D : SMIL + animations CSS de la piste, des têtes et des effets ; décor 3D : voir piste.js) ne bouge que
        5 s après l'arrivée sur la page de la course, 5 s après un toucher SUR LA PISTE (pas ailleurs), toujours en plein écran (.gp-plein)
        et pendant une course qui roule en 3D. Le reste du temps il est figé mais complet. Une piste hors de l'écran est toujours en pause.
        v24.65 (Théo, 30/12/2026) : pendant une course en 2D, sur la page ou en plein écran, le décor est figé du départ à l'arrivée ; seules les voitures (et les têtes qui les suivent) roulent
        jusqu'à l'arrivée (mesuré au processeur ralenti ×4 : 21-28 → 41-45 images/s).
     2. Le mode repos : REPOS_MS (5 s, Théo 02/12 ; avant 10 s) sans toucher l'écran → les autres animations décoratives (CSS de main et du calendrier fermé) s'arrêtent ;
        le moindre geste les relance (mais ne réveille pas la piste : c'est la règle 1 qui décide pour elle).
        Jamais pendant un jeu (une grande toile de jeu à l'écran, une case de l'Avent ouverte, le plein écran de la course).
   Course 3D, vitrines 3D, mouchard : ils lisent window.BATTERIE (piste.js, js/mouchard.js).
   Tests : outils-tests/trepos.js, outils-tests/tbatterie.js
   ============================================================ */
(() => {
  const REPOS_MS = 5000, EVEIL_MS = 5000,   /* Théo, 02/12 (nuit) : 5 s au lieu de 10 */ CLE = "versus.anim", MODES = ["complet", "eco", "aucune"];
  const lireMode = () => { try { const m = localStorage.getItem(CLE); return MODES.includes(m) ? m : "eco"; } catch (e) { return "eco"; } };
  let MODE = lireMode(), dernier = Date.now(), dort = false, reveil2D = Date.now() + EVEIL_MS, present2D = false, vue2D = 0;
  const html = document.documentElement;
  const poserClasse = () => MODES.forEach(m => html.classList.toggle("anim-" + m, m === MODE));
  poserClasse();
  window.REPOS = false;

  // un vrai jeu à l'écran : jamais de repos ni de pause (les toiles de la course sur la page et des vitrines ont leurs propres règles)
  const JEUX = ".av-case, .gp-plein, .ver-ov, .hib-ov, .cq-ov, .an-ov, .mt-ov, .sem-ov";   // les jeux en plein écran (Avent, course, ver, mini-jeux 2027, petit jeu de la semaine)
  const enJeu = () => {
    try {
      if (courseRoule()) return true;   // une course qui roule sur la page (2D ou 3D) : on la regarde, pas de repos
      if ([].slice.call(document.querySelectorAll("#gp-piste .gp-pop")).some(x => x.getClientRects().length > 0)) return true;   // les bulles de points de l'arrivée (gpPop part de l'opacité 0)
      return jeuOuvert();
    } catch (e) { return true; }
  };
  /** un vrai jeu ouvert (plein écran, case de l'Avent, mini-jeu, grande toile de jeu) : le réglage « Aucune » n'y fige rien */
  const jeuOuvert = () => {
    try {
      if (document.querySelector(JEUX)) return true;
      return [].slice.call(document.querySelectorAll("canvas")).some(c => { if (c.classList.contains("vit-cv") || c.closest("#gp-scene")) return false;
        const r = c.getBoundingClientRect(); return r.width >= 150 && r.height >= 150 && r.bottom > 0 && r.top < innerHeight; });
    } catch (e) { return true; }
  };
  const visible = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  const affiche = el => !!el && el.isConnected && el.getClientRects().length > 0;
  const svgs = () => [].slice.call(document.querySelectorAll("svg.p2-svg"));
  /** une course roule (départ, dépassements) sur cette piste */
  const courseRoule = api => { try { const a = api || (typeof GP_INST !== "undefined" && GP_INST ? GP_INST.api : null); return !!(a && a.enCours && a.enCours() && !(a.suspendu && a.suspendu())); } catch (e) { return false; } };

  /** une course roule en 2D sur la carte de la page Course (plein écran compris) : les voitures avancent seules (JS), le décor n'a pas à bouger */
  const course2DPage = el => { try { if (!el.closest("#gp-piste")) return false; const a = typeof GP_INST !== "undefined" && GP_INST ? GP_INST.api : null; return !!(a && a.type === "2d" && courseRoule(a)); } catch (e) { return false; } };

  /* ---------- 1. le décor de la piste (2D surtout ; les têtes et effets CSS de la page de la course, en 2D comme en 3D) ---------- */
  /** le décor de cette piste doit-il bouger maintenant ? */
  function eveillee(el, api) {
    if (MODE === "aucune" || document.hidden || !affiche(el) || !visible(el)) return false;
    if (api && api.cachee && api.cachee()) return false;   // onglet quitté (js/7-bilan.js, endormirGP)
    if (MODE !== "complet" && typeof gcDecorFige === "function" && gcDecorFige(el)) return false;   // v22.18 (Théo, 05/12 : « la course est un peu saccadée ») : pendant la grande course en 2D, le décor reste figé (complet), même en plein écran
    if (MODE === "complet") return true;
    if (course2DPage(el)) { reveil2D = 0; return false; }   // v24.65 (Théo, 30/12/2026 : « corrige le décor qui bouge pendant la course ») : figé dès le départ (avant, les 5 s de l'arrivée sur la page couraient encore), en plein écran aussi ; un toucher ne le réveille qu'après l'arrivée
    if (el.closest(".gp-plein")) return true;
    return Date.now() < reveil2D || courseRoule(api);
  }
  function majPistes() {
    try {
      if (DEFILE) return;   // v24.29 : rien ne change pendant un défilement (changer l'état de la piste recalculait le style de ses ~2 000 dessins) ; remis à jour 1 s après
      // arrivée sur la page de la course : une piste vient d'apparaître (onglet, sous-onglet, ouverture de l'appli) → 5 s de décor animé
      const pi = document.getElementById("gp-piste"), p = affiche(pi);
      // v24.65 : pas quand la page se redessine toute seule (arrivée d'une course : la piste disparaît un instant)
      if (p && !present2D && Date.now() - vue2D > 1500) reveil2D = Date.now() + EVEIL_MS;
      present2D = p; if (p) vue2D = Date.now();
      svgs().forEach(s => { const on = eveillee(s, s._api);
        try { const pa = s.animationsPaused(); if (on && pa) s.unpauseAnimations(); else if (!on && !pa) s.pauseAnimations(); } catch (e) { }
        const b = s.parentNode; if (b && b.classList) b.classList.toggle("p2-dort", !on); });
      if (pi) pi.classList.toggle("p2-dort", !eveillee(pi, null));
    } catch (e) { /* jamais bloquant */ }
  }
  /** un toucher sur la piste elle-même (le dessin, ses têtes) : 5 s de décor animé ; un toucher ailleurs ne la réveille pas */
  function toucherPiste(ev) {
    try { const t = ev.target; if (!t || !t.closest || !t.closest("#gp-scene, .gp-rendu, .gp-tags3, svg.p2-svg")) return;
      // v24.29 (Théo, 23/12/2026 : « le défilement saccade ») : on attend que le doigt se lève (ou reste posé 0,45 s) ; s'il fait défiler la page, le décor n'est pas réveillé pour rien
      clearTimeout(toucheP); toucheP = setTimeout(reveilTouche, 450); } catch (e) { }
  }
  const reveilTouche = () => { toucheP = 0; reveil2D = Date.now() + EVEIL_MS; if (DEFILE) { clearTimeout(finDefile); derDefile = -1e9; finD(); } else majPistes(); };   // un vrai toucher juste après un défilement : le geste est fini, tout repart tout de suite
  ["pointerup", "touchend"].forEach(t => document.addEventListener(t, () => { if (toucheP) { clearTimeout(toucheP); reveilTouche(); } }, { capture: true, passive: true }));
  let toucheP = 0; const oublierTouche = () => { if (toucheP) { clearTimeout(toucheP); toucheP = 0; } };
  ["touchmove", "touchcancel", "pointercancel", "scroll"].forEach(t => document.addEventListener(t, oublierTouche, { capture: true, passive: true }));   // le doigt bouge : c'est un défilement, pas un toucher

  /* ---------- 1 bis. les têtes hors de l'écran (listes plus bas, podium défilé) : leurs animations s'arrêtent (dans tous les modes : on ne les voit pas) ---------- */
  // v24.29 : une tête qui ENTRE à l'écran pendant un défilement reste immobile jusqu'à la fin du geste (elles se remettaient toutes à bouger sous le doigt : la 1re cause de saccades du Classement)
  const arrivees = new Set(), reveillerTetes = () => { arrivees.forEach(t => t.classList.remove("hors-ecran")); arrivees.clear(); };
  const vues = new WeakSet(), ioTetes = window.IntersectionObserver ? new IntersectionObserver(l => l.forEach(e => { const t = e.target; if (e.isIntersecting && DEFILE) { arrivees.add(t); return; } arrivees.delete(t); t.classList.toggle("hors-ecran", !e.isIntersecting); })) : null;
  function suivreTetes() { if (!ioTetes) return; try { document.querySelectorAll(".tete").forEach(t => { if (!vues.has(t)) { vues.add(t); ioTetes.observe(t); } }); } catch (e) { } }

  /* ---------- 2. le mode repos (Économie et Aucune) ---------- */
  function endormir() {
    if (dort) return; dort = true; window.REPOS = true;
    document.body.classList.add("repos");
  }
  function reveiller() {
    dernier = Date.now();
    if (!dort) return; dort = false; window.REPOS = false;
    document.body.classList.remove("repos");
  }

  /* ---------- 3. « Aucune » : les animations sans fin (décor) sont arrêtées, une par une ; celles d'apparition finissent normalement ---------- */
  const figees = new Set();
  // v24.08 : une animation CSS ne se met plus en pause avec pause()/play() (une fois relancée ainsi, elle n'obéit plus aux règles « en pause » de la
  // feuille de style : le décor endormi se remettait à tourner après un défilement). On pose à la place un style « en pause » sur l'élément, puis on le retire.
  const posePause = a => { const el = a.effect && a.effect.target;
    if (el && el.style && !a.effect.pseudoElement && typeof CSSAnimation !== "undefined" && a instanceof CSSAnimation) { if (el._pz === undefined) { el._pz = el.style.animationPlayState; el.style.animationPlayState = "paused"; } return el; }
    a.pause(); return a; };
  const finPause = x => { if (x && x.style !== undefined && x._pz !== undefined) { x.style.animationPlayState = x._pz; delete x._pz; if (!x.getAttribute("style")) x.removeAttribute("style"); } else if (x && x.playState === "paused") x.play(); };
  const horsJeu = el => !el || !el.closest || !el.closest(JEUX + ", .ver-3d, [data-mouchard], .tuto");
  function figerTout() {
    try {
      if (!document.getAnimations || jeuOuvert()) return;   // pendant un jeu, rien de neuf n'est figé
      document.getAnimations().forEach(a => { try {
        const ef = a.effect, cible = ef && ef.target, tm = ef && ef.getTiming ? ef.getTiming() : null;
        if (!tm || tm.iterations !== Infinity || a.playState !== "running" || !horsJeu(cible)) return;
        a.pause(); figees.add(a); } catch (e) { } });
    } catch (e) { }
  }
  function defigerTout() { figees.forEach(a => { try { if (a.playState === "paused") a.play(); } catch (e) { } }); figees.clear(); }

  /* ---------- le réglage ---------- */
  function choisir(m) {
    if (!MODES.includes(m)) m = "eco";
    const avant = MODE; MODE = m; poserClasse();
    try { if (typeof stock !== "undefined") stock.set(CLE, m); else localStorage.setItem(CLE, m); } catch (e) { }
    if (avant === "aucune" && m !== "aucune") defigerTout();
    if (m === "complet") reveiller();
    if (m !== "aucune") reveil2D = Date.now() + EVEIL_MS;   // on voit tout de suite ce que ça change
    majPistes(); if (m === "aucune") figerTout();
    majChips();
    try { if (typeof GP_INST !== "undefined" && GP_INST && GP_INST.api && GP_INST.api.reveiller) GP_INST.api.reveiller(); } catch (e) { }
    try { window.dispatchEvent(new Event("versus-batterie")); } catch (e) { }
  }
  function majChips() { document.querySelectorAll("[data-anim]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.anim === MODE))); }
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-anim]"); if (b) { choisir(b.dataset.anim); return; }
    const q = e.target.closest && e.target.closest("[data-anim-aide]"); if (q) { e.preventDefault(); const p = document.getElementById("anim-aide"); if (!p) return;
      p.hidden = !p.hidden; q.setAttribute("aria-expanded", String(!p.hidden)); }
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", majChips); else majChips();
  // la phrase d'aide se replie à chaque ouverture des Réglages
  document.addEventListener("click", e => { if (!(e.target.closest && e.target.closest("#btn-reglages"))) return; const p = document.getElementById("anim-aide"), q = document.querySelector("[data-anim-aide]"); if (p) p.hidden = true; if (q) q.setAttribute("aria-expanded", "false"); }, true);

  window.BATTERIE = {
    mode: () => MODE, choisir, EVEIL_MS,
    /** piste.js : une piste 2D vient d'être montée → son décor suit tout de suite la règle (figé ou animé) */
    nouvelle2D(svg, api) { try { svg._api = api; majPistes(); } catch (e) { } },
    /** piste.js (api.pause(false) de la piste 2D) : le décor peut-il repartir ? */
    eveil2D: svg => eveillee(svg, svg && svg._api),
    /** piste.js (décor 3D de la course) : secondes de décor animé après l'arrivée ou un toucher sur la piste */
    decor3D: cv => MODE === "aucune" ? 0 : cv && cv.closest && cv.closest(".gp-plein.net") ? EVEIL_MS / 1000 : MODE === "complet" || (cv && cv.closest && cv.closest(".gp-plein")) ? 40 : EVEIL_MS / 1000,
    /** piste.js : plafond d'images par seconde (30 en Économie et Aucune, 60 en Toutes) */
    ips: () => MODE === "complet" ? 60 : 30,
    toucherPiste: () => { reveil2D = Date.now() + EVEIL_MS; majPistes(); },
    /** piste.js : la page défile en ce moment (les voitures de la carte 2D attendent la fin du geste) */
    defile: () => DEFILE,
    majPistes
  };

  ["pointerdown", "touchstart", "keydown", "wheel"].forEach(t => document.addEventListener(t, reveiller, { capture: true, passive: true }));
  ["pointerdown", "touchstart"].forEach(t => document.addEventListener(t, toucherPiste, { capture: true, passive: true }));
  // Théo, 02/12 (nuit) : « on ne peut pas défiler le Podium » → pendant qu'on fait défiler, TOUT le décor animé se met en pause (rien ne se redessine
  // sous le doigt) ; 0,3 s après le dernier défilement, il reprend s'il est éveillé. Le défilement ne réveille plus le décor à lui seul.
  const FIN_MS = 1000;   // v24.29 : 1 s (avant 0,3 s) : entre deux coups de pouce, le décor ne repart plus pour s'arrêter aussitôt (chaque bascule bloquait l'écran jusqu'à 0,2 s sur un téléphone lent)
  let finDefile = 0, DEFILE = false, derDefile = 0;
  /** les voitures avancent sur la carte 2D de la page (l'animation d'arrivée) : ce n'est pas un jeu, le décor peut se figer pendant qu'on fait défiler */
  const courseSurPage = () => { const pi = document.getElementById("gp-piste"); return !!pi && course2DPage(pi); };
  const finD = () => { const r = derDefile + FIN_MS - performance.now(); if (r > 10) { finDefile = setTimeout(finD, r); return; } DEFILE = false; dernier = Date.now(); relancerCss(); reveillerTetes(); majPistes(); };
  // v24.05 (Théo, 17/12/2026 : « fluide comme une vraie appli ») : pendant le défilement, les animations CSS décoratives (têtes qui bougent, clignements,
  // étincelles, icônes) se mettent aussi en pause, une par une (sans classe sur la page : aucun recalcul de style global), et reprennent au lâcher.
  let figeesD = [];
  const figerCss = () => { try { figeesD = document.getAnimations().filter(a => a.playState === "running" && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest("main") && !a.effect.target.closest("canvas, .mj-plein, .gp-plein, .av-ov")); figeesD = figeesD.map(posePause); } catch (e) { figeesD = []; } };
  const relancerCss = () => { const l = figeesD; figeesD = []; l.forEach(a => { try { finPause(a); } catch (e) { } }); };   // (une classe sur body forçait un recalcul de style de toute la page à chaque défilement : on ne touche qu'aux pistes)
  document.addEventListener("scroll", () => {
    try { derDefile = performance.now(); if (DEFILE) return;   // le travail une seule fois par geste, pas à chaque cran
      if (!enJeu() || (courseSurPage() && !jeuOuvert())) figerCss(); DEFILE = true; svgs().forEach(sv => { try { if (!sv.animationsPaused()) sv.pauseAnimations(); } catch (e) { } });
      finDefile = setTimeout(finD, FIN_MS); } catch (e) { }
  }, { capture: true, passive: true });
  document.addEventListener("scroll", () => { if (!majPistes.f) majPistes.f = setTimeout(() => { majPistes.f = 0; majPistes(); }, 250); }, { capture: true, passive: true });   // une piste qui sort de l'écran s'arrête vite
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { reveiller(); majPistes(); } });
  setInterval(() => {
    try {
      if (document.hidden) return;
      const roule = courseRoule();   // une course vient de finir : le délai du repos repart de l'arrivée ; une course qui part réveille l'écran
      if (roule && dort) reveiller(); if (roule || (majPistes.roulait && !roule)) dernier = Date.now(); majPistes.roulait = roule;
      if (MODE !== "complet" && !dort && Date.now() - dernier > REPOS_MS && !enJeu()) endormir();
      if (MODE === "complet" && dort) reveiller();
      majPistes(); suivreTetes();
      if (MODE === "aucune") figerTout();
    } catch (e) { /* jamais bloquant */ }
  }, 1000);
})();
