/* Test (v21.70, 02/12/2026) · ⚡ l'ouverture en UNE seule « grande question » au serveur (action demarrage, serveur V126 ; js/1-base.js : questionDemarrage,
   depuisDemarrage, distribuerDemarrage). Faux serveur Google : 1,5 s par requête, en parallèle pour les lectures (sans verrou), EN SÉRIE pour celles qui
   passent sous le verrou (comme l'Apps Script). Fausses données uniquement (textes inventés, jamais les vraies règles ni les vrais montants).
   Vérifie :
   1. avec le nouveau serveur : UNE seule requête au démarrage (aucune autre lecture), en décembre 2026 (classement, trésor, Avent) et en janvier 2027
      (classement, trésor, carte du mois, ver, tickets) ; avec et sans copie locale ;
   2. le même affichage qu'avant (trésor, Avent, carte du mois, ver, classement, Podium) ;
   3. le tableau des temps AVANT (appels séparés, comme la v21.66) / APRÈS ; objectif : tout visible en 2 à 3 s ;
   4. repli : un ancien serveur qui ne connaît pas « demarrage » → les appels séparés d'avant, même affichage ; la question n'est plus reposée pendant 6 h ;
   5. une partie en erreur (trésors) → l'appli refait CET appel seul, le reste arrive ; une partie absente (ver) → appel seul ;
   6. clé refusée → l'écran de la clé, comme avant ; simulation (vue joueur de l'admin) : jamais la grande question ;
   7. 0 erreur JS.
   v21.73 (serveur V129) : la partie « semaine » (le petit jeu de la semaine) vient aussi de la grande question : en janvier 2027, toujours UNE requête
   (avant : « demarrage » puis « semaine:etat ») et la carte 🎲 apparaît ; en décembre, { ouvert: false } seulement et rien ne s'affiche.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tdemarrage.js   (PORT=…, CAPTURES=dossier) */
