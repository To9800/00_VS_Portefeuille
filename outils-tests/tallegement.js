/* Test (14/12/2026, Théo, 12/12 : « un vrai enfer » sur tablette, course d'orientation) · ALLÈGEMENT AUTOMATIQUE DE LA 3D (piste.js, allegerOuRemonter).
   Lancer depuis la racine, serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tallegement.js   (PORT=… pour un autre port)
   Aucune donnée : piste.js seul, sur l'Atelier du Père Noël (carte de la course d'orientation). L'appareil est SIMULÉ avec une horloge des images :
   chaque image dure 8 ms + un temps proportionnel au nombre de pixels calculés (comme une petite carte graphique ; débordée, une image sur quatre
   prend du retard), arrondi à l'image de l'écran (60 Hz ; __fixe = écran bridé à 30 images/s) ; la 3D reçoit ces heures-là. Les résultats ne dépendent donc pas de la machine de test (sans carte graphique, elle est très lente).
   La vraie mesure avant/après (images/s, saccades, gels) se fait avec le banc de la course d'orientation (voir le rapport du 14/12/2026).
   Vérifie :
   1. UNE SEULE boucle d'images : même si la toile est redimensionnée PENDANT une image (ce qui lançait avant une 2e, 3e… boucle qui redessinait
      la même scène plusieurs fois par image), la scène n'est dessinée qu'une fois par image de l'écran ;
   2. appareil lent : la définition baisse toute seule (jusqu'à 0,7 sur téléphone, 0,6 sur tablette, en léger), les flocons diminuent au plus bas, et ça devient fluide
      (≥ 40 images/s, < 5 % de saccades sur les dernières secondes) ; aucun réglage touché ;
   3. sans clignoter : au plus un changement toutes les 1,2 s, la définition ne fait jamais l'aller-retour plus de 2 fois sur un appareil « limite » ;
   4. l'appareil redevient rapide → la définition remonte toute seule (après quelques secondes de fluidité) ;
   5. la définition atteinte est retenue (versus.q3dPx) : la vue suivante part directement allégée ; le niveau (léger/complet) ne change pas sous les yeux ;
   6. appareil rapide : définition pleine tout le long, rien d'allégé ; 7. 0 erreur JS ;
   8. écran bridé à 30 images/s (iPhone en économie d'énergie) : rythme régulier de 33 ms → pas de baisse ;
   9. chauffe : les ralentissements des 8 premières images ne comptent pas ; les mêmes plus tard font baisser. */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (!c && d !== undefined ? " → " + JSON.stringify(d).slice(0, 400) : "")); };
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), errs = [];
  async function page(w, h, ls, dsf) {
    const ctx = await b.newContext({ viewport: { width: Math.max(w, 300), height: Math.max(h, 300) }, deviceScaleFactor: dsf || 2 }), p = await ctx.newPage();
    p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
    await p.goto("http://localhost:" + PORT + "/version.js");
    await p.evaluate(([w, h, ls]) => { localStorage.clear(); Object.entries(ls || {}).forEach(([k, v]) => localStorage.setItem(k, v));
      document.body.innerHTML = '<div id="b" style="width:' + w + 'px;height:' + h + 'px;position:relative"></div>'; window.VERSUS_LEGER = true;
      // l'horloge des images : une image dure 8 ms + __cout ms par million de pixels calculés (+ __gel ms une fois), arrondie à 16,7 ms (écran à 60 Hz)
      const vraiRaf = window.requestAnimationFrame.bind(window); let file = [], id = 0; const annule = new Set();
      window.__V = performance.now(); window.__cout = 0; window.__gel = 0; window.__N = 0; window.__ticks = 0; performance.now = () => window.__V;
      window.requestAnimationFrame = f => { if (f && f.name === "image") window.__N++; file.push([++id, f]); return id; };
      window.cancelAnimationFrame = i => annule.add(i);
      window.__fixe = 0; window.__gels = [];   // __fixe : écran bridé (chaque image dure exactement __fixe ms) ; __gels : ralentissements des images à venir
      const tic = () => { const cv = document.querySelector("#b canvas"), px = cv ? cv.width * cv.height : 0, b0 = 8 + window.__cout * px / 1e6, brut = b0 + (b0 > 16.667 && window.__ticks % 4 === 0 ? 20 : 0) + window.__gel + (window.__gels.shift() || 0); window.__gel = 0;   // carte graphique débordée : images irrégulières (une sur quatre en retard), comme en vrai
        window.__V += window.__fixe || Math.ceil(brut / 16.667 - 1e-6) * 16.667; window.__ticks++; const l = file; file = [];
        l.forEach(([i, f]) => { if (!annule.delete(i)) f(window.__V); }); vraiRaf(tic); };
      vraiRaf(tic); }, [w, h, ls]);
    await p.addScriptTag({ url: "http://localhost:" + PORT + "/piste.js" });
    return { ctx, p };
  }
  /** monte l'Atelier de Noël en Visite ; cout = ms par image pour 1 million de pixels calculés (appareil lent simulé), 0 = rapide */
  const monter = (p, cout) => p.evaluate(cout => { const bx = document.getElementById("b"); if (window.__a) window.__a.detruire(); bx.innerHTML = ""; window.__cout = cout; window.__redim = false;
    window.__a = Piste.monter(bx, { circuit: "abudhabi", camera: "helico", sansVoitures: true, voitures: [{ nom: "A", couleur: "#f00" }], pts: { A: 0 }, image: a => { if (window.__redim) a.redim(); } });
    return __a.qualite(); }, cout);
  /** mesure pendant ms (heure des images) : images de l'écran, images 3D, saccades, et la définition à chaque instant ; la Visite guidée garde la caméra en mouvement */
  const mesurer = (p, ms) => p.evaluate(ms => new Promise(res => { const a = __a; a.survol(6e6); const f = [], qs = []; let l = 0, n0 = a.images(), N0 = window.__N, T0 = window.__ticks, t0 = performance.now();
    const pas = t => { if (l) f.push(t - l); l = t; const q = a.qualite().q; if (!qs.length || qs[qs.length - 1][1] !== q) qs.push([Math.round(t - t0), q]);
      if (t - t0 < ms) requestAnimationFrame(pas); else { const fin = f.slice(Math.floor(f.length * .6)), d = (t - t0) / 1000, s = fin.reduce((x, y) => x + y, 0), tk = window.__ticks - T0;
        res({ img: (a.images() - n0) / tk, demandes: (window.__N - N0) / tk, ips: f.length / d, ipsFin: fin.length / (s / 1000), saccFin: fin.filter(x => x > 50).length / Math.max(1, fin.length), qs, q: a.qualite() }); } };
    requestAnimationFrame(pas); }), ms);

  // 1. une seule boucle, même avec un redimensionnement pendant chaque image
  { const { ctx, p } = await page(200, 150); await monter(p, 0); await p.waitForTimeout(800);
    await p.evaluate(() => { window.__redim = true; }); const r = await mesurer(p, 3000);
    ok(r.img > .9 && r.img <= 1.001 && r.demandes <= 1.001, "1. une seule boucle d'images : " + r.img.toFixed(2) + " dessin 3D par image de l'écran, même redimensionnée pendant chaque image (avant : 2 à 6 dessins par image)", r);
    await ctx.close(); }

  // 2-5. appareil lent (390 × 700, ×2) : 60 ms par million de pixels (pleine définition : ~45 ms → 20 images/s ; fluide seulement au plus bas du téléphone, 0,7)
  { const { ctx, p } = await page(390, 700); const q0 = await monter(p, 60); await p.waitForTimeout(500);
    const r = await mesurer(p, 12000);   // fin avant le 1er essai de remontée (8 s de fluidité au plus bas)
    const chg = r.qs.slice(1), ecarts = chg.slice(1).map((x, i) => x[0] - chg[i][0]);
    ok(q0.q >= 1.3 && !q0.allege, "2. au départ, définition pleine (" + q0.q.toFixed(2) + " pixel par point)", q0);
    ok(r.q.q < q0.q * .75 && r.q.allege && Math.abs(r.q.q - .7) < 1e-6, "2. téléphone lent : la définition baisse toute seule (" + q0.q.toFixed(2) + " → " + r.q.q.toFixed(2) + ", plancher 0,7 sur téléphone) ; paliers " + JSON.stringify(r.qs.map(x => x[1].toFixed(2))), r.qs);
    ok(r.q.flocons === Math.floor(q0.flocons / 2), "2. au plus bas, moitié moins de flocons (" + q0.flocons + " → " + r.q.flocons + ")", r.q);
    ok(r.ipsFin >= 55 && r.saccFin < .02, "2. ensuite c'est fluide : " + r.ipsFin.toFixed(0) + " images/s, " + (r.saccFin * 100).toFixed(1) + " % de saccades sur la fin", r);
    ok(r.q.niveau === "leger" && r.q.suivante === "leger", "5. le niveau (léger) ne change pas sous les yeux : seule la définition bouge");
    ok(ecarts.every(e => e >= 1150), "3. jamais deux changements à moins de 1,2 s (écarts : " + ecarts.join(", ") + " ms)", ecarts);
    const ret = await p.evaluate(() => JSON.parse(localStorage.getItem("versus.q3dPx") || "null"));
    ok(ret && ret.px > 0 && ret.px < 390 * 700 * 1.2, "5. définition atteinte retenue sur l'appareil (" + (ret && ret.px) + " pixels)", ret);
    // 5. la vue suivante part directement allégée
    const q1 = await monter(p, 60); await p.waitForTimeout(300); const q1b = await p.evaluate(() => __a.qualite());
    ok(q1b.q <= r.q.q + .02 && q1b.allege, "5. vue suivante : part directement à la définition retenue (" + q1b.q.toFixed(2) + "), sans repasser par les saccades", q1b);
    // 4. l'appareil redevient rapide → remonte
    await p.evaluate(() => { window.__cout = 0; }); const r2 = await mesurer(p, 16000);
    ok(r2.q.q > q1b.q + .05, "4. ça redevient fluide → la définition remonte toute seule (" + q1b.q.toFixed(2) + " → " + r2.q.q.toFixed(2) + ")", r2.qs);
    await ctx.close(); }

  // 2 bis. tablette lente (1000 × 700) : le plancher reste 0,6
  { const { ctx, p } = await page(1000, 700); const q0 = await monter(p, 30); await p.waitForTimeout(500);
    const r = await mesurer(p, 12500);
    ok(Math.abs(r.q.q - .6) < 1e-6 && r.q.qMin === .6 && r.ipsFin >= 55, "2. tablette lente : plancher 0,6 (" + q0.q.toFixed(2) + " → " + r.q.q.toFixed(2) + "), puis " + r.ipsFin.toFixed(0) + " images/s", r.qs);
    await ctx.close(); }

  // 2 ter. 🖥️ grand écran lent (15/12/2026 : Kévin, Windows 2560 × 1440, 16 images/s dans la course d'orientation) : le plafond de pixels donnait déjà
  // une définition sous le plancher (0,55 < 0,6) → avant, plus rien ne pouvait baisser. Maintenant : jusqu'à 60 % de la définition pleine, et ça devient fluide.
  { const { ctx, p } = await page(2560, 1440, null, 1); const q0 = await monter(p, 20); await p.waitForTimeout(500);
    const r = await mesurer(p, 14000);
    ok(q0.qPleine < .6 && r.q.q < q0.qPleine * .75 && r.q.q >= q0.qPleine * .6 - 1e-6 && r.ipsFin >= 50, "2. grand écran lent (2560 × 1440) : la définition baisse sous l'ancien plancher (" + q0.q.toFixed(2) + " → " + r.q.q.toFixed(2) + ", jamais sous 60 % de " + q0.qPleine.toFixed(2) + "), puis " + r.ipsFin.toFixed(0) + " images/s (avant : bloquée, ≈ 25 images/s)", { qs: r.qs, ips: r.ipsFin });
    await ctx.close(); }

  // 3. appareil « limite » : pas de va-et-vient (au plus 2 remontées ratées en 25 s)
  { const { ctx, p } = await page(390, 700); await monter(p, 30); await p.waitForTimeout(500);
    const r = await mesurer(p, 25000), q = r.qs.map(x => x[1]); let ar = 0; for (let i = 2; i < q.length; i++) if ((q[i] - q[i - 1]) * (q[i - 1] - q[i - 2]) < 0) ar++;
    ok(ar <= 3 && r.qs.length <= 9, "3. appareil limite : " + (r.qs.length - 1) + " changements en 25 s, " + ar + " demi-tours (pas de clignotement) " + JSON.stringify(r.qs.map(x => x[0] + "ms:" + x[1].toFixed(2))), r.qs);
    await ctx.close(); }

  // 6. appareil rapide : pleine définition tout le long
  { const { ctx, p } = await page(390, 700); const q0 = await monter(p, 0); await p.waitForTimeout(500);
    const r = await mesurer(p, 8000);
    ok(!r.q.allege && r.q.q === q0.q && r.qs.length === 1 && r.q.flocons === q0.flocons, "6. appareil rapide : définition pleine (" + r.q.q.toFixed(2) + ") tout le long, tous les flocons (" + r.q.flocons + "), " + r.ips.toFixed(0) + " images/s", r);
    await ctx.close(); }

  // 8. écran bridé à 30 images/s (iPhone en économie d'énergie) : des images régulières de 33 ms ne font pas baisser la définition
  { const { ctx, p } = await page(390, 700); await p.evaluate(() => { window.__fixe = 33.333; }); const q0 = await monter(p, 0); await p.waitForTimeout(300);
    const r = await mesurer(p, 10000);
    ok(r.qs.length === 1 && r.q.q === q0.q, "8. écran bridé à 30 images/s, rythme régulier de 33 ms : la définition ne baisse pas (" + r.q.q.toFixed(2) + ")", r.qs);
    await ctx.close(); }
  // 9. chauffe : deux ralentissements > 1/4 s dans les toutes premières images (scène qui se charge) ne comptent pas comme des gels ; plus tard, si
  { const { ctx, p } = await page(390, 700); await p.evaluate(() => { window.__gels = [0, 0, 300, 0, 300, 0, 300]; }); const q0 = await monter(p, 0); await p.evaluate(() => __a.survol(6e6));
    const r = await mesurer(p, 4000);
    ok(r.qs.length === 1 && r.q.q === q0.q, "9. chauffe : 3 ralentissements de 300 ms dans les 8 premières images → pas de baisse (" + r.q.q.toFixed(2) + ")", r.qs);
    await p.evaluate(() => { window.__gels = [300, 0, 0, 0, 0, 300]; }); const r2 = await mesurer(p, 3000);
    ok(r2.q.q < q0.q, "9. les mêmes ralentissements une fois la scène lancée sont bien des gels → la définition baisse (" + q0.q.toFixed(2) + " → " + r2.q.q.toFixed(2) + ")", r2.qs);
    await ctx.close(); }

  ok(errs.length === 0, "7. 0 erreur JS", errs.slice(0, 3));
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
