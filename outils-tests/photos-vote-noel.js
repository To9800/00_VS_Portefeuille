/* Outil (Théo, 08/12/2026) · 🗳️ LE VOTE DE NOËL 2026 : les images fixes des jeux de Noël pour les duels (js/25-vote-noel.js).
   Une image par jeu = le vrai dessin du jeu (sa fonction dessin, sans le score ni les cœurs), pris quelques secondes après le départ.
   Rien n'est joué pour de vrai : la partie avance hors écran (avPas), rien n'est envoyé. Écrit img/noel/<jeu>.webp (360 × 450, léger) ; 🧭 l'orientation : la carte 3D de Noël recadrée ; 🔎 l'enquête et 📸 le concours photo : la carte 3D avec une loupe / un polaroïd.
   À relancer seulement si le dessin d'un jeu de Noël change. Fausses données (serveur Google intercepté).
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/photos-vote-noel.js  (PORT=…) */
const { chromium } = require("playwright"); const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const PORT = process.env.PORT || 8771, OUT = path.join(__dirname, "..", "img", "noel"), TMP = path.join(require("os").tmpdir(), "versus-vote-noel"); fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
/** 🔎 📸 l'image de l'enquête et du concours photo : python3 -c PY_CARTE <carte 3D> <enquete|photo> <sortie.webp> */
const PY_CARTE = "import sys\nfrom PIL import Image, ImageDraw, ImageFilter, ImageFont\nsrc, quoi, out = sys.argv[1], sys.argv[2], sys.argv[3]\ni = Image.open(src).convert('RGB'); w, h = i.size; c = int(h*4/5)\nS = 2  # dessin en double taille puis réduit (bords lisses)\nif quoi == 'enquete':\n    x = w - c - 12; base = i.crop((x, 6, x+c, h)).resize((360*S, 450*S), Image.LANCZOS)\n    base = Image.blend(base, Image.new('RGB', base.size, (20, 36, 77)), .28)\n    d = ImageDraw.Draw(base)\n    cx, cy, r = 150*S, 190*S, 92*S\n    # la loupe : le sapin en gros dans la lentille\n    z = i.crop((545, 215, 665, 335)).resize((2*r, 2*r), Image.LANCZOS)\n    m = Image.new('L', (2*r, 2*r), 0); ImageDraw.Draw(m).ellipse((0, 0, 2*r-1, 2*r-1), fill=255)\n    base.paste(z, (cx-r, cy-r), m)\n    d.line((cx+int(r*.72), cy+int(r*.72), cx+int(r*1.75), cy+int(r*1.75)), fill=(92, 52, 22), width=34*S)\n    d.line((cx+int(r*.78), cy+int(r*.78), cx+int(r*1.7), cy+int(r*1.7)), fill=(150, 92, 44), width=22*S)\n    d.ellipse((cx-r, cy-r, cx+r, cy+r), outline=(242, 183, 5), width=13*S)\n    d.ellipse((cx-r+10*S, cy-r+10*S, cx+r-10*S, cy+r-10*S), outline=(255, 240, 190), width=2*S)\n    d.arc((cx-r+22*S, cy-r+22*S, cx+r-22*S, cy+r-22*S), 200, 250, fill=(255, 255, 255), width=6*S)\n    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 120*S)\n    for (dx, dy, col) in ((4*S, 5*S, (20, 36, 77)), (0, 0, (255, 229, 150))): d.text((292*S+dx, 92*S+dy), '?', font=f, fill=col, anchor='mm')\nelse:\n    base = i.crop((0, 0, c, h)).resize((360*S, 450*S), Image.LANCZOS)\n    fond = base.filter(ImageFilter.GaussianBlur(6*S)); fond = Image.blend(fond, Image.new('RGB', fond.size, (20, 36, 77)), .45)\n    # le polaroïd : la photo nette dans un cadre blanc, un peu penché\n    p = base.crop((30*S, 60*S, 330*S, 330*S)).resize((240*S, 216*S), Image.LANCZOS)\n    pol = Image.new('RGBA', (264*S, 280*S), (250, 248, 240, 255)); pol.paste(p, (12*S, 12*S))\n    pol = pol.rotate(-6, resample=Image.BICUBIC, expand=True)\n    ombre = Image.new('RGBA', pol.size, (0, 0, 0, 0)); ombre.putalpha(pol.split()[3].point(lambda v: int(v*.45))); ombre = ombre.filter(ImageFilter.GaussianBlur(8*S))\n    fond = fond.convert('RGBA'); fond.alpha_composite(ombre, (48*S+6*S, 56*S+10*S)); fond.alpha_composite(pol, (48*S, 56*S))\n    d = ImageDraw.Draw(fond)\n    # l'appareil photo, en bas à droite\n    bx, by = 214*S, 318*S\n    d.rounded_rectangle((bx, by+18*S, bx+120*S, by+96*S), 16*S, fill=(36, 44, 66), outline=(242, 183, 5), width=4*S)\n    d.rounded_rectangle((bx+18*S, by+4*S, bx+54*S, by+22*S), 5*S, fill=(36, 44, 66), outline=(242, 183, 5), width=4*S)\n    d.ellipse((bx+34*S, by+30*S, bx+86*S, by+82*S), fill=(20, 30, 50), outline=(242, 183, 5), width=5*S)\n    d.ellipse((bx+46*S, by+42*S, bx+74*S, by+70*S), fill=(70, 110, 190))\n    d.ellipse((bx+52*S, by+46*S, bx+60*S, by+54*S), fill=(230, 240, 255))\n    d.ellipse((bx+96*S, by+28*S, bx+108*S, by+40*S), fill=(255, 92, 108))\n    base = fond.convert('RGB')\nbase.resize((360, 450), Image.LANCZOS).save(out, 'WEBP', quality=74, method=6)\n";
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
  // 🔎 l'enquête (case 22) et 📸 le concours photo (case 13) (Théo, 14/12/2026 : dans le vote) : pas de dessin en 2D non plus ; la même carte 3D de Noël, avec une loupe sur le sapin
  // pour l'enquête, et un polaroïd + un appareil photo pour le concours (PY_CARTE, en haut ; 13 à 16 Ko)
  for (const q of ["enquete", "photo"]) { const w = path.join(OUT, q + ".webp"); execFileSync("python3", ["-I", "-c", PY_CARTE, path.join(__dirname, "..", "img", "awards", "abudhabi-3d.webp"), q, w]); console.log("✓ " + q + " (" + Math.round(fs.statSync(w).size / 1024) + " Ko, carte 3D de Noël)"); }
  console.log(err.length ? "⚠ erreurs : " + err.slice(0, 3).join(" | ") : "0 erreur JS"); await b.close();
})();
