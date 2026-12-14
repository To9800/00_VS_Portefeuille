/* Test 14/12/2026 (Théo : « 🩺 Santé de l'appli lisible ») · Réglages › admin › 🩺 Santé de l'appli :
   A. heures lisibles (« le 11/12 à 17 h 16 »), même quand le serveur renvoie encore « Sat Dec 30 1899 … » ;
   B. une phrase simple en haut (« ⚠️ 2 soucis à regarder : … » / « ✅ Tout va bien ») ;
   C. soucis identiques regroupés (×12, dernier le 14/12 à 21 h 03, appareils concernés) ; les blocs existants restent (vitesse, mails, signalements) ;
   D. « ✅ Traité » : le souci disparaît (le serveur le garde) ; E. « 🧹 Tout ranger » demande confirmation (Annuler = rien), puis tout passe « traité » sans rien effacer ;
   F. 390 px, clair et sombre : rien ne déborde, 0 erreur JS ; captures.
   Fausses données (serveur Google intercepté). Lancer depuis la racine : python3 -m http.server 8786 &  puis  PORT=8786 node outils-tests/tsante-lisible.js */
const { chromium } = require("playwright"); const os = require("os"), path = require("path"), fs = require("fs");
const OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "sante"); fs.mkdirSync(OUT, { recursive: true });
const PORT = process.env.PORT || 8786;
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, d, val, r) => [k, d, [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 190, genere: "2026-12-14T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, "2026-10-28", 980, .01), ligne(202611, "2026-11-28", 1000, .004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, .01], [202611, .005]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {},
  mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); };
