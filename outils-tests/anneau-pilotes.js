/* Tests seulement · 💍 les pilotes automatiques de l'Anneau invisible (jamais livrés aux joueurs : js/15-anneau.js ne les contient pas).
   Dans un navigateur de test : injecté APRÈS js/15-anneau.js (il lit window.__AN_MOTEUR et pose window.__AN_PILOTE) ; dans Node : require(), avec le moteur.
   Niveaux : parfait (réaction 0,25 s, aucune erreur), tresbon, moyen, debutant. simuler(M, niveau, graine, maxPas) joue une marche entière sans dessin. */
(function (racine) {
  "use strict";
  /* ANNEAU-PILOTES-DEBUT · les pilotes automatiques (aperçu admin : fantômes inventés ; tests : équilibrage et « humain parfait ») */
  const NIVEAUX = {
    parfait: { R: 15, sR: 0, on: 1, off: 0, sp: 1, bruit: 0, lapse: 0 },                  // réaction 0,25 s, aucune erreur
    tresbon: { R: 19, sR: 3, on: 5, off: 3, sp: 6, bruit: 3, lapse: 0.006 },
    moyen: { R: 34, sR: 8, on: 8, off: 8, sp: 9, bruit: 6, lapse: 0.03 },
    debutant: { R: 36, sR: 10, on: 10, off: 12, sp: 6, bruit: 9, lapse: 0.08 } };
  function pilote(M, niv, graine) {
    const N = typeof niv === "string" ? NIVEAUX[niv] : niv; let s = (graine || 7) >>> 0;
    const r = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const g = () => (r() + r() + r() - 1.5) * 2;
    let R = N.R, on = N.on, off = N.off, sp = N.sp, dernier = -1e9, lapseFin = -1, voulu = false, tire = 0;
    return E => {
      if (E.n >= tire) { tire = E.n + 30; R = Math.max(12, Math.round(N.R + g() * N.sR)); on = Math.max(0, Math.round(N.on + g() * N.bruit)); off = Math.max(0, Math.round(N.off + g() * N.bruit)); sp = Math.max(0, Math.round(N.sp + g() * N.bruit)); }
      if (E.attente) return (voulu = false);
      if (E.n < lapseFin) return voulu;
      if (N.lapse && r() < N.lapse / 60 * 6) { lapseFin = E.n + 20 + Math.floor(r() * 30); return voulu; }
      const S = M.segment(E.seg), t0 = E.n - E.n0, tc = E.n - R - E.n0, v = M.vitesse(E.x) * (voulu && S.pont ? M.LENT : 1) * M.DT, H = Math.max(on, sp) + 1;
      let bientot = false, spec = false;
      for (let j = 0; j <= H; j++) { const x = E.x + v * (j + 1); if (x >= S.x1) break;
        if (j <= on && !bientot && M.voit(S, t0 + j, x, tc)) bientot = true;
        if (j <= sp && !spec && M.spectre(S, x)) spec = true; }
      if (M.voit(S, t0, E.x + v, tc)) dernier = E.n;
      return (voulu = (bientot || E.n - dernier <= off) && !spec);
    };
  }
  /** une partie complète simulée (sans dessin) : { m, n, perdu, bascules, fin, fantome } ; impossibles = vies perdues sans solution (annonce trop tardive, contraintes incompatibles) */
  function simuler(M, niv, graine, maxTicks) {
    const E = M.nouvelle(), p = pilote(M, niv, graine), bascules = [], imp = []; let v = false, nPerdu = 0;
    while (!E.fini && E.n < (maxTicks || M.MAX_TICKS)) {
      const w = p(E); if (w !== v) { v = w; bascules.push(E.n); }
      const n = E.n, S = M.segment(E.seg); E.ev.length = 0; M.pas(E, v);
      if (E.perdu.length > nPerdu) { nPerdu = E.perdu.length; const [quoi] = E.perdu[nPerdu - 1], S2 = M.segment(E.seg), t = n - E.n0;
        if ((quoi === "oeil" || quoi === "garde") && !M.voit(S2, t, E.x, t - 15)) imp.push(["tardif", quoi, n, Math.floor(E.x)]);
        if (quoi === "spectre" && M.voit(S2, t, E.x)) imp.push(["incompatible", quoi, n, Math.floor(E.x)]); }
    }
    const R = M.rejouer(bascules, E.n);
    return { m: Math.floor(E.x), x: E.x, n: E.n, s: E.n / M.HZ, perdu: E.perdu, imp, bascules, code: M.coder(bascules), fantome: R ? R.fantome : "", rejoue: R ? R.m : -1, seg: E.seg };
  }
  /* ANNEAU-PILOTES-FIN */
  const api = { NIVEAUX, pilote, simuler };
  racine.__AN_PILOTES = api;
  if (racine.__AN_MOTEUR && racine.__AN_AUTO) racine.__AN_PILOTE = (niv, graine) => racine.__AN_AUTO(niv ? pilote(racine.__AN_MOTEUR.M, niv, graine) : null);
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
