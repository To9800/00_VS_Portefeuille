/* Outil (25/12/2026) · 🌀 AVENT 2027 : les photos des 12 cartes de 2027 pour « La photo déchirée » (case 15) et « Le détail qui cloche » (case 7).
   Pour chaque circuit : des vues tirées au hasard (graine fixe) dans la carte 3D ; on garde les plus riches en détails. Pour chaque vue, de VRAIS
   changements dans le décor : un objet (ses triangles) est retiré, repeint ou agrandi, la vue est redessinée au même instant, et seul le carré qui a
   changé est gardé. Écrit img/failles/lieux/<circuit>-<n>.webp (600 × 300), <circuit>-<n>-m.webp (les morceaux changés, côte à côte) et, avec
   « table », js/44-failles-photos.js. Fausses données ; ni trésor, ni balise, ni voiture n'est dessiné.
   python3 -m http.server 8771 &  puis  node outils-tests/photos-cartes.js <circuit> [nb de vues essayées] [changements au moins par vue]   puis  node outils-tests/photos-cartes.js table */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const PORT = process.env.PORT || 8771, R = path.join(__dirname, ".."), OUT = path.join(R, "img", "failles", "lieux"), TMP = path.join(process.env.TRAVAIL || require("os").tmpdir(), "photos-cartes");
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
const CAL = ["silverstone", "djeddah", "melbourne", "suzuka", "miami", "montreal", "bahrein", "spa", "lasvegas", "singapour", "interlagos", "monza"], VUES = 4, MODS = 6;
const PY = (code, ...a) => execFileSync("python3", ["-I", "-c", code, ...a]);

