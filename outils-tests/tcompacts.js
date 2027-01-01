/* Test · 🧹 ÉCRANS PLUS COMPACTS (Théo, 12/12/2026, A_FAIRE n° 13 : « il faut vraiment que tu n'oublies rien »). Fausses données uniquement ; https://script.google.com/** intercepté.
   a. Stand › la fenêtre des cartes tient sur UNE ligne (« 🃏 Cartes à poser jusqu'au 31/12 · révélation le 1er »), sans le bloc du circuit (il est dans
      « Le mois prochain »), MES CARTES visible sur le premier écran ; toucher la ligne = qui a posé (et le pronostic), retoucher = replié ; fenêtre fermée : une ligne aussi.
   b. Trophées › Succès : toucher un nom du tableau « Succès réussis · dont en premier » = SES succès (nom bien visible), retoucher (ou « ✕ Tous ») = tout le monde ;
      avec le filtre par rareté en même temps ; aucun succès = une phrase.
   c. Les textes raccourcis tiennent sur une ligne à 390 px (clair et sombre) : Course, Stand, Mois, Classement, Vitrine, Écurie, Trophées, 🎮 Jouer (2027).
   0 erreur JS, rien ne déborde. Captures (CAPTURES=dossier).
   Lancer depuis la racine du dépôt, serveur local ouvert : python3 -m http.server 8771 &  puis  PORT=8771 node outils-tests/tcompacts.js
   (FAUTE=fenetre|succes : essai avec une erreur cachée, le test doit dire NON) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const CAPT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "compacts"); fs.mkdirSync(CAPT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], KEVIN = { role: "perso", nom: "Kévin" };
const FAUTE = process.env.FAUTE || "";
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko++; };
const num = q => +q.slice(0, 10).replace(/-/g, "");

/* ---------- fausses données : un relevé par mois fini (rien du mois en cours : la course est « en direct ») ---------- */
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const moisFinis = j => [202611, 202612, 202701, 202702, 202703, 202704, 202705, 202706, 202707, 202708, 202709, 202710, 202711, 202712].filter(k => k < Math.floor(j / 100));
function donnees(session, quand, R) {
  const ks = R ? Object.keys(R).map(Number).sort((a, b) => a - b) : moisFinis(num(quand));
  return { ok: true, version: 188, genere: quand, majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"],
    personnes: NOMS.map((n, i) => { let v = 1000 + 10 * i; return { nom: n, rows: ks.map((k, a) => { const r = R ? R[k][i] / 100 : ((i * 7 + a * 3) % 9 - 4) / 300; v = Math.round(v * (1 + r) + (R ? 50 : 0)); return ligne(k, v, r); }) }; }),
    marche: { indices: ["S&P 500"], mois: ks.map(k => [k, R ? (SP[k] || 0) / 100 : 0.004]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: R ? CARTES_S1 : {}, duels: {}, pronos: R ? PRONOS_S1 : {}, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
}
/* la saison « S1 » de tsucces-2027.js (chacun a réussi des succès, pas tous les mêmes) */
const T1 = { 1: [6.0, 1.0, 0.5, -1.0, 0.2], 2: [-2.0, -1.8, -3.0, -0.2, -0.6], 3: [0.1, 1.5, 0.3, -0.1, 0.2], 4: [-0.5, 1.2, -0.3, 2.0, -0.2], 5: [-3.0, 0.4, -2.5, -1.0, -4.0], 6: [2.5, 0.6, 1.0, 1.1, 0.9],
  7: [0.5, 0.3, 3.0, 0.2, 0.85], 8: [1.0, 0.5, 0.4, 1.5, 2.0], 9: [1.0, -0.2, 0.95, -1.0, 0.2], 10: [0.5, 0.4, 3.5, 0.3, -1.2], 11: [1.5, 0.2, -0.4, 0.1, -2.0], 12: [2.0, 0.6, 0.3, -0.5, -1.0] };
const SP = { 202611: 1, 202612: 1 }, R1 = { 202611: [1, 0.8, 0.6, 0.4, 0.2], 202612: [1, 0.8, 0.6, 0.4, 0.2] };
Object.entries({ 1: 2.0, 2: -1.5, 3: 0.5, 4: 1.0, 5: -2.0, 6: 1.5, 7: 0.8, 8: 1.2, 9: -0.5, 10: 2.2, 11: 0.3, 12: 1.0 }).forEach(([m, v]) => { SP[202700 + +m] = v; R1[202700 + +m] = T1[m]; });
const prono = (v, sp, decale) => ({ v, i: sp > 1 ? "h" : "b", p: Math.round(sp * 10) / 10 + (decale || 0) });
const PRONOS_S1 = { 2027: { "Nicolas": { 202703: prono("Kévin", 0.5) }, "Théo": { 202703: prono("Kévin", 0.5, 0.1) } } };
const CARTES_S1 = { 2027: { "Kévin": { 202704: { c: "turbo" } }, "Théo": { 202701: { c: "turbo" } }, "Clément": Object.fromEntries([1, 2, 3, 4, 5, 6].map(m => [202700 + m, { c: "pluie" }])) } };

function repondre(c, o) { const a = c.action || "", j = num(o.quand), t = Date.parse(o.quand + "+01:00");
  if (a === "jeux") return j < 20270101 ? { ok: true, ouvert: false } : { ok: true, saison: 2027, ouvert: j <= 20271231, aujourdhui: j, fini: false, champions: [], classement: NOMS.map((nom, i) => ({ nom, pts: 10 - i, victoires: 1, grand: 0, rang: i + 1 })), mois: [], jours: {}, stats: {}, legendes: {} };
  if (a === "failles") return { ok: true, ouvert: false, maintenant: t };
  if (a === "semaine") return { ok: true, ouvert: j >= 20270101, maintenant: t, semaines: [] };
  if (a === "tresors") return { ok: true, tresors: [], trouves: [], total: 0, maintenant: t };
  if (a === "avent" || a === "aventCase") return { ok: true, ouvert: j >= 20261201 && j <= 20261231, repart: 1, aujourdhui: j, maintenant: t, fige: false, cases: [], mes: {}, classements: {}, roi: [] };
  if (["awards", "voteAvent", "voteNoel"].includes(a)) return { ok: true, visible: false };
  if (["faillesEvt", "faillesFin", "tickets", "mj", "coffre"].includes(a)) return { ok: true, ouvert: false };
  if (["demarrage", "memoire", "mouchard", "annonces", "bravo", "appareil"].includes(a)) return { ok: true };
  return donnees(o.session, o.quand, o.R);
}
/** o : { quand, session, sombre, R (saison S1), route: { fichier: [avant, après] } } */
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true, timezoneId: "Europe/Paris", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "reduce" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand + "+01:00"));
  for (const [f, [a, z]] of Object.entries(o.route || {})) await p.route(new RegExp("/js/" + f + "\\.js"), async r => { const x = await (await r.fetch()).text(); if (!x.includes(a)) throw new Error("texte introuvable dans " + f + " : " + a); r.fulfill({ contentType: "application/javascript", body: x.replace(a, z) }); });
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } r.fulfill({ contentType: "application/json", body: JSON.stringify(repondre(c, o)) }); });
  await p.addInitScript(() => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "chauffeFete:1", "chauffeFete2026:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "portraitOu:1", "tresorAide:1", "podMode:bourse", "jxOnglet:jouer", "revele:209912", "legVues:[\"ex.double\",\"ex.comeback\",\"ex.devin\"]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202612; m <= 202812; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    ["2026", "2027", "2028"].forEach(y => { localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.gpVu." + y, y + "12"); localStorage.setItem("versus.baVu." + y, "999999"); }); });
  await p.goto(URL + "#trophees");
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 20000 });
  await p.waitForTimeout(1800);
  await p.addStyleTag({ content: ".tuto, .nv-bulle, .ann-tzo { display: none !important; }" });   // les annonces qui s'ouvrent toutes seules : hors du test
  return { ctx, p, err };
}
const VOILES = ".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .mj-rev, .nv-bulle, .f1-ov, .leg-an, .fa-roi-an, .pg-aff";
const aller = (p, js) => p.evaluate(async ([js, v]) => { document.querySelectorAll(v).forEach(x => x.remove()); (0, eval)(js); await new Promise(r => setTimeout(r, 600)); document.querySelectorAll(v).forEach(x => x.remove()); }, [js, VOILES]);
/** nombre de lignes d'un texte (rectangles des nœuds texte regroupés par ligne) */
const LIGNES = els => els.map(e => { const rs = [], tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) { if (!n.nodeValue.trim()) continue; const r = document.createRange(); r.selectNodeContents(n); for (const x of r.getClientRects()) if (x.width >= 2 && x.height >= 4) rs.push(x); }
  const l = []; for (const r of rs) { const z = l.find(z => Math.min(z.b, r.bottom) - Math.max(z.t, r.top) > 0.5 * Math.min(z.b - z.t, r.height)); if (z) { z.t = Math.min(z.t, r.top); z.b = Math.max(z.b, r.bottom); } else l.push({ t: r.top, b: r.bottom }); }
  return { n: l.length, t: (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 90) }; });
