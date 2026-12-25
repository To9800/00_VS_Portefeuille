/* Outil (05/12/2026, décision de Théo) · 🖼️ LES IMAGES D'APERÇU DES PETITS JEUX : img/pj/<id>.webp
   Avant l'ouverture d'un petit jeu (du 1er au 7 ; un seul petit jeu par mois, ouvert le 8 : Théo, 05/12/2026), la carte « 🎲 Le petit jeu du mois » montre son nom,
   son icône et son image FLOUTÉE (flou CSS, js/17-semaine.js). Le fichier du jeu (js/pj/<id>.js) ne doit JAMAIS être chargé avant son jour
   d'ouverture : l'aperçu est donc une IMAGE FIXE, faite ici une fois pour toutes à partir d'une vraie partie (fausses données).
   Pour chaque jeu de SEM_JEUX : l'appli à 390 px, un faux serveur (le vrai code d'app_scripts/versus dans node), le jeu ouvert un jour où il est
   jouable, « Jouer », quelques secondes de partie, puis le milieu de la toile (320 × 200 sur 320 × 400, de 100 à 300), après 9 s de jeu (les bulles d’aide du début sont parties) en webp, 320 × 200, qualité 0,5.
   Usage (serveur local ouvert : python3 -m http.server 8821 &) : PORT=8821 SERVEUR=../app_scripts node outils-tests/apercus-pj.js [id…]
   À relancer quand un nouveau petit jeu est ajouté à SEM_JEUX (puis vérifier : outils-tests/tsemaine.js). */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), vm = require("vm");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SERVEUR || process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts");
const SORTIE = path.join(__dirname, "..", "img", "pj"); fs.mkdirSync(SORTIE, { recursive: true });
const TS = fs.readFileSync(path.join(SRV, "outils/tester-semaine.js"), "utf8");
function serveur() { const src = TS.slice(TS.indexOf("const CLES"), TS.indexOf("\nlet ko")); return new Function("vm", "fs", "path", "D", "require", src + "\nreturn monde();")(vm, fs, path, path.join(SRV, "versus"), require); }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = () => ({ ok: true, version: 125, genere: "2027-01-09T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Clément" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });

(async () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "17-semaine.js"), "utf8"), SEM_JEUX = new Function(src.match(/const SEM_JEUX = (\{[^\n]*\});/)[0] + " return SEM_JEUX;")();
  const voulus = process.argv.slice(2), b = await chromium.launch();
  for (const mois of Object.keys(SEM_JEUX)) { const s = 1;   // un seul petit jeu par mois (clé « aaaamm-1 ») ; les jeux EN RÉSERVE gardent leur image d'avant
    const id = SEM_JEUX[mois]; if (!id || (voulus.length && voulus.indexOf(id) < 0)) continue;
    const sb = serveur(); sb.quand(mois.slice(0, 4) + "-" + mois.slice(4) + "-20 10:00");
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block" }), p = await ctx.newPage();
    let reel = Date.now();
    await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
      if (c.action === "semaine") { sb.avance((Date.now() - reel) / 1000); reel = Date.now(); return r.fulfill({ contentType: "application/json", body: JSON.stringify(sb.doPost({ postData: { contents: JSON.stringify(c) } })) }); }
      r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false } : c.action === "avent" ? { ok: true, ouvert: false, repart: 1 } : donnees()) }); });
    await p.addInitScript(() => { for (const k of ["cle:c", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
      for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); } localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "999999"); });
    await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
    await p.waitForTimeout(800); await p.evaluate(async ms => { document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()); SEM_DECAL = ms - Date.now(); await chargerSemaine(0); }, sb.vsSemMs_());
    await p.evaluate(c => ouvrirSemaine(c), mois + "-" + s); await p.waitForSelector(".sem-ov [data-semj='go']", { timeout: 10000 });
    await p.click(".sem-ov [data-semj='go']"); await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 15000 });
    if (id === "panier") await p.evaluate(() => { const o = document.querySelector(".sem-ov"), f = () => { if (!o.isConnected) return; const G = o.jeu.etat(), a = G.E.l.filter(q => !q.botte).sort((x, y) => x.T1 - y.T1)[0]; if (G.enJeu && a) G.noter([a.x]); requestAnimationFrame(f); }; f(); });   // sans personne, la partie serait finie avant la photo
    await p.waitForTimeout(id === "panier" ? 13000 : 9000);
    const url = await p.evaluate(() => { const t = document.querySelector(".sem-ov canvas"), c = document.createElement("canvas"); c.width = 320; c.height = 200;
      c.getContext("2d").drawImage(t, 0, t.height * .25, t.width, t.height * .5, 0, 0, 320, 200); return c.toDataURL("image/webp", .5); });
    const buf = Buffer.from(url.split(",")[1], "base64"), f = path.join(SORTIE, id + ".webp");
    fs.writeFileSync(f, buf); console.log("🖼️  " + path.relative(path.join(__dirname, ".."), f) + " · " + Math.round(buf.length / 1024) + " Ko");
    await ctx.close();
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
