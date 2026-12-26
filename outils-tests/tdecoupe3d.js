/* Test (26/12/2026, Théo : « alléger la 3D ») · piste.js ne dessine plus ce qui est HORS CHAMP (blocs du décor, objets animés).
   Preuve : la même vue de la même carte, au même instant (horloge et hasard figés), avec et sans ce tri → 0 pixel d'écart.
   python3 -m http.server 8771 &  puis  PORT=8771 node outils-tests/tdecoupe3d.js [circuits…] */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), PORT = process.env.PORT || 8771;
const T = fs.readFileSync(path.join(__dirname, "..", "piste.js"), "utf8"), COUPES = ["      if (!vu) continue;\n", "        if (x.sv && !sphereVue(M, x.sv)) return;"];
let nOk = 0, nKo = 0; const ok = (c, t, d) => { c ? nOk++ : nKo++; console.log((c ? "OUI · " : "NON · ") + t + (c || d === undefined ? "" : " → " + JSON.stringify(d))); };
const SANS = COUPES.reduce((s, c) => { ok(s.split(c).length === 2, "le tri est bien dans piste.js : « " + c.trim().slice(0, 40) + " »"); return s.replace(c, ""); }, T);
const CIRC = process.argv.slice(2).length ? process.argv.slice(2) : "silverstone djeddah melbourne suzuka miami montreal bahrein spa lasvegas singapour interlagos monza abudhabi".split(" ");
const VUES = [[[400, 300], 1, .62, 1], [[400, 300], .2, .62, 1], [[250, 200], .08, .3, 2.4], [[550, 380], .08, 1.2, 4], [[400, 250], .05, .15, 5.5]];
async function serie(b, code) {
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }), err = []; p.on("pageerror", e => err.push(e.message));
  await p.addInitScript(() => { let g = 7; Math.random = () => (g = (g * 16807) % 2147483647) / 2147483647; window.__graine = () => { g = 7; };
    window.__t = 1000; performance.now = () => __t; Date.now = () => 1.8e12 + __t; let id = 0, F = new Map(); window.requestAnimationFrame = f => { F.set(++id, f); return id; }; window.cancelAnimationFrame = i => F.delete(i);
    window.__pas = ms => { __t += ms; const L = [...F.values()]; F.clear(); L.forEach(f => f(__t)); };
    window.__v = 0; [WebGL2RenderingContext, WebGLRenderingContext].forEach(X => { const d = X.prototype.drawArrays; X.prototype.drawArrays = function (m, a, n) { if (m === 4) __v += n; return d.call(this, m, a, n); }; }); });
  await p.route("**/vide.html", r => r.fulfill({ contentType: "text/html", body: '<!doctype html><body style="margin:0"><div id="b" style="width:640px;height:360px;position:relative"></div>' }));
  await p.goto("http://localhost:" + PORT + "/vide.html"); await p.addScriptTag({ content: code }); const out = {};
  for (const c of CIRC) out[c] = await p.evaluate(async ([c, VUES]) => { const el = document.getElementById("b"); el.innerHTML = ""; __graine(); __t = 1000; const N = ["A", "B", "C", "D", "E"];
    const a = Piste.monter(el, { circuit: c, effets: true, camera: "helico", voitures: N.map(nom => ({ nom, couleur: "#4C9AFF" })), focus: "A", tour: 25, pts: { A: 0, B: 1, C: 2, D: 3, E: 4 } });
    await new Promise(r => setTimeout(r, 300)); const R = [], cv = el.querySelector("canvas");
    for (const v of VUES) { a.viser(...v); for (let i = 0; i < 6; i++) { a.reveiller(); __pas(50); } a.reveiller(); __v = 0; __pas(50); const n = __v / 3; R.push([cv.toDataURL("image/png"), n]); }
    if (a.detruire) a.detruire(); return R; }, [c, VUES]);
  await p.close(); return { out, err };
}
/** l'écart en pixels entre deux images */
const ecart = (p, a, b) => a === b ? 0 : p.evaluate(async L => { const D = []; for (const s of L) { const i = new Image(); i.src = s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const g = c.getContext("2d"); g.drawImage(i, 0, 0); D.push(g.getImageData(0, 0, c.width, c.height).data); }
  let n = 0; for (let i = 0; i < D[0].length; i += 4) if (D[0][i] !== D[1][i] || D[0][i + 1] !== D[1][i + 1] || D[0][i + 2] !== D[1][i + 2]) n++; return n; }, [a, b]);
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const A = await serie(b, T), B = await serie(b, SANS), p = await b.newPage();
  for (const c of CIRC) { const E = [], n = [0, 0], U = new Set(); for (let i = 0; i < VUES.length; i++) { E.push(await ecart(p, A.out[c][i][0], B.out[c][i][0])); U.add(A.out[c][i][0]); if (i) { n[0] += A.out[c][i][1]; n[1] += B.out[c][i][1]; } }
    ok(E.every(x => x === 0) && U.size === VUES.length, c + " : " + VUES.length + " vues, 0 pixel d'écart", { E, vues: U.size }); ok(n[0] < n[1] * .8, c + " : de près, " + Math.round(100 - 100 * n[0] / n[1]) + " % de triangles en moins", n); }
  ok(!A.err.length && !B.err.length, "0 erreur JS", A.err.concat(B.err).slice(0, 3));
  await b.close(); console.log(nKo ? "\n✗ " + nKo + " NON" : "\n✓ Tout est OUI (" + nOk + ")"); process.exit(nKo ? 1 : 0);
})();
