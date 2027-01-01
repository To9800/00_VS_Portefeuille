/* Test (09/12/2026, Théo) · « 🗝️ Fouiller » passe tout seul en 3D, et « Clique » au lieu de « Touche » sur ordinateur.
   Un joueur (Clément, rôle perso), le 09/12/2026, la fouille de décembre ouverte (faux trésor sur Abu Dhabi), sur :
     📱 téléphone 390 × 844 au doigt (vrais touchers) ; 💻 ordinateur 1366 × 768 à la souris (la version ordinateur de js/ordi.js s'allume).
   Vérifie (oui/non), appareil par appareil :
   1. page Course laissée en 2D, puis 🎮 Jeux › Jouer › « 🗝️ Fouiller » : la page Course s'ouvre en 3D (pas la carte 2D « lance ta recherche en 3D »),
      sur le circuit du trésor, « ▶ Lancer » visible et cliquable (rien par-dessus) ;
   2. pareil, Podium laissé sur 🎮 Jeux avec la page Course en 3D, puis une autre manche choisie et la 2D ;
   3. textes : sur ordinateur « Touche-la », « Touche l’aiguillage » (apostrophe courbe), « Glisse pour tourner », « touche-en un »… deviennent
      « Clique… » / « Fais glisser à la souris… » ; « un cadeau qui touche le sol » ne change pas ; sur téléphone tout reste « Touche… » ;
   4. 0 erreur JS ; captures dans CAPTURES.
   Fausses données uniquement (https://script.google.com/** intercepté). Lancer depuis la racine :
     python3 -m http.server 9033 &  puis  PORT=9033 CAPTURES=… node outils-tests/tfouiller-3d.js */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "fouiller-3d"); fs.mkdirSync(OUT, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 600))); return c; };
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 160, genere: "2026-12-09T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const TEXTES = ["Laquelle est la plus belle ? Touche-la.", "👆 Touche l’aiguillage", "Glisse pour tourner · pince pour zoomer", "Pas encore de badge : touche-en un pour savoir comment l'avoir.",
  "Touche n’importe où pour fermer", "Touche ta photo préférée", "3 vies : un cadeau qui touche le sol ou un charbon attrapé en coûte une.", "Un Titan ! Ne le touche pas : passe par-dessus"];
const ATTENDU_PC = ["Laquelle est la plus belle ? Clique dessus.", "👆 Clique sur l’aiguillage", "Fais glisser à la souris pour tourner · molette pour zoomer", "Pas encore de badge : clique sur l'un d'eux pour savoir comment l'avoir.",
  "Clique n’importe où pour fermer", "Clique sur ta photo préférée", TEXTES[6], TEXTES[7]];

async function ouvrir(b, dev) {
  const tel = dev === "tel";
  const ctx = await b.newContext({ viewport: tel ? { width: 390, height: 844 } : { width: 1366, height: 768 }, hasTouch: tel, isMobile: tel, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|Service Worker|WebGL|GPU stall|GL_/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date("2026-12-09T12:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    req.push(c.action + (c.op ? ":" + c.op : ""));
    if (c.action === "tresors") return rep({ ok: true, maintenant: Date.now(), trouves: [], total: 0, tresors: [{ circuit: "abudhabi", saison: 2026, mois: 12, type: "trefle", enigme: "EXEMPLE : une énigme inventée.", chrono: true, final: false, lance: false, actif: false, cumul: 0, pilotes: 5, chercheurs: [] }] });
    if (c.action === "avent" || c.action === "aventCase") return rep({ ok: true, ouvert: true, mes: {}, cases: Array.from({ length: 9 }, (_, i) => i + 1), nouveaux: [], records: [], roi: [] });
    if (["tickets", "bug", "mouchard", "semaine", "jeux", "awards", "voteNoel", "photo", "enquete", "orientation", "failles", "aurore", "mj"].includes(c.action)) return rep({ ok: true, ouvert: false });
    if (c.action && c.action !== "donnees" && c.action !== "lire" && /tresor/i.test(c.action)) return rep({ ok: false, message: "EXEMPLE" });
    rep(donnees({ role: "perso", nom: "Clément" })); });
  await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu", "versus.aventRepart", "versus.lutinVu", "versus.tresorAide"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3d", "leger"); localStorage.setItem("versus.avent", JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9]));
    for (let m = 202612; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); } });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500);
  await nettoyer(p);
  return { ctx, p, err, req, tel, dev };
}
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".revel, .tuto, .ba, .nvs, .ere-voile, .bulle-portrait, .m-fete").forEach(x => x.remove()));
async function appuyer(S, sel) {
  const l = S.p.locator(sel).first();
  try { await l.waitFor({ state: "attached", timeout: 4000 }); } catch (e) { return "absent : " + sel; }
  try { await l.scrollIntoViewIfNeeded({ timeout: 1500 }); } catch (e) { }
  try { if (S.tel) await l.tap({ timeout: 2500 }); else await l.click({ timeout: 2500 }); return ""; }
  catch (e) { return "refusé : " + sel + " · " + (e.message || "").split("\n")[0].slice(0, 180); }
}
/** ce que voit le joueur après « Fouiller » */
const etatPiste = p => p.evaluate(() => { const pi = document.querySelector("#gp-piste"); if (!pi) return { piste: false };
  const appel = pi.querySelector(".gp-tresor-appel"), b = pi.querySelector(".gp-lancer");
  return { piste: true, vue: vueActive(), circuit: pi.dataset.circuit, en2d: pi.classList.contains("en2d"), type3d: !!(GP_INST && GP_INST.api && GP_INST.api.type === "3d"), gp2d: ETAT.gp2d, vue3: ETAT.gpVue3,
    appel2D: !!appel && appel.getClientRects().length > 0 && /lance ta recherche en 3D/.test(appel.innerText), lancer: !!b && b.getClientRects().length > 0, mode: stock.get("versus.podMode") }; });

