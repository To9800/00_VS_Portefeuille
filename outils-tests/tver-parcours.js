/* Test (02/12/2026, v21.64) · 🪱 « Chevaucher le ver » : le parcours et l'équilibre, avec les pilotes automatiques (sans dessin, moteur de js/12-ver.js).
   1. jamais d'impossible : le pilote « humain parfait » (réaction 0,25 s) va au sietch sans un seul choc, en « environ 1 min » ;
      le centre du passage sûr n'est jamais touché par un rocher ou une crevasse, d'un bout à l'autre ;
   2. chaque obstacle est visible au moins 0,6 s avant que la tête ne l'atteigne (en théorie à la vitesse maximale, et mesuré sur les courses) ;
   3. l'équilibre : du pilote parfait au débutant, les chronos s'étagent ; le Baron (600 points de vie) ; l'Épice (≈ 3 fois moins qu'en v1, une traînée
      sur trois près d'un rocher, plus d'élan) ; les proies ; le combo ;
   4. le moteur : mêmes gestes → même chrono (rejoué), aucun calcul qui change d'un navigateur à l'autre, et (dépôt privé à côté) le serveur a EXACTEMENT le même.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tver-parcours.js  (PORT=…, APP_SCRIPTS=… pour comparer au serveur) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8771;
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext()).newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.goto("http://localhost:" + PORT + "/version.js"); await p.setContent("<!doctype html><title>t</title><body></body>"); await p.addScriptTag({ url: "http://localhost:" + PORT + "/js/12-ver.js" });
  const R = await p.evaluate(() => {
    const M = __VER_MOTEUR, P = M.P, out = {};
    // 1. jamais d'impossible
    const sims = {}; for (const n of ["parfait", "gourmand", "bon", "moyen", "debutant"]) { const s = __VER_SIM(n); sims[n] = { chrono: s.chrono, chocs: s.chocs, manges: s.manges, epice: s.epice, combo: s.comboMax, fin: s.fin, gestes: s.gestes, f: s.f, b: s.b }; }
    out.sims = sims;
    let bloque = [];
    for (let s = 0; s <= M.L; s += 5) { const pa = M.passageA(P.pass, s), c = pa.c;
      for (const o of P.rocs) { if (Math.abs(o.s - s) > 40) continue; const t = M.toucheRoc(o); if ((o.x - c) * (o.x - c) + (o.s - s) * (o.s - s) < t * t) bloque.push(["roc", s]); }
      for (const cv of P.crev) if (Math.abs(cv.s - s) < cv.h / 2 + 6 && c > cv.x0 - 6 && c < cv.x1 + 6) bloque.push(["crevasse", s]); }
    out.bloque = bloque.slice(0, 5); out.nbBloque = bloque.length;
    out.largeurMin = Math.min(...P.pass.map(q => q.w));
    // 2. visible ≥ 0,6 s : la tête ne monte jamais au-dessus de HAUT (en unités depuis le haut de l'écran) ; vitesse maximale = 375 × 1,4
    out.vmax = (330 + 45) * 1.4; out.tTheorie = M.HAUT / out.vmax;
    // mesuré : pour chaque rocher, le temps entre son entrée par le haut de l'écran et le passage de la tête à sa hauteur
    const mesure = niv => { const S = M.nouvelle(), pil = (() => { const q = []; return S => { const hs = M.teteS(S), pa = M.passageA(P.pass, hs + S.v * .45); q.push([Math.round(pa.c), niv === "haut" ? M.HAUT : M.BAS]); return q.length > 30 ? q[q.length - 31] : [195, M.BAS]; }; })();
      const vu = new Float64Array(P.rocs.length).fill(-1), passe = new Uint8Array(P.rocs.length); let mini = 99;
      while (!S.fin && S.n < 120 * 300) { const [tx, ty] = pil(S), hs0 = M.teteS(S); M.pas(S, tx, ty); S.ev.length = 0; const hs = M.teteS(S), top = S.dist + M.H;
        for (let i = Math.max(0, S.ir - 3); i < P.rocs.length; i++) { const o = P.rocs[i]; if (o.s > top) break; if (vu[i] < 0) vu[i] = S.n; if (!passe[i] && hs >= o.s) { passe[i] = 1; if (S.etat === "course" && hs0 < o.s) mini = Math.min(mini, (S.n - vu[i]) / 120); } } }
      return mini; };
    out.visBas = mesure("bas"); out.visHaut = mesure("haut");
    // 3. l'Épice, les proies
    out.epice = P.epice.length; out.risquees = P.epice.filter(e => e.risque).length; out.proies = P.proies.length; out.moissonneuses = P.proies.filter(q => q.type === "moissonneuse").length;
    out.rocs = P.rocs.length; out.crev = P.crev.length;
    // 4. rejoué
    out.rejoue = ["parfait", "moyen"].map(n => { const R = M.rejouer(sims[n].gestes, 1e7); return R && R.chrono === sims[n].chrono && R.f === sims[n].f && R.b === sims[n].b; });
    out.sim2 = __VER_SIM("moyen").chrono === sims.moyen.chrono;
    return out;
  });
  const S = R.sims;
  console.log("   chronos : " + Object.entries(S).map(([n, s]) => n + " " + s.chrono + " s (" + s.chocs + " chocs, " + s.manges + " proies, ✨ " + s.epice + ", combo ×" + s.combo + ")").join(" · "));
  ok(S.parfait.fin && S.parfait.chocs === 0, "jamais d'impossible : le pilote « humain parfait » (réaction 0,25 s) va au sietch sans un seul choc", S.parfait);
  ok(S.parfait.chrono >= 50 && S.parfait.chrono <= 65, "environ 1 min : le pilote parfait met " + S.parfait.chrono + " s");
  ok(R.nbBloque === 0 && R.largeurMin >= 115, "le centre du passage sûr n'est jamais touché par un rocher ou une crevasse, d'un bout à l'autre (passage ≥ " + Math.round(R.largeurMin) + " unités, la tête en fait 36)", R.bloque);
  ok(R.tTheorie >= .6 && R.visBas >= .6 && R.visHaut >= .6, "chaque obstacle est visible au moins 0,6 s avant : en théorie " + R.tTheorie.toFixed(2) + " s (vitesse maximale " + R.vmax + " u/s), mesuré " + R.visBas.toFixed(2) + " s (tête en bas) et " + R.visHaut.toFixed(2) + " s (tête tout en haut)");
  ok(Object.values(S).every(s => s.fin) && S.parfait.chrono < S.moyen.chrono && S.bon.chrono < S.debutant.chrono && S.moyen.chrono < S.debutant.chrono, "tous les pilotes arrivent au sietch ; les chronos s'étagent du parfait au débutant");
  const deg = t => Math.round(Math.min(200, Math.max(20, (100 - t) * 5))), cinq = n => 5 * deg(S[n].chrono);
  ok(cinq("debutant") < 600 && cinq("parfait") >= 600, "le Baron (600 points de vie) : 5 débutants ne le font pas tomber (" + cinq("debutant") + "), il faut de bons chronos (5 parfaits : " + cinq("parfait") + ")");
  ok(R.epice >= 45 && R.epice <= 80 && R.risquees >= 6, "l'Épice : " + R.epice + " grains en traînées (≈ 3 fois moins que la v1), dont " + R.risquees + " près d'un rocher (plus d'élan : +0,3 au lieu de +0,2)");
  ok(R.proies >= 12 && R.moissonneuses >= 3 && R.moissonneuses < R.proies, "les proies : " + R.proies + " Harkonnen (" + R.moissonneuses + " moissonneuses, les autres éclaireurs)");
  ok(S.gourmand.manges > S.parfait.manges && S.gourmand.combo >= 3, "le pilote gourmand avale plus (" + S.gourmand.manges + ") et fait des combos (×" + S.gourmand.combo + ")");
  ok(R.rejoue.every(Boolean) && R.sim2, "mêmes gestes → même chrono et même fantôme (course rejouée, comme le serveur)");
  // le moteur : aucun calcul qui change d'un navigateur à l'autre
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "12-ver.js"), "utf8"), a = src.indexOf("/* 🪱 <<MOTEUR-VER"), z = src.indexOf("/* MOTEUR-VER>> */"), bloc = a >= 0 && z > a ? src.slice(a, z) : "";
  const code = bloc.split("\n").map(l => l.replace(/\/\/.*$/, "")).join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
  ok(bloc && !/Math\.(sin|cos|tan|exp|pow|hypot|atan2?|log|random|cbrt)\b/.test(code), "le moteur n'utilise ni trigonométrie, ni exponentielle, ni hasard du navigateur (identique sur Firefox, Chrome, Safari et le serveur)");
  const RAC = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(RAC, "versus", "Ver.js");
  if (fs.existsSync(f)) { const t = fs.readFileSync(f, "utf8"), a2 = t.indexOf("/* 🪱 <<MOTEUR-VER"), z2 = t.indexOf("/* MOTEUR-VER>> */"); ok(a2 >= 0 && t.slice(a2, z2) === bloc, "le serveur rejoue avec EXACTEMENT le même moteur que l'appli (bloc « MOTEUR-VER » identique)"); }
  else console.log("   (dépôt privé introuvable : comparaison du moteur ignorée)");
  ok(!err.length, "0 erreur JS", err.slice(0, 3));
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
