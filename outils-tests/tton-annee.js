/* Test (16/12/2026) · 🎞️ « TON ANNÉE » du 5 janvier (js/40-ton-annee.js ; Théo, 12/12 et 15/12 : ch-ton-annee + ch-diapo, « la même chaque année, sans personne »)
   A. 31/12/2026 (veille) : rien (ni cartes, ni bouton dans les Bilans). A2. 1/1 et 4/1/2027, tout prêt : rien (Théo, 16/12/2026 : jamais avant le 5 janvier).
   B. 5/1/2027, décembre (la chauffe) complet et course vue : « Ton année 2026 » s'ouvre SEULE, (plus de paquet des nouvelles règles depuis v23.93) :
      🏁 la Bourse (tour de chauffe, %, S&P), 🎄 les jeux de Noël ; pas de carte 🏆 ; jamais un montant ; 390 px clair et sombre ; « vu » noté à l'ouverture
      (versus.tonAnneeVu.2026, clé de la mémoire commune) : rien au 2e lancement.
   B2. 5/1/2027, décembre incomplet : rien, clé non posée ; B3. décembre complet mais course pas vue : rien, puis la course vue → les cartes ;
   B4. 25/1/2027, course de décembre toujours pas regardée : ce qu'on a (sans le tour de chauffe). (Un relevé manquant, lui, ne bloque plus le mois
       7 jours après le jour du relevé : règle du jeu, js/2-jeu.js.)
   C. 5/1/2028 : décembre 2027 incomplet → rien ; complet et vu → « Ton année 2027 » : Bourse, jeux (classement 🎮 2027), trophées (« Champion ») ; « Bonne année ».
   D. 5/1/2035 et 5/1/2050 : sans intervention, « Ton année 2034 » / « 2049 » ; rien de 2027 qui déborde sur ces années (le classement 🎮 du serveur parle de 2027).
   E. 1/2/2027 : plus rien d'automatique ; Mois › Bilans › Annuel : « 🎞️ Ton année 2026 » rouvre les cartes.
   F. un joueur sans aucun chiffre : aucune carte, rien ne s'ouvre ; une donnée absente = pas de ligne ; arrivé en cours d'année : « N mois gagnés », sans total.
   G. Admin : la tuile 🎞️ dans 🛠️ Admin › Aperçus ouvre l'aperçu (rien n'est noté) ; H. admin en date simulée au 5/1/2027 : aucune clé tonAnneeVu posée.
   I. données de 2026 à 2049 : blocBilans() « Annuel » en moins de 150 ms.
   0 erreur JS partout. FAUSSES données uniquement (https://script.google.com/** intercepté), jamais un montant.
   Lancer : python3 -m http.server 18880 &  puis  PORT=18880 CAPTURES=dossier node outils-tests/tton-annee.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "ton-annee"); fs.mkdirSync(DOSSIER, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 600))); if (!c) ko++; };

/* ---------- fausses données : des relevés en % de décembre (y-1) à décembre y ; Clément finit souvent devant ---------- */
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const moisDe = (y0, y1) => { const l = []; for (let y = y0; y <= y1; y++) for (let m = 1; m <= 12; m++) l.push(y * 100 + m); return l; };
function donnees(session, o) {
  const ks = [202611].concat(moisDe(o.de, o.a)).filter((k, i, a) => a.indexOf(k) === i).filter(k => k >= 202611);
  const r = (n, i, k) => n === "Clément" ? 0.021 + (k % 3) / 1000 : ((k + i) % 5 - 2) / 100;
  return { ok: true, version: 188, genere: o.quand, majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"],
    personnes: NOMS.filter(n => !(o.sans || []).includes(n)).map((n, i) => { let v = 1000; return { nom: n, rows: ks.filter(k => !(n === o.manque && k === o.a * 100 + 12) && !(o.debut && o.debut[n] && k < o.debut[n])).map(k => { const x = r(n, i, k); v = Math.round(v * (1 + x)); return ligne(k, v, x); }) }; }),
    marche: { indices: ["S&P 500"], mois: ks.map(k => [k, 0.006]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
}
const JEUX27 = { ok: true, ouvert: false, saison: 2027, aujourdhui: 20280101, fini: true, champions: [], jours: {}, mois: [],
  classement: [{ nom: "Kévin", pts: 61, victoires: 9, grand: 20, rang: 1 }, { nom: "Clément", pts: 48, victoires: 5, grand: 14, rang: 2 }, { nom: "Théo", pts: 30, victoires: 2, grand: 8, rang: 3 }, { nom: "Devlin", pts: 12, victoires: 0, grand: 3, rang: 4 }, { nom: "Nicolas", pts: 0, victoires: 0, grand: 0, rang: 5 }] };
const TRESOR27 = { circuit: "spa", saison: 2027, mois: 8, type: "trefle", enigme: "ÉNIGME-INVENTÉE", chrono: true, final: true, lance: true, actif: false, vainqueur: { nom: "Clément", s: 300 }, chercheurs: [{ nom: "Clément", j: 20270820, s: 300 }] };
function repondre(c, o) {
  const a = c.action || "";
  if (a === "jeux") return Math.floor(o.j / 10000) >= 2027 ? (o.jeux || { ok: true, ouvert: true, saison: 2027, aujourdhui: o.j, classement: [], mois: [], jours: {} }) : { ok: true, ouvert: false };
  if (a === "tresors") return { ok: true, tresors: o.tresors || [], trouves: [], total: 0, maintenant: o.t };
  if (["awards", "voteAvent", "voteNoel"].includes(a)) return { ok: true, visible: false };
  if (a === "semaine") return { ok: true, ouvert: false, maintenant: o.t, semaines: [] };
  if (["avent", "aventCase", "failles", "faillesEvt", "faillesFin", "tickets", "mj", "coffre", "photo", "enquete"].includes(a)) return { ok: true, ouvert: false };
  if (["demarrage", "memoire", "mouchard", "annonces", "bravo", "appareil"].includes(a)) return { ok: true };
  return donnees(o.session, o);
}
const REGLES_20 = ["pieges", "gpspeciaux", "prono", "pole", "defi", "rival"], REGLES_1 = ["pioche", "monaco", "equipe", "serie", "regularite", "finale"];
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true, timezoneId: "Europe/Paris", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "reduce" });
  const p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  const t = new Date(o.quand + "+01:00"); o.t = t.getTime(); o.j = +o.quand.slice(0, 10).replace(/-/g, "");
  o.session = o.session || { role: "perso", nom: "Clément" };
  await p.clock.setFixedTime(t);
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } r.fulfill({ contentType: "application/json", body: JSON.stringify(repondre(c, o)) }); });
  await p.addInitScript(f => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "chauffeFete:1", "chauffeFete2026:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "portraitOu:1", "tresorAide:1", "confettis:x"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let y = 2026; y <= 2050; y++) { localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.gpVu." + y, String(y * 100 + 12)); localStorage.setItem("versus.baVu." + y, "999999"); localStorage.setItem("versus.titresVu", "2050-205012"); }
    f.regles.forEach(id => localStorage.setItem("versus.nouveaute." + id, "1"));
    Object.keys(f.ls || {}).forEach(k => localStorage.setItem(k, f.ls[k])); if (f.admin) sessionStorage.setItem("versus.adminOn", "1"); }, { regles: o.regles || [], ls: o.ls || {}, admin: !!o.admin });
  await p.goto(URL + "#classement");
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 20000 });
  return { ctx, p, err };
}
/** attend « Ton année » (jusqu'à 14 s) ; les autres fenêtres de la file qui passent avant sont fermées (et notées) */
async function attendreTA(p, ms) {
  const autres = [];
  for (let i = 0; i < (ms || 14000) / 400; i++) {
    const r = await p.evaluate(() => { const o = document.querySelector(".nvs"); if (o && o.querySelector(".ta-carte")) return "ta";
      const x = [...document.querySelectorAll(".revel, .tuto, .ba, .aw-ov, .va-ov, .vn-ov")].find(z => z.getClientRects().length);
      if (x) { const n = x.className; x.remove(); document.documentElement.classList.remove("fige"); return "autre:" + n; } return ""; });
    if (r === "ta") return { ok: true, autres };
    if (r) autres.push(r);
    await p.waitForTimeout(400);
  }
  return { ok: false, autres };
}
/** ce que montre le paquet ouvert : titre du haut, cartes (id + texte), max ouvertes */
const lirePaquet = p => p.evaluate(() => { const o = document.querySelector(".nvs"); if (!o) return null;
  return { titre: o.querySelector(".tuto-k").innerText, seul: o.classList.contains("ta-ov"), ids: [...o.querySelectorAll(".nvs-carte")].map(c => c.dataset.nvsCarte),
    ta: [...o.querySelectorAll(".ta-carte")].map(c => ({ id: c.dataset.nvsCarte, txt: c.textContent.replace(/\s+/g, " ").trim(), lignes: c.querySelectorAll(".nvs-liste li").length })),
    fenetres: [...document.querySelectorAll(".revel, .tuto, .regles")].filter(z => z.getClientRects().length).length }; });
