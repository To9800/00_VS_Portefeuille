/* Chaque grand jeu : sim(niveau, n) → score (plus grand = mieux ; le ver : −chrono en dixièmes) ; niveaux D, M, B, TB, P */
const { charger, WT, mix, ent, alea } = require("./charge.js"), path = require("path"), fs = require("fs");   // (tests seulement)
const J = {};
J.ver = () => { const sb = charger("12-ver.js"), M = sb.__VER_MOTEUR;
  // pilote bruité (tests seulement) : retard de réaction, doigt qui tremble (bruit lissé), écarts du centre, gourmandise et raccourcis selon le niveau
  const NV = { D: { reac: .6, look: .22, dec: .55, vent: .3, sig: 40, gour: 0, racc: 0 }, M: { reac: .45, look: .3, dec: .35, vent: .5, sig: 28, gour: 1, racc: .2 },
    B: { reac: .33, look: .4, dec: .15, vent: .8, sig: 18, gour: 1, racc: .6 }, TB: { reac: .28, look: .43, dec: .08, vent: .9, sig: 10, gour: 1, racc: .9 }, P: { reac: .25, look: .45, dec: 0, vent: 1, sig: 0, gour: 1, racc: 1 } };
  return { unite: "dixièmes (chrono)", sim: (niv, g) => { const r = alea(g * 977 + 13), N = NV[niv], o = { reac: N.reac, look: N.look * (1 + (r() - .5) * .2), decale: N.dec * (r() * 2 - 1), vent: N.vent, gourmand: N.gour, racc: r() < N.racc ? 1 : 0 };
      const S = M.nouvelle(), q = [], d = Math.round(o.reac * 120); let bruit = 0, k = 0;
      while (!S.fin && S.n < 400 * 120) { if (k++ % 60 === 0) o.decale = Math.max(-.8, Math.min(.8, o.decale * .7 + (r() - .5) * N.dec)); const c = M.guide(S, o); bruit = bruit * .98 + (r() - .5) * N.sig * .3; q.push([Math.round(Math.max(0, Math.min(M.W, c[0] + bruit))), c[1]]); if (q.length > d + 2) q.shift();
        const t = q.length > d ? q[q.length - 1 - d] : [M.W / 2, M.BAS - 40]; M.pas(S, t[0], t[1]); S.ev.length = 0; }
      return S.fin ? (process.env.VER_FIN ? -Math.round((S.nc / 120 + S.pen / 10) * 1000) : -Math.round(S.chrono * 10)) : -99999; } }; };
J.hibou = () => { const sb = charger("13-hibou.js", { __HIB_TEST: true }, process.env.DEP ? [["S.livrees += gain;", "S.livrees += gain; S.tk = S.t;"], ["delete r.S; return r;", "r.tk = r.S.tk; delete r.S; return r;"]] : null), N = sb.__NIV; const TB = Object.assign({}, N.bon, { bruit: 3, pas: .04, tour: { reaction: .3, geste: .22 } });
  const lv = { D: "debutant", M: "moyen", B: "bon", TB: TB, P: "humain" };
  return { unite: "points", sim: (niv, g) => { const r = sb.__HIB_SIM(lv[niv], g, 1800); return process.env.DEP ? r.lettres * 1e6 - Math.round((r.tk || 0) * 60) : r.lettres; } }; };
J.croquet = () => { const sb = charger("14-croquet.js", { __CQ_TEST: true }), N = sb.__NIV; const TB = mix(N.bon, N.parfait, .5); TB.forces = N.parfait.forces; TB.n = 7; TB.balaye = 75; TB.prudent = 7;
  const lv = { D: "debutant", M: "moyen", B: "bon", TB: TB, P: "parfait" };
  return { unite: "points", sim: (niv, g) => sb.__CQ_SIM(lv[niv], g).pts }; };
J.anneau = () => { global.window = { __AN_TEST: true }; global.navigator = {}; new Function(fs.readFileSync(path.join(WT, "js", "15-anneau.js"), "utf8"))();
  const PIL = require(path.join(WT, "outils-tests", "anneau-pilotes.js")), M = window.__AN_MOTEUR.M, N = PIL.NIVEAUX; const B = ent(mix(N.moyen, N.tresbon, .5));
  const lv = { D: "debutant", M: "moyen", B: B, TB: "tresbon", P: "parfait" };
  return { unite: "mètres", sim: (niv, g) => { const r = PIL.simuler(M, lv[niv], g, M.MAX_TICKS); return process.env.DEP ? r.m * 1e6 + Math.floor((r.x - r.m) * 1000) : r.m; } }; };   // DEP : à mètres égaux, les millimètres (comme le serveur)
J.montagnes = () => { const sb = charger("16-montagnes.js"), N = sb.__NIV; const TB = mix(N.bon, N.parfait, .5); TB.hes = Math.round(TB.hes); TB.cherche = false;
  const lv = { D: "debutant", M: "moyen", B: "bon", TB: TB, P: "parfait" };
  return { unite: "points", sim: (niv, g) => sb.__MT_SIM(lv[niv], g, 3600).pts }; };
const std = (fic, SIM, champ, extra) => () => { const sb = charger(fic, extra), N = sb.__NIV; N.TB = ent(mix(N.bon, N.parfait, .5)); if (N.bon.vue) N.TB.vue = Math.round((N.bon.vue + (N.parfait.vue || N.bon.vue * 1.3)) / 2);
  const lv = { D: "debutant", M: "moyen", B: "bon", TB: "TB", P: "parfait" };
  return { unite: champ, sim: (niv, g) => sb[SIM](lv[niv], g, 1800)[champ] }; };
J.croiseur = std("26-croiseur.js", "__CR_SIM", "pts");
J.coupdefeu = std("27-coup-de-feu.js", "__CF_SIM", "pts");
J.fuite = std("28-fuite.js", "__FU_SIM", "m");
J.chocolaterie = std("29-chocolaterie.js", "__CHO_SIM", "n");
J.traversee = () => { if (!process.env.DEP) return std("29-traversee.js", "__TR_SIM", "iles")();
  const sb = charger("29-traversee.js", {}, [["return Object.assign(M.bilan(S), {", "return Object.assign(M.bilan(S), { yy: S.y,"]]), N = sb.__NIV; N.TB = ent(mix(N.bon, N.parfait, .5)); N.TB.vue = Math.round((N.bon.vue + N.parfait.vue) / 2);
  const lv = { D: "debutant", M: "moyen", B: "bon", TB: "TB", P: "parfait" };
  return { unite: "iles+t", sim: (niv, g) => { const r = sb.__TR_SIM(lv[niv], g, 1800); return process.env.DEP === "t" ? r.iles * 1e6 - (r.tk || 0) : r.iles * 1e6 + Math.min(999999, Math.floor(1e6 * (r.yy - sb.__TR_MOTEUR.ileY(r.iles)) / (sb.__TR_MOTEUR.ileY(r.iles + 1) - sb.__TR_MOTEUR.ileY(r.iles)))); } }; };
J.grappin = std("31-grappin.js", "__GRP_SIM", "m");
module.exports = J;