const { chromium, donnees, MJ_ETAT, ETAT: ETAT_MJ, NOMS } = require("./tmj-commun.js"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, DELAI = 1500, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "demarrage"); fs.mkdirSync(OUT, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
/** lectures sans verrou au serveur (en parallèle) ; tout le reste (écritures, et une action inconnue d'un ancien serveur) passe sous le verrou, en série */
// 05/12 : « jeux » (classement 🎮 de la saison, js/20-saison-jeux.js) et « awards » (Versus Awards) sont des lectures à part, demandées après l'ouverture
const SANS_JEUX = l => l.filter(a => a !== "jeux" && a !== "awards" && a !== "photo:cartes" && a !== "memoire" && a !== "avent:historique");   // 📸 11/12/2026 : les cartes postales du concours photo se lisent à part, après l'affichage (petite lecture)
const LECTURE = (c, ancien) => (["data", "ping", "tresors", "tickets", "jeux", "awards"].includes(c.action) || (c.action === "demarrage" && !ancien)) || (c.action === "mj" && c.op !== "geste") || (c.action === "avent" && c.op !== "score") || (c.action === "semaine" && c.op === "etat")
  || (["ver", "hibou", "croquet", "anneau", "montagnes", "croiseur", "coupdefeu", "fuite", "traversee", "chocolaterie", "grappin"].includes(c.action) && !["coup", "debut", "partie"].includes(c.op));
const TRES = (circuit, saison, mois) => ({ ok: true, trouves: [], total: 2, tresors: [{ circuit, saison, mois, type: "trefle", enigme: "", enigmeCachee: true, chrono: true, final: false, lance: false, actif: false, cumul: 0, pilotes: 5, chercheurs: [{ nom: "Clément", j: 20261202, s: 900 }] }] });
const MJ_VER = () => { const m = MJ_ETAT(202701, ETAT_MJ(), []); m.courant.type = "ver"; m.courant.id = "ver";
  m.courant.etat = Object.assign(m.courant.etat, { options: undefined, compteurs: [{ ico: "⏱️", lib: "Chrono inventé", val: "—" }], commun: { ico: "👹", lib: "Commun inventé", val: 125, objectif: 600, reussi: false } }); return m; };
const SC = {
  decembre: { quand: "2026-12-03T10:00:00", jusqua: 202612, attendus: ["classement", "tresor", "avent"], rep(c) {
    if (c.action === "data") return donnees({ role: "perso", nom: "Kévin" }, 202612);
    if (c.action === "tresors") return TRES("abudhabi", 2026, 12);
    if (c.action === "avent") return { ok: true, ouvert: true, repart: 1, cases: [1, 2], mes: { cadeaux: 42 }, classements: { cadeaux: [{ nom: "Clément", score: 55 }, { nom: "Kévin", score: 42 }] }, roi: [{ nom: "Clément", or: 1 }] };
    if (c.action === "tickets" || c.action === "mj") return { ok: true, ouvert: false };
    if (c.action === "semaine") return { ok: true, ouvert: false, maintenant: Date.parse("2026-12-03T10:00:00") };
    return null; } },
  janvier: { quand: "2027-01-05T10:00:00", jusqua: 202612, ver: true, attendus: ["classement", "tresor", "carte", "ver", "tickets", "semaine"], rep(c) {
    if (c.action === "semaine") return { ok: true, ouvert: true, maintenant: Date.parse("2027-01-05T10:00:00"), aujourdhui: 20270105, mois: 202701,
      semaines: [[1, "marteleurs", 20270108, 20270131]].map(([s, jeu, debut, fin]) => ({ s, cle: "202701-" + s, jeu, debut, fin, etat: "avenir" })) };   // un seul petit jeu par mois, ouvert le 8 (Théo, 05/12/2026)
    if (c.action === "data") return donnees({ role: "perso", nom: "Kévin" }, 202612);
    if (c.action === "tresors") return TRES("silverstone", 2027, 1);
    if (c.action === "avent") return { ok: true, ouvert: true, repart: 1, fige: true, cases: [1, 2], mes: {}, classements: {}, dores: [], doresFinal: true, gagnants: {}, roi: [] };
    if (c.action === "tickets") return { ok: true, ouvert: true, empreinte: "ab".repeat(32), depuis: 20270101, mois: 202710, n: 5, enCours: false, fini: false, aujourdhui: 20270105, dejaAujourdhui: false, mesTablettes: 0, monTicket: null, gagnants: [], restants: 5 };
    if (c.action === "mj") return MJ_VER();
    if (c.action === "ver") return { ok: true, ouvert: true, mois: 202701, pvMax: 600, pv: 475, battu: false, mesEssais: 0, coups: NOMS.map(n => ({ nom: n, t: n === "Clément" ? 75 : null, d: n === "Clément" ? 125 : 0, essais: n === "Clément" ? 7 : 0 })), fantomes: c.fantomes ? [] : undefined };
    return null; } }
};
const PARTIE = { tresors: { action: "tresors", chrono: 1 }, tickets: { action: "tickets" }, avent: { action: "avent", op: "etat" }, mj: { action: "mj", op: "etat" }, ver: { action: "ver", op: "etat", fantomes: 1 }, semaine: { action: "semaine", op: "etat" }, voteNoel: { action: "voteNoel", op: "etat" } };   // (10/12/2026) + le vote de Noël (serveur V183)
/** o.mode : "nouveau" (serveur V126), "avant" (appli qui ne pose pas la grande question : la v21.66), "ancien" (serveur qui ne la connaît pas) ;
    o.panne : parties en erreur ; o.sans : parties absentes ; o.cache : copie locale présente ; o.cle : réponse « cle » ; o.vueJoueur : admin en vue joueur */
async function ouvrir(b, sc, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.install({ time: new Date(sc.quand) }); await p.clock.resume();
  let file = Promise.resolve(); const t0 = Date.now();
  await p.route("https://script.google.com/**", async r => {
    const c = JSON.parse(r.request().postData() || "{}"), e = { a: c.action + (c.op ? ":" + c.op : "") + (c.fantomes ? "+f" : ""), c, dep: Date.now() - t0 }; req.push(e);
    let rep;
    if (o.coupe && c.action === "demarrage") { e.fin = Date.now() - t0; e.coupe = true; await new Promise(x => setTimeout(x, 300)); return r.abort("internetdisconnected").catch(() => {}); }   // réseau coupé pendant la grande question
    if (o.cle) rep = { ok: false, erreur: "cle", message: "Code inconnu (test)." };
    else if (c.action === "demarrage") rep = o.mode === "ancien" ? { ok: false, erreur: "format", message: "Action inconnue." }
      : { ok: true, version: 126, demarrage: true, parts: Object.fromEntries((c.parts || []).filter(k => k === "data" || PARTIE[k]).filter(k => !(o.sans || []).includes(k) && !(k === "ver" && !sc.ver))
        .map(k => [k, (o.panne || []).includes(k) ? { ok: false, erreur: "serveur", message: "Panne inventée" } : (sc.rep(k === "data" ? { action: "data" } : PARTIE[k]) || { ok: true })])) };
    else rep = sc.rep(c) || { ok: true };
    if (LECTURE(c, o.mode === "ancien")) await new Promise(x => setTimeout(x, DELAI));
    else { const av = file; let lib; file = new Promise(x => { lib = x; }); await av; await new Promise(x => setTimeout(x, DELAI)); lib(); e.verrou = true; }
    e.fin = Date.now() - t0; r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }).catch(() => {}); });
  await p.addInitScript(([cache, avant, vj]) => {
    for (const k of ["tuto1", "bullePortrait", "chauffe1", "chauffeFete", "saison1", "q3dAffichette", "ecurieTeaser", "aventVies", "aventRepart", "ecuBandeau", "lutinVu", "portraitOu"]) localStorage.setItem("versus." + k, "1");
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]");
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.vue", "trophees"); localStorage.setItem("versus.avent", "[1,2]"); localStorage.setItem("versus.etat", JSON.stringify({ podium: "gp" }));
    window.VER_SON_OFF = true; if (cache) localStorage.setItem("versus.cache", cache); if (avant) localStorage.setItem("versus.demNon", String(Date.now()));   // « avant » = l'appli d'avant (pas de grande question)
    if (vj) { sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.vueJoueur", "1"); }
    window.__T = {}; const t0 = performance.now(), note = (k, c) => { try { if (!window.__T[k] && c()) window.__T[k] = Math.round(performance.now() - t0); } catch (e) { /* pas encore là */ } };
    setInterval(() => { note("classement", () => SOURCE === "api" && D && document.querySelector("#v-trophees").children.length);
      note("tresor", () => document.querySelector(".gp-piste .gp-enigme, .gp-piste .gp-tresor-appel"));
      note("avent", () => AVENT_SRV && document.querySelector("#v-trophees > .av-bloc"));
      note("carte", () => document.querySelector(".mj-carte:not(.mj-ap)"));
      note("ver", () => document.querySelector("#v-trophees > .ver-bloc") && window.__VERSRV);
      note("tickets", () => TICKETS);
      note("semaine", () => document.querySelector("#v-trophees .sem-bloc") && SEM_HEURE); }, 25);
  }, [o.cache ? JSON.stringify(sc.rep({ action: "data" })) : "", o.mode === "avant", !!o.vueJoueur]);
  await p.goto("http://localhost:" + PORT + "/index.html");
  return { ctx, p, err, req };
}
/* le ver : sa partie arrive par chargerBaron (12-ver.js, chargé à la demande) ; on note le moment où l'entrée du ver a ses données du serveur */
const veille = p => p.evaluate(() => { const t = setInterval(() => { const b = document.querySelector("#v-trophees > .ver-bloc"); if (b && /355|\/ ?480/.test(b.textContent)) { window.__VERSRV = true; clearInterval(t); } }, 25); });
/** ce qui se voit : les blocs du Podium, puis le Classement */
const photo = p => p.evaluate(async () => {
  const txt = s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, " ").trim() : null; };
  const r = { tresor: txt(".gp-piste .gp-enigme"), appel: txt(".gp-piste .gp-tresor-appel"), compteur: txt(".gp-h .gp-tresors"), avent: txt("#v-trophees > .av-bloc"), carte: txt(".mj-carte:not(.mj-ap)"), ver: txt("#v-trophees > .ver-bloc"), tickets: !!TICKETS && TICKETS.empreinte, semaine: txt("#v-trophees .sem-bloc") };
  document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba").forEach(x => x.remove());
  montrerVue("classement"); await new Promise(x => setTimeout(x, 700)); r.classement = txt("#v-classement").replace(/\d+ (s|min) /g, "");
  return r; });