async function scenario(S, nom, prepa) {
  const { p } = S;
  await p.evaluate(prepa); await p.waitForTimeout(1500); await nettoyer(p);
  const av = await p.evaluate(() => ({ mode: stock.get("versus.podMode"), gp2d: ETAT.gp2d, vue: vueActive(), fouiller: !!document.querySelector("[data-jxf-piste]") }));
  const r = await appuyer(S, "[data-jxf-piste]"); await p.waitForTimeout(3500); await nettoyer(p);
  const e = await etatPiste(p);
  let lancer = "absent";
  if (e.lancer) { const l = p.locator("#gp-piste .gp-lancer").first(); try { await l.scrollIntoViewIfNeeded({ timeout: 1500 }); } catch (x) { }
    try { if (S.tel) await l.tap({ trial: true, timeout: 2500 }); else await l.click({ trial: true, timeout: 2500 }); lancer = ""; } catch (x) { lancer = (x.message || "").split("\n")[0].slice(0, 160); } }
  await p.screenshot({ path: path.join(OUT, S.dev + "-" + nom + ".png") }).catch(() => { });
  ok(!r && av.fouiller && e.piste && e.vue === "trophees" && e.circuit === "abudhabi" && !e.en2d && e.type3d && !e.appel2D && e.mode === "bourse" && e.lancer && !lancer,
    S.dev + " · « 🗝️ Fouiller » (" + nom + ") → page Course en 3D sur la carte du trésor, « ▶ Lancer » atteignable", { r, av, e, lancer });
}

async function textes(S) {
  const { p } = S;
  const r = await p.evaluate(async T => { const t = document.createElement("div"); t.className = "toast"; t.setAttribute("style", "position:fixed!important;left:12px!important;right:auto!important;top:90px!important;bottom:auto!important;transform:none!important;z-index:9999!important;display:block!important;width:366px!important;max-width:366px!important;background:#fff!important;color:#111!important;padding:10px!important;border:2px solid #5b3fd9!important;border-radius:10px!important;opacity:1!important;font:14px/1.35 sans-serif!important");
    T.forEach(x => { const d = document.createElement("div"); d.style.cssText = "display:block;margin:4px 0"; d.textContent = x; t.appendChild(d); }); document.body.appendChild(t);
    await new Promise(r => setTimeout(r, 300)); return { lu: [...t.children].map(d => d.textContent), ordi: document.documentElement.classList.contains("ordi") || !!document.querySelector(".ordi-marque:not([hidden])") }; }, TEXTES);
  await p.screenshot({ path: path.join(OUT, S.dev + "-textes.png") }).catch(() => { });
  await p.evaluate(() => document.querySelectorAll("body > .toast").forEach(x => x.remove()));
  const att = S.tel ? TEXTES : ATTENDU_PC, faux = r.lu.map((x, i) => x === att[i] ? null : { lu: x, attendu: att[i] }).filter(Boolean);
  ok(!faux.length, S.dev + " · textes : " + (S.tel ? "téléphone inchangé (« Touche-la », « Touche l’aiguillage », « Glisse pour tourner »…)" : "« Clique dessus », « Clique sur l’aiguillage », « Fais glisser à la souris pour tourner »… ; « qui touche le sol » intact"), faux);
}

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const dev of (process.env.APPAREILS || "tel,pc").split(",")) {
    const S = await ouvrir(b, dev);
    // 1 · page Course laissée en 2D (🏁 Bourse › Course, carte 2D), puis 🎮 Jeux › Jouer
    await scenario(S, "course-2d", () => { jxChoisir("bourse"); ETAT.podium = "gp"; ETAT.gp2d = "1"; garder(); allerA("classement"); allerA("trophees"); jxChoisir("jeux"); jxChoisirOnglet("jouer"); rendreTrophees(); });
    // 2 · Podium laissé sur 🎮 Jeux (page Course en 3D)
    await scenario(S, "jeux-3d", () => { ETAT.gp2d = "0"; garder(); jxChoisir("jeux"); jxChoisirOnglet("jouer"); allerA("classement"); allerA("trophees"); });
    // 3 · autre manche choisie + 2D + Visite changée, puis 🎮 Jeux
    await scenario(S, "autre-manche-2d", () => { jxChoisir("bourse"); ETAT.podium = "gp"; ETAT.gp2d = "1"; ETAT.gpVue3 = "helico"; GP_ETAPE = 1; garder(); allerA("trophees"); rendreTrophees(); jxChoisir("jeux"); jxChoisirOnglet("jouer"); allerA("mois"); allerA("trophees"); });
    const ordi = await S.p.evaluate(() => document.documentElement.classList.contains("ordi"));
    ok(S.tel ? !ordi : ordi, dev + " · version " + (S.tel ? "téléphone" : "ordinateur") + " bien active", ordi);
    await textes(S);
    ok(!S.err.length, dev + " · 0 erreur JS", S.err.slice(0, 4));
    await S.ctx.close();
  }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