if (process.argv[2] === "table") {
  const T = []; CAL.forEach(c => { const f = path.join(TMP, c + ".json"); if (!fs.existsSync(f)) throw new Error("photos manquantes : " + c); JSON.parse(fs.readFileSync(f, "utf8")).forEach(x => T.push(x)); });
  fs.writeFileSync(path.join(R, "js", "44-failles-photos.js"), "/* Versus · 🌀 les photos des cartes de 2027 pour deux jeux de l'Avent (cases 7 et 15) · ÉCRIT PAR outils-tests/photos-cartes.js, ne pas modifier à la main.\n" +
    "   c = circuit, n = numéro de la vue (img/failles/lieux/<c>-<n>.webp, 600 × 300), m = les changements : [x, y, largeur, hauteur, place dans <c>-<n>-m.webp, part de l'image changée (‰)], du plus gros au plus petit. */\n\"use strict\";\nconst FA_PHOTOS = [\n" +
    T.map(x => "  " + JSON.stringify(x)).join(",\n") + "\n];\n");
  console.log("✓ " + T.length + " photos, " + T.reduce((s, x) => s + x.m.length, 0) + " changements"); process.exit(0);
}
const LUM = process.argv[2] === "spa" ? 1.6 : 1;   // le Monde à l'envers est très sombre : photos éclaircies (la vue et ses morceaux pareil)
const ci = process.argv[2], ESSAIS = +(process.argv[3] || 40);
/** 🔒 le vrai lieu d'arrivée de la course (dépôt privé à côté) : jamais dans une photo ; rien n'est affiché */
const EVITE = (() => { try { const vm = require("vm"), c = vm.createContext({}), P = vm.runInContext(fs.readFileSync(path.join(R, "../app_scripts/versus/Orientation.js"), "utf8") + "\n;VS_ORI_PARCOURS", c), m = 202701 + CAL.indexOf(ci), x = P["ori" + m]; return [x.arrivee.p]; } catch (e) { throw new Error("dépôt privé introuvable à côté : impossible d'éviter les lieux secrets"); } })();
const donnees = { ok: true, version: 108, genere: "2026-12-04T10:00:00", majTexte: "", enveloppes: ["Portefeuille"], personnes: [{ nom: "Théo", rows: [[202611, "2026-11-28", [0, 1000, 0, 0, null, null, null, null], [50, 1000, 0, .004, 0].concat(Array(20).fill(0))]] }],
  marche: { indices: ["S&P 500"], mois: [[202611, .005]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "admin", nom: "Théo" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const ctx = await b.newContext({ viewport: { width: 700, height: 420 }, deviceScaleFactor: 1, serviceWorkers: "block" }), p = await ctx.newPage();
  p.on("pageerror", e => console.log("⚠ " + e.message));
  await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(donnees) }));
  await p.addInitScript(() => { ["tuto1", "bullePortrait", "chauffe1", "saison1", "q3dAffichette", "ecurieTeaser"].forEach(k => localStorage.setItem("versus." + k, "1")); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3d", "complet");
    // l'heure de la 3D peut être figée (deux images identiques sauf le changement) ; les gros tampons du décor sont gardés
    const pn = performance.now.bind(performance); window.__gel = null; performance.now = () => window.__gel !== null ? window.__gel : pn();
    window.__TAMP = []; const G = WebGLRenderingContext.prototype, bd = G.bufferData, bb = G.bindBuffer; let cur = null;
    G.bindBuffer = function (t, b) { if (t === this.ARRAY_BUFFER) cur = b; return bb.call(this, t, b); };
    G.bufferData = function (t, d, u) { if (t === this.ARRAY_BUFFER && d && d.length > 30000 && d.length % 30 === 0 && u === this.STATIC_DRAW) window.__TAMP.push({ gl: this, b: cur, d: d }); return bd.call(this, t, d, u); }; });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => window.Piste && typeof D !== "undefined" && D && D.personnes, null, { timeout: 30000 }); await p.waitForTimeout(800);
  await p.evaluate(ci => { document.body.innerHTML = '<div id="z" style="position:fixed;left:0;top:0;width:600px;height:300px;z-index:9999"></div>'; window.__TAMP.length = 0;
    window.A = Piste.monter(document.getElementById("z"), { circuit: ci, mode: "3d", camera: "helico", sansVoitures: true, tour: 0, voitures: [], pts: {}, accent: "#fff" }); }, ci);
  await p.waitForTimeout(6000);
  const n = await p.evaluate(() => { const a = window.A; if (a.fixe) a.fixe(true); if (a.voitures) a.voitures(false);
    // les objets du décor : composantes connexes des triangles (sommets partagés), taille 3 à 60, posées dans le tampon
    window.OBJ = []; window.__TAMP.forEach((T, ti) => { const d = T.d, n = d.length / 30, par = new Int32Array(n).map((_, i) => i), f = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }, vu = new Map();
      for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) { const o = t * 30 + k * 10, cle = Math.round(d[o] * 20) + "," + Math.round(d[o + 1] * 20) + "," + Math.round(d[o + 2] * 20), v = vu.get(cle); if (v === undefined) vu.set(cle, t); else par[f(t)] = f(v); }
      const G = new Map(); for (let t = 0; t < n; t++) { const r = f(t); let g = G.get(r); if (!g) G.set(r, g = { ti, t: [], a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9] }); g.t.push(t); for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) { const v = d[t * 30 + k * 10 + j]; if (v < g.a[j]) g.a[j] = v; if (v > g.b[j]) g.b[j] = v; } }
      G.forEach(g => { const w = Math.max(g.b[0] - g.a[0], g.b[2] - g.a[2]), h = g.b[1] - g.a[1]; if (w < 60 && h > .6 && h < 90) { g.w = w; g.h = h; OBJ.push(g); } }); });
    return [window.__TAMP.length, OBJ.length]; });
  console.log(ci + " : " + n[0] + " tampons, " + n[1] + " objets");
  const res = await p.evaluate(async ([ci, ESSAIS, EVITE, VUES, MODS, MIN, LUM]) => {
    const a = window.A, cv = document.querySelector("#z canvas"), C = a.cible(); let s = 7; for (const ch of ci) s = (s * 31 + ch.charCodeAt(0)) >>> 0; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    const tel = document.createElement("canvas"); tel.width = 600; tel.height = 300; const g = tel.getContext("2d", { willReadFrequently: true });
    const image = () => { a.photo(600, .5); g.drawImage(cv, 0, 0, 600, 300); return g.getImageData(0, 0, 600, 300); };
    const attendre = ms => new Promise(r => setTimeout(r, ms));
    // 1 · les vues : les objets hauts servent de centres ; note = variété des couleurs + détails, sans trop de ciel
    const gros = OBJ.filter(o => o.h > 5 && o.t.length > 10), vues = [];
    for (let i = 0; i < ESSAIS; i++) { const o = gros[Math.floor(rnd() * gros.length)], x = (o.a[0] + o.b[0]) / 2, z = (o.a[2] + o.b[2]) / 2; if (Math.abs(x - C.x) > C.r * 1.05 || Math.abs(z - C.z) > C.r * .9) { if (i < 400) { ESSAIS = Math.min(400, ESSAIS + 1); } continue; }
      if (EVITE.some(q => Math.hypot(q[0] - x, q[2] - z) < 80)) continue;
      const v = [x, z, .18 + rnd() * .15, .42 + rnd() * .22, rnd() * 6.28]; window.__gel = null; a.viser([x, z], v[2], v[3], v[4]); await attendre(120); window.__gel = performance.now() + 1; const D = image().data, H = new Map(); let bord = 0, sombre = 0;
      for (let k = 0; k < D.length; k += 4 * 7) { const q = (D[k] >> 5) * 64 + (D[k + 1] >> 5) * 8 + (D[k + 2] >> 5); H.set(q, (H.get(q) || 0) + 1); if (k > 2400 && k % 2400 > 28) bord += Math.abs(D[k] - D[k - 28]) + Math.abs(D[k + 1] - D[k - 27]) > 40 ? 1 : 0; if (D[k] + D[k + 1] + D[k + 2] < 70) sombre++; }
      const N = D.length / 28; let e = 0; H.forEach(q => { const pr = q / N; e -= pr * Math.log2(pr); }); vues.push({ v, note: e + 6 * bord / N - 3 * sombre / N }); }
    vues.sort((x, y) => y.note - x.note); const garde = [];
    for (const x of vues) { if (garde.length >= VUES * 4) break; if (garde.every(y => Math.hypot(x.v[0] - y.v[0], x.v[1] - y.v[1]) > 70)) garde.push(x); }
    // 2 · les changements de chaque vue
    const res = [];
    for (const x of garde) { if (res.length >= VUES) break; const v = x.v; window.__gel = null; a.viser([v[0], v[1]], v[2], v[3], v[4]); await attendre(250); window.__gel = performance.now() + 1; const B0 = image(), base = tel.toDataURL("image/png"), D0 = B0.data; const D1 = image().data; let dif = 0; for (let k = 0; k < D0.length; k += 4) if (Math.abs(D0[k] - D1[k]) > 8) dif++; window.__DIF = (window.__DIF || []).concat(dif); if (dif > 40) continue;
      const cand = OBJ.map(o => { const q = a.projeter([(o.a[0] + o.b[0]) / 2, (o.a[1] + o.b[1]) / 2, (o.a[2] + o.b[2]) / 2]); return { o, q }; }).filter(c => c.q && c.q.vis && c.q.x > 30 && c.q.x < 570 && c.q.y > 30 && c.q.y < 275 && c.o.w > 1.2);
      const mods = []; for (let e = 0; e < 120 && mods.length < MODS && cand.length; e++) { const c = cand.splice(Math.floor(rnd() * cand.length), 1)[0], o = c.o;
        if (mods.some(m => Math.hypot(m.x + m.w / 2 - c.q.x, m.y + m.h / 2 - c.q.y) < 55)) continue;
        const l = OBJ.filter(y => { const cx = (y.a[0] + y.b[0]) / 2, cz = (y.a[2] + y.b[2]) / 2, my = (y.a[1] + y.b[1]) / 2; return y === o || (cx > o.a[0] - .5 && cx < o.b[0] + .5 && cz > o.a[2] - .5 && cz < o.b[2] + .5 && my > o.a[1] - 8 && my < o.b[1] + 12 && y.w < o.w * 2.2 + 2); });
        const act = (mods.length + e) % 3, touches = new Set(l.map(y => y.ti)), cx = (o.a[0] + o.b[0]) / 2, cz = (o.a[2] + o.b[2]) / 2, bas = Math.min(...l.map(y => y.a[1]));
        touches.forEach(ti => { const T = window.__TAMP[ti], d = new Float32Array(T.d); l.filter(y => y.ti === ti).forEach(y => y.t.forEach(t => { for (let k = 0; k < 3; k++) { const i = t * 30 + k * 10;
          if (act === 0) { d[i] = cx; d[i + 1] = bas - 50; d[i + 2] = cz; } else if (act === 1) { const r = d[i + 6], ve = d[i + 7], bl = d[i + 8]; d[i + 6] = Math.min(1, bl * 1.1 + .12); d[i + 7] = Math.min(1, r * .9); d[i + 8] = Math.min(1, ve * 1.1 + .1); } else { d[i] = cx + (d[i] - cx) * 1.55; d[i + 1] = bas + (d[i + 1] - bas) * 1.55; d[i + 2] = cz + (d[i + 2] - cz) * 1.55; } } }));
          T.gl.bindBuffer(T.gl.ARRAY_BUFFER, T.b); T.gl.bufferSubData(T.gl.ARRAY_BUFFER, 0, d); });
        const D2 = image().data; let x0 = 600, x1 = -1, y0 = 300, y1 = -1, nb = 0, fort = 0; for (let k = 0, i = 0; k < D2.length; k += 4, i++) { const q = Math.max(Math.abs(D0[k] - D2[k]), Math.abs(D0[k + 1] - D2[k + 1]), Math.abs(D0[k + 2] - D2[k + 2])); if (q > 26 / LUM) { nb++; fort += q; const X = i % 600, Y = (i / 600) | 0; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; } }
        const w = x1 - x0 + 1, h = y1 - y0 + 1; if (nb > 260 && nb < 7000 && fort / nb > 48 / LUM && w < 170 && h < 170 && nb / (w * h) > .22 && x0 > 8 && x1 < 591 && y0 > 6 && y1 < 293 && !mods.some(m => x0 < m.x + m.w + 14 && x1 > m.x - 14 && y0 < m.y + m.h + 14 && y1 > m.y - 14)) {
          const X = Math.max(0, x0 - 3), Y = Math.max(0, y0 - 3), W = Math.min(600, x1 + 4) - X, HH = Math.min(300, y1 + 4) - Y, m = document.createElement("canvas"); m.width = W; m.height = HH; m.getContext("2d").drawImage(tel, X, Y, W, HH, 0, 0, W, HH); mods.push({ x: X, y: Y, w: W, h: HH, k: act, p: Math.round(nb / 180), u: m.toDataURL("image/png") }); }
        touches.forEach(ti => { const T = window.__TAMP[ti]; T.gl.bindBuffer(T.gl.ARRAY_BUFFER, T.b); T.gl.bufferSubData(T.gl.ARRAY_BUFFER, 0, T.d instanceof Float32Array ? T.d : new Float32Array(T.d)); }); }
      if (mods.length >= MIN) res.push({ base, mods: mods.sort((q, r) => r.p - q.p) }); }
    window.__gel = null; return res; }, [ci, ESSAIS, EVITE, VUES, MODS, +(process.argv[4] || 4), LUM]);
  if (process.env.DEBUG) console.log("écarts entre deux images figées : " + await p.evaluate(() => (window.__DIF || []).join(", ")));
  await b.close();
  const table = res.map((x, i) => { const n = i + 1, dossier = path.join(TMP, ci + "-" + n), png = u => Buffer.from(u.split(",")[1], "base64"); fs.mkdirSync(dossier, { recursive: true }); fs.writeFileSync(dossier + "/base.png", png(x.base)); x.mods.forEach((m, k) => fs.writeFileSync(dossier + "/" + k + ".png", png(m.u)));
    PY("import sys;from PIL import Image\nd,o,n,e=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4])\nlum=lambda i:i.convert('RGB').point(lambda v:min(255,int(v*e)))\nlum(Image.open(d+'/base.png')).save(o+'.webp','WEBP',quality=74,method=6)\nL=[lum(Image.open(d+'/%d.png'%k)) for k in range(n)]\nW=sum(i.width for i in L);H=max(i.height for i in L)\nA=Image.new('RGB',(W,H));x=0\nfor i in L:\n  A.paste(i,(x,0));x+=i.width\nA.save(o+'-m.webp','WEBP',quality=80,method=6)", dossier, path.join(OUT, ci + "-" + n), String(x.mods.length), String(LUM));
    let ax = 0; return { c: ci, n, m: x.mods.map(m => { const l = [m.x, m.y, m.w, m.h, ax, m.p]; ax += m.w; return l; }) }; });
  fs.writeFileSync(path.join(TMP, ci + ".json"), JSON.stringify(table)); console.log("✓ " + ci + " : " + table.map(x => x.m.length).join(", ") + " changements");
})();
