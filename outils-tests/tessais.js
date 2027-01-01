/* Test (Théo, 02/12/2026) · ✋ le nombre d'essais à côté du score, dans tous les classements des mini-jeux.
   Fausses données uniquement (serveur Google intercepté, textes INVENTÉS ; jamais les vraies règles).
   1. Avent, 5/12/2026, Clément : classement d'un jeu (« 42 cadeaux · 9 essais », « 1 essai » au singulier, ligne d'aide), course au roi (total des essais) ;
      une partie qui NE BAT PAS le record part quand même (op score + essais: 1, score pas meilleur), mes essais montent ; hors connexion, les parties
      attendent dans la même file que les records et partent ensemble (essais: 2) au retour du réseau ; 390 px clair et sombre, sans débordement ;
   2. aperçu admin de l'Avent : une partie jouée n'envoie RIEN ;
   3. février 2027 (hibou) : tableau de la carte du mois (« 70 points · 12 essais » + aide), cérémonie (essais + aide), écran de fin (mes essais) ;
   4. janvier 2027 (ver) : les coups du Baron (essais sous chaque nom) et l'écran de fin (« ✋ 3 essais ce mois-ci ») ;
   0 erreur JS partout.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tessais.js   (PORT=…, CAPTURES=…) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
/* (relecture 16/12/2026) « (toi) » n'est plus lu que par les lecteurs d'écran (<span class="sr">) : ce test lit le texte qu'on VOIT (les .sr masqués) */
{ const pw = require("playwright").chromium, l0 = pw.launch.bind(pw); pw.launch = async (...a) => { const b = await l0(...a), nc = b.newContext.bind(b); b.newContext = async (...o) => { const x = await nc(...o); await x.addInitScript(() => document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = ".sr{display:none!important}"; document.head.appendChild(s); })); return x; }; return b; }; }
const { donnees: donneesMJ } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "essais"); fs.mkdirSync(OUT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donneesAv = session => ({ ok: true, version: 87, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const deborde = () => [...document.querySelectorAll(".av-ov *, .av-case *, .av-bloc, .av-bloc *, .mj-carte *, .mj-cer *, .vb-fiche *")].filter(e => !e.closest(".av-neige, .mj-scene, .cbo-rayons"))
  .filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className).slice(0, 5);

/** faux Avent.js : les meilleurs scores ET les essais (comme le vrai serveur : chaque envoi compte essais || 1 ; un ancien record = au moins 1) */
function fauxAvent(o, c, nom) {
  const S = o.srv; S.envois.push(c);
  if (c.action === "aventCase") return Object.assign({ accepte: true }, etat());
  if (c.op === "score") {
    const m = S.best[c.jeu] = S.best[c.jeu] || {}; if (!(nom in m) || c.score > m[nom].s) m[nom] = { s: c.score, i: S.n++ };
    const e = S.ess[c.jeu] = S.ess[c.jeu] || {}, avant = S.best[c.jeu][nom] && S.best[c.jeu][nom].i < 10;   // un record d'avant les compteurs vaut déjà 1 essai
    e[nom] = (e[nom] || 0) + Math.min(50, Math.max(1, Math.floor(c.essais) || 1)) + (!e[nom] && avant ? 1 : 0);
  }
  return etat();
  function etat() {
    const C = {}, t = {}, mes = {}, mesE = {};
    Object.keys(S.best).forEach(jeu => { const m = S.best[jeu], E = S.ess[jeu] || {};
      C[jeu] = Object.keys(m).sort((a, b) => m[b].s - m[a].s || m[a].i - m[b].i).map(n => ({ nom: n, score: m[n].s, essais: Math.max(E[n] || 0, 1) }));
      C[jeu].forEach((x, k) => { const z = t[x.nom] = t[x.nom] || { nom: x.nom, or: 0, argent: 0, bronze: 0, jeux: 0, essais: 0 }; z.jeux++; z.essais += x.essais; if (k === 0) z.or++; else if (k === 1) z.argent++; });
      if (m[nom]) { mes[jeu] = m[nom].s; mesE[jeu] = Math.max(E[nom] || 0, 1); } });
    return { ok: true, repart: 1, ouvert: true, aujourdhui: +o.quand.slice(0, 10).replace(/-/g, ""), maintenant: Date.parse(o.quand), fige: false, cases: o.ouvertes, mes, mesEssais: mesE, classements: C,
      roi: Object.values(t).sort((a, b) => b.or - a.or || b.argent - a.argent) };
  }
}
async function pageAvent(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  o.srv = { envois: [], n: 10, best: { cadeaux: { Kévin: { s: 42, i: 1 }, Clément: { s: 30, i: 2 }, Théo: { s: 12, i: 3 } } }, ess: { cadeaux: { Kévin: 9 } } };   // Clément et Théo : records d'avant les compteurs
  const nom = o.session.nom || "Théo";
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (o.horsLigne && (c.action === "avent" || c.action === "aventCase")) return r.abort();
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify(fauxAvent(o, c, nom)) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false } : donneesAv(o.session)) }); });
  await p.addInitScript(f => { localStorage.setItem("versus.aventRepart", "1"); ["versus.q3dAffichette", "versus.tuto1", "versus.lutinVu", "versus.bullePortrait", "versus.chauffe1", "versus.saison1", "versus.ecurieTeaser"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.cle", "x");
    localStorage.setItem("versus.avent", JSON.stringify(f.ouvertes)); if (f.admin) sessionStorage.setItem("versus.adminOn", "1"); }, { ouvertes: o.ouvertes, admin: !!o.admin });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.querySelectorAll(".tuto").forEach(x => x.remove()); try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(2600);
  return { ctx, p, err };
}
const jouer = (p, score) => p.evaluate(async score => { document.querySelector(".av-case [data-avj='go']").click(); await new Promise(z => setTimeout(z, 100));
  const G = document.querySelector(".av-case").jeu.etat(); G.score = score; G.finir(); await new Promise(z => setTimeout(z, 900)); return [...document.querySelectorAll(".av-case .av-clas-l li")].map(x => x.innerText.replace(/\s+/g, " ")); }, score);

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  // 1 · Avent : Clément, le 5/12, rejoue la case 2 (cadeaux)
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)", o = { quand: "2026-12-05T09:00:00", session: { role: "perso", nom: "Clément" }, sombre, ouvertes: [1, 2, 5] };
    const { ctx, p, err } = await pageAvent(b, o);
    await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(2); }); await p.waitForTimeout(700);
    const c0 = await p.evaluate(() => { const z = document.querySelector(".av-case .av-clas"); return { t: z.innerText, l: [...z.querySelectorAll(".av-clas-l li")].map(x => x.innerText.replace(/\s+/g, " ")) }; });
    ok(/Kévin.*42 cadeaux · 9 essais/.test(c0.l[0]) && /Clément.*30 cadeaux · 1 essai$/.test(c0.l[1]) && /Théo.*12 cadeaux · 1 essai$/.test(c0.l[2]),
      "classement d'un jeu : « 42 cadeaux · 9 essais », « 1 essai » au singulier pour un ancien record" + tag, c0.l);
    ok(!/✋ essais = parties jouées/.test(c0.t), "plus de ligne d'aide « ✋ essais = … » sous le classement (Théo, 16/12/2026 : dans 📖 Règles)" + tag);
    ok(!(await p.evaluate(deborde)).length, "390 px : le classement avec les essais ne déborde pas" + tag, await p.evaluate(deborde));
    if (!sombre) { await p.evaluate(() => document.querySelector(".av-case .av-clas").scrollIntoView({ block: "center" })); await p.waitForTimeout(150); await p.screenshot({ path: OUT + "/avent-classement-essais.png" }); }
    // une partie qui ne bat pas le record (5 < 30) : elle part quand même, pour compter l'essai
    const n0 = o.srv.envois.filter(c => c.op === "score").length, t1 = await jouer(p, 5), env = o.srv.envois.filter(c => c.op === "score").slice(n0);
    ok(env.length === 1 && env[0].jeu === "cadeaux" && env[0].score === 5 && env[0].essais === 1 && env[0].vies === 1, "une partie sans record part au serveur (score 5, essais: 1) pour compter l'essai" + tag, env);
    ok(/Clément.*30 cadeaux · 2 essais$/.test(t1[1]), "mes essais montent (ancien record = 1, + cette partie = 2), mon record reste 30" + tag, t1);
    // la course au roi : le total des essais
    // 16/12/2026 : l'onglet 🎮 Jeux étant ouvert à tous (jxActif), la ligne du roi mène au classement unique : le bloc .av-roicarte n'est plus posé.
    // Le total des essais de chacun (même calcul : classementJeuAvent) est dans 🏆 Classement › « 🔁⏱️ L'acharnement » (js/37-classement-jeux.js, refait le 15/12)
    await p.evaluate(async () => { document.querySelectorAll(".av-case, .av-ov").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }); jxChoisir("jeux"); jxChoisirOnglet("classement"); JXC.pn = "tout"; rendreTrophees(); await new Promise(z => setTimeout(z, 600)); });
    const roi = await p.evaluate(() => { const c = document.querySelector("#v-trophees .jxc-ach"); return c ? { t: c.innerText, l: [...c.querySelectorAll(".jxc-achl li")].map(x => ((x.querySelector(".jxc-nj") || {}).textContent || "") + " " + ((x.querySelector(".jxc-achv") || {}).textContent || "").replace(/\s+/g, " ")) } : null; });
    ok(roi && roi.l.some(x => /Kévin.*🔁 9\b/.test(x)) && roi.l.some(x => /Clément.*🔁 2\b/.test(x)) && !/✋ essais = parties jouées/.test(roi.t), "course au roi de Noël (🔁 L'acharnement du classement) : le total des essais de chacun, sans ligne d'aide" + tag, roi);
    ok(!(await p.evaluate(deborde)).length, "390 px : la course au roi ne déborde pas" + tag, await p.evaluate(deborde));
    if (sombre && roi) { await p.evaluate(() => document.querySelector("#v-trophees .jxc-ach").scrollIntoView({ block: "center" })); await p.waitForTimeout(150); await p.screenshot({ path: OUT + "/avent-roi-essais-sombre.png" }); }
    ok(!err.length, "0 erreur JS" + tag, err); await ctx.close();
  }
  // 1 bis · hors connexion : les parties attendent dans la même file que les records, puis partent ensemble
  { const o = { quand: "2026-12-05T09:00:00", session: { role: "perso", nom: "Clément" }, ouvertes: [1, 2, 5] };
    const { ctx, p, err } = await pageAvent(b, o);
    await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(2); }); await p.waitForTimeout(700);
    o.horsLigne = true; const n0 = o.srv.envois.length;
    await jouer(p, 3); await jouer(p, 4);
    const f = await p.evaluate(() => fileEssaisAvent());
    ok(f.cadeaux && f.cadeaux.n === 2 && o.srv.envois.length === n0, "hors connexion : 2 parties gardées sur l'appareil (file des essais), rien n'est parti", f);
    o.horsLigne = false; await p.evaluate(async () => { await envoyerFileAvent(); }); await p.waitForTimeout(500);
    const env = o.srv.envois.filter(c => c.op === "score").slice(-1)[0], f2 = await p.evaluate(() => fileEssaisAvent());
    ok(env && env.essais === 2 && env.score === 4 && !f2.cadeaux, "réseau revenu : un seul envoi avec essais: 2, la file est vidée", { env, f2 });
    // un record joué hors connexion part AVEC les parties d'avant (jamais bloqué par elles)
    o.horsLigne = true; await jouer(p, 2); await jouer(p, 60); o.horsLigne = false;
    await p.evaluate(async () => { await envoyerFileAvent(); }); await p.waitForTimeout(500);
    const e2 = o.srv.envois.filter(c => c.op === "score").slice(-1)[0];
    ok(e2 && e2.score === 60 && e2.essais === 2 && !Object.keys(await p.evaluate(() => fileEssaisAvent())).length && !(await p.evaluate(() => fileAvent())).cadeaux, "record hors connexion : il part avec les 2 parties (essais: 2), en un seul envoi", e2);
    ok(!err.length, "0 erreur JS (hors connexion)", err); await ctx.close(); }
  // 2 · aperçu admin de l'Avent : rien n'est envoyé, aucun essai gardé
  { const o = { quand: "2026-12-05T09:00:00", session: { role: "admin" }, admin: true, ouvertes: [1, 2, 5] };
    const { ctx, p, err } = await pageAvent(b, o);
    const n0 = o.srv.envois.filter(c => c.op === "score").length;
    const ap = await p.evaluate(async () => { document.querySelectorAll(".av-ov").forEach(x => x.remove()); apercuAvent(); await new Promise(z => setTimeout(z, 500)); ouvrirCaseAvent(7); await new Promise(z => setTimeout(z, 500));
      document.querySelector(".av-case [data-avj='go']").click(); await new Promise(z => setTimeout(z, 100)); const G = document.querySelector(".av-case").jeu.etat(); G.score = 20; G.finir(); await new Promise(z => setTimeout(z, 900));
      return { apercu: aventApercu(), file: fileEssaisAvent() }; });
    ok(ap.apercu && !Object.keys(ap.file).length && o.srv.envois.filter(c => c.op === "score").length === n0, "aperçu admin : une partie jouée n'envoie rien et ne garde aucun essai", ap);
    ok(!err.length, "0 erreur JS (aperçu)", err); await ctx.close(); }

  // 3 · février 2027 : le hibou (carte du mois, cérémonie, écran de fin)
  const CONTENU = { ico: "🦉", titre: "EXEMPLE hibou", but: "Ton but : EXEMPLE", accroche: "EXEMPLE.", regle: ["Règle EXEMPLE."], recompense: "EXEMPLE" }, REC = { trophee: { ico: "🦉", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "voliere"] };
  const TAB = [{ nom: "Clément", val: 70, txt: "70 points", essais: 12 }, { nom: "Kévin", val: 41, txt: "41 points", essais: 23 }, { nom: "Devlin", val: 9, txt: "9 points", essais: 1 }, { nom: "Théo", val: null, txt: "pas encore volé", essais: 0 }];
  const pageMJ = async (o) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
    p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
    await p.clock.setFixedTime(new Date(o.quand));
    await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
      if (c.action === "mj") return rep(o.mj);
      if (c.action === "hibou") return rep(c.op === "partie" ? { ok: true, record: false, message: "EXEMPLE : ta meilleure reste 70.", mois: 202702, ouvert: true, total: 120, palier: 1, paliers: [100, 250, 500], meilleurs: [], mesEssais: 13 }
        : { ok: true, ouvert: true, mois: 202702, meilleurs: [], total: 120, palier: 1, paliers: [100, 250, 500], mesEssais: 12 });
      if (c.action === "ver") return rep({ ok: true, mois: 202701, pvMax: 600, pv: 270, battu: false, mesEssais: 3, coups: [{ nom: "Kévin", t: 64.5, d: 178, essais: 3 }, { nom: "Clément", t: 70, d: 150, essais: 1 }, { nom: "Devlin", t: null, d: 0, essais: 0 }, { nom: "Théo", t: null, d: 0, essais: 0 }, { nom: "Nicolas", t: null, d: 0, essais: 0 }], fantomes: [] });
      if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
      rep(c.action === "tickets" || c.action === "avent" || c.action === "bug" ? { ok: true } : donneesMJ(o.session, o.jusqua)); });
    await p.addInitScript(() => { ["versus.tuto1", "versus.lutinVu", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
      for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
      localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.cle", "x"); window.HIB_SON_OFF = true; window.VER_SON_OFF = true; });
    await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2500);
    await p.evaluate(async () => { document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1800)); document.querySelectorAll(".revel, .regles, .tuto, .ba, .mj-rev").forEach(x => x.remove()); });
    return { ctx, p, err };
  };
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)";
    const etat = { fait: true, jour: 5, scene: { a: 2, b: 0, palier: 1 }, ligne: ["EXEMPLE."], compteurs: [{ ico: "⭐", lib: "EXEMPLE", val: 41 }], commun: { ico: "🦉", lib: "EXEMPLE", val: 120, objectif: 500, reussi: false, paliers: [100, 250, 500], palLib: ["a", "b", "c"] }, tableau: TAB, message: "EXEMPLE." };
    const mj = { ok: true, ouvert: true, aujourdhui: 20270205, calendrier: [{ mois: 202701, ouvert: true, id: "x", univers: "silverstone", ico: "🪱", titre: "EXEMPLE" }, { mois: 202702, ouvert: true, id: "hibou", univers: "djeddah", ico: "🦉", titre: "EXEMPLE" }],
      courant: { mois: 202702, id: "hibou", univers: "djeddah", type: "hibou", contenu: CONTENU, recompense: REC, etat }, finis: [] };
    const { ctx, p, err } = await pageMJ({ quand: "2027-02-05T10:00:00", session: { role: "perso", nom: "Kévin" }, jusqua: 202701, mj, sombre });
    const t = await p.evaluate(async () => { const d = document.querySelector(".mj-carte .mj-tab"); if (!d) return null; d.open = true; d.scrollIntoView({ block: "center" }); await new Promise(z => setTimeout(z, 200));
      // 16/12/2026 : le nom et le score sont deux blocs côte à côte (flex) : innerText les colle (« Clément70 points »), on lit donc bloc par bloc
      return { l: [...d.querySelectorAll("li")].map(x => [...x.children].map(c => c.innerText).join(" ").replace(/\s+/g, " ").trim()), t: d.innerText }; });
    ok(t && /Clément 70 points · 12 essais/.test(t.l[0]) && /Kévin 41 points · 23 essais/.test(t.l[1]) && /Devlin 9 points · 1 essai$/.test(t.l[2]) && /Théo pas encore volé$/.test(t.l[3]) && !/✋ essais = parties jouées/.test(t.t),
      "carte du mois (hibou) : « 41 points · 23 essais », « 1 essai », rien pour qui n'a pas joué, sans ligne d'aide" + tag, t);
    ok(!(await p.evaluate(deborde)).length, "390 px : le tableau ne déborde pas" + tag, await p.evaluate(deborde));
    if (!sombre) await p.screenshot({ path: OUT + "/hibou-tableau-essais.png" });
    // la cérémonie de fin de mois
    const cer = await p.evaluate(async tab => { ceremonieMJ({ mois: 202702, univers: "djeddah", contenu: { ico: "🦉", titre: "EXEMPLE" }, recompense: {}, gagnants: ["Clément"], tableau: tab, texte: "EXEMPLE.", commun: { reussi: false, texte: "EXEMPLE." } }, true);
      await new Promise(z => setTimeout(z, 400)); const c = document.querySelector(".mj-cer"); return c ? { l: [...c.querySelectorAll(".mj-cer-tab li")].map(x => x.innerText.replace(/\s+/g, " ")), t: c.innerText } : null; }, TAB);
    ok(cer && /Clément 70 points · 12 essais/.test(cer.l[0]) && /Kévin 41 points · 23 essais/.test(cer.l[1]) && !/essais = parties jouées/.test(cer.t), "cérémonie : les essais à côté du score, sans ligne d'aide" + tag, cer);
    ok(!(await p.evaluate(deborde)).length, "390 px : la cérémonie ne déborde pas" + tag, await p.evaluate(deborde));
    await p.evaluate(() => document.querySelectorAll(".mj-cer").forEach(x => x.remove()));
    // l'écran de fin d'une tournée : mes essais du mois (réponse du serveur)
    const fin = await p.evaluate(async () => { await new Promise(r => chargerJeuHibou(r)); document.body.insertAdjacentHTML("beforeend", '<div class="hib-msg fin" id="tess"><small class="hib-env"></small></div>');
      const tr = []; for (let i = 0; i < 400; i++) tr.push(100 + i, 200); await window.__HIB_ENVOYER({ livrees: 20, trace: tr, liv: [], chocT: [], depart: Promise.resolve(true) }); const t = document.querySelector("#tess .hib-env").textContent; document.querySelector("#tess").remove(); return t; });
    ok(/✋ 13 essais ce mois-ci/.test(fin), "écran de fin du hibou : « ✋ 13 essais ce mois-ci »" + tag, fin);
    ok(!err.length, "0 erreur JS (hibou)" + tag, err); await ctx.close();
  }
  // 4 · janvier 2027 : le ver (coups du Baron, écran de fin)
  { const mj = { ok: true, ouvert: true, aujourdhui: 20270105, calendrier: [{ mois: 202701, ouvert: true, id: "ver", univers: "silverstone", ico: "🪱", titre: "EXEMPLE" }],
      courant: { mois: 202701, id: "ver", univers: "silverstone", type: "ver", contenu: Object.assign({}, CONTENU, { ico: "🪱" }), recompense: REC, etat: { fait: true, jour: 5, scene: {}, ligne: ["EXEMPLE."], tableau: [{ nom: "Kévin", val: 64.5, txt: "1:04,5 · ⚔️ 178", essais: 3 }, { nom: "Clément", val: 70, txt: "1:10,0 · ⚔️ 150", essais: 1 }] } }, finis: [] };
    const { ctx, p, err } = await pageMJ({ quand: "2027-01-05T10:00:00", session: { role: "perso", nom: "Kévin" }, jusqua: 202612, mj });
    const t = await p.evaluate(async () => { const d = document.querySelector(".mj-carte .mj-tab"); d.open = true; return [...d.querySelectorAll("li")].map(x => [...x.children].map(c => c.innerText).join(" ").replace(/\s+/g, " ").trim()); });   // 16/12/2026 : bloc par bloc (flex)
    ok(/Kévin 1:04,5 · ⚔️ 178 · 3 essais/.test(t[0]) && /Clément 1:10,0 · ⚔️ 150 · 1 essai$/.test(t[1]), "carte du mois (ver) : « 1:04,5 · ⚔️ 178 · 3 essais »", t);
    const v = await p.evaluate(async () => { await new Promise(r => chargerJeuVer(r)); await new Promise(z => setTimeout(z, 1500)); ouvrirCoupsBaron(); await new Promise(z => setTimeout(z, 1200));
      document.querySelectorAll(".vb-ov").forEach(x => x.remove()); ouvrirCoupsBaron(); await new Promise(z => setTimeout(z, 300));
      const f = document.querySelector(".vb-fiche"); return { l: [...f.querySelectorAll(".vb-coups li")].map(x => x.innerText.replace(/\s+/g, " ")), t: f.innerText, apres: window.VER_APRES(70, true).replace(/<[^>]+>/g, " ") }; });
    ok(/Kévin 3 essais/.test(v.l[0]) && /Clément 1 essai/.test(v.l[1]) && !/Devlin \d+ essai/.test(v.t) && !/✋ essais = parties jouées/.test(v.t), "les coups du Baron : les essais sous chaque nom, sans ligne d'aide", v.l);
    ok(/✋ 3 essais ce mois-ci/.test(v.apres), "écran de fin du ver : « ✋ 3 essais ce mois-ci »", v.apres.slice(0, 200));
    ok(!(await p.evaluate(deborde)).length, "390 px : les coups du Baron ne débordent pas", await p.evaluate(deborde));
    ok(!err.length, "0 erreur JS (ver)", err); await ctx.close(); }

  await b.close();
  console.log(ko.length ? "\n✗ " + ko.length + " contrôle(s) en échec" : "\nTout est OUI.");
  process.exit(ko.length ? 1 : 0);
})();
