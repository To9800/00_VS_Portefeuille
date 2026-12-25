/* Outil (09/12/2026) · 🖼️ LES IMAGES D'APERÇU DES JEUX DES FAILLES (Avent 2027) : img/failles/<id>.webp
   Comme les petits jeux (outils-tests/apercus-pj.js) : une IMAGE FIXE de chaque jeu, faite une fois pour toutes à partir d'une vraie partie
   (aperçu admin, fausses données, rien n'est envoyé), pour pouvoir montrer un jeu FLOUTÉ (flou CSS) sans charger js/29-failles.js
   (pour l'instant pas affichée : réservée au calendrier des joueurs ou au vote des jeux préférés, à décider avec Théo).
   Milieu de la toile (320 × 200 sur 320 × 400, de 100 à 300 ; la pluie de blocs : de 180 à 380, pour voir le héros et les ombres), après quelques secondes de jeu du robot « bon », webp 320 × 200, qualité 0,5.
   Usage (serveur local ouvert : python3 -m http.server 8993 &) : PORT=8993 node outils-tests/apercus-failles.js [id…] */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8771, SORTIE = path.join(__dirname, "..", "img", "failles"); fs.mkdirSync(SORTIE, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const donnees = { ok: true, version: 160, genere: "2026-12-08T21:00:00", majTexte: "", enveloppes: ["PEA"], personnes: NOMS.map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "admin", nom: "Théo" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
// le temps de jeu avant la photo (les jeux à manches : au bon moment)
const ATTENTE = { dechiree: 4300, detail: 1500, etoiles: 6500, recoud: 6000, compte: 2300, gemme: 3000, sequence: 2500, reacteurs: 5500, suisfaille: 5200, pluie: 45000 };   // pluie : quand plusieurs blocs tombent à la fois
const HAUT = { pluie: .45, reacteurs: .5, detail: .13, dechiree: .12, etoiles: .42 };   // marteau (09/12) : la pile de plaques est en bas de la toile   // le haut de la photo (part de la hauteur) : .25 = le milieu de la toile
(async () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "29-failles.js"), "utf8"), CASES = new Function(src.match(/const FA_JEUX_CASES = [^;]*;/)[0] + " return FA_JEUX_CASES;")();
  const voulus = process.argv.slice(2), b = await chromium.launch();
  for (const [id, n] of Object.entries(CASES)) { if (voulus.length && !voulus.includes(id)) continue;
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block" }), p = await ctx.newPage();
    await p.clock.install({ time: new Date("2026-12-08T21:00:00") });
    await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { }
      r.fulfill({ contentType: "application/json", body: JSON.stringify(["failles", "tickets", "mj", "avent", "jeux", "semaine", "demarrage", "tresors", "coffre"].includes(c.action) ? { ok: true, ouvert: false } : donnees) }); });
    await p.addInitScript(() => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "tresorAide:1", "saison1:1"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); } sessionStorage.setItem("versus.adminOn", "1"); });
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(800);
    await p.evaluate(() => new Promise(ok => chargerFailles(ok))); await p.evaluate(() => apercuFailles()); await p.waitForSelector(".fa-ov .fa-grille");
    await p.evaluate(n => document.querySelector('.fa-c[data-fa="' + n + '"]').click(), n); await p.waitForSelector(".fa-case canvas");
    await p.evaluate(() => document.querySelector('.fa-case [data-faj="go"]').click());
    // personne ne joue : la partie ne s'arrête pas (vies, chocs) et la soucoupe tient en l'air, pour que la photo montre le jeu en cours
    await p.evaluate(id => { const o = document.querySelector(".fa-case"), G = o.jeu.etat(); G.vies = 99; G.finir = () => { };
      const f = () => { if (!o.isConnected) return; if (id === "soucoupe" && G.s.y > 190 && G.s.vy > 0) o.jeu.M.toucher(G, 160, 200, "down"); if (id === "surf") o.jeu.M.toucher(G, 160 + Math.sin(G.t * 1.3) * 90, 300, "move");
        if (id === "pluie") { const l = G.s.b.filter(b => b.y > 160); let m = -1, x = 160; for (let k = 40; k <= 280; k += 10) { const d = Math.min(400, ...l.map(b => Math.abs(b.x - k) - b.w)); if (d > m) { m = d; x = k; } } o.jeu.M.toucher(G, x, 300, "move"); }   // le héros esquive (rien ne le touche)
        if (id === "etoiles") { const e = G.s.l.filter(q => !q.ch).sort((a, b) => b.y - a.y)[0]; if (e) o.jeu.M.toucher(G, e.x, 300, "move"); }
        if (id === "recoud") { const S = G.s, X = RECOUD_MOTEUR, i = S.E.fait[0] ? 1 : 0, l = X.MOD[S.E.r][i].l; G.k = S.E.cours ? (G.k || 0) + .9 : 0; const k = Math.floor(G.k); S.doigt = S.E.repos || k >= l.length ? null : l[k]; }
        if (id === "suisfaille") { const L = FAILLE_MOTEUR.tete(Math.max(0, G.t - 2.1)); o.jeu.M.toucher(G, L[0] + 6, L[1] + 4, "move"); } requestAnimationFrame(f); }; f(); }, id);
    await p.waitForTimeout(ATTENTE[id] || 4000);
    const url = await p.evaluate(h => { const t = document.querySelector(".fa-case canvas"), c = document.createElement("canvas"); c.width = 320; c.height = 200;
      c.getContext("2d").drawImage(t, 0, t.height * h, t.width, t.height * .5, 0, 0, 320, 200); return c.toDataURL("image/webp", .5); }, HAUT[id] || .25);
    const buf = Buffer.from(url.split(",")[1], "base64"), f = path.join(SORTIE, id + ".webp");
    fs.writeFileSync(f, buf); console.log("🖼️  img/failles/" + id + ".webp · " + Math.round(buf.length / 1024) + " Ko");
    await ctx.close(); }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
