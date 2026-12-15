/* Test (v21.90, Théo 03/12/2026) · plaques émaillées et plan de collection des plaques.
   Fausses données uniquement (serveur Google intercepté). Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tplaques.js
   Vérifie : STYLE_PLAQUE = "B" (la boussole) ; RÈGLE D'HONNEUR : chaque ancien identifiant gagné et équipé (chercheur, chercheuror, hiver26, hiverdore, recrue,
   roinoel26, ticketor, les 10 plaques des mini-jeux, drapeau/flamme/fusee2027) s'affiche sous sa nouvelle forme, nom en entier ;
   les 10 plaques retirées et la finition « Feuille d'or » ne sont plus proposées (sauf celle qu'on porte déjà : elle reste) ;
   « Meilleur du mois » : seulement les émaux gagnés + celui du mois en cours ; aucun nom coupé (écurie, grille, vitrine) ; 0 erreur JS ; 390 px clair et sombre. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "plaques");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const ECURIES = { "Kévin": { equip: { plaque: "epice" } }, "Théo": { equip: { plaque: "ratatouille", finition: "feuilledor" } }, "Clément": { equip: { plaque: "recrue" } }, "Devlin": { equip: { plaque: "hiverdore" } }, "Nicolas": { equip: { plaque: "chercheuror" } } };
const donnees = session => ({ ok: true, version: 120, genere: "2027-02-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202612, 1000, 0.01), ligne(202701, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202612, 0.01], [202701, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: ECURIES, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** objets « gagnés » (comme si le serveur les avait attribués) : chacun a les siens */
const GAGNES = { "Kévin": ["plaque.epice"], "Théo": ["plaque.ratatouille", "finition.feuilledor", "plaque.carredas", "plaque.recrue", "plaque.hiver26", "plaque.chercheuror", "plaque.roinoel26"], "Clément": ["plaque.recrue", "plaque.hiver26"], "Devlin": ["plaque.hiverdore", "plaque.hiver26"], "Nicolas": ["plaque.chercheuror", "plaque.chercheur"] };
async function page(b, sombre) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light", reducedMotion: "reduce" });
  const p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  await p.clock.setFixedTime(new Date("2027-02-10T10:00:00Z"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : ["ecurie", "tickets"].includes(c.action) ? { ok: true } : donnees({ role: "perso", nom: "Théo" })) }); });
  await p.addInitScript(() => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.ecurieTeaser"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); });
  await require("./avant-ouverture.js")(p); await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 });
  await p.evaluate(G => { const vieux = debloques; debloques = nom => { const s = vieux(nom); (G[nom] || []).forEach(k => s.add(k)); return s; }; }, GAGNES);
  return { ctx, p, err };
}
const ouvrirEcurie = p => p.evaluate(async () => { document.querySelectorAll(".ecu-rev, .revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove());
  vitOn = () => false; ETAT.podium = "ecurie"; ECU_SLOT = "plaquej"; garder();   // v23.76 : l'emplacement 🎮 Plaque Jeux (plaques des mondes) ; la Vitrine laissée de côté pour voir l'Écurie
  allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 900));
  [...document.body.querySelectorAll("*")].forEach(x => { const c = getComputedStyle(x), r = x.getBoundingClientRect(); if (c.position === "fixed" && r.width * r.height > 200000) x.remove(); }); });
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await page(b, sombre), mode = sombre ? "sombre" : "clair";
    const r = await p.evaluate(() => {
      const anciens = ["chercheur", "chercheuror", "hiver26", "hiverdore", "recrue", "roinoel26", "ticketor", "epice", "voliere", "cheshire", "precieux", "eywa", "kyber", "toquedor", "joyce", "ithaque", "bataillon", "drapeau2027", "flamme2027", "fusee2027"];
      const honneur = anciens.map(id => { const k = idPlaqueEmail(id), h = plaqueEmail(id); return { id, k, ok: !!k && h.includes("pe-nom") && h.includes(PE_DEF[k].nom.replace("'", "&#39;").replace(/&#39;/, "'")) }; });
      return { style: STYLE_PLAQUE, chercheur: idPlaqueEmail("chercheur"), chercheurOr: idPlaqueEmail("chercheuror"), honneur: honneur.filter(x => !x.ok).map(x => x.id),
        kevin: plaqueJeuxDe("Kévin"), clement: plaqueDe("Clément"), devlin: plaqueJeuxDe("Devlin"), nicolas: plaqueJeuxDe("Nicolas"), theo: plaqueJeuxDe("Théo"),   // v23.76 : deux plaques (les plaques des mondes, de l'Avent et du trésor sont des plaques 🎮 Jeux ; Recrue = 🏁 Bourse)
        eqTheo: equipDe("Théo"), retires: PLAQUES_RETIREES.slice() };
    });
    ok(r.style === "B" && r.chercheur === "chB" && r.chercheurOr === "chBor", "STYLE_PLAQUE = B : Chercheur de Noël = la boussole (normale et dorée) · " + mode);
    ok(r.honneur.length === 0, "règle d'honneur : les 20 anciens identifiants (v22.41 : coupsaison supprimé, personne ne l'avait) ont tous leur nouvelle plaque, nom en entier " + JSON.stringify(r.honneur));
    ok(r.kevin.includes("pq-pe") && r.kevin.includes("Meilleur de janvier"), "Kévin porte l'ancienne « Yeux de l'Épice » (epice) → « Meilleur de janvier », émail Dune");
    ok(r.clement.includes("pq-pe") && r.clement.includes("Hiver 2026") && r.clement.includes("Recrue"), "Clément porte l'ancienne « Recrue 2026 » → Hiver 2026 avec la mention Recrue");
    ok(r.devlin.includes("pe-or") && r.devlin.includes("Hiver 2026"), "Devlin porte l'ancienne « Hiver 2026 doré » → Hiver 2026 dorée");
    ok(r.nicolas.includes("pe-dor") && r.nicolas.includes("Chercheur de Noël"), "Nicolas porte « Chercheur de Noël d'or » → Chercheur de Noël doré (boussole)");
    ok(r.eqTheo.plaquej === "ratatouille" && r.theo.includes("Ratatouille") && r.eqTheo.finition === "feuilledor", "règle d'honneur : Théo porte une plaque retirée (Ratatouille) et la Feuille d'or : elles restent sur sa voiture");
    await ouvrirEcurie(p);
    const e = await p.evaluate(() => {
      const ids = idsCatEcu("plaque").concat(idsCatEcu("plaquej"));   // v23.76 : les deux emplacements (🏁 Bourse + 🎮 Jeux)
      const coupes = [...document.querySelectorAll(".it-v .pe")].filter(x => { const n = x.querySelector(".pe-nom"), c = x.querySelector(".pe-champ"), v = x.closest(".it-v").getBoundingClientRect(), r = x.getBoundingClientRect(); return n.scrollWidth > n.clientWidth + 1 || c.scrollWidth > c.clientWidth + 1 || r.right > v.right + 1 || r.left < v.left - 1; }).map(x => x.textContent);
      const touche = [...document.querySelectorAll(".ecu-v .it-w")].filter(c => c.querySelector(".pe") && c.querySelector(".it-q")).filter(c => { const q = c.querySelector(".it-q").getBoundingClientRect(), r = c.querySelector(".pe").getBoundingClientRect(); return r.top < q.bottom + 3 && r.right > q.left - 3; }).map(c => c.querySelector(".pe-nom").textContent);
      const v3 = [["roinoel26", "#C8203A"], ["precieux", "#7A260A"], ["chercheuror", "#F2C440"], ["ratatouille", null]].map(([id, c]) => { const x = plaque3D({ plaque: id }); return c ? !!x && x[0] === c : !!x; });
      const prets = ["multivers"].map(id => !!peHtml(id) && peHtml(id).includes("<svg") && !(id in ITEMS.plaque) && !(("plaque." + id) in MJ_OBJETS)).concat([!!peHtml("chocolat") && ("chocolat" in ITEMS.plaque) && MJ_OBJETS["plaque.chocolat"] === 202710]);
      return { ids, coupes, touche, v3, prets, garde: objetPropose("finition", "feuilledor", "Théo"), n: document.querySelectorAll(".it-v .pe").length };
    });
    const retiresVus = r.retires.filter(id => e.ids.includes(id) && id !== "ratatouille");
    ok(retiresVus.length === 0 && e.ids.includes("ratatouille"), "écurie de Théo : aucune des 10 plaques retirées proposée (Carré d'as gagné mais retiré : caché), sauf Ratatouille qu'il porte " + JSON.stringify(retiresVus));
    ok(e.garde, "Feuille d'or (fondue dans le Ticket d'or) : reste proposée à qui la porte déjà (Théo) ; cachée aux autres (contrôle de Kévin plus bas)");
    const mj = e.ids.filter(id => ["epice", "voliere", "cheshire", "precieux", "eywa", "kyber", "toquedor", "joyce", "ithaque", "chocolat", "bataillon"].includes(id));
    ok(JSON.stringify(mj) === JSON.stringify(["voliere"]), "Meilleur du mois chez Théo (rien gagné) : seulement l'émail du mois en cours (février) à gagner " + JSON.stringify(mj));
    ok(e.touche.length === 0, "écurie : aucune plaque ne touche le bouton « ? » de sa case " + JSON.stringify(e.touche));
    ok(e.v3.every(Boolean), "voiture 3D : la plaque prend les couleurs de son émail (Roi de Noël rubis, Avril braise, Chercheur d'or doré ; plaque retirée : ancien jeu de couleurs) " + JSON.stringify(e.v3));
    ok(e.prets.every(Boolean), "décembre (multivers) : émail dessiné, mais pas branché (ni dans la liste des plaques ni dans MJ_OBJETS) ; octobre (chocolat) branché avec la chaîne de la chocolaterie (202710) " + JSON.stringify(e.prets));
    ok(e.coupes.length === 0 && e.n >= 6, "écurie à 390 px : plaques émaillées, aucun nom coupé (" + e.n + " plaques) " + JSON.stringify(e.coupes));
    await p.screenshot({ path: path.join(DOSSIER, "ecurie-plaque-" + mode + ".png") });
    const k = await p.evaluate(() => { const vieux = moiPilote; moiPilote = () => "Kévin"; const l = idsSlot("plaque"); const f = idsSlot("finition"); moiPilote = vieux; return { l, f }; });
    ok(k.l.includes("epice") && k.l.includes("voliere") && !k.l.includes("cheshire") && !k.f.includes("feuilledor") && !k.l.includes("ratatouille"), "écurie de Kévin : son émail gagné (janvier) + février à gagner ; ni Ratatouille ni Feuille d'or");
    const g = await p.evaluate(() => { const gr = document.querySelector(".grille-dep") || document.querySelector(".gr-l") && document.querySelector(".gr-l").closest("div[class]").parentElement; if (gr) gr.scrollIntoView({ block: "center" });
      const pe = [...document.querySelectorAll(".gr-l .pe")]; return { n: pe.length, coupes: pe.filter(x => { const c = x.querySelector(".pe-champ"); return c.scrollWidth > c.clientWidth + 1 || x.getBoundingClientRect().right > x.closest(".gr-l").getBoundingClientRect().right; }).length }; });
    ok(g.n >= 1 && g.coupes === 0, "grille des écuries (plaque 🏁 Bourse seulement, v23.76 : Clément) : " + g.n + " plaque(s) émaillée(s), aucune coupée");
    await p.waitForTimeout(300); await p.screenshot({ path: path.join(DOSSIER, "grille-" + mode + ".png") });
    const v = await p.evaluate(() => { const h = enteteFiche("Kévin");   // v23.76 : sa plaque 🎮 Jeux (Meilleur de janvier) sur la fiche
 return h.includes("vt-plaque") && h.includes("pq-pe"); });
    ok(v, "vitrine : l'en-tête montre la plaque émaillée");
    ok(err.length === 0, "0 erreur JS · " + mode + (err.length ? " " + err.join(" | ") : ""));
    await ctx.close();
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
