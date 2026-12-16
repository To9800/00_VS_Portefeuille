/* Test (15/12/2026) · 🎯 « PROCHAIN PALIER » sur l'écran de fin des 11 grands jeux 2027 (Théo, 12/12/2026 : « une phrase concrète, plutôt qu'une formule » ;
   js/9-minijeux.js : prochainPalierMJ, htmlProchainMJ ; inséré dans le finir() de chaque grand jeu).
   1. le calcul, avec la vraie forme de la carte du serveur (commun : paliers, mini des 10 %, part comptée du jour, parts ; tableau) :
      prochain palier commun, part minimum, part pleine du jour, objectif commun, 1re place (devant le 1er, dans l'ordre du tableau du serveur : à même score, le premier arrivé reste devant ; 16/12/2026), déjà en tête, pilote « hors » du calcul,
      le ver (chrono : « encore 1,9 s plus vite = +10 dégâts », Baron à 0 PV, part minimum), rien hors du mois du jeu ; jamais « € » ;
   2. les 11 grands jeux (janvier → novembre 2027), un joueur (Kévin), faux serveur : une vraie partie finie → la phrase est sur l'écran de fin,
      sur UNE ligne à 390 px, dans l'écran, juste ; 0 erreur JS ; captures clair (et sombre pour le ver et la traversée).
   Fausses données uniquement (https://script.google.com/** intercepté, textes inventés). Lancer depuis la racine :
     python3 -m http.server 8771 &  puis  PORT=8771 CAPTURES=dossier node outils-tests/tprochain-palier.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees, allerCourse } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "prochain-palier"); fs.mkdirSync(OUT, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const CONTENU = { ico: "🎮", titre: "EXEMPLE", but: "Ton but : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE."], recompense: "EXEMPLE" };
const REC = { trophee: { ico: "🏆", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "epice"] };
// type, mois, univers, préfixe CSS, chargeur, ouvreur, fin forcée, unité (pluriel)
const JEUX = [
  ["ver", 202701, "silverstone", "ver", "chargerJeuVer", "ouvrirVer", "const S = __VER().S; S.nc = Math.round(95 * 120); S.pen = 0; S.dist = __VER_MOTEUR.L - 300;", "s"],
  ["hibou", 202702, "djeddah", "hib", "chargerJeuHibou", "ouvrirHibou", "__HIB_FIN();", "points"],
  ["croquet", 202703, "melbourne", "cq", "chargerJeuCroquet", "ouvrirCroquet", "__CQ().S.fini = true;", "points"],
  ["anneau", 202704, "suzuka", "an", "chargerJeuAnneau", "ouvrirAnneau", "__AN().E.fini = true;", "m"],
  ["montagnes", 202705, "miami", "mt", "chargerJeuMontagnes", "ouvrirMontagnes", "__MT().S.fin = true;", "points"],
  ["croiseur", 202706, "montreal", "cr", "chargerJeuCroiseur", "ouvrirCroiseur", "__CR().S.fin = true;", "points"],
  ["coupdefeu", 202707, "bahrein", "cf", "chargerJeuCoupDeFeu", "ouvrirCoupDeFeu", "__CF().S.fin = true;", "points"],
  ["fuite", 202708, "spa", "fu", "chargerJeuFuite", "ouvrirFuite", "__FU().S.fin = true;", "m"],
  ["traversee", 202709, "lasvegas", "tr", "chargerJeuTraversee", "ouvrirTraversee", "__TR().S.fin = true;", "îles"],
  ["chocolaterie", 202710, "singapour", "cho", "chargerJeuChocolaterie", "ouvrirChocolaterie", "__CHO().S.fin = true;", "bonbons"],
  ["grappin", 202711, "interlagos", "grp", "chargerJeuGrappin", "ouvrirGrappin", "__GRP().S.fin = true;", "m"]];
/** la carte du serveur (même forme que vsMjParticipationCommun_ + tableau) ; ver : dégâts au Baron, sans paliers */
function etat(type) {
  if (type === "ver") return { fait: true, jour: 5, scene: {}, ligne: ["EXEMPLE."], compteurs: [],
    commun: { ico: "👹", lib: "EXEMPLE", val: 101, objectif: 294, reussi: false, mini: 29, plafond: 61, plafondMax: 122, parts: [{ nom: "Kévin", v: 40, c: 40, ok: true }, { nom: "Clément", v: 75, c: 61, ok: true }] },
    tableau: [{ nom: "Clément", val: 85, txt: "EXEMPLE" }, { nom: "Kévin", val: 92, txt: "EXEMPLE" }] };
  return { fait: true, jour: 5, scene: {}, ligne: ["EXEMPLE."], compteurs: [],
    commun: { ico: "🤝", lib: "EXEMPLE", val: 150, objectif: 300, reussi: false, paliers: [100, 200, 300], palLib: ["a", "b", "c"], mini: 30, plafond: 999, plafondMax: 999,
      parts: [{ nom: "Kévin", v: 40, c: 40, ok: true }, { nom: "Clément", v: 60, c: 60, ok: true }, { nom: "Devlin", v: 50, c: 50, ok: true }] },
    tableau: [{ nom: "Clément", val: 60, txt: "EXEMPLE" }, { nom: "Devlin", val: 50, txt: "EXEMPLE" }, { nom: "Kévin", val: 40, txt: "EXEMPLE" }] };
}
const mjRep = (type, mois, univers) => ({ ok: true, ouvert: true, aujourdhui: mois * 100 + 5, calendrier: [{ mois, ouvert: true, id: type, univers, ico: "🎮", titre: "EXEMPLE" }],
  courant: { mois, id: type, univers, type, contenu: CONTENU, recompense: REC, etat: etat(type) }, finis: [] });
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") return rep(c.op === "etat" || !c.op ? mjRep(o.type, o.mois, o.univers) : { ok: true, ouvert: false });
    if (c.action === o.type || (o.type === "ver" && c.action === "ver")) {
      if (c.op === "debut" || c.op === "depart") return rep({ ok: true, debut: true, id: "d1", jeton: "jt1abcdef0123" });
      if (o.type === "ver" && (c.op === "etat" || c.op === "fantomes" || !c.op)) return rep({ ok: true, mois: o.mois, pvMax: 490, pv: 290, battu: false, coups: [{ nom: "Clément", t: 85, d: 75, essais: 2 }, { nom: "Kévin", t: 92, d: 40, essais: 3 }, { nom: "Devlin", t: null, d: 0 }, { nom: "Théo", t: null, d: 0 }] });
      if (o.type === "ver" && c.op === "coup") return rep({ ok: true, record: true, message: "EXEMPLE enregistré", chrono: c.temps, mois: o.mois, ouvert: true, pvMax: 490, pv: 290, battu: false, mesEssais: 3 });
      if (["partie", "coup", "marche", "tournee", "course", "fin"].includes(c.op)) return rep({ ok: true, record: false, message: "EXEMPLE enregistré", mois: o.mois, total: 150, paliers: [100, 200, 300], mesEssais: 3 });
      return rep({ ok: true, ouvert: true, mois: o.mois, meilleurs: [], total: 150, palier: 1, paliers: [100, 200, 300] }); }
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (["hibou", "croquet", "montagnes", "anneau", "croiseur", "coupdefeu", "fuite", "traversee", "chocolaterie", "grappin"].includes(c.action)) return rep({ ok: true, ouvert: false });
    if (c.action === "ver") return rep({ ok: true, mois: 202701, pvMax: 490, pv: 490, battu: false, coups: [] });
    rep(["tickets", "avent", "bug", "mouchard", "jeux", "memoire"].includes(c.action) ? { ok: true } : donnees({ role: "perso", nom: "Kévin" }, Math.min(o.mois - 1, 202711))); });
  await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu", "versus.fuseeVol"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); localStorage.setItem("versus.bilanJeux." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.cle", "x");
    ["TR", "CF", "CR", "MT", "CQ", "HIB", "VER", "AN", "FU", "CHO", "GRP"].forEach(k => { window[k + "_SON_OFF"] = true; }); });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForFunction(() => typeof MJ !== "undefined" && MJ && MJ.courant, null, { timeout: 15000 }).catch(() => null); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err };
}

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  // 1. le calcul (septembre 2027, Kévin) : la carte du serveur modifiée scénario par scénario
  { const { ctx, p, err } = await ouvrir(b, { quand: "2027-09-05T10:00:00", type: "traversee", mois: 202709, univers: "lasvegas" });
    const R = await p.evaluate(base => { const out = {}, C = MJ.courant, E0 = JSON.stringify(C.etat);
      const cas = (nom, type, f, score, ancien) => { C.type = type; C.etat = JSON.parse(E0); if (type === "ver") C.etat = base.ver; C.etat = JSON.parse(JSON.stringify(C.etat)); f(C.etat.commun, C.etat.tableau); out[nom] = prochainPalierMJ(type, score || 0, ancien || 0); };
      cas("palier", "traversee", () => { });
      cas("cettePartie", "traversee", () => { }, 45);   // une partie meilleure que le record du serveur : c'est elle qui compte
      cas("mini", "traversee", (k, t) => { k.parts[0].c = k.parts[0].v = 10; t[2].val = 10; k.val = 120; });
      cas("plafond", "traversee", k => { k.plafond = 45; });
      cas("dernier", "traversee", k => { k.val = 280; });
      cas("reussi", "traversee", k => { k.reussi = true; });
      cas("premiere", "traversee", (k, t) => { k.reussi = true; t[2].val = 55; });
      cas("tete", "traversee", (k, t) => { k.reussi = true; t[2].val = 70; });
      cas("egal", "traversee", (k, t) => { k.reussi = true; t[2].val = 60; });   // 🥇 même score que Clément, arrivé avant (devant au tableau du serveur)
      cas("egalDevant", "traversee", (k, t) => { k.reussi = true; t[2].val = 60; t.unshift(t.pop()); });   // 🥇 même score, mais Kévin arrivé le premier : il mène
      cas("hors", "traversee", k => { k.parts[0].hors = true; });
      cas("devant", "hibou", (k, t) => { k.reussi = true; t[0].val = 90; });
      cas("metres", "grappin", () => { });
      cas("bonbons", "chocolaterie", k => { k.val = 199; });
      cas("ver10", "ver", () => { });
      cas("verBaron", "ver", k => { k.val = 290; });
      cas("verMini", "ver", (k, t) => { t[1].val = 95; k.parts[0].c = k.parts[0].v = 25; k.val = 86; });
      cas("verTete", "ver", (k, t) => { k.reussi = true; t[1].val = 70; });
      cas("sous10", "traversee", k => { k.val = 280; k.parts.push({ nom: "Théo", v: 5, c: 5, ok: false }); });   // l'objectif exige aussi les 10 % de chacun
      cas("verSous10", "ver", k => { k.val = 290; k.parts.push({ nom: "Devlin", v: 20, c: 20, ok: false }); });
      // le ver : chaque chrono de 60,0 à 99,9 s (au dixième, comme le serveur) : « encore X s » donne bien les dégâts promis, et pas un dixième de trop
      out.verFaux = []; for (let r = 600; r < 1000; r++) { const rec = r / 10, a = verDegatsMJ(rec);
        for (const [quoi, g] of [["+10 dégâts", 10], ["le Baron à 0 PV", 5]]) { if (a + g > 200) continue;
          C.type = "ver"; C.etat = JSON.parse(JSON.stringify(base.ver)); const k = C.etat.commun; k.plafond = 999; k.mini = 1; k.parts[0].v = k.parts[0].c = a; C.etat.tableau[1].val = rec;
          k.objectif = 5000; k.val = g === 5 ? k.objectif - 5 : 1000;
          const t = prochainPalierMJ("ver", 0, 0), m = /Encore (\d+(?:,\d)?) s plus vite = (.+)$/.exec(t), x = m ? Number(m[1].replace(",", ".")) : 0, tt = Math.round((rec - x) * 10) / 10;
          if (!m || m[2] !== quoi || verDegatsMJ(tt) < a + g || (x > .1 && verDegatsMJ(Math.round((tt + .1) * 10) / 10) >= a + g)) out.verFaux.push([rec, quoi, t]); } }
      C.type = "traversee"; C.etat = JSON.parse(E0);
      const m0 = C.mois; C.mois = 202708; out.autreMois = prochainPalierMJ("traversee", 50, 0); C.mois = m0;
      out.autreJeu = prochainPalierMJ("grappin", 50, 0);
      return out; }, { ver: etat("ver") });
    const att = { palier: "🎯 Encore 50 îles = palier 2 pour tous", cettePartie: "🎯 Encore 45 îles = palier 2 pour tous", mini: "🎯 Encore 20 îles = ta part minimum (10 %)",
      plafond: "🎯 Encore 5 îles = ta part pleine du jour", dernier: "🎯 Encore 20 îles = objectif commun atteint", reussi: "🎯 Encore 11 îles = devant Devlin", premiere: "🎯 Encore 6 îles = devant Clément",
      tete: "🏆 Tu mènes le mois · 10 îles d'avance", egal: "🎯 Encore 1 île = devant Clément", egalDevant: "🏆 Tu mènes le mois", hors: "🎯 Encore 11 îles = devant Devlin", devant: "🎯 Encore 11 points = devant Devlin",
      metres: "🎯 Encore 50 m = palier 2 pour tous", bonbons: "🎯 Encore 1 bonbon = palier 2 pour tous",
      ver10: "🎯 Encore 1,9 s plus vite = +10 dégâts", verBaron: "🎯 Encore 0,7 s plus vite = le Baron à 0 PV", verMini: "🎯 Encore 0,7 s plus vite = ta part minimum (10 %)", verTete: "🏆 Tu mènes le mois · 15 s d'avance",
      sous10: "🎯 Encore 20 îles = le total (manque les 10 % de Théo)", verSous10: "🎯 Encore 0,7 s plus vite = 0 PV au total (manque les 10 % de Devlin)",
      autreMois: "", autreJeu: "" };
    Object.keys(att).forEach(k => ok(R[k] === att[k], "calcul « " + k + " » : " + (att[k] || "(rien)"), R[k]));
    ok(Array.isArray(R.verFaux) && !R.verFaux.length, "le ver, chaque chrono de 60,0 à 99,9 s : « encore X s plus vite » donne au moins les dégâts promis (formule du serveur), sans un dixième de trop", (R.verFaux || []).slice(0, 4));
    delete R.verFaux;
    ok(Object.values(R).every(t => !/€|\d[\d\s]*,\d\d\s?€/.test(t)), "jamais un montant (seulement des unités de jeu)");
    ok(!err.length, "calcul : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 2. les 11 grands jeux : une vraie partie finie, la phrase sur l'écran de fin
  for (const [type, mois, univers, pre, charger, ouvrirJ, finJS, unite] of JEUX.filter(j => !process.env.SEUL || j[0] === process.env.SEUL)) {
    for (const sombre of type === "ver" || type === "traversee" ? [false, true] : [false]) {
      const { ctx, p, err } = await ouvrir(b, { quand: String(mois).slice(0, 4) + "-" + String(mois).slice(4) + "-05T10:00:00", type, mois, univers, sombre });
      await allerCourse(p);
      const bouton = "[data-mj-" + (type === "chocolaterie" ? "cho" : type) + "]";
      const pret = await p.evaluate(sel => { const e = document.querySelector(sel); if (!e) return "pas de bouton " + sel; e.click(); return true; }, bouton);
      await p.waitForSelector("." + pre + "-go", { state: "visible", timeout: 12000 }).catch(() => null);
      const go = await p.$("." + pre + "-go"); if (go) await go.click({ force: true }).catch(() => null); await p.waitForTimeout(1200);
      if (type === "ver") await p.waitForFunction(() => __VER().etat === "jeu" && __VER().S.nc > 60, null, { timeout: 15000 }).catch(() => null);   // après le compte à rebours
      if (type === "hibou") { const cv = await p.$(".hib-cv"), bb = cv && await cv.boundingBox(); if (bb) await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(800); }   // le hibou part au toucher de l'écran
      await p.evaluate(js => { try { eval(js); } catch (e) { window.__ERR_FIN = e.message; } }, finJS);
      await p.waitForSelector(".mj-proch", { timeout: 15000 }).catch(() => null); await p.waitForTimeout(700);
      const r = await p.evaluate(() => { const e = document.querySelector(".mj-proch"); if (!e) return null; const z = e.getBoundingClientRect(), lh = parseFloat(getComputedStyle(e).lineHeight) || 17;
        return { t: e.textContent, vis: !e.hidden && z.width > 0, une: e.scrollWidth <= e.clientWidth + 1 && z.height <= lh * 1.6 + 8, dans: z.left >= -1 && z.right <= innerWidth + 1, h: Math.round(z.height), fe: window.__ERR_FIN || "" }; });
      const att = type === "ver" ? "🎯 Encore 1,9 s plus vite = +10 dégâts" : "🎯 Encore 50 " + unite + " = palier 2 pour tous";
      ok(pret === true && r && r.vis && r.t === att, type + " (" + mois + (sombre ? ", sombre" : "") + ") : l'écran de fin dit « " + att + " »", { pret, r });
      ok(r && r.une && r.dans, type + (sombre ? " (sombre)" : "") + " : la phrase tient sur UNE ligne à 390 px, dans l'écran", r);
      ok(!err.length, type + (sombre ? " (sombre)" : "") + " : 0 erreur JS", err.slice(0, 3));
      await p.screenshot({ path: OUT + "/fin-" + type + (sombre ? "-sombre" : "") + ".png" });
      await ctx.close();
    }
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI."); process.exit(ko.length ? 1 : 0);
})();