const lignes = (p, sel) => p.$$eval(sel, LIGNES);
const deborde = p => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1 ? ["page " + document.documentElement.scrollWidth] : []);
const capt = async (p, nom, sel) => { try { if (sel) { await p.evaluate(s => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: "start" }); scrollBy(0, -70); }, sel); } else await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200); await p.screenshot({ path: path.join(CAPT, nom + ".png") }); } catch (e) { /* la capture ne fait jamais échouer le test */ } };

/* ---------- c. les textes raccourcis : [écran (date, script), sélecteur, ce qu'il doit dire] ---------- */
const STAND = "jxChoisir('bourse'); ETAT.podium = 'stand'; garder(); GP_CHAUFFE = false; choisirSaison(2027); allerA('trophees'); rendreTrophees()";
const COURSE_CH = "jxChoisir('bourse'); ETAT.podium = 'gp'; garder(); choisirSaison(2026); allerA('trophees'); rendreTrophees()";
const COURSE = "jxChoisir('bourse'); ETAT.podium = 'gp'; garder(); allerA('trophees'); rendreTrophees()";
const UNE = [
  ["2026-12-15T10:00:00", COURSE_CH, "#v-trophees .gp-h .s-k", /^En direct · déc\. 2026$/i, "Course : « En direct · déc. 2026 » (avant : « Tour de chauffe · en direct · décembre 2026 »)"],
  ["2026-12-15T10:00:00", COURSE_CH, "#v-trophees .gp-st-info", /^Jour 15\/31 · avance avec les jours$/, "Course : « Jour 15/31 · avance avec les jours »"],
  ["2026-12-15T10:00:00", COURSE_CH, "#v-trophees .gp-depart", /Grille de départ/, "Course : plus de phrase « 🏁 Grille de départ : novembre · la course se joue fin décembre. » (Théo, 15/12 : « pas utile »)", false, true],
  ["2027-01-10T10:00:00", COURSE, "#v-trophees .gp-depart", /Grille de départ|Grille tirée au sort/, "Course janvier 2027 : plus de phrase « 🏁 Grille de départ / tirée au sort » (même fonction, Théo 15/12)", false, true],
  ["2027-03-10T10:00:00", COURSE, "#v-trophees .gp-h .s-k", /^Manche 3 · en direct · mars 2027$/i, "Course 2027 : « Manche 3 · en direct · mars 2027 »"],
  ["2027-03-10T10:00:00", COURSE, "#v-trophees #gp-calend > summary", /12 circuits, un par mois/, "Course 2027 : « 📅 Calendrier de la saison · 12 circuits, un par mois »"],
  ["2027-03-10T10:00:00", COURSE, "#v-trophees #pts-det > summary", /Mois par mois le tableau de tous/i, "Course 2027 : « 📊 Mois par mois · le tableau de tous »"],
  ["2026-12-22T10:00:00", STAND, "#v-trophees .st-lt", /^🃏 Cartes à poser jusqu'au 31\/12 · révélation le 1er$/, "Stand : « 🃏 Cartes à poser jusqu'au 31/12 · révélation le 1er »"],
  ["2026-12-22T10:00:00", STAND, "#v-trophees .regles-mois .rm-h small", /^janvier · le mois prochain$/i, "Stand : « janvier · le mois prochain » à côté du nom"],
  ["2026-12-22T10:00:00", STAND, "#v-trophees .regles-mois .rm-h b", /^La Mer de dunes/i, "Stand : titre « La Mer de dunes » (avant : « Le mois prochain : la Mer de dunes » et le Grand Prix redit au-dessus)"],
  // 🔮 17/12/2026 (Théo, maquette A) : le pronostic est une carte à retourner ; la règle du mois sur une ligne (lue dans les règles actives)
  ["2026-12-22T10:00:00", STAND, "#v-trophees #prono-retourner .pr-bar", /^\+1 par bonne réponse$/, "Stand : carte du pronostic « +1 par bonne réponse »"],
  ["2026-12-22T10:00:00", STAND, "#v-trophees #prono-retourner small:not(.pr-ou)", /^3 questions · révélée le 1er janvier$/, "Stand : carte du pronostic « 3 questions · révélée le 1er janvier »"],
  ["2026-12-22T10:00:00", STAND, "#v-trophees #prono-retourner small.pr-ou", /^ou dès que les 5 ont joué$/, "Stand : carte du pronostic « ou dès que les 5 ont joué »"],
  ["2027-03-10T10:00:00", STAND, "#v-trophees .st-lt", /^🔒 Prochaines cartes le 20 mars, pour avril$/, "Stand fenêtre fermée : « 🔒 Prochaines cartes le 20 mars, pour avril »"],
  ["2027-03-10T10:00:00", STAND, "#v-trophees .s-corps > p.info:last-child", /^Le Stand : tout ce qui se joue · Règles des cartes$/, "Stand : « Le Stand : tout ce qui se joue · Règles des cartes »"],
  ["2027-03-10T10:00:00", "allerA('mois')", "#v-mois h2.sec small", /^(★ meilleur · récent à gauche|% et places seulement)$/, "Mois : sous-titres « ★ meilleur · récent à gauche » et « % et places seulement »", true],
  ["2026-12-15T10:00:00", "jxChoisir('bourse'); ETAT.podium = 'ecurie'; garder(); allerA('trophees'); rendreTrophees()", "#v-trophees .eta-aide:not(.ecu-vu)", /^Touche un objet pour l'essayer, « \? » pour son origine\.$/, "Écurie : « Touche un objet pour l'essayer, « ? » pour son origine. »"],
  ["2026-12-15T10:00:00", "jxChoisir('vitrine'); allerA('trophees'); rendreTrophees()", "#v-trophees .vit-quoi", /^👆 Ta vitrine : ce que voient les autres en touchant ton nom\.$/, "Vitrine : « 👆 Ta vitrine : ce que voient les autres en touchant ton nom. »"],
  ["2027-06-22T10:00:00", "jxChoisir('jeux'); jxChoisirOnglet('jouer'); allerA('trophees'); rendreTrophees()", "#v-trophees .sem-bh small", /du 8 à la fin du mois, rejouable à l'infini · 🎮 5·3·2·1/, "🎮 Jouer : petit jeu « juin · du 8 à la fin du mois, rejouable à l'infini · 🎮 5·3·2·1 »"],
  ["2027-06-22T10:00:00", "jxChoisir('jeux'); jxChoisirOnglet('jouer'); allerA('trophees'); rendreTrophees()", "#v-trophees .jxf-t > b", /^(Le concours de juin|La course de juin|L'enquête de juin|La fouille de juin|.{0,22})$/, "🎮 Jouer : noms des cartes sur une ligne (« Le concours de juin », « La course de juin »)", true],
];

(async () => {
  const b = await chromium.launch(), errs = [];
  const ROUTE = FAUTE === "fenetre" ? { "4-grandprix": ['" · révélation le 1<sup>er</sup></span>"', '" · révélation le 1<sup>er</sup> " + moisLong(k) + ", tout reste caché jusque-là</span>"'] }
    : FAUTE === "succes" ? { "3-podium": ["(!SC_NOM || aLui(x, SC_NOM))", "(true)"] } : null;

  /* ---------- a. le Stand ---------- */
  for (const sombre of [false, true]) { const sfx = sombre ? "sombre" : "clair", tag = " (" + sfx + ")";
    for (const quand of ["2026-12-22T10:00:00", "2027-06-22T10:00:00"]) { const d = quand.slice(0, 10);
      const { ctx, p, err } = await page(b, { quand, session: KEVIN, sombre, route: ROUTE }); await aller(p, STAND);
      const r = await p.evaluate(() => { const v = document.querySelector("#v-trophees"), l = v.querySelector(".st-ligne"), h = v.querySelector("h3.s-h3"), mc = [...v.querySelectorAll("h3.s-h3")].find(x => /Mes cartes/i.test(x.textContent));
        return { ligne: !!l, haut: l ? Math.round(l.getBoundingClientRect().height) : 0, gp: !!v.querySelector(".st-gp"), circuit: l ? /Grand Prix|Mer de dunes|Petit Chef/i.test(l.textContent) : true,
          mesCartes: mc ? Math.round(mc.getBoundingClientRect().top + scrollY) : 9999, pel: l ? !!l.querySelector(".st-pel") && l.querySelector(".st-pel").checkVisibility() : false, open: l ? l.open : null, rm: !!v.querySelector(".regles-mois") }; });
      const L = await lignes(p, "#v-trophees .st-lt");
      ok(r.ligne && L.length === 1 && L[0].n === 1 && r.haut <= 48, d + " · Stand : la fenêtre des cartes tient sur UNE ligne (" + r.haut + " px de haut) : « " + (L[0] || {}).t + " »" + tag, { r, L });
      ok(!r.gp && !r.circuit && r.rm, d + " · Stand : plus de bloc du circuit dans la fenêtre ; le circuit reste dans « Le mois prochain » juste en dessous" + tag, r);
      ok(r.mesCartes < 844 - 90, d + " · Stand : « MES CARTES » se voit sur le premier écran, sans faire défiler (" + r.mesCartes + " px)" + tag, r.mesCartes);
      ok(!r.open && !r.pel, d + " · Stand : qui a posé est replié au départ" + tag, r);
      if (!sombre) await capt(p, "stand-" + d + "-" + sfx);
      await p.click("#v-trophees .st-ligne > summary"); await p.waitForTimeout(250);
      const r2 = await p.evaluate(() => { const l = document.querySelector("#v-trophees .st-ligne"), t = l && l.querySelector(".st-pel-t"); return { open: l && l.open, pel: !!(t && t.checkVisibility()), t: t ? t.textContent : "", check: (l && l.querySelector(".st-check") || {}).textContent || "" }; });
      ok(r2.open && r2.pel && /Cartes posées 0\/5/.test(r2.t) && /Carte à poser/.test(r2.check), d + " · Stand : toucher la ligne montre qui a posé (« " + r2.t + " ») et ma carte (« " + r2.check + " »)" + tag, r2);
      await capt(p, "stand-" + d + "-deplie-" + sfx, "#v-trophees .st-ligne");
      await p.click("#v-trophees .st-ligne > summary"); await p.waitForTimeout(250);
      ok(!(await p.evaluate(() => document.querySelector("#v-trophees .st-ligne").open)), d + " · Stand : retoucher la ligne la replie" + tag);
      ok(!(await deborde(p)).length, d + " · Stand : rien ne déborde à 390 px" + tag);
      errs.push(...err); await ctx.close(); }
    // fenêtre fermée (mars 2027) et onglet de la chauffe le 22/12 : une ligne aussi
    for (const [quand, js, quoi, re] of [["2027-03-10T10:00:00", STAND, "fenêtre fermée", /Prochaines cartes le 20 mars, pour avril/], ["2026-12-22T10:00:00", "jxChoisir('bourse'); ETAT.podium = 'stand'; garder(); GP_CHAUFFE = true; choisirSaison(2026); allerA('trophees'); rendreTrophees()", "onglet 🔥 Chauffe, le 22/12", /Cartes de janvier à poser jusqu'au 31\/12 Y aller ›/]]) {
      const { ctx, p, err } = await page(b, { quand, session: KEVIN, sombre, route: ROUTE }); await aller(p, js);
      const L = await lignes(p, "#v-trophees .st-lt");
      ok(L.length === 1 && L[0].n === 1 && re.test(L[0].t), quand.slice(0, 10) + " · Stand, " + quoi + " : une ligne « " + (L[0] || {}).t + " »" + tag, L);
      if (!sombre) await capt(p, "stand-" + quand.slice(0, 10) + "-" + (/chauffe/i.test(quoi) ? "chauffe" : "ferme") + "-" + sfx);
      errs.push(...err); await ctx.close(); }
  }

  /* ---------- b. les succès d'un pilote ---------- */
  for (const sombre of [false, true]) { const sfx = sombre ? "sombre" : "clair", tag = " (" + sfx + ")";
    const { ctx, p, err } = await page(b, { quand: "2028-01-15T10:00:00", session: KEVIN, sombre, R: R1, route: ROUTE });
    await p.evaluate(() => { try { localStorage.removeItem("versus.succesPal"); } catch (e) { } SC_PAL_MEM = 0; });
    await aller(p, "jxChoisir('bourse'); ETAT.podium = 'defis'; VIT_ONGLET = 'succes'; garder(); allerA('trophees'); rendreTrophees()");
    const lire = () => p.evaluate(() => { const v = document.querySelector("#vit-succes"), f = v.querySelector(".sc-filtre"); const R = {}; SUCCES.forEach(x => { R[x.id] = rangsSucces(x.id); });
      const a = n => SUCCES.filter(x => (R[x.id].or && R[x.id].or.noms.includes(n)) || R[x.id].autres.some(o => o.nom === n)).map(x => x.id).sort();
      return { ids: [...v.querySelectorAll(".cc-s[data-succes]")].map(b => b.dataset.succes).sort(), filtre: f ? f.innerText.replace(/\s+/g, " ") : "", noms: [...v.querySelectorAll(".ex-tab [data-sc-nom]")].map(b => b.dataset.scNom + (b.getAttribute("aria-pressed") === "true" ? "*" : "")),
        a: Object.fromEntries(D.personnes.map(p => [p.nom, a(p.nom)])), vide: (v.querySelector(".sc-vide") || {}).textContent || "", tous: (v.querySelector('[data-sc-pal="0"]') || {}).textContent || "", nomGrand: f ? parseFloat(getComputedStyle(f.querySelector("b")).fontSize) : 0 }; });
    let s = await lire();
    ok(s.ids.length === 24 && !s.filtre && s.noms.length === 5 && s.noms.every(n => !n.endsWith("*")), "Succès : au départ, tout le monde (24 cases), 5 noms à toucher dans le tableau" + tag, { n: s.ids.length, noms: s.noms });
    const qui = Object.keys(s.a).filter(n => s.a[n].length && s.a[n].length < 24).sort((x, y) => s.a[y].length - s.a[x].length)[0], autre = Object.keys(s.a).find(n => n !== qui && s.a[n].join() !== s.a[qui].join());
    await p.click('#vit-succes .ex-tab [data-sc-nom="' + qui + '"]'); await p.waitForTimeout(300); s = await lire();
    ok(s.ids.join() === s.a[qui].join() && new RegExp("Succès de " + qui, "i").test(s.filtre) && s.nomGrand >= 16 && s.noms.includes(qui + "*") && s.tous.includes(s.a[qui].length + "/24"), "Succès : toucher « " + qui + " » = SES " + s.a[qui].length + " succès seulement, son nom en grand (« " + s.filtre + " »), « Tous " + s.a[qui].length + "/24 » compte les siens" + tag, { ids: s.ids, attendu: s.a[qui], filtre: s.filtre, px: s.nomGrand, tous: s.tous });
    await capt(p, "succes-filtre-" + qui + "-" + sfx, "#vit-succes .ex-tab");
    await p.click('#vit-succes .ex-tab [data-sc-nom="' + autre + '"]'); await p.waitForTimeout(300); s = await lire();
    ok(s.ids.join() === s.a[autre].join() && new RegExp("Succès de " + autre, "i").test(s.filtre), "Succès : toucher un autre nom (« " + autre + " ») passe à SES succès (" + s.a[autre].length + ")" + tag, { ids: s.ids, attendu: s.a[autre] });
    await p.click('#vit-succes .ex-tab [data-sc-nom="' + autre + '"]'); await p.waitForTimeout(300); s = await lire();
    ok(s.ids.length === 24 && !s.filtre, "Succès : retoucher le même nom = tout le monde (24)" + tag, { n: s.ids.length, f: s.filtre });
    // avec un palier choisi, puis « ✕ Tous »
    await p.click('#vit-succes .ex-tab [data-sc-nom="' + qui + '"]'); await p.waitForTimeout(250);
    await p.click('#vit-succes [data-sc-pal="1"]'); await p.waitForTimeout(300); s = await lire();
    const bronze = await p.evaluate(q => SUCCES.filter(x => x.palier === 1).map(x => x.id), qui), attB = s.a[qui].filter(id => bronze.includes(id));
    ok(s.ids.join() === attB.slice().sort().join() && (attB.length ? !s.vide : /aucun succès bronze/i.test(s.vide)), "Succès : filtre « " + qui + " » + 🥉 = ses succès bronze seulement (" + attB.length + ")" + tag, { ids: s.ids, attB, vide: s.vide });
    await p.click("#vit-succes .sc-filtre button"); await p.waitForTimeout(300); s = await lire();
    ok(!s.filtre && s.ids.length === bronze.length, "Succès : « ✕ Tous » = tout le monde (le palier choisi reste)" + tag, { n: s.ids.length, f: s.filtre });
    await p.click('#vit-succes [data-sc-pal="0"]'); await p.waitForTimeout(250);
    // un pilote sans aucun succès : une phrase, pas une page vide
    const sans = await p.evaluate(() => { const n = D.personnes.map(p => p.nom); SC_NOM = n[0]; const R0 = rangsSucces; rangsSucces = () => ({ or: null, autres: [], tous: [] }); rendreTrophees(); rangsSucces = R0; const t = (document.querySelector("#vit-succes .sc-vide") || {}).textContent || ""; SC_NOM = null; rendreTrophees(); return t; });
    ok(/n'a encore aucun succès/.test(sans), "Succès : un pilote sans succès → « … n'a encore aucun succès. »" + tag, sans);
    const L = await lignes(p, "#vit-succes .ex-tab .ex-leg");
    ok(L.length === 1 && L[0].n === 1, "Succès : la légende du tableau tient sur une ligne (« " + (L[0] || {}).t + " »)" + tag, L);
    ok(!(await deborde(p)).length, "Succès : rien ne déborde à 390 px" + tag);
    errs.push(...err); await ctx.close();
  }

  /* ---------- c. chaque texte raccourci tient sur une ligne ---------- */
  for (const sombre of [false, true]) { const sfx = sombre ? "sombre" : "clair", tag = " (" + sfx + ")";
    const parDate = {}; UNE.forEach(u => (parDate[u[0]] = parDate[u[0]] || []).push(u));
    for (const [quand, l] of Object.entries(parDate)) {
      const { ctx, p, err } = await page(b, { quand, session: KEVIN, sombre });
      for (const [, js, sel, re, quoi, plusieurs, absent] of l) { await aller(p, js); const L = await lignes(p, sel);
        if (absent) { const t = await p.evaluate(() => (document.querySelector("#v-trophees") || document.body).innerText); ok(!L.some(x => re.test(x.t)) && !re.test(t), quand.slice(0, 10) + " · " + quoi + tag, L); continue; }
        const bons = L.filter(x => re.test(x.t));
        ok(L.length && (plusieurs ? bons.length >= 1 && bons.every(x => x.n === 1) : bons.length === 1 && L.length === 1 && L[0].n === 1), quand.slice(0, 10) + " · " + quoi + " : une ligne" + tag, L); }
      ok(!(await deborde(p)).length, quand.slice(0, 10) + " · rien ne déborde à 390 px" + tag);
      errs.push(...err); await ctx.close(); }
  }
  ok(!errs.length, "0 erreur JS sur tous les écrans", errs.slice(0, 4));
  await b.close();
  console.log(ko ? "\n" + ko + " NON" : "\nTout est OUI"); process.exit(ko ? 1 : 0);
})();