const APP_K = "Android 14 · Firefox 133 · 8 cœurs · 4 Go · écran 412×915", APP_C = "iPhone/iPad 18 · Safari · 6 cœurs · écran 390×844";
/* le faux serveur : un journal en mémoire, « traite » et « toutRanger » comme le vrai Mouchard.js (rien n'est jamais effacé) */
function journal() {
  return [
    { jour: "2026-12-14", heure: "21:03", nom: "Kévin", version: "23.40", type: "lent", ecran: "course 3D", detail: "14 images/s · 40 % de saccades", appareil: APP_K, fois: 7, traite: false },
    { jour: "2026-12-12", heure: "Sat Dec 30 1899 09:05:00 GMT+0009 (heure normale d’Europe centrale)", nom: "Clément", version: "23.30", type: "lent", ecran: "course 3D", detail: "14 images/s · 40 % de saccades", appareil: APP_C, fois: 3, traite: false },
    { jour: "2026-12-11", heure: "Sat Dec 30 1899 17:16:00 GMT+0009 (heure normale d’Europe centrale)", nom: "Kévin", version: "23.20", type: "lent", ecran: "course 3D", detail: "14 images/s · 40 % de saccades", appareil: APP_K, fois: 2, traite: false },
    { jour: "2026-12-13", heure: "18:31", nom: "Clément", version: "23.30", type: "erreur", ecran: "classement", detail: "TypeError: x is undefined (js/3-podium.js:12)", appareil: APP_C, fois: 1, traite: false },
    { jour: "2026-12-10", heure: "08:00", nom: "Devlin", version: "23.10", type: "demarrage", ecran: "ouverture", detail: "ouverture en # s", appareil: "Mac · Chrome", fois: 1, traite: true }];
}
let J = journal(), OPS = [];
const rep = fait => ({ ok: true, soucis: J.slice(), lu: 1765746000000, fait: fait || null, signalements: [{ qui: "Nicolas", souci: "Le bouton saute", quand: "13/12", statut: "" }], mails: { bug: true, mouchard: true, journal: false },
  vitesse: { jours: [{ jour: "2026-12-13", n: 120, b: [60, 30, 10, 10, 5, 3, 2, 0, 0, 0, 0, 0, 0, 0], s: [100, 15, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], e: { reseau: 2 }, familles: { Android: { n: 80, b: [40, 20, 10, 5, 3, 2, 0, 0, 0, 0, 0, 0, 0, 0], s: [], e: {} } } }], types7: [{ type: "data", n: 60, b: [30, 20, 10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }] } });
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov").forEach(x => x.remove()));
async function ouvrir(b, theme) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, colorScheme: theme }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  await p.clock.setFixedTime(new Date("2026-12-14T22:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "mouchard") { OPS.push(c); let fait = null;
      if (c.op === "traite") { let n = 0; J.forEach(s => { if (!s.traite && s.type === c.type && s.ecran === c.ecran && s.detail === c.detail) { s.traite = true; n++; } }); fait = { traites: n }; }
      if (c.op === "toutRanger") { let n = 0; if (c.lu === 1765746000000) J.forEach(s => { if (!s.traite) { s.traite = true; n++; } }); fait = { traites: n }; }
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(rep(fait)) }); }
    if (c.action === "bug") return r.fulfill({ contentType: "application/json", body: '{"ok":true}' });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees({ role: "admin" })) }); });
  await p.addInitScript(t => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.portraitOu", "versus.baVu.2026", "versus.baVu.2027", "versus.chauffeFete2026"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.theme", t); sessionStorage.setItem("versus.adminOn", "1"); window.VER_SON_OFF = true; }, theme === "dark" ? "sombre" : "clair");
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200); await nettoyer(p);
  return { ctx, p, err };
}
/** ouvre Réglages › admin › Santé et lance la lecture */
async function lireSante(p) {
  await p.evaluate(() => { const r = document.querySelector("#reglages"); if (r) r.hidden = false; if (typeof admOnglet === "function") admOnglet("sante", true); });
  await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector("#liaison-mouchard").click()); await p.waitForTimeout(900);
  await p.evaluate(() => { const x = document.querySelector("#liaison-res"); if (x) x.scrollIntoView({ block: "start" }); });
}
const texte = p => p.evaluate(() => document.querySelector("#liaison-res").innerText);
(async () => {
  const b = await chromium.launch();
  for (const theme of ["light", "dark"]) {
    J = journal(); OPS = [];
    const { ctx, p, err } = await ouvrir(b, theme); await lireSante(p);
    let t = await texte(p);
    if (theme === "light") {
      ok(!/1899|GMT|Sat Dec/.test(t), "A. aucune heure « Sat Dec 30 1899 … » à l'écran", t.slice(0, 300));
      ok(/le 14\/12 à 21 h 03/.test(t) && /le 13\/12 à 18 h 31/.test(t), "A. heures lisibles : « le 14/12 à 21 h 03 », « le 13/12 à 18 h 31 »");
      const phrase = await p.evaluate(() => { const x = document.querySelector("#liaison-res .sante-phrase"); return x && x === document.querySelector("#liaison-res").firstElementChild ? x.innerText : null; });
      ok(phrase && /2 soucis à regarder/.test(phrase) && /lenteur sur « course 3D » chez Kévin, Clément/.test(phrase) && /erreur sur « classement » chez Clément/.test(phrase), "B. phrase simple tout en haut : « ⚠️ 2 soucis à regarder : lenteur … ; erreur … »", phrase);
      const gr = await p.evaluate(() => [...document.querySelectorAll("#liaison-res [data-souci]")].map(x => x.innerText));
      ok(gr.length === 2 && /×12/.test(gr[0]) && /dernier le 14\/12 à 21 h 03/.test(gr[0]) && /depuis le 11\/12/.test(gr[0]), "C. les 3 lignes de la même lenteur n'en font qu'une : ×12, dernier le 14/12 à 21 h 03, depuis le 11/12", gr[0]);
      ok(/Kévin · Android 14 · Firefox 133 · 8 cœurs · 4 Go · écran 412×915 · v23\.40/.test(gr[0]) && /Clément · iPhone\/iPad 18 · Safari · 6 cœurs/.test(gr[0]), "C. appareils concernés (cœurs, mémoire, écran, navigateur, version), un par joueur, le plus récent");
      ok(!/Devlin/.test(gr.join(" ")), "C. un souci déjà traité ne s'affiche plus");
      ok(/Vitesse du serveur/.test(t) && /Mes mails/.test(t) && /signalement/.test(t), "C. les blocs existants restent (signalements, mes mails, vitesse du serveur)");
      ok(await p.evaluate(() => (document.querySelector("#adm-fin-mouchard") || {}).textContent) === "2 soucis", "C. la tuile « Santé de l'appli » compte 2 soucis (les groupes, pas les signalements)");
    }
    const deborde = await p.evaluate(() => [...document.querySelectorAll("#liaison-res *")].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(x => x.className || x.tagName).slice(0, 5));
    ok(!deborde.length, "F. 390 px " + (theme === "dark" ? "sombre" : "clair") + " : rien ne déborde", deborde);
    const coul = await p.evaluate(() => { const x = document.querySelector("#liaison-res .sante-phrase"), cs = getComputedStyle(x); return [cs.color, cs.backgroundColor]; });
    ok(coul[0] !== coul[1], "F. " + theme + " : la phrase est lisible (texte ≠ fond)", coul);
    await p.screenshot({ path: path.join(OUT, "sante-390-" + (theme === "dark" ? "sombre" : "clair") + ".png") });
    await p.evaluate(() => { const x = document.querySelector("#liaison-res [data-souci]"); x.scrollIntoView({ block: "start" }); });
    if (theme === "light") {
      /* D. ✅ Traité */
      await p.evaluate(() => document.querySelector('[data-souci="1"] [data-sante-traite]').click()); await p.waitForTimeout(700);
      const op = OPS[OPS.length - 1]; t = await texte(p);
      ok(op && op.op === "traite" && op.type === "erreur" && op.ecran === "classement" && /TypeError/.test(op.detail), "D. « ✅ Traité » envoie au serveur le souci à ranger (type, écran, détail)", op);
      ok(!/TypeError/.test(t) && /1 souci à regarder/.test(t) && (await p.evaluate(() => document.querySelectorAll("#liaison-res [data-souci]").length)) === 1, "D. le souci disparaît de la liste et la phrase du haut se met à jour");
      await p.screenshot({ path: path.join(OUT, "sante-390-apres-traite.png") });
      /* E. 🧹 Tout ranger : il faut au moins 2 soucis ; on remet le journal de départ et on relit */
      J = journal(); await lireSante(p);
      let vu = ""; p.once("dialog", d => { vu = d.message(); d.dismiss(); });
      await p.evaluate(() => document.querySelector("#sante-vider").click()); await p.waitForTimeout(500);
      ok(/Tout ranger/.test(vu) && /Rien n'est effacé/.test(vu) && !OPS.some(o => o.op === "toutRanger"), "E. « 🧹 Tout ranger » demande confirmation ; « Annuler » ne fait rien", vu);
      ok(await p.evaluate(() => document.querySelector("#sante-vider").textContent) === "🧹 Tout ranger", "E. le bouton s'appelle « 🧹 Tout ranger »");
      const nAvant = J.length; p.once("dialog", d => d.accept());
      await p.evaluate(() => document.querySelector("#sante-vider").click()); await p.waitForTimeout(800);
      const ov = OPS.find(o => o.op === "toutRanger"); t = await texte(p);
      ok(ov && ov.lu === 1765746000000 && /Tout va bien/.test(t) && J.length === nAvant && J.every(s => s.traite), "E. confirmé : tout passe « traité » (heure de lecture envoyée), aucune ligne effacée, la phrase dit « ✅ Tout va bien »", { ov, n: J.length, t: t.slice(0, 120) });
      ok(!OPS.some(o => o.op === "vider"), "E. l'appli n'envoie jamais d'effacement");
      ok(!(await p.$("#sante-vider")), "E. plus rien à ranger : plus de bouton « Tout ranger »");
      await p.evaluate(() => document.querySelector("#liaison-res").scrollIntoView({ block: "start" })); await p.waitForTimeout(4500);   // le petit message s'en va
      await p.screenshot({ path: path.join(OUT, "sante-390-tout-va-bien.png") });
    }
    ok(!err.filter(x => !/TUNNEL|GL Driver|favicon|ERR_|net::/.test(x)).length, "F. " + theme + " : 0 erreur JS", err.slice(0, 3));
    await ctx.close();
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
