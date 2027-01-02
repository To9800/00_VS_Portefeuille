/* Test · ⚡ v24.94 (Théo, 02/01/2027) : l'appli s'ouvre depuis la copie de l'appareil et se met à jour derrière (sw.js, verifierMiseAJour dans js/7-bilan.js).
   Petit serveur à lui (aucun autre à lancer) : compte les demandes, ralentit, tombe en panne, change de version. Aucun appel Google.
   Lancer : node outils-tests/topen-rapide.js */
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const RAC = path.join(__dirname, ".."), V0 = /app: "([^"]+)"/.exec(fs.readFileSync(path.join(RAC, "version.js"), "utf8"))[1], TYPES = { html: "text/html", js: "text/javascript", css: "text/css", webmanifest: "application/json", svg: "image/svg+xml", png: "image/png", webp: "image/webp" };
let non = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); if (!c) non++; };
function site() { const S = { v: V0, lent: 0, panne: false, rate: null, l: [] };
  S.h = http.createServer((q, r) => { const u = new URL(q.url, "http://x"), f = decodeURIComponent(u.pathname).replace(/^\/+/, "") || "index.html"; S.l.push(f + u.search);
    if (S.panne) return q.socket.destroy();
    setTimeout(() => { if (S.rate && S.rate === f) { r.writeHead(503); return r.end(); } const p = path.join(RAC, f); if (!p.startsWith(RAC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
      let b = fs.readFileSync(p); if (f === "version.js") b = Buffer.from(b.toString().replace(V0, S.v)); if (f === "js/1-base.js") b = Buffer.concat([b, Buffer.from('\nwindow.__SITE = "' + S.v + '";')]);
      r.writeHead(200, { "content-type": TYPES[f.split(".").pop()] || "text/plain", "cache-control": "max-age=600" }); r.end(b); }, S.lent); });
  return new Promise(z => S.h.listen(0, () => { S.url = "http://localhost:" + S.h.address().port + "/"; z(S); })); }
const code = f => /\.(js|css|html)$/.test(f) && f !== "sw.js" && f !== "version.js" && f !== "img/cartes/cartes.js";   // ces trois-là : la vérification de mise à jour faite par le navigateur lui-même
(async () => {
  const b = await chromium.launch({ args: ["--host-resolver-rules=MAP script.google.com 127.0.0.1:1, MAP fonts.googleapis.com 127.0.0.1:1"] });
  const nouveau = async () => { const S = await site(), c = await b.newContext({ viewport: { width: 390, height: 800 } }), p = await c.newPage(), err = []; await p.addInitScript(() => localStorage.setItem("versus.cle", "EXEMPLE"));   // un joueur déjà connecté (le champ du code n'a pas le curseur)
    p.on("pageerror", e => err.push(String(e)));
    const pret = async () => { for (let i = 0; i < 125; i++) { if (await p.evaluate(async () => { const k = (await caches.keys()).find(x => x.startsWith("versus-") && x !== "versus-cartes"); return !!(navigator.serviceWorker.controller && k && await (await caches.open(k)).match("versus-complet")); }).catch(() => false)) return true; await p.waitForTimeout(200); } return false; };
    return { S, c, p, err, pret, v: () => p.evaluate(() => [APP_VERSION, window.__SITE]), fin: async () => { await c.close(); S.h.close(); S.h.closeAllConnections(); } }; };
  const T = [];
  T.push(async () => { const { S, p, err, pret, v, fin } = await nouveau(); await p.goto(S.url); ok(await pret(), "1re ouverture : toute la version est gardée et marquée complète");
    S.lent = 400; S.l = []; let t = Date.now(); await p.goto(S.url, { waitUntil: "load" }); t = Date.now() - t; await p.waitForTimeout(3000);
    ok(!S.l.some(f => code(f)), "2e ouverture : aucun fichier de l'appli redemandé", S.l.filter(code)); ok(S.l.filter(f => /^version\.js\?t=/.test(f)).length === 1, "… et une seule vérification de version", S.l); console.log("    réseau à 400 ms : ouverte en " + t + " ms");
    S.v = "99.1"; S.lent = 30; await p.goto(S.url); ok((await v())[0] === V0, "nouvelle version en ligne : l'ouverture ne l'attend pas");
    const r = await p.waitForFunction(() => window.APP_VERSION === "99.1" || (typeof APP_VERSION !== "undefined" && APP_VERSION === "99.1"), null, { timeout: 25000 }).then(() => true, () => false); ok(r && (await v()).join() === "99.1,99.1", "… puis l'appli passe toute seule à la nouvelle, tous les fichiers ensemble", [await v(), await p.evaluate(() => [majOccupe(), MAJ_TOUCHE, MAJ_ATTENTE, document.activeElement && document.activeElement.id, [...document.querySelectorAll('[role="dialog"]')].filter(x => !x.hidden && x.offsetParent).map(x => x.className || x.id), sessionStorage.getItem("versus.majAuto")])]);
    await p.waitForTimeout(2500); S.l = []; await p.waitForTimeout(1500); ok(!S.l.includes(""), "pas de rechargement en boucle", S.l); ok(await p.evaluate(() => caches.keys()).then(k => k.filter(x => x !== "versus-cartes").join() === "versus-99.1"), "l'ancienne copie est effacée");
    S.panne = true; await p.goto(S.url); ok((await v())[0] === "99.1", "site injoignable : l'appli s'ouvre"); ok(!err.length, "0 erreur JS", err.slice(0, 3)); await fin(); });
  T.push(async () => { const { S, p, pret, v, fin } = await nouveau(); await p.goto(S.url); await pret(); S.v = "99.2"; S.lent = 250; await p.goto(S.url); await p.waitForTimeout(1200); await p.mouse.click(200, 700); 
    for (let i = 0; i < 4; i++) { await p.waitForTimeout(700); await p.mouse.click(5, 790); }
    const b1 = await p.waitForFunction(() => !document.querySelector("#maj-band").hidden, null, { timeout: 20000 }).then(() => true, () => false); ok(b1 && (await v())[0] === V0, "écran utilisé pendant le téléchargement : pas de rechargement, le bandeau « Mettre à jour »");
    await p.evaluate(() => document.querySelector("#maj-go").click()); ok(await p.waitForFunction(() => typeof APP_VERSION !== "undefined" && APP_VERSION === "99.2", null, { timeout: 20000 }).then(() => true, () => false), "« Mettre à jour » : la nouvelle version"); await fin(); });
  T.push(async () => { const { S, p, pret, v, fin } = await nouveau(); S.rate = "js/photo.js"; await p.goto(S.url); await p.waitForTimeout(5000);
    const m = await p.evaluate(async () => !!(await caches.match("versus-complet"))); ok(!m, "un fichier raté : la copie n'est pas déclarée complète"); S.rate = null; S.l = []; await p.goto(S.url); ok(S.l.includes("js/photo.js") && await p.evaluate(() => typeof phVersion === "function"), "… l'ouverture suivante repasse par le réseau et l'appli est entière"); ok(await pret(), "… et la copie se complète toute seule"); await fin(); });
  T.push(async () => { const { S, p, pret, v, fin } = await nouveau(); await p.goto(S.url); await pret(); S.v = "99.3"; S.rate = "js/photo.js"; await p.goto(S.url); await p.waitForTimeout(8000); ok((await v())[0] === V0, "nouvelle version incomplète chez GitHub : on garde l'ancienne, entière", await v());
    S.rate = null; await p.goto(S.url); ok(await p.waitForFunction(() => typeof APP_VERSION !== "undefined" && APP_VERSION === "99.3", null, { timeout: 30000 }).then(() => true, () => false) && (await v()).join() === "99.3,99.3", "… GitHub réparé : la nouvelle arrive", await v()); await fin(); });
  await Promise.all(T.map(f => f().catch(e => ok(false, "interrompu : " + e.message.slice(0, 300)))));
  await b.close(); console.log(non ? non + " NON" : "✓ Tout est OUI"); process.exit(non ? 1 : 0);
})();