const sec = ms => ms === undefined ? "jamais" : (ms / 1000).toFixed(1).replace(".", ",") + " s";
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), TABLEAU = [];
  for (const nom of Object.keys(SC)) {
    const sc = SC[nom], vues = {};
    for (const cache of [true, false]) for (const mode of ["avant", "nouveau", "ancien"]) {
      const tag = nom + " · " + (cache ? "avec copie locale" : "premier lancement") + " · " + mode;
      const P = await ouvrir(b, sc, { mode, cache }); await veille(P.p); await P.p.waitForTimeout(mode === "nouveau" ? 6000 : 16000);
      const T = await P.p.evaluate(() => window.__T), lect = P.req.filter(x => !x.verrou || x.a === "demarrage");
      if (mode === "nouveau") {
        ok(SANS_JEUX(P.req.map(x => x.a)).join() === "demarrage" && P.req[0].a === "demarrage", tag + " : UNE seule requête au démarrage (la grande question ; « jeux », le classement 🎮, vient à part)", P.req.map(x => x.a));
        ok(JSON.stringify(P.req[0].c.parts) === JSON.stringify(["data", "tresors", "tickets", "avent", "mj", "ver", "semaine", "voteNoel", "memoire"]) && P.req[0].c.souple === 1 && !P.req[0].c.frais, tag + " : elle demande le classement (sans forcer le cache du serveur) et les 7 morceaux du démarrage (dont le petit jeu de la semaine et le vote de Noël)");
        if (nom === "decembre") ok(!(await P.p.evaluate(() => !!document.querySelector(".sem-bloc"))), tag + " : décembre : aucune carte du petit jeu de la semaine (le serveur dit « pas ouvert »)");
      } else if (mode === "avant") ok(!P.req.some(x => x.a === "demarrage") && lect.length >= 3, tag + " : l'appli d'avant pose " + lect.length + " questions séparées", P.req.map(x => x.a));
      else { ok(P.req[0].a === "demarrage" && P.req.some(x => x.a === "data") && P.req.some(x => x.a === "tresors"), tag + " : repli sur les appels séparés (" + P.req.slice(1).map(x => x.a).join(", ") + ")", P.req.map(x => x.a));
        ok(await P.p.evaluate(() => Number(localStorage.getItem("versus.demNon")) > 0), tag + " : l'appli retient que ce serveur ne connaît pas la grande question (6 h)"); }
      ok(sc.attendus.every(k => T[k] !== undefined), tag + " : tout apparaît (" + sc.attendus.join(", ") + ")", T);
      if (mode === "nouveau") ok(sc.attendus.every(k => T[k] <= 3000), tag + " : tout visible en 3 s au plus (" + sc.attendus.map(k => k + " " + sec(T[k])).join(", ") + ")", T);
      const vu = await photo(P.p); if (cache) vues[mode] = vu;
      if (cache && mode === "nouveau") { await P.p.screenshot({ path: OUT + "/" + nom + "-classement.png" }); }
      ok(!P.err.length, tag + " : 0 erreur JS", P.err.slice(0, 3));
      TABLEAU.push({ nom, cache, mode, T, n: P.req.length, req: P.req.map(x => x.a + " " + sec(x.dep) + "→" + sec(x.fin) + (x.verrou ? " (verrou)" : "")) });
      await P.ctx.close();
    }
    for (const m of ["nouveau", "ancien"]) { const a = vues.avant, n = vues[m], diff = Object.keys(a).filter(k => JSON.stringify(a[k]) !== JSON.stringify(n[k]));
      ok(!diff.length && a.classement && a.classement.length > 50, nom + " · même affichage qu'avant (" + m + ") : trésor, Avent, carte du mois, ver, tickets, classement", diff.map(k => ({ [k]: [String(a[k]).slice(0, 120), String(n[k]).slice(0, 120)] }))); }
  }
  /* ---- une partie en erreur ou absente : l'appli refait CET appel seul, le reste arrive par la grande question ---- */
  { const P = await ouvrir(b, SC.decembre, { mode: "nouveau", cache: true, panne: ["tresors"] }); await P.p.waitForTimeout(6000); const T = await P.p.evaluate(() => window.__T);
    ok(P.req.map(x => x.a).join() === "demarrage,tresors" && T.tresor && T.avent <= 3000 && T.classement <= 3000, "décembre · partie « trésors » en erreur : seul le trésor est redemandé, le classement et l'Avent arrivent tout de suite", { req: P.req.map(x => x.a), T });
    ok(!P.err.length, "décembre · partie en erreur : 0 erreur JS", P.err.slice(0, 3)); await P.ctx.close(); }
  { const P = await ouvrir(b, SC.janvier, { mode: "nouveau", cache: true, sans: ["ver", "mj"] }); await veille(P.p); await P.p.waitForTimeout(8000); const T = await P.p.evaluate(() => window.__T), a = SANS_JEUX(P.req.map(x => x.a)).sort().join();
    ok(a === "demarrage,mj:etat,ver:etat,ver:etat+f" && T.carte && T.ver, "janvier · parties « mj » et « ver » absentes : leurs appels séparés d'avant, la carte et le ver apparaissent", { req: P.req.map(x => x.a), T });
    ok(!P.err.length, "janvier · parties absentes : 0 erreur JS", P.err.slice(0, 3)); await P.ctx.close(); }
  { const P = await ouvrir(b, SC.decembre, { mode: "nouveau", cache: true, panne: ["data"] }); await P.p.waitForTimeout(6000); const T = await P.p.evaluate(() => window.__T);
    ok(P.req.map(x => x.a).join() === "demarrage,data" && T.classement && T.tresor && T.avent, "décembre · partie « data » en erreur : le classement est relu seul, le trésor et l'Avent viennent de la grande question", { req: P.req.map(x => x.a), T });
    ok(!P.err.length, "décembre · classement en erreur : 0 erreur JS", P.err.slice(0, 3)); await P.ctx.close(); }
  /* ---- réseau coupé pendant la grande question : elle ne part qu'une fois, puis les appels séparés d'avant (sans boucle) ---- */
  { const P = await ouvrir(b, SC.decembre, { mode: "nouveau", cache: true, coupe: true }); await P.p.waitForTimeout(16000); const T = await P.p.evaluate(() => window.__T), a = P.req.map(x => x.a);
    const n = k => a.filter(x => x === k).length;
    ok(n("demarrage") === 1 && n("data") === 1 && n("tresors") === 1 && n("avent:etat") === 1 && a.length === 4, "réseau coupé pendant la grande question : posée une seule fois, puis data, tresors et avent:etat séparément, une fois chacun (pas de boucle)", a);
    ok(T.classement && T.tresor && T.avent, "réseau coupé : classement, trésor et Avent apparaissent quand même", T);
    ok(!P.err.length, "réseau coupé : 0 erreur JS", P.err.slice(0, 3)); await P.ctx.close(); }
  /* ---- une écriture dans la minute qui suit l'ouverture : la partie gardée ne ressert pas, l'appel séparé repart ---- */
  { const P = await ouvrir(b, SC.decembre, { mode: "nouveau", cache: true }); await P.p.waitForTimeout(4000);
    const temoin = await P.p.evaluate(() => !!(DEM_PARTS && DEM_PARTS.mj && !DEM_PRIS.mj));   // décembre : la partie « mj » n'est prise par personne (mini-jeux en 2027)
    const r = await P.p.evaluate(async () => { const n0 = performance.now(), w = await posterAdmin({ action: "aventCase", jour: 3 });
      let envoi = 0; const rep = await depuisDemarrage("mj", () => { envoi++; return posterAdmin({ action: "mj", op: "etat" }); });
      return { w: !!(w && w.ok), envoi, gardee: !!DEM_PARTS, ms: Math.round(performance.now() - n0), rep: rep && rep.ok }; });
    const a = P.req.map(x => x.a);
    ok(temoin && r.w && r.envoi === 1 && !r.gardee && a.join() === "demarrage,aventCase,mj:etat", "écriture (case de l'Avent) dans la minute : la partie « mj » gardée ne ressert pas, l'appel séparé mj:etat repart", { temoin, r, a });
    ok(!P.err.length, "écriture dans la minute : 0 erreur JS", P.err.slice(0, 3)); await P.ctx.close(); }
  { const P = await ouvrir(b, SC.decembre, { mode: "nouveau", cache: true }); await P.p.waitForTimeout(4000);   // témoin : SANS écriture, la même partie sert une fois, sans requête
    const r = await P.p.evaluate(async () => { let envoi = 0; const f = () => { envoi++; return posterAdmin({ action: "mj", op: "etat" }); }; const r1 = await depuisDemarrage("mj", f), e1 = envoi; await depuisDemarrage("mj", f); return { r1: !!(r1 && r1.ok), e1, e2: envoi }; });
    ok(r.r1 && r.e1 === 0 && r.e2 === 1 && P.req.map(x => x.a).join() === "demarrage,mj:etat", "témoin sans écriture : la partie sert une fois sans requête, la 2e lecture repart au serveur", { r, a: P.req.map(x => x.a) });
    await P.ctx.close(); }
  /* ---- v24.69 : le serveur répond avec les derniers cours connus (marchesVieux) → affiché tout de suite, puis UNE relecture derrière ---- */
  { const sc = Object.assign({}, SC.decembre, { rep: c => { const r = SC.decembre.rep(c); return r && c.action === "data" && !sc.vus++ ? Object.assign({ marchesVieux: 1 }, r) : r; }, vus: 0 });
    const P = await ouvrir(b, sc, { mode: "nouveau", cache: false }); await P.p.waitForTimeout(9000); const T = await P.p.evaluate(() => window.__T), a = SANS_JEUX(P.req.map(x => x.a));
    ok(a.join() === "demarrage,data" && T.classement <= 3000 && !P.req[1].c.souple && !P.req[1].c.frais, "derniers cours connus : affichés tout de suite, puis une seule relecture derrière (pas de boucle)", { a, T });
    ok(!P.err.length, "derniers cours connus : 0 erreur JS", P.err.slice(0, 3)); await P.ctx.close(); }
  /* ---- clé refusée : l'écran de la clé, comme avant ---- */
  { const P = await ouvrir(b, SC.decembre, { mode: "nouveau", cache: false, cle: true }); await P.p.waitForTimeout(3500);
    const e = await P.p.evaluate(() => ({ ecran: !document.getElementById("ecran-cle").hidden, cle: localStorage.getItem("versus.cle") }));
    ok(e.ecran && !e.cle && P.req.length === 1, "clé refusée par la grande question : l'écran de la clé s'ouvre, la clé est oubliée, rien d'autre n'est demandé", { e, req: P.req.map(x => x.a) });
    ok(!P.err.length, "clé refusée : 0 erreur JS", P.err.slice(0, 3)); await P.ctx.close(); }
  /* ---- simulation (vue joueur de l'admin) : jamais la grande question ---- */
  { const P = await ouvrir(b, SC.decembre, { mode: "nouveau", cache: false, vueJoueur: true }); await P.p.waitForTimeout(4000);
    ok(!P.req.some(x => x.a === "demarrage") && P.req.some(x => x.a === "data"), "vue joueur (simulation) : pas de grande question, le classement seul comme avant", P.req.map(x => x.a));
    ok(!P.err.length, "vue joueur : 0 erreur JS", P.err.slice(0, 3)); await P.ctx.close(); }
  /* ---- le tableau avant / après ---- */
  console.log("\nTEMPS D'APPARITION (faux serveur : 1,5 s par requête, en série sous le verrou)");
  for (const nom of Object.keys(SC)) for (const cache of [true, false]) {
    console.log("\n" + nom + " · " + (cache ? "avec copie locale" : "premier lancement") + "\n  " + ["élément".padEnd(11), "avant".padEnd(9), "après".padEnd(9), "ancien serveur"].join(" | "));
    const L = m => TABLEAU.find(x => x.nom === nom && x.cache === cache && x.mode === m);
    for (const k of SC[nom].attendus) console.log("  " + [k.padEnd(11), sec(L("avant").T[k]).padEnd(9), sec(L("nouveau").T[k]).padEnd(9), sec(L("ancien").T[k])].join(" | "));
    console.log("  " + ["requêtes".padEnd(11), String(L("avant").n).padEnd(9), String(L("nouveau").n).padEnd(9), String(L("ancien").n)].join(" | "));
    for (const m of ["avant", "nouveau"]) console.log("    " + m + " : " + L(m).req.join(" · "));
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI.");
  process.exit(ko.length ? 1 : 0);
})();
