/* Test (04/12/2026, Théo : « qu'elle bascule dans le monde à l'envers dès qu'une voiture traverse la 1re faille, et à la 2e dans le monde à l'endroit ;
   que la map tourne et change d'ambiance comme au début ») · LA BASCULE DE LA CARTE 2D D'AOÛT 2027 (circuit spa, décor « envers »). Fausses voitures.
   Vérifie, OUI/NON :
   1. la carte s'ouvre dans le bon monde (sans demi-tour) ; quand la voiture de tête du décor passe une faille vers le bas, la carte fait un demi-tour
      (classe p2-retourne, rotate(180deg)) et Hawkins passe en cendre (voile visible) ; à la faille suivante, elle revient à l'endroit ;
   2. les numéros des voitures restent droits quand la carte est retournée ;
   3. le calque de la bascule et le voile sont SOUS les voitures ;
   4. animations réduites : jamais de demi-tour animé ; 5. 0 erreur JS.
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tbascule-envers.js (PORT=…) */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); if (!c) ko.push(m); };
async function page(b, reduit) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 300 }, reducedMotion: reduit ? "reduce" : "no-preference" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  await p.setContent('<html><body style="margin:0;background:#000"><div id="b" style="width:390px;height:290px;position:relative"></div></body></html>');
  await p.addScriptTag({ url: "http://localhost:" + PORT + "/piste.js?" + Date.now() });
  await p.evaluate(() => { const N = ["A", "B", "C", "D", "E"]; window.api = Piste.monter(document.getElementById("b"), { circuit: "spa", meteo: "soleil", effets: true, mode: "2d", camera: "tv", tour: 25,
    voitures: N.map((n, i) => ({ nom: n, couleur: ["#4C9AFF", "#E5484D", "#F2B33D", "#3DDC97", "#B57BFF"][i] })), pts: Object.fromEntries(N.map((n, i) => [n, -i * .012])) }); });
  await p.waitForTimeout(1500); return { ctx, p, err };
}
const etat = p => p.evaluate(() => { const sv = document.querySelector(".p2-svg"), v = document.querySelector(".p2-voile"), car = document.querySelector(".p2-car > g"), cal = document.querySelector(".p2-bascule"), gV = document.querySelector(".p2-v");
  return { ret: sv.classList.contains("p2-retourne"), tr: sv.style.transform, voile: v ? +v.style.opacity : -1, droit: /^rotate\(180\)/.test(car.getAttribute("transform") || ""), anims: sv.getAnimations ? sv.getAnimations().length : 0,
    dessous: !!(cal && v && gV && (cal.compareDocumentPosition(gV) & 4) && (v.compareDocumentPosition(gV) & 4)) }; });
/** amène la voiture de tête du décor juste avant la fraction fr de la piste (un tour = 44 s, elle a 5,2 s d'avance) */
const avant = (p, fr, d) => p.evaluate(([fr, d]) => { const sv = document.querySelector(".p2-svg"); sv.setCurrentTime((((fr * 44 - 5.2 + d) % 44) + 44) % 44); }, [fr, d]);
(async () => {
  const b = await chromium.launch();
  { const { ctx, p, err } = await page(b, false);
    // on balaie un tour : la carte doit changer de monde exactement 2 fois, aux 2 failles
    const vu = []; let prec = null;
    for (let k = 0; k <= 88; k++) { await avant(p, k / 88, 0); await p.waitForTimeout(160); const e = await etat(p); if (prec !== null && e.ret !== prec) vu.push([k / 88, e.ret]); prec = e.ret; }
    ok(vu.length === 2 && vu[0][1] !== vu[1][1], "sur un tour de la voiture de tête du décor, la carte change de monde exactement 2 fois (une par faille), à l'envers puis à l'endroit", vu);
    // à l'envers : demi-tour, voile, numéros droits, sous les voitures
    const fEnv = (vu.find(x => x[1]) || [0])[0], fEnd = (vu.find(x => !x[1]) || [0])[0];
    await avant(p, fEnv - .03, 0); await p.waitForTimeout(400); await avant(p, fEnv + .02, 0); await p.waitForTimeout(250);
    const pendant = await etat(p); await p.waitForTimeout(1500); const env = await etat(p);
        ok(pendant.anims > 0 && env.ret && /rotate\(180deg\)/.test(env.tr) && env.voile > .9, "à la faille vers le bas : demi-tour animé, la carte reste retournée, Hawkins en cendre", { pendant, env });
    ok(env.droit, "carte retournée : les numéros des voitures restent droits", env);
    ok(env.dessous, "le calque de la bascule et le voile de cendre sont sous les voitures", env);
    await avant(p, fEnd + .02, 0); await p.waitForTimeout(1700); const end = await etat(p);
    ok(!end.ret && end.voile < .1 && !end.droit, "à la faille suivante : retour à l'endroit (plus de voile, numéros normaux)", end);
    ok(!err.length, "0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, true); let anime = 0;
    for (let k = 0; k <= 22; k++) { await avant(p, k / 22, 0); await p.waitForTimeout(150); const e = await etat(p); anime += e.anims; }
    ok(anime === 0, "animations réduites : jamais de demi-tour animé", anime); ok(!err.length, "animations réduites : 0 erreur JS", err); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI."); process.exit(ko.length ? 1 : 0);
})();