/** chaque carte « Ton année » : rien ne déborde (largeur 390, hauteur du paquet), texte assez grand */
const mesurer = p => p.evaluate(async () => {
  const o = document.querySelector(".nvs"), pile = o.querySelector(".nvs-pile"), cartes = [...o.querySelectorAll(".ta-carte")], pb = [], avant = [...o.querySelectorAll(".nvs-carte")].map(x => x.hidden);
  for (const c of cartes) {
    const i = [...o.querySelectorAll(".nvs-carte")].indexOf(c);
    o.querySelectorAll(".nvs-carte").forEach((x, j) => { x.hidden = j !== i; });
    const P = pile.getBoundingClientRect();
    c.querySelectorAll("*").forEach(e => { const r = e.getBoundingClientRect(); if (!r.width) return;
      if (r.right > innerWidth + 1 || r.left < -1) pb.push(c.dataset.nvsCarte + " déborde en largeur : " + e.className);
      if (r.bottom > P.bottom + 1 || r.top < P.top - 1) pb.push(c.dataset.nvsCarte + " déborde en hauteur : " + e.className);
      if (e.matches(".nvs-li-t b, .nvs-li-t em, .nvs-li-t small, .nvs-t") && parseFloat(getComputedStyle(e).fontSize) < 11) pb.push("texte trop petit : " + e.className); });
  }
  o.querySelectorAll(".nvs-carte").forEach((x, j) => { x.hidden = avant[j]; });   // remise en état : la carte affichée reste la même
  return pb.slice(0, 6);
});
const SANS_ARGENT = t => !/€|\bEUR\b|\d[\d\s ]*\s?k?€/.test(t);
const capt = async (p, nom) => { try { await p.screenshot({ path: path.join(DOSSIER, nom + ".png") }); } catch (e) { } };
/** montre la carte i du paquet (comme un toucher à droite) */
const allerCarte = (p, i) => p.evaluate(i => { const o = document.querySelector(".nvs"); for (let k = 0; k < i; k++) o.querySelector('.nvs-fl[data-nvs="1"]').click(); }, i);

