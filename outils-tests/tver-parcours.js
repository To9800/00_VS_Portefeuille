/* Test (ver v2, 04/12/2026) · 🪱 « Chevaucher le ver » : le parcours et l'équilibre, avec les pilotes automatiques (sans dessin, moteur de js/12-ver.js).
   1. le même parcours pour tous, à chaque partie (graine fixe) ; les étapes (canyon, crevasses, prairie, tempête) ;
   2. jamais d'impossible : le chemin sûr est toujours libre (aucun rocher, crevasse ou falaise sur son centre), le pilote parfait arrive sans un choc,
      le chemin d'Épice aussi ; un doigt immobile finit quand même ;
   3. deux routes : 3 chemins d'Épice étroits pleins d'Épice et de moissonneuses ; le ver géant 4 fois, aux mêmes endroits, toujours esquivable ;
   4. chaque obstacle visible au moins 0,6 s avant ; les chronos s'étagent ; une bonne course entre 60 et 90 s ; le Baron (600 points de vie) ;
   5. ce que valent l'Épice, une proie, une frénésie, un chemin d'Épice (mesuré par simulation, pour que les règles affichées disent vrai) ;
   6. le moteur : mêmes gestes → même chrono, aucun calcul qui change d'un navigateur à l'autre, et (dépôt privé à côté) le serveur a EXACTEMENT le même.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tver-parcours.js  (PORT=…, APP_SCRIPTS=… pour comparer au serveur) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8771;
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext()).newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.goto("http://localhost:" + PORT + "/version.js"); await p.setContent("<!doctype html><title>t</title><body></body>"); await p.addScriptTag({ url: "http://localhost:" + PORT + "/js/12-ver.js" });
  const SRC = fs.readFileSync(path.join(__dirname, "..", "js", "12-ver.js"), "utf8"), BLOC = SRC.slice(SRC.indexOf("function vsVerMoteur_"), SRC.indexOf("/* MOTEUR-VER>> */"));
  const R = await p.evaluate(BLOC => {
    const M = __VER_MOTEUR, P = M.P, out = {};
    const NIV = { bon: { reac: .32, look: .4, gourmand: 1, decale: .15, vent: .8 }, parfait: { reac: .25, look: .45 }, gourmand: { reac: .25, look: .45, gourmand: 1 }, epice: { reac: .25, look: .45, gourmand: 1, racc: 1 } };
    /** une course du pilote o ; avant(S) au départ, chaque(S) à chaque pas (pour retirer quelque chose et mesurer ce qu'il vaut) */
    const course = (o, avant, chaque) => { const S = M.nouvelle(), q = [], d = Math.round(o.reac * 120); if (avant) avant(S);
      while (!S.fin && S.n < 300 * 120) { q.push(M.guide(S, o)); if (q.length > d + 2) q.shift(); const t = q.length > d ? q[q.length - 1 - d] : [M.W / 2, M.BAS - 40];
        if (chaque) chaque(S); M.pas(S, t[0], t[1]); S.ev.length = 0; }
      return { fin: S.fin, exact: S.nc / 120 + S.pen / 10, chrono: S.chrono, chocs: S.chocs, epice: S.epice, manges: S.manges, fren: S.frenesies, racc: S.racc, S }; };
    // 1. le même parcours pour tous
    const sig = Q => JSON.stringify([Q.rocs, Q.crev, Q.epice, Q.proies, Q.pass, Q.geants, Q.murs, Q.vent, Q.fourches.map(f => [f.s0, f.s1, f.cote, f.pts])]);
    const M2 = new Function(BLOC + "; return vsVerMoteur_();")();   // un 2e moteur tout neuf, comme sur un autre téléphone
    out.memeParcours = sig(P) === sig(M2.P) && sig(P).length > 1000;
    out.phases = M.PHASES.map(ph => [ph.id, ph.s]);
    // 2. jamais d'impossible
    const sims = {}; for (const n of ["parfait", "gourmand", "epice", "bon", "moyen", "debutant"]) { const s = __VER_SIM(n); sims[n] = { chrono: s.chrono, chocs: s.chocs, manges: s.manges, epice: s.epice, fren: s.frenesies, racc: s.racc, fin: s.fin, gestes: s.gestes, f: s.f, b: s.b }; }
    out.sims = sims;
    const bloque = [];
    for (let s = 0; s <= M.L; s += 5) { const pa = M.passageA(P.pass, s), c = pa.c;
      for (const o of P.rocs) { if (Math.abs(o.s - s) > 40) continue; const t = M.toucheRoc(o); if ((o.x - c) * (o.x - c) + (o.s - s) * (o.s - s) < t * t) bloque.push(["roc", s]); }
      for (const cv of P.crev) if (Math.abs(cv.s - s) < cv.h / 2 + 6 && c > cv.x0 - 6 && c < cv.x1 + 6) bloque.push(["crevasse", s]);
      if (!M.dansCouloir(c, s)) bloque.push(["falaise", s]); }
    out.bloque = bloque.slice(0, 5); out.nbBloque = bloque.length; out.largeurMin = Math.min(...P.pass.map(q => q.w));
    const immo = (() => { const S = M.nouvelle(); while (!S.fin && S.n < 400 * 120) { M.pas(S, M.W / 2, M.BAS - 40); S.ev.length = 0; } return { fin: S.fin, chrono: S.chrono, chocs: S.chocs }; })();
    out.immo = immo;
    // 3. deux routes, le ver géant
    out.fourches = P.fourches.map(f => { const ep = P.epice.filter(e => e.s >= f.s0 && e.s <= f.s1 && M.passageA(f.pts, e.s) && Math.abs(e.x - M.passageA(f.pts, e.s).c) < 40).length,
      mo = P.proies.filter(q => q.s >= f.s0 && q.s <= f.s1 && q.type === "moissonneuse").length;
      let wr = 999, ws = 999; for (let s = f.s0 + 700; s <= f.s1 - 700; s += 20) { wr = Math.min(wr, M.passageA(f.pts, s).w); ws = Math.min(ws, M.passageA(P.pass, s).w); }
      return { s0: f.s0, s1: f.s1, ep, mo, wr: Math.round(wr), ws: Math.round(ws) }; });
    out.geants = P.geants.map(g => g.s);
    out.geantsTouches = ["parfait", "epice"].map(n => { let t = 0; const S0 = course(NIV[n]).S; for (let i = 0; i < P.geants.length; i++) t += S0.gt[i] ? 1 : 0; return t; });
    // 4. visible ≥ 0,6 s : la tête ne monte jamais au-dessus de HAUT ; mesuré sur les rochers, tête tout en haut
    out.tTheorie = M.HAUT / M.VMAX;
    const mesure = haut => { const S = M.nouvelle(), q = [], vu = new Float64Array(P.rocs.length).fill(-1), passe = new Uint8Array(P.rocs.length); let mini = 99;
      while (!S.fin && S.n < 120 * 300) { q.push(M.guide(S, NIV.epice)); const t = q.length > 30 ? q[q.length - 31] : [M.W / 2, M.BAS]; const hs0 = M.teteS(S);
        M.pas(S, t[0], haut ? M.HAUT : t[1]); S.ev.length = 0; const hs = M.teteS(S), top = S.dist + M.H;
        for (let i = Math.max(0, S.ir - 3); i < P.rocs.length; i++) { const o = P.rocs[i]; if (o.s > top) break; if (vu[i] < 0) vu[i] = S.n; if (!passe[i] && hs >= o.s) { passe[i] = 1; if (S.etat === "course" && hs0 < o.s) mini = Math.min(mini, (S.n - vu[i]) / 120); } } }
      return mini; };
    out.visBas = mesure(false); out.visHaut = mesure(true);
    // 5. ce que valent les choses (secondes gagnées, en moyenne)
    const ref = course(NIV.parfait), refG = course(NIV.gourmand), refR = course(NIV.epice);
    const sansE = course(NIV.gourmand, S => S.ep.fill(1)), sansP = course(NIV.gourmand, S => S.pm.fill(1));
    out.vEpice = (sansE.exact - refG.exact) / Math.max(1, refG.epice);
    out.vProie = (sansP.exact - refG.exact) / Math.max(1, refG.manges);   // (frénésies comprises : sans proie, pas de frénésie)
    // une frénésie, pour un bon joueur (sur le chemin d'Épice, avec beaucoup d'élan, elle rapporte moins : le ver va déjà presque aussi vite)
    const refB = course(NIV.bon), sansF = course(NIV.bon, null, S => { if (S.fren > 0) S.fren = 0; }), sansFR = course(NIV.epice, null, S => { if (S.fren > 0) S.fren = 0; });
    out.vFren = (sansF.exact - refB.exact) / Math.max(1, refB.fren); out.vFrenR = (sansFR.exact - refR.exact) / Math.max(1, refR.fren);
    out.vRacc = (refG.exact - refR.exact) / Math.max(1, refR.racc);
    out.ref = [ref.exact, refG.exact, refR.exact, sansE.exact, sansP.exact, sansF.exact].map(x => +x.toFixed(1));
    out.epice = P.epice.length; out.proies = P.proies.length; out.moissonneuses = P.proies.filter(q => q.type === "moissonneuse").length; out.rocs = P.rocs.length; out.crev = P.crev.length; out.vent = P.vent.length;
    // la fin plus rapide : la vitesse de base monte, un choc coûte plus cher
    out.pen = [M.penalite(0, "roc"), M.penalite(M.L, "roc"), M.penalite(M.L / 2, "geant")];
    // 6. rejoué
    out.rejoue = ["parfait", "epice", "moyen"].map(n => { const R = M.rejouer(sims[n].gestes, 1e7); return !!R && R.chrono === sims[n].chrono && R.f === sims[n].f && R.b === sims[n].b && R.frenesies === sims[n].fren && R.racc === sims[n].racc; });
    out.sim2 = __VER_SIM("moyen").chrono === sims.moyen.chrono && __VER_SIM("epice").chrono === sims.epice.chrono;
    return out;
  }, BLOC);
  const S = R.sims, f1 = x => x.toFixed(2).replace(".", ",");
  console.log("   chronos : " + Object.entries(S).map(([n, s]) => n + " " + s.chrono + " s (" + s.chocs + " chocs, " + s.manges + " proies, ✨ " + s.epice + ", 🔥 " + s.fren + ", 🔀 chemins d'Épice " + s.racc + ")").join(" · "));
  console.log("   étapes : " + JSON.stringify(R.phases) + " · chemins d'Épice : " + JSON.stringify(R.fourches) + " · géants : " + R.geants.join(", "));
  ok(R.memeParcours, "le même parcours pour tous, à chaque partie : un 2e moteur tout neuf construit exactement les mêmes rochers, crevasses, Épice, proies, falaises, géants et rafales");
  ok(R.phases.length === 5 && R.vent >= 3, "les étapes : 5 (erg, canyon, crevasses, prairie, tempête), avec " + R.vent + " rafales de vent dans la tempête", R.phases);
  ok(R.nbBloque === 0 && R.largeurMin >= 90, "le chemin sûr est toujours libre : son centre n'est jamais touché par un rocher, une crevasse ou une falaise (largeur ≥ " + Math.round(R.largeurMin) + " u, la tête en fait 36)", R.bloque);
  ok(S.parfait.fin && S.parfait.chocs === 0, "jamais d'impossible : le pilote « humain parfait » (réaction 0,25 s) arrive sans un seul choc", S.parfait);
  ok(S.epice.fin && S.epice.chocs === 0 && S.epice.racc === 3, "les 3 chemins d'Épice se passent sans choc (pilote parfait qui les prend tous)", S.epice);
  ok(R.immo.fin, "la course finit toujours : un doigt immobile arrive quand même (" + R.immo.chrono + " s, " + R.immo.chocs + " chocs)", R.immo);
  ok(R.fourches.length === 3 && R.fourches.every(f => f.ep >= 4 && f.mo >= 1 && f.wr < f.ws), "deux routes : 3 chemins d'Épice plus étroits que le chemin sûr, chacun avec de l'Épice et au moins une moissonneuse", R.fourches);
  ok(JSON.stringify(R.geants) === "[9100,16500,20200,28300]" && R.geantsTouches.every(t => t === 0), "le ver géant : 4 passages, toujours aux mêmes endroits, et les pilotes prudents l'esquivent", { g: R.geants, t: R.geantsTouches });
  ok(R.tTheorie >= .6 && R.visBas >= .6 && R.visHaut >= .6, "chaque obstacle est visible au moins 0,6 s avant : en théorie " + f1(R.tTheorie) + " s, mesuré " + f1(R.visBas) + " s (tête en bas) et " + f1(R.visHaut) + " s (tête tout en haut)");
  ok(Object.values(S).every(s => s.fin) && S.epice.chrono < S.gourmand.chrono && S.gourmand.chrono < S.parfait.chrono && S.parfait.chrono < S.moyen.chrono && S.bon.chrono < S.moyen.chrono && S.moyen.chrono < S.debutant.chrono,
    "tous les pilotes arrivent ; les chronos s'étagent (chemin d'Épice < gourmand < parfait < moyen < débutant)");
  ok(S.parfait.chrono >= 60 && S.parfait.chrono <= 90 && S.bon.chrono >= 60 && S.bon.chrono <= 90 && S.epice.chrono >= 55, "une bonne course dure entre 60 et 90 s (parfait " + S.parfait.chrono + " s, bon " + S.bon.chrono + " s ; le meilleur possible ≈ " + S.epice.chrono + " s)");
  const deg = t => Math.round(Math.min(200, Math.max(20, (100 - t) * 5))), cinq = n => 5 * deg(S[n].chrono);
  ok(cinq("debutant") < 600 && cinq("parfait") >= 600, "le Baron (600 points de vie) : 5 débutants ne le font pas tomber (" + cinq("debutant") + "), 5 bonnes courses oui (" + cinq("parfait") + ")");
  ok(R.pen[0] === 10 && R.pen[1] === 25 && R.pen[2] > 20, "un choc coûte +1 s au début, +2,5 s à la fin, et le ver géant +1 s de plus", R.pen);
  console.log("   valeurs : Épice " + f1(R.vEpice) + " s, proie " + f1(R.vProie) + " s, frénésie " + f1(R.vFren) + " s, chemin d'Épice " + f1(R.vRacc) + " s  (courses " + R.ref.join(" / ") + ")");
  ok(R.vEpice >= .08 && R.vEpice <= .35, "un grain d'Épice fait gagner ≈ " + f1(R.vEpice) + " s (les règles disent ≈ 0,2 s)");
  ok(R.vProie >= .3 && R.vProie <= 1, "une proie fait gagner ≈ " + f1(R.vProie) + " s (les règles disent ≈ 0,5 s)");
  ok(R.vFren >= .5 && R.vFren <= 1.8, "une frénésie fait gagner ≈ " + f1(R.vFren) + " s à un bon joueur (les règles disent ≈ 1 s ; ≈ " + f1(R.vFrenR) + " s sur le chemin d'Épice, où l'élan est déjà fort)");
  ok(R.vRacc >= 1.5 && R.vRacc <= 2.8, "un chemin d'Épice fait gagner ≈ " + f1(R.vRacc) + " s (les règles disent ≈ 2 s)");
  ok(S.gourmand.manges > S.parfait.manges && S.gourmand.fren >= 3 && R.proies >= 15 && R.moissonneuses >= 3 && R.epice >= 40, "manger compte : " + R.epice + " grains d'Épice, " + R.proies + " proies (" + R.moissonneuses + " moissonneuses) ; le gourmand avale plus (" + S.gourmand.manges + ") et déclenche " + S.gourmand.fren + " frénésies");
  ok(R.rejoue.every(Boolean) && R.sim2, "mêmes gestes → même chrono, mêmes frénésies et chemins d'Épice, même fantôme (course rejouée, comme le serveur)", R.rejoue);
  // le moteur : aucun calcul qui change d'un navigateur à l'autre
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "12-ver.js"), "utf8"), a = src.indexOf("/* 🪱 <<MOTEUR-VER"), z = src.indexOf("/* MOTEUR-VER>> */"), bloc = a >= 0 && z > a ? src.slice(a, z) : "";
  const code = bloc.split("\n").map(l => l.replace(/\/\/.*$/, "")).join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
  ok(bloc && !/Math\.(sin|cos|tan|exp|pow|hypot|atan2?|log|random|cbrt)\b|\*\*/.test(code), "le moteur n'utilise ni trigonométrie, ni exponentielle, ni hasard du navigateur (le vent : des polynômes ; identique sur Firefox, Chrome, Safari et le serveur)");
  const RAC = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(RAC, "versus", "Ver.js");
  if (fs.existsSync(f)) { const t = fs.readFileSync(f, "utf8"), a2 = t.indexOf("/* 🪱 <<MOTEUR-VER"), z2 = t.indexOf("/* MOTEUR-VER>> */"); ok(a2 >= 0 && t.slice(a2, z2) === bloc, "le serveur rejoue avec EXACTEMENT le même moteur que l'appli (bloc « MOTEUR-VER » identique)"); }
  else console.log("   (dépôt privé introuvable : comparaison du moteur ignorée)");
  ok(!err.length, "0 erreur JS", err.slice(0, 3));
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
