/* 🗡️ « si le couteau touche À L'ÉCRAN l'ornithoptère, il est abattu » : le test, avec les VRAIS dessins (embOrni, embCouteau de js/pj/embuscade.js,
   tracés sur une fausse toile qui note chaque forme remplie ou tracée, transformations comprises).
   fichierJeu : le texte de js/pj/embuscade.js ; commun : le bloc PJ-COMMUN. Rend { tirs, recouvrements, nonComptes, exemples, … }
   🎭 Un habillage (ex. ⚔️ le sabre lancé, js/pj/sabrelance.js) : o.habillage = le texte de son fichier, o.dessins = { cible: "sabreTie",
   couteau: "sabreLame" } (les noms de SES fonctions de dessin) : le même test, avec ses dessins à lui. */
module.exports = function toucheEcran(fichierJeu, commun, o) {
  o = o || {}; const vm = require("vm");
  const ctx = { console, Math, reduit: false, PJ_JEUX: {}, pjEnregistrer(id, d) { ctx.PJ_JEUX[id] = d; }, pjHabiller() { }, avRond() { }, avTexte() { }, avBorne: (v, a, b) => Math.max(a, Math.min(b, v)), pjSon() { }, pjVibrer() { } };
  vm.createContext(ctx); const D = o.dessins || { cible: "embOrni", couteau: "embCouteau" };
  vm.runInContext(commun + "\n" + fichierJeu + "\n" + (o.habillage || "") + "\nthis.F = { moteur: pjMoteurEmbuscade_, embOrni: " + D.cible + ", embCouteau: " + D.couteau + ", pjGraine_ };", ctx);
  const F = ctx.F;
  /* la fausse toile : chaque fill / fillRect / stroke devient des polygones (coordonnées de l'écran) */
  function toile() {
    let m = [1, 0, 0, 1, 0, 0], pile = [], chemin = [], cour = null; const formes = [];
    const ap = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
    const c = { formes, globalAlpha: 1, lineWidth: 1, fillStyle: "", strokeStyle: "",
      save() { pile.push(m.slice()); }, restore() { m = pile.pop() || m; },
      translate(x, y) { m = [m[0], m[1], m[2], m[3], m[4] + m[0] * x + m[2] * y, m[5] + m[1] * x + m[3] * y]; },
      scale(a, b) { m = [m[0] * a, m[1] * a, m[2] * b, m[3] * b, m[4], m[5]]; },
      rotate(a) { const co = Math.cos(a), si = Math.sin(a); m = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, m[2] * co - m[0] * si, m[3] * co - m[1] * si, m[4], m[5]]; },
      beginPath() { chemin = []; cour = null; }, closePath() { },
      moveTo(x, y) { cour = [ap(x, y)]; chemin.push(cour); cour.loc = [x, y]; }, lineTo(x, y) { if (!cour) c.moveTo(x, y); else { cour.push(ap(x, y)); cour.loc = [x, y]; } },
      quadraticCurveTo(cx, cy, x, y) { const [x0, y0] = cour.loc; for (let i = 1; i <= 12; i++) { const t = i / 12; cour.push(ap((1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y)); } cour.loc = [x, y]; },
      ellipse(x, y, rx, ry, r, a0, a1) { cour = []; chemin.push(cour); for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * Math.PI; cour.push(ap(x + rx * Math.cos(a), y + ry * Math.sin(a))); } cour.loc = [x, y]; },
      arc(x, y, r) { c.ellipse(x, y, r, r); },
      fill() { chemin.forEach(p => { if (p.length > 2) formes.push(p.slice()); }); },
      fillRect(x, y, w, h) { formes.push([ap(x, y), ap(x + w, y), ap(x + w, y + h), ap(x, y + h)]); },
      stroke() { const e = c.lineWidth / 2; chemin.forEach(p => { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * e, ny = (b[0] - a[0]) / L * e;
        formes.push([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]); } }); },
      setLineDash() { } };
    return c;
  }
  const dedans = (p, pl) => { let r = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const a = pl[i], b = pl[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
  const coupe = (a, b, c, d) => { const q = (p, r, s) => (r[0] - p[0]) * (s[1] - p[1]) - (r[1] - p[1]) * (s[0] - p[0]); return q(c, d, a) * q(c, d, b) < 0 && q(a, b, c) * q(a, b, d) < 0; };
  const recouvre = (A, B) => { for (const a of A) for (const b of B) { if (dedans(a[0], b) || dedans(b[0], a)) return true; for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) if (coupe(a[i], a[(i + 1) % a.length], b[j], b[(j + 1) % b.length])) return true; } return false; };
  // l'ornithoptère dessiné, ailes dans 5 positions du battement (sin = −1 … 1) : il « touche » si l'une d'elles touche
  const BATT = [-1, -.5, 0, .5, 1].map(s => Math.asin(s) / 30);
  const dessinOrni = (x, y, dir) => BATT.map(h => { const c = toile(); F.embOrni(c, x, y, dir, h, false); return c.formes; });
  const dessinCouteau = (x, y, a) => { const c = toile(); F.embCouteau(c, x, y, a); return c.formes; };
  /* la partie : des tireurs (robots qui visent, + un tireur au hasard qui arrose le ciel) ; à chaque instant (pas de o.pas ms), chaque couteau
     encore en vol contre chaque ornithoptère vivant : s'ils se recouvrent À L'ÉCRAN, ce couteau doit l'abattre (au plus tard au pas suivant du moteur) */
  const M0 = F.moteur(), neuf = !!M0.couteau, ouK = (M, k, w) => neuf ? M.couteau(k, w) : (u => ({ x: M.X0 + (k.x - M.X0) * u, y: M.Y0 + (k.y - M.Y0) * u - 160 * u * (1 - u), u }))((w - k.wl) / M.VOL);
  const angle = (M, k, w) => { if (!neuf) { const u = (w - k.wl) / M.VOL; return Math.atan2(k.y - M.Y0, k.x - M.X0) + u * 12; } const p = M.couteau(k, w), a = M.couteau(k, w - 12); return Math.atan2(p.y - a.y, p.x - a.x) + p.u * 9; };
  const dirO = (M, ob, w) => ob.dir || ((M.pos(ob, w + 16) || M.pos(ob, w)).x >= M.pos(ob, w).x ? 1 : -1);
  function hasard(g) { let a = g >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const gauss = r => { let s = 0; for (let i = 0; i < 6; i++) s += r(); return (s - 3) * Math.SQRT2; };
  let tirs = 0, recouv = 0, nonComptes = 0, perdus = 0, horsDessin = 0, abattus = 0; const ex = [];
  const tireurs = o.tireurs || [{ tau: 140 }, { tau: 90 }, { tau: 55 }, { hasard: true }];
  for (const T of tireurs) for (let seed = 1; seed <= (o.parties || 5); seed++) {
    const M = F.moteur(), E = M.nouvelle(o.graine || F.pjGraine_("embuscade", "202701-2", "", false)), r = hasard(seed * 7 + (T.tau || 3)), vis = {}; E.ev = [];
    const vus = new Map(); let t = 0;
    while (!E.fini && t < (o.lim || 150000)) {
      t += o.pas || 1; M.avancer(E, t);
      for (const e of E.ev) if (e.k === "abattu" || e.k === "coeur") abattus++;
      E.ev = [];
      // l'image : chaque couteau en vol contre chaque ornithoptère vivant
      for (const k of E.couteaux) { if (vus.has(k)) continue; const p = ouK(M, k, E.w); let K = null;
        for (const ob of E.ornis) { if (ob.mort >= 0) continue; const q = M.pos(ob, E.w); if (!q || Math.abs(q.x - p.x) > 60 || Math.abs(q.y - p.y) > 50) continue;
          K = K || dessinCouteau(p.x, p.y, angle(M, k, E.w));
          if (dessinOrni(q.x, q.y, dirO(M, ob, E.w)).some(f => recouvre(K, f))) { vus.set(k, { ob, w: E.w, u: p.u, x: p.x, y: p.y, q }); recouv++; break; } } }
      // les tirs
      if (E.t - E.dernierTir >= M.RECHARGE) {
        if (T.hasard) { if (r() < .08) { M.geste(E, [t, Math.floor(r() * 320), 40 + Math.floor(r() * 260)]); tirs++; } }
        else for (const ob of E.ornis) { if (ob.mort >= 0 || vis[ob.id] || E.w - ob.t0 < 400) continue; const p = M.pos(ob, E.w + M.VOL + gauss(r) * T.tau); if (!p || p.u < .1 || p.u > .9 || p.y > M.PLAFOND_Y) continue;
          const v = M.vent(E, E.w) * (1 + gauss(r) * .4); M.geste(E, [t, Math.max(0, Math.round(p.x - v * M.VOL / 1000 + gauss(r) * 8)), Math.max(0, Math.round(p.y + gauss(r) * 8))]); tirs++; vis[ob.id] = 1; break; } }
      // les couteaux qui ont recouvert un ornithoptère et ne volent plus : l'ont-ils abattu (au plus tard 1 ms après l'image) ?
      for (const [k, s] of [...vus]) { if (E.couteaux.includes(k)) { if (E.w - s.w > (neuf ? 1.001 : 1e9) && !(s.ob.mort >= 0)) { /* toujours en vol 1 ms après : raté */ } else continue; }
        vus.delete(k); const bon = s.ob.mort >= 0 && s.ob.mort <= s.w + (neuf ? 1 : M.VOL) && !s.ob.fui;
        if (!bon) { nonComptes++; if (!E.ornis.some(x => x.mort >= 0 && !x.fui && Math.abs(x.mort - (k.wa)) < 1e-9)) perdus++; if (ex.length < 3) ex.push({ u: +s.u.toFixed(2), couteau: [+s.x.toFixed(1), +s.y.toFixed(1)], orni: [+s.q.x.toFixed(1), +s.q.y.toFixed(1)] }); } }
    } }
  // la boîte du dessin de l'ornithoptère (vers la droite, toutes positions d'ailes) : la zone de touche du moteur doit la contenir
  const pts = [].concat(...dessinOrni(0, 0, 1).map(fs => [].concat(...fs))), boite = { av: Math.max(...pts.map(p => p[0])), ar: -Math.min(...pts.map(p => p[0])), bas: Math.max(...pts.map(p => p[1])), haut: -Math.min(...pts.map(p => p[1])) };
  return { tirs, recouvrements: recouv, abattus, nonComptes, perdus, exemples: ex, boite };
};