(async () => {
  const b = await chromium.launch();

  /* ---------- A. la veille ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2026-12-31T22:00:00", de: 2026, a: 2026, regles: REGLES_20 });
    await p.waitForTimeout(6000);
    const r = await p.evaluate(() => ({ ta: !!document.querySelector(".ta-carte"), voir: typeof tonAnneeAVoir === "function" ? tonAnneeAVoir() : "absente", ans: anneesTonAnnee(),
      bilans: (ETAT.bilans = "annuel", blocBilans()) }));
    ok(!r.ta && r.voir === null && !r.ans.length && !/Ton année/.test(r.bilans), "31/12/2026 (veille) : ni cartes « Ton année », ni bouton dans les Bilans", r);
    ok(!err.length, "31/12/2026 : 0 erreur JS", err); await ctx.close(); }

  /* ---------- A2. Théo, 16/12/2026 : jamais avant le 5 janvier (1/1 et 4/1/2027, décembre complet ET course regardée : rien) ---------- */
  const NOEL0 = { "versus.aventRoi": JSON.stringify({ roi: "Clément", etoiles: { Clément: 3, Kévin: 2 } }), "versus.aventDores": JSON.stringify({ l: ["Clément"], fin: true }) };
  for (const q of ["2027-01-01T10:00:00", "2027-01-04T22:00:00"]) {
    const { ctx, p, err } = await page(b, { quand: q, de: 2026, a: 2026, regles: REGLES_20.concat(REGLES_1), ls: NOEL0 });
    await p.waitForTimeout(9000);
    const r = await p.evaluate(() => ({ ta: !!document.querySelector(".ta-carte"), voir: tonAnneeAVoir(), pret: taDecembrePret(2026), cle: localStorage.getItem("versus.tonAnneeVu.2026") }));
    ok(r.pret && !r.ta && r.voir === null && !r.cle, q.slice(0, 10) + " : décembre prêt et course regardée, mais avant le 5 janvier : rien, clé non posée", r);
    ok(!err.length, q.slice(0, 10) + " : 0 erreur JS", err); await ctx.close(); }

  /* ---------- B. 5/1/2027, décembre prêt : seule, puis les nouvelles règles ---------- */
  const NOEL = { "versus.aventRoi": JSON.stringify({ roi: "Clément", etoiles: { Clément: 3, Kévin: 2 } }), "versus.aventDores": JSON.stringify({ l: ["Clément"], fin: true }) };
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)";
    const { ctx, p, err } = await page(b, { quand: "2027-01-05T10:00:00", de: 2026, a: 2026, sombre, regles: REGLES_20, ls: NOEL });
    const w = await attendreTA(p);
    const P = await lirePaquet(p);
    ok(w.ok && P && P.seul && P.fenetres === 1, "5/1/2027 : « Ton année 2026 » s'ouvre seule, une seule fenêtre" + tag, [w, P && P.ids]);
    ok(P && P.ids.join() === "ta-bourse,ta-jeux", "🏁 Bourse puis 🎄 jeux (pas de carte trophées pour le tour de chauffe)" + tag, P && P.ids);
    ok(P && /Ton année 2026/i.test(P.titre), "le titre du haut : « 🎞️ Ton année 2026 »" + tag, P && P.titre);
    const B = P && P.ta.find(c => c.id === "ta-bourse"), J = P && P.ta.find(c => c.id === "ta-jeux");
    ok(B && /Tour de chauffe/.test(B.txt) && /1er sur 5/.test(B.txt) && /Performance/.test(B.txt) && /S&P 500/.test(B.txt) && /%/.test(B.txt), "🏁 : place au tour de chauffe, % de l'année, S&P 500" + tag, B);
    ok(J && /Roi de Noël/.test(J.txt) && /1res places à Noël\s*3/.test(J.txt) && /24 cases sur 24/.test(J.txt), "🎄 : roi de Noël, 3 premières places, calendrier complet" + tag, J);
    ok(P && P.ta.every(c => SANS_ARGENT(c.txt)), "jamais un montant (€)" + tag);
    ok(!(await mesurer(p)).length, "390 px : rien ne déborde, texte lisible" + tag, await mesurer(p));
    const m = await p.evaluate(() => ({ cle: localStorage.getItem("versus.tonAnneeVu.2026"), type: memType("versus.tonAnneeVu.2026") }));
    ok(m.cle === "1" && m.type === "v", "« vu » noté à l'ouverture : versus.tonAnneeVu.2026, une clé « vu » de la mémoire commune" + tag, m);
    await capt(p, "1-1janvier-2027-bourse-" + (sombre ? "sombre" : "clair"));
    await allerCarte(p, 1); await p.waitForTimeout(300); await capt(p, "2-1janvier-2027-jeux-" + (sombre ? "sombre" : "clair"));
    const fin = await p.evaluate(() => { const b = document.querySelector('.nvs .ta-carte:not([hidden]) [data-nv="ok"]'); const t = b && b.innerText; if (b) b.click(); return t; });
    await p.waitForTimeout(6000); const R = await p.evaluate(() => ({ ta: !!document.querySelector(".nvs .ta-carte"), regles: [...document.querySelectorAll(".nvs .tuto-k")].map(x => x.innerText).filter(t => /Nouvelle/i.test(t)) }));
    ok(/Bonne année/.test(fin || "") && !R.ta && !R.regles.length, "« 🎆 Bonne année ! » ferme « Ton année » ; plus de diaporama « Nouvelles règles » ensuite (supprimé en v23.93)" + tag, [fin, R]);
    await capt(p, "3-1janvier-2027-puis-regles-" + (sombre ? "sombre" : "clair"));
    if (!sombre) {
      await p.evaluate(() => { const x = document.querySelector('.nvs [data-nv="passer"]'); if (x) x.click(); }); await p.waitForTimeout(1500);
      const p2 = await ctx.newPage(); p2.on("pageerror", e => err.push(e.message));
      await p2.goto(URL + "#classement"); await p2.waitForTimeout(9000);
      const n = await p2.evaluate(() => ({ ta: !!document.querySelector(".ta-carte"), voir: tonAnneeAVoir() }));
      ok(!n.ta && n.voir === null, "2e lancement le même jour : plus de « Ton année »", n); await p2.close();
    }
    ok(!err.length, "5/1/2027 : 0 erreur JS" + tag, err); await ctx.close(); }

  /* ---------- B2. 5/1/2027, décembre incomplet ; B3. course pas vue, puis vue ; B4. 25/1, toujours incomplet ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2027-01-05T10:00:00", de: 2026, a: 2026, regles: REGLES_20.concat(REGLES_1), manque: "Kévin", ls: NOEL });
    await p.waitForTimeout(9000);
    const r = await p.evaluate(() => ({ ta: !!document.querySelector(".ta-carte"), cle: localStorage.getItem("versus.tonAnneeVu.2026") }));
    ok(!r.ta && !r.cle, "5/1/2027, décembre incomplet : rien ne s'ouvre, clé non posée", r);
    ok(!err.length, "0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { quand: "2027-01-05T10:00:00", de: 2026, a: 2026, regles: REGLES_20.concat(REGLES_1), ls: Object.assign({ "versus.gpVu.2026": "0" }, NOEL) });
    await p.waitForTimeout(9000);
    const r = await p.evaluate(() => ({ ta: !!document.querySelector(".ta-carte"), cle: localStorage.getItem("versus.tonAnneeVu.2026") }));
    ok(!r.ta && !r.cle, "5/1/2027, décembre complet mais course pas regardée : rien, clé non posée", r);
    await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .ba").forEach(x => x.remove()); localStorage.setItem("versus.gpVu.2026", "202612"); verifierRevelation(); });
    const w = await attendreTA(p, 8000), P = await lirePaquet(p);
    ok(w.ok && P && P.seul && /Tour de chauffe/.test((P.ta[0] || {}).txt || ""), "course regardée : « Ton année 2026 » s'ouvre, avec le tour de chauffe", [w, P && P.ta[0]]);
    ok(!err.length, "0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { quand: "2027-01-25T10:00:00", de: 2026, a: 2026, regles: REGLES_20.concat(REGLES_1), ls: Object.assign({ "versus.gpVu.2026": "0" }, NOEL) });
    const w = await attendreTA(p), P = await lirePaquet(p);
    ok(w.ok && P && P.seul && !/Tour de chauffe/.test(P.ta.map(c => c.txt).join(" ")) && /Performance/.test(P.ta.map(c => c.txt).join(" ")), "25/1/2027, décembre toujours pas regardé (course) : ce qu'on a, sans le tour de chauffe", [w, P && P.ta.map(c => c.txt)]);
    ok(!err.length, "0 erreur JS", err); await ctx.close(); }

  /* ---------- C0. 5/1/2028, décembre 2027 incomplet : rien ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2028-01-05T10:00:00", de: 2027, a: 2027, regles: REGLES_20.concat(REGLES_1), jeux: JEUX27, tresors: [TRESOR27], manque: "Kévin" });
    await p.waitForTimeout(10000);
    const r = await p.evaluate(() => ({ ta: !!document.querySelector(".ta-carte"), cle: localStorage.getItem("versus.tonAnneeVu.2027") }));
    ok(!r.ta && !r.cle, "5/1/2028, décembre 2027 incomplet : rien, clé non posée", r);
    ok(!err.length, "0 erreur JS", err); await ctx.close(); }

  /* ---------- C. 5/1/2028 : seule ---------- */
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)";
    const { ctx, p, err } = await page(b, { quand: "2028-01-05T10:00:00", de: 2027, a: 2027, sombre, regles: REGLES_20.concat(REGLES_1), jeux: JEUX27, tresors: [TRESOR27] });
    const w = await attendreTA(p, 16000), P = await lirePaquet(p);
    ok(w.ok && P && P.seul && /Ton année 2027/i.test(P.titre) && P.fenetres === 1, "5/1/2028 : « Ton année 2027 » s'ouvre seule, une fenêtre" + tag, [w, P && P.titre]);
    ok(P && P.ids.join() === "ta-bourse,ta-jeux,ta-troph", "3 cartes : 🏁 Bourse, 🎮 jeux, 🏆 trophées" + tag, P && P.ids);
    const B = P && P.ta[0], J = P && P.ta[1], T = P && P.ta[2];
    ok(B && /Championnat/.test(B.txt) && /1er sur 5/.test(B.txt) && /Victoires\s*\d+ mois sur 12/.test(B.txt) && /pts/.test(B.txt), "🏁 : championnat 2027 (1er sur 5, points, mois gagnés)" + tag, B && B.txt);
    ok(J && /Classement des jeux/.test(J.txt) && /2e sur 4 · 48 pts/.test(J.txt) && /Jeux gagnés\s*5/.test(J.txt) && /Fouilles gagnées\s*1/.test(J.txt), "🎮 : 2e sur 4 · 48 pts, 5 jeux gagnés, 1 fouille" + tag, J && J.txt);
    ok(T && /Champion/.test(T.txt), "🏆 : champion de la saison 2027" + tag, T && T.txt);
    ok(P && P.ta.every(c => SANS_ARGENT(c.txt)), "jamais un montant (€)" + tag);
    ok(!(await mesurer(p)).length, "390 px : rien ne déborde, texte lisible" + tag, await mesurer(p));
    for (let i = 0; i < 3; i++) { await capt(p, "4-5janvier-2028-" + ["bourse", "jeux", "trophees"][i] + "-" + (sombre ? "sombre" : "clair")); await allerCarte(p, 1); await p.waitForTimeout(300); }
    const fin = await p.evaluate(() => { const b = document.querySelector('.nvs .ta-carte:not([hidden]) [data-nv="ok"]'); const t = b && b.innerText; if (b) b.click(); return t; });
    await p.waitForTimeout(800);
    ok(/Bonne année/.test(fin || "") && !(await p.$(".ta-carte")), "dernière carte : « 🎆 Bonne année ! » ferme" + tag, fin);
    ok(!err.length, "5/1/2028 : 0 erreur JS" + tag, err); await ctx.close(); }

  /* ---------- D. 5/1/2035 et 5/1/2050, sans personne ---------- */
  for (const y of [2035, 2050]) {
    const { ctx, p, err } = await page(b, { quand: y + "-01-05T10:00:00", de: y - 1, a: y - 1, regles: REGLES_20.concat(REGLES_1), jeux: JEUX27 });
    const w = await attendreTA(p, 16000), P = await lirePaquet(p);
    ok(w.ok && P && P.seul && new RegExp("Ton année " + (y - 1), "i").test(P.titre), "5/1/" + y + " : « Ton année " + (y - 1) + " » toute seule", [w, P && P.titre]);
    ok(P && P.ta[0] && /Championnat/.test(P.ta[0].txt) && /Performance/.test(P.ta[0].txt) && !P.ids.includes("ta-jeux"), "5/1/" + y + " : la Bourse " + (y - 1) + ", et rien du classement 🎮 de 2027", P && P.ids);
    ok(P && P.ta.every(c => SANS_ARGENT(c.txt)) && !(await mesurer(p)).length, "5/1/" + y + " : sans montant, rien ne déborde", P && P.ta.map(c => c.txt));
    await capt(p, "5-5janvier-" + y);
    ok(!err.length, "5/1/" + y + " : 0 erreur JS", err); await ctx.close(); }

  /* ---------- E. 1/2/2027 : plus rien d'automatique ; le bouton des Bilans ---------- */
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)";
    const { ctx, p, err } = await page(b, { quand: "2027-02-01T10:00:00", de: 2026, a: 2026, sombre, regles: REGLES_20.concat(REGLES_1) });
    await p.waitForTimeout(8000);
    const auto = await p.evaluate(() => !!document.querySelector(".ta-carte"));
    ok(!auto, "1/2/2027 : plus de « Ton année » qui s'ouvre seule" + tag);
    await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .ba, .f1-bil").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); ETAT.bilans = "annuel"; garder(); allerA("mois"); rendreMois(); });
    await p.waitForTimeout(600);
    const bt = await p.$('[data-ton-annee="2026"]');
    ok(!!bt, "Mois › Bilans › Annuel : bouton « 🎞️ Ton année 2026 »" + tag);
    if (bt) { await bt.scrollIntoViewIfNeeded(); await capt(p, "6-bilans-bouton-" + (sombre ? "sombre" : "clair"));
      await bt.click(); await p.waitForTimeout(600); const P = await lirePaquet(p);
      ok(P && P.seul && P.ids[0] === "ta-bourse", "le bouton rouvre les cartes" + tag, P && P.ids);
      const f = await p.evaluate(() => { const b = document.querySelector(".nvs .ta-carte:last-of-type [data-nv='ok']"); return b ? b.innerText : ""; });
      ok(/Fermer/.test(f), "revue : le dernier bouton dit « Fermer »" + tag, f); }
    ok(!err.length, "1/2/2027 : 0 erreur JS" + tag, err); await ctx.close(); }

  /* ---------- F. joueur sans chiffres ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2027-01-05T10:00:00", de: 2026, a: 2026, regles: REGLES_20.concat(REGLES_1), session: { role: "perso", nom: "Nicolas" }, sans: ["Nicolas"] });
    await p.waitForTimeout(9000);
    const r = await p.evaluate(() => ({ ta: !!document.querySelector(".ta-carte"), n: cartesTonAnnee(2026, "Nicolas").length, ans: anneesTonAnnee(), lignes: cartesTonAnnee(2026, "Clément").map(c => c.liste.map(l => l.d)) }));
    ok(!r.ta && r.n === 0 && !r.ans.length, "sans chiffres : aucune carte, rien ne s'ouvre, pas de bouton", r);
    ok(r.lignes.length === 1 && !r.lignes[0].includes("Victoires") && !r.lignes.flat().includes("Jeux gagnés"), "une donnée absente = pas de ligne (un seul mois de chauffe : pas de « mois gagnés » ; pas de Noël sans données : pas de carte jeux)", r.lignes);
    ok(!err.length, "0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { quand: "2028-01-05T10:00:00", de: 2027, a: 2027, regles: REGLES_20.concat(REGLES_1), jeux: JEUX27, debut: { Clément: 202705 } });
    const t = await p.evaluate(() => { const c = cartesTonAnnee(2027, "Clément")[0]; const l = c && c.liste.find(x => x.d === "Victoires"); return l ? l.t : ""; });
    ok(/^\d+ mois gagnés?$/.test(t), "arrivé en cours d'année : « N mois gagnés », sans le total", t);
    ok(!err.length, "0 erreur JS", err); await ctx.close(); }

  /* ---------- G. l'aperçu de l'admin ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2026-12-16T10:00:00", de: 2026, a: 2026, regles: REGLES_20, admin: true, session: { role: "admin", nom: "Théo" } });
    await p.waitForTimeout(3000);
    const r = await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .ba").forEach(x => x.remove()); const h = htmlApercus().html; apercuTonAnnee();
      const o = document.querySelector(".nvs.ta-ov"); return { tuile: /data-batonan/.test(h), ouvert: !!o, titre: o && o.querySelector(".tuto-k").innerText, cle: localStorage.getItem("versus.tonAnneeVu.2026") }; });
    ok(r.tuile && r.ouvert && /aperçu/i.test(r.titre || "") && !r.cle, "admin : tuile 🎞️ dans Aperçus, l'aperçu s'ouvre, rien n'est noté", r);
    await capt(p, "7-apercu-admin");
    ok(!err.length, "admin : 0 erreur JS", err); await ctx.close(); }

  /* ---------- H. admin en date simulée au 5/1/2027 : rien de vrai n'est noté ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2026-12-16T10:00:00", de: 2026, a: 2026, regles: REGLES_20.concat(REGLES_1), admin: true, session: { role: "admin", nom: "Théo" },
      ls: Object.assign({ "versus.dateSim": "2027-01-05", "versus.vueJoueur": "Théo", "versus.apercuSaison": "0" }, NOEL) });
    const w = await attendreTA(p, 12000);
    await p.evaluate(() => { const b = document.querySelector('.nvs [data-nv="passer"]'); if (b) b.click(); }); await p.waitForTimeout(800);
    const r = await p.evaluate(() => ({ sim: typeof SIMULATION !== "undefined" && !!SIMULATION, cles: Object.keys(localStorage).filter(k => /tonAnneeVu/.test(k)) }));
    ok(r.sim && !r.cles.length, "admin en date simulée (5/1/2027) : aucune clé tonAnneeVu dans le téléphone" + (w.ok ? " (cartes vues en simulation)" : ""), [r, w.ok]);
    ok(!err.length, "H : 0 erreur JS", err); await ctx.close(); }

  /* ---------- I. 2050 : le bloc des Bilans reste rapide ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2050-02-01T10:00:00", de: 2026, a: 2049, regles: REGLES_20.concat(REGLES_1) });
    await p.waitForTimeout(4000);
    const r = await p.evaluate(() => { ETAT.bilans = "annuel"; ETAT.bilansTous = true; let mx = 0, h = ""; for (let i = 0; i < 3; i++) { const t = performance.now(); h = blocBilans(); mx = Math.max(mx, performance.now() - t); }
      const q = f => { const t = performance.now(); f(); return Math.round(performance.now() - t); };
      return { ms: Math.round(mx), n: (h.match(/data-ton-annee/g) || []).length, tonAnnee: q(anneesTonAnnee), bilans: q(anneesBilan), recaps: q(moisRecap) }; });
    ok(r.ms < 150 && r.n === 24, "données 2026 → 2049 : Bilans « Annuel » en " + r.ms + " ms (moins de 150), 24 boutons « Ton année »", r);
    ok(!err.length, "I : 0 erreur JS", err); await ctx.close(); }

  await b.close();
  console.log(ko ? "\n" + ko + " NON" : "\nTout est OUI."); process.exit(ko ? 1 : 0);
})().catch(e => { console.log("NON le test s'est arrêté avant la fin (serveur local lancé ? PORT=" + PORT + ") : " + (e && e.stack || e)); process.exit(2); });
