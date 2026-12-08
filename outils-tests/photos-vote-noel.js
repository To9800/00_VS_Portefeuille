/* Outil (Théo, 08/12/2026) · 🗳️ LE VOTE DE NOËL 2026 : les images fixes des jeux de Noël pour les duels (js/25-vote-noel.js).
   Une image par jeu = le vrai dessin du jeu (sa fonction dessin, sans le score ni les cœurs), pris quelques secondes après le départ.
   Rien n'est joué pour de vrai : la partie avance hors écran (avPas), rien n'est envoyé. Écrit img/noel/<jeu>.webp (360 × 450, léger) ; 🧭 l'orientation : la carte 3D de Noël recadrée.
   À relancer seulement si le dessin d'un jeu de Noël change. Fausses données (serveur Google intercepté).
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/photos-vote-noel.js  (PORT=…) */
const { chromium } = require("playwright"); const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const PORT = process.env.PORT || 8771, OUT = path.join(__dirname, "..", "img", "noel"), TMP = path.join(require("os").tmpdir(), "versus-vote-noel"); fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, d, val, r) => [k, d, [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = { ok: true, version: 108, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, "2026-11-28", 1000, .004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, .005]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [],
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Kévin" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
/** secondes de jeu avant la photo, et quelques touchers (x, y, à t secondes) pour que l'image raconte le jeu */
const PLAN = {
  cadeaux: { t: 6.5 }, renne: { t: 1.2 }, pile: { t: 9, touchers: [[160, 200, 1.2], [160, 200, 2.6], [160, 200, 4], [160, 200, 5.4], [160, 200, 6.8], [160, 200, 8.2]] }, boules: { t: 3.4 }, memory: { t: 1.4, touchers: [[60, 150, .5], [160, 250, 1]] },
  cheminees: { t: 2.5, touchers: [[160, 200, .5], [160, 200, 1.1], [160, 200, 1.7], [160, 200, 2.3]] }, flocons: { t: 3 }, chaussettes: { t: 1.5 }, bonshommes: { t: 2, touchers: [[160, 330, .4], [160, 330, .8], [160, 330, 1.2], [160, 330, 1.6]] },
  guirlande: { t: 1.6 }, livraison: { t: 3.5 }, biscuits: { t: 3 }, rennes: { t: 2 }, suisaurore: { t: 6 }, aurore: { t: 2, glisse: true }, luge: { t: 24 }, gobelets: { t: 3.2 }, feux: { t: 2.2 }
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 500, height: 800 }, serviceWorkers: "block", deviceScaleFactor: 1 }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date("2026-12-10T10:00:00"));
  await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(/^(avent|semaine|tickets|mj|jeux|tresors)$/.test(JSON.parse(r.request().postData() || "{}").action) ? { ok: true } : donnees) }));
  await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.saison1", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.aventVies"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); window.VER_SON_OFF = true; });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && typeof jeuAvent === "function", null, { timeout: 20000 }); await p.waitForTimeout(800);
  for (const id of Object.keys(PLAN)) {
    const url = await p.evaluate(([id, P]) => {
      const mr = Math.random; let s = 12345; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };   // même image à chaque fois
      try {
        const h = jeuAvent(document.createElement("div"), id); h.stop(); h.demarrer();
        const G = h.etat(), J = JEUX_AVENT[id]; G.son = () => { }; G.finir = () => { }; G.perdre = () => { };
        const T = (P.touchers || []).slice();
        for (let k = 0; G.t < P.t; k++) {
          while (T.length && T[0][2] <= G.t) { const [x, y] = T.shift(); if (J.toucher) { J.toucher(G, x, y, "down"); J.toucher(G, x, y, "up"); } }
          if (P.glisse && J.toucher) { const a = G.t * 2.2; J.toucher(G, 40 + 240 * (G.t / P.t), 120 + 40 * Math.sin(a), k ? "move" : "down"); }
          avPas(J, G, 1 / 60);
        }
        const cv = document.createElement("canvas"); cv.width = 720; cv.height = 900; const c = cv.getContext("2d"); c.setTransform(2.25, 0, 0, 2.25, 0, 0);
        AV_MUET = true; try { J.dessin(G, c, 0); } finally { AV_MUET = false; }
        return cv.toDataURL("image/png");
      } finally { Math.random = mr; }
    }, [id, PLAN[id]]);
    const png = path.join(TMP, id + ".png"), webp = path.join(OUT, id + ".webp");
    fs.writeFileSync(png, Buffer.from(url.split(",")[1], "base64"));
    execFileSync("python3", ["-I", "-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').resize((360,450),Image.LANCZOS).save(sys.argv[2],'WEBP',quality=74,method=6)", png, webp]);
    console.log("✓ " + id + " (" + Math.round(fs.statSync(webp).size / 1024) + " Ko)");
  }
  // 🧭 la course d'orientation (case 9) n'est pas un jeu en 2D : sa photo = la carte 3D de l'Atelier du Père Noël, là où elle se court (photo des Awards, recadrée en portrait)
  execFileSync("python3", ["-I", "-c", "import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert('RGB');w,h=i.size;c=int(h*4/5);x=(w-c)//2;i.crop((x,0,x+c,h)).resize((360,450),Image.LANCZOS).save(sys.argv[2],'WEBP',quality=74,method=6)",
    path.join(__dirname, "..", "img", "awards", "abudhabi-3d.webp"), path.join(OUT, "orientation.webp")]);
  console.log("✓ orientation (" + Math.round(fs.statSync(path.join(OUT, "orientation.webp")).size / 1024) + " Ko, carte 3D de Noël)");
  console.log(err.length ? "⚠ erreurs : " + err.slice(0, 3).join(" | ") : "0 erreur JS"); await b.close();
})();
