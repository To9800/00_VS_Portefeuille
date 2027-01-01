/* Test (09/12/2026) · ⚡ les 5 ÉVÉNEMENTS COSMIQUES de « La guerre des Failles » (js/30-failles-evts.js ; serveur app_scripts/versus/FaillesEvts.js).
   FAUX serveur, fausses données. Vérifie :
   1. aperçu admin (390 px, clair et sombre) : les 5 cases ⚡ s'ouvrent, chacune avec son contenu (« le jour même » et « après »), le Miroir se joue
      (écran retourné, gauche et droite inversées), choisir un allié ou un pari ne part nulle part ; rien n'est envoyé ni gardé ; rien ne déborde ; 0 erreur JS ;
   2. un joueur ne voit rien (ni fichier chargé, ni requête) : verrou refermé par le test en décembre 2027, ou verrou ouvert à tous (Théo, 12/12/2026) avant le 1/12/2027 ;
   3. le vrai chemin (décembre 2027, FA_JOUEURS forcé, faux serveur), pour CHAQUE événement : fermé la veille, ouvert le jour même (faille notée
      au serveur), ce qu'on choisit part au serveur, après le jour : verrouillé ou résultat ; les points sont ceux du serveur ; les objets d'écurie
      (plaque Invasion 2027, livrée Ton double 2027) arrivent par le serveur et seulement chez qui les a.
   CAPTURES=dossier : chaque événement, 390 px clair et sombre (aperçu : le jour même et après).
   Lancer depuis la racine : python3 -m http.server 9017 &  PORT=9017 node outils-tests/tfailles-evts.js */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 9017, CAP = process.env.CAPTURES || "";
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const EVTS = { 4: "Le Pacte", 8: "L'Invasion", 12: "Le Miroir", 16: "La Prophétie", 20: "Ton double" };
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko++; };
const fausses = (session, genere) => ({ ok: true, version: 157, genere, majTexte: "", enveloppes: ["PEA"], personnes: NOMS.map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" });
  const p = await ctx.newPage(), err = [], req = [], fichiers = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/failles/.test(r.url())) fichiers.push(r.url()); });
  await p.clock.install({ time: new Date(o.quand) });
  // 12/12/2026 (Théo) : FA_JOUEURS est ouvert à tous dans le fichier ; o.faFerme : le test le referme (fichier servi réécrit)
  if (o.faFerme) await p.route(/\/js\/34-failles-entree\.js/, async r => { const t = await (await r.fetch()).text(), a = "let FA_JOUEURS = true;"; if (!t.includes(a)) throw new Error("verrou introuvable"); r.fulfill({ contentType: "application/javascript", body: t.replace(a, "let FA_JOUEURS = false;") }); });
  await p.route("https://script.google.com/**", async r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } req.push(c);
    const json = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "failles" || c.action === "faillesEvt") { if (o.serveur) { const x = o.serveur(c); if (x === null) return r.abort(); return json(x); } return json({ ok: true, ouvert: false }); }
    if (["tickets", "mj", "avent", "jeux", "semaine", "demarrage", "tresors", "coffre"].includes(c.action)) return json({ ok: true });
    json(fausses(o.session, o.quand)); });
  await p.addInitScript(a => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.tresorAide", "1"); localStorage.setItem("versus.saison1", "1");
    if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); if (a.ouvertes) localStorage.setItem("versus.faOuvertes", JSON.stringify(a.ouvertes)); }, { admin: !!o.admin, ouvertes: o.ouvertes || null });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .nvs, .ba, .bulle-portrait, .av-ov, .mj-rev").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); });
  return { ctx, p, err, req, fichiers };
}
const charger = p => p.evaluate(() => new Promise((ok, ko) => { chargerFailles(ok); setTimeout(() => ko(new Error("Failles pas chargées")), 8000); }));
const capt = async (p, nom) => { if (!CAP) return; fs.mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: path.join(CAP, nom + ".png"), fullPage: false }); };
const deborde = p => p.evaluate(() => [...document.querySelectorAll(".fae-case *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest("svg"); }).map(e => e.className || e.tagName).slice(0, 5));
const texte = (p, sel) => p.evaluate(s => { const z = document.querySelector(s); return z ? z.innerText.replace(/\s+/g, " ") : ""; }, sel);
const toastTxt = p => p.evaluate(() => { const t = document.getElementById("toast"); return t && !t.hidden ? t.innerText : ""; });

/* ---------- le faux serveur du vrai chemin : il garde les cases ouvertes et les choix, et décide comme FaillesEvts.js ---------- */
function fauxServeur(jour, E) {
  E.cases = E.cases || []; E.choix = E.choix || {};
  const J = jour % 100;
  const evts = () => { const r = { ok: true, ouvert: true, aujourdhui: jour, pilotes: NOMS };
    if (J >= 4) r.pacte = { allie: E.choix.pacte || null, choisiPar: 1, ouvert: J === 4, fini: J > 5, reussis: J > 5 && E.choix.pacte ? [["Kévin", E.choix.pacte]] : undefined };
    if (J >= 8) { const n = E.invasion === undefined ? 5 : E.invasion; r.invasion = { repousses: n, palier: 12, atteint: n >= 12, fini: J > 8, gagne: n >= 12 && E.cases.includes(8) }; }
    if (J >= 12) r.miroir = { classement: E.miroir ? [{ nom: "Kévin", score: E.miroir }] : [], mien: E.miroir || null, ouvert: J === 12, bonus: 2 };
    if (J >= 16) r.prophetie = { pari: E.choix.prophetie || null, ouvert: J === 16, resultat: null };
    if (J >= 20) r.double = { gagne: E.cases.includes(20) };
    r.gains = [].concat(r.invasion && r.invasion.gagne ? ["plaque.invasion27"] : [], r.double && r.double.gagne ? ["livree.double27"] : []);
    return r; };
  const etat = () => ({ ok: true, ouvert: true, aujourdhui: jour, maintenant: Date.now(), fige: false, cases: E.cases, mes: E.miroir ? { miroir: E.miroir } : {}, classements: E.miroir ? { miroir: [{ nom: "Kévin", score: E.miroir }] } : {},
    roi: [{ nom: "Kévin", pts: E.roi || 3, or: 0, argent: 1, bronze: 0, quatre: 0, jeux: 1 }] });
  return c => {
    if (c.action === "failles" && c.op === "case") { const okj = c.jour === J; if (okj && !E.cases.includes(J)) E.cases.push(J); return Object.assign({ accepte: okj }, etat()); }
    if (c.action === "failles" && c.jeu === "miroir" && c.op === "debut") { if (J !== 12) return { ok: false, erreur: "ferme", message: "Le Miroir ne s'ouvre que le 12 décembre." }; return { ok: true, debut: true, jeton: "M1", retard: 0 }; }
    if (c.action === "failles" && c.jeu === "miroir" && c.op === "score") { E.dernier = c; if (c.jeton !== "M1") return { ok: false, erreur: "jeton", message: "Pas de départ connu." }; E.miroir = c.score; E.roi = 5; return Object.assign({ message: "Record du Miroir enregistré.", garde: c.score }, etat(), { evts: evts() }); }
    if (c.action === "faillesEvt" && (c.op === "pacte" || c.op === "prophetie")) { const jj = c.op === "pacte" ? 4 : 16; if (J !== jj) return { ok: false, erreur: "ferme", message: "Fermé." };
      E.choix[c.op] = c.op === "pacte" ? c.allie : c.pilote; return Object.assign({ message: "C'est noté." }, evts()); }
    if (c.action === "faillesEvt") return evts();
    return etat();
  };
}

(async () => {
  const b = await chromium.launch();
  /* ---------- 1. aperçu admin ---------- */
  for (const sombre of [false, true]) { const th = sombre ? "sombre" : "clair";
    const { ctx, p, err, req } = await page(b, { quand: "2026-12-09T20:00:00", session: { role: "admin", nom: "Théo" }, admin: true, sombre });
    await charger(p); await p.evaluate(() => apercuFailles()); await p.waitForSelector(".fa-ov .fa-grille");
    const n0 = req.length;
    { const r = await texte(p, ".fa-roi"); ok(/Bonus des événements/.test(r), th + " · le Roi des Failles annonce les bonus des événements", r); }
    for (const n of [4, 8, 12, 16, 20]) {
      await p.evaluate(n => { FAE_APRES = false; document.querySelector('.fa-c[data-fa="' + n + '"]').click(); }, n); await p.waitForTimeout(250);
      const t = await texte(p, ".fae-case");
      ok(new RegExp(EVTS[n].replace("'", "."), "i").test(t) && /Événement cosmique · /i.test(t) && /Aperçu admin/.test(t), th + " · aperçu : la case ⚡ du " + n + " ouvre « " + EVTS[n] + " »", t.slice(0, 120));
      if (n === 4) { await p.evaluate(() => document.querySelector("[data-fae-allie]").click()); await p.waitForTimeout(150);
        ok(/Ton allié : /.test(await texte(p, ".fae-case")) && /Aperçu/.test(await toastTxt(p)), th + " · Pacte : choisir un allié l'affiche, « rien n'est envoyé »"); }
      if (n === 16) { await p.evaluate(() => document.querySelectorAll("[data-fae-pari]")[1].click()); await p.waitForTimeout(150); ok(/Ta prophétie : /.test(await texte(p, ".fae-case")), th + " · Prophétie : le pari s'affiche"); }
      if (n === 12) { const m = await p.evaluate(async () => { const z = document.querySelector(".fae-case"); z.querySelector('[data-faj="go"]').click(); await new Promise(r => setTimeout(r, 500));
          const G = z.jeu.etat(), cv = z.querySelector("canvas"), r = cv.getBoundingClientRect();
          cv.dispatchEvent(new PointerEvent("pointerdown", { clientX: r.left + r.width * .9, clientY: r.top + r.height * .5, pointerId: 1, bubbles: true }));
          const c = G.s.c; const appels = []; const faux = new Proxy({}, { get: (o, k) => typeof CanvasRenderingContext2D.prototype[k] === "function" ? (...a) => { appels.push(k + "(" + a.slice(0, 2).join(",") + ")"); } : undefined, set: () => true });
          try { FA_DEFS.miroir.dessin(G, faux, 0); } catch (e) { }
          return { enJeu: G.enJeu, c, debut: appels.slice(0, 3) }; });
        ok(m.enJeu && m.c > 260 && m.debut.join() === "save(),translate(320,0),scale(-1,1)", th + " · Miroir : la partie part ; le dessin est retourné (scale −1) et le doigt NE l'est PAS (doigt à droite → surfeur à droite du jeu = à gauche à l'écran)", m);
        await p.waitForTimeout(800); await capt(p, "apercu-12-miroir-jeu-" + th);
        await p.evaluate(() => { const G = document.querySelector(".fae-case").jeu.etat(); G.perdre && G.perdre(true); G.finir && G.finir(); }); await p.waitForTimeout(300); }
      ok(!(await deborde(p)).length, th + " · " + EVTS[n] + " : rien ne déborde à 390 px", await deborde(p));
      await capt(p, "apercu-" + n + "-jour-" + th);
      await p.evaluate(() => document.querySelector('[data-fae-ap="1"]').click()); await p.waitForTimeout(200);
      const t2 = await texte(p, ".fae-case");
      const attendu = { 4: /Pacte réussi/, 8: /Invasion repoussée/, 12: /refermé/, 16: /Vu juste|Pas cette fois/, 20: /Ton double 2027/ }[n];
      ok(attendu.test(t2), th + " · aperçu « après » du " + n + " : " + attendu, t2.slice(0, 160));
      await capt(p, "apercu-" + n + "-apres-" + th);
      await p.evaluate(() => document.querySelector(".fae-case .fa-retour").click()); await p.waitForTimeout(150);
      ok(!(await p.$(".fae-case")) && await p.evaluate(() => document.querySelector(".fa-ov").style.visibility === ""), th + " · « ← Les failles » referme et rend le calendrier");
    }
    ok(!req.slice(n0).some(c => c.action === "failles" || c.action === "faillesEvt"), th + " · aperçu : rien n'est envoyé au serveur (ni « failles », ni « faillesEvt »)", req.slice(n0).map(c => c.action));
    ok(await p.evaluate(() => !localStorage.getItem("versus.faGains") && !debloques(moiVrai() || "Théo").has("livree.double27")), th + " · aperçu : aucun objet d'écurie donné");
    if (!sombre) { await p.evaluate(() => document.querySelector(".fa-ov").scrollTo(0, 420)); await p.waitForTimeout(200); await capt(p, "apercu-calendrier-" + th); }
    ok(!err.length, th + " · aperçu : 0 erreur JS", err); await ctx.close();
  }

  /* ---------- 2. un joueur ne voit rien : verrou REFERMÉ par le test le 4/12/2027 ; 🗓️ verrou OUVERT à tous (le fichier tel quel, Théo 12/12/2026) mais AVANT LA DATE (12/12/2026, 30/11/2027) ---------- */
  for (const [quand, faFerme] of [["2027-12-04T12:00:00", true], ["2026-12-12T12:00:00", false], ["2027-11-30T22:30:00", false]]) { const tag = "joueur, " + quand.slice(0, 10) + (faFerme ? " (FA_JOUEURS refermé)" : " (verrou ouvert, avant la date)");
    const { ctx, p, err, req, fichiers } = await page(b, { quand, faFerme, session: { role: "perso", nom: "Kévin" } });
    await p.waitForTimeout(800);
    ok(!fichiers.some(u => /30-failles-evts/.test(u)) && !req.some(c => c.action === "faillesEvt"), tag + " : le fichier des événements n'est pas chargé, aucune requête « faillesEvt »", fichiers);
    ok(await p.evaluate(f => FA_JOUEURS === !f && typeof faEvtOuvrir !== "function" && !document.querySelector("[data-fpe]"), faFerme), tag + " : les événements n'existent pas dans sa page, pas de carte des Failles");
    ok(await p.evaluate(() => !debloques("Kévin").has("livree.double27") && !objetPropose("livree", "double27", "Kévin") && !objetPropose("plaque", "invasion27", "Kévin")), tag + " : la livrée et la plaque des Failles ne sont ni à lui ni visibles dans son écurie");
    ok(!err.length, tag + " : 0 erreur JS", err); await ctx.close(); }

  /* ---------- 3. le vrai chemin, événement par événement ---------- */
  const vrai = async (quand, E, o) => { const jour = +quand.slice(0, 10).replace(/-/g, "");
    const r = await page(b, Object.assign({ quand, session: { role: "perso", nom: "Kévin" }, serveur: fauxServeur(jour, E) }, o || {}));
    await charger(r.p); await r.p.evaluate(() => { FA_JOUEURS = true; ouvrirFailles(); }); await r.p.waitForSelector(".fa-ov .fa-grille"); await r.p.waitForTimeout(500); return r; };
  const ouvrir = async (p, n) => { await p.evaluate(n => document.querySelector('.fa-c[data-fa="' + n + '"]').click(), n); await p.waitForTimeout(3000); };
  const etatCase = (p, n) => p.evaluate(n => { const c = document.querySelector('.fa-c[data-fa="' + n + '"]'); return c ? ["jour", "ouv", "ferme", "rate"].find(k => c.classList.contains(k)) : ""; }, n);
  // la veille et le jour même, pour chaque événement
  for (const n of [4, 8, 12, 16, 20]) {
    { const { ctx, p, err, req } = await vrai("2027-12-" + String(n - 1).padStart(2, "0") + "T12:00:00", {});
      const e = await etatCase(p, n); await p.evaluate(n => document.querySelector('.fa-c[data-fa="' + n + '"]').click(), n); await p.waitForTimeout(300);
      ok(e === "ferme" && !(await p.$(".fae-case")) && /Patience/.test(await toastTxt(p)) && !req.some(c => c.op === "case" && c.jour === n), "la veille (" + (n - 1) + "/12) : la case ⚡ du " + n + " est fermée (« Patience »), rien n'est envoyé", e);
      ok(!err.length, "veille du " + n + " : 0 erreur JS", err); await ctx.close(); }
  }
  for (const sombre of [false, true]) { const th = sombre ? "sombre" : "clair";
    // 🤝 le 4 : le Pacte
    { const E = {}; const { ctx, p, err, req } = await vrai("2027-12-04T12:00:00", E, { sombre });
      ok(await etatCase(p, 4) === "jour", th + " · 4/12 : la case du Pacte brille (à ouvrir)");
      await ouvrir(p, 4);
      ok(req.some(c => c.action === "failles" && c.op === "case" && c.jour === 4) && req.some(c => c.action === "faillesEvt" && c.op === "etat"), th + " · 4/12 : ouvrir la note au serveur, puis l'état des événements est demandé");
      const chips = await p.evaluate(() => [...document.querySelectorAll("[data-fae-allie]")].map(x => x.dataset.faeAllie));
      ok(chips.length === 4 && !chips.includes("Kévin"), th + " · Pacte : les 4 autres pilotes au choix (pas soi-même)", chips);
      await p.evaluate(() => document.querySelector('[data-fae-allie="Clément"]').click()); await p.waitForTimeout(400);
      ok(req.some(c => c.action === "faillesEvt" && c.op === "pacte" && c.allie === "Clément") && /Ton allié : Clément/.test(await texte(p, ".fae-case")), th + " · Pacte : Clément choisi, envoyé au serveur, affiché");
      ok(!(await deborde(p)).length, th + " · Pacte : rien ne déborde"); await capt(p, "vrai-04-pacte-" + th);
      ok(!err.length, th + " · 4/12 : 0 erreur JS", err); await ctx.close();
      // le 6 : résultat du pacte (décidé par le serveur)
      const r6 = await vrai("2027-12-06T12:00:00", { cases: [4], choix: { pacte: "Clément" } }, { sombre, ouvertes: [4] });
      await ouvrir(r6.p, 4);
      const t = await texte(r6.p, ".fae-case");
      ok(/Pacte réussi avec Clément : \+1/.test(t) && !(await r6.p.$("[data-fae-allie]")), th + " · 6/12 : résultat du serveur « Pacte réussi avec Clément : +1 », plus de choix possible", t.slice(0, 200));
      await capt(r6.p, "vrai-06-pacte-resultat-" + th); ok(!r6.err.length, th + " · 6/12 : 0 erreur JS", r6.err); await r6.ctx.close(); }
    // 👾 le 8 : l'Invasion (palier atteint : la plaque arrive par le serveur)
    { const E = { invasion: 12 }; const { ctx, p, err } = await vrai("2027-12-08T20:00:00", E, { sombre });
      await ouvrir(p, 8);
      const t = await texte(p, ".fae-case");
      ok(/12 \/ 12 repoussés/.test(t) && /Invasion repoussée/.test(t), th + " · 8/12 : la jauge commune du serveur (12 / 12), invasion repoussée", t.slice(0, 200));
      ok(await p.evaluate(() => JSON.parse(localStorage.getItem("versus.faGains")).l.includes("plaque.invasion27") && debloques("Kévin").has("plaque.invasion27") && objetPropose("plaque", "invasion27", "Kévin") && !debloques("Clément").has("plaque.invasion27")),
        th + " · la plaque « Invasion 2027 » est dans l'écurie de Kévin (donnée par le serveur), pas chez les autres");
      await capt(p, "vrai-08-invasion-" + th); ok(!err.length, th + " · 8/12 : 0 erreur JS", err); await ctx.close(); }
    { const { ctx, p } = await vrai("2027-12-08T10:00:00", { invasion: 5 }, { sombre }); await ouvrir(p, 8);
      ok(/5 \/ 12/.test(await texte(p, ".fae-case")) && await p.evaluate(() => !debloques("Kévin").has("plaque.invasion27")), th + " · 8/12 au matin : 5 / 12, pas encore de plaque");
      await capt(p, "vrai-08-invasion-matin-" + th); await ctx.close(); }
    // 🪞 le 12 : le Miroir
    { const E = {}; const { ctx, p, err, req } = await vrai("2027-12-12T12:00:00", E, { sombre });
      await ouvrir(p, 12);
      await p.evaluate(() => document.querySelector('.fae-case [data-faj="go"]').click()); await p.waitForTimeout(800);
      ok(req.some(c => c.action === "failles" && c.op === "debut" && c.jeu === "miroir") && await p.evaluate(() => document.querySelector(".fae-case").jeu.etat().jeton) === "M1", th + " · Miroir : « Jouer » demande son jeton (jeu « miroir »)");
      await p.waitForTimeout(400); await capt(p, "vrai-12-miroir-jeu-" + th);
      await p.evaluate(() => { const G = document.querySelector(".fae-case").jeu.etat(); G.s.d = 14200; G.score = 1420; G.t = 62; G.perdre(true); }); await p.waitForTimeout(1500);
      const t = await texte(p, ".fae-case .fa-envoi");
      ok(E.dernier && E.dernier.jeu === "miroir" && E.dernier.jeton === "M1" && E.dernier.duree >= 60 && /Record envoyé/.test(t) && /Kévin/.test(await texte(p, ".fae-clas")), th + " · Miroir : record envoyé (jeton, durée), « ✅ Record envoyé », classement à part à jour", { d: E.dernier, t: t.slice(0, 200) });
      await capt(p, "vrai-12-miroir-fin-" + th); ok(!err.length, th + " · 12/12 : 0 erreur JS", err); await ctx.close(); }
    { const { ctx, p, req } = await vrai("2027-12-13T12:00:00", { cases: [12], miroir: 1420 }, { sombre, ouvertes: [12] }); await ouvrir(p, 12);
      ok(!(await p.$(".fae-case canvas")) && /refermé/.test(await texte(p, ".fae-case")) && /Kévin/.test(await texte(p, ".fae-clas")) && !req.some(c => c.op === "debut"), th + " · 13/12 : le Miroir est refermé (plus de jeu), son classement reste");
      await ctx.close(); }
    // 🔮 le 16 : la Prophétie
    { const E = {}; const { ctx, p, err, req } = await vrai("2027-12-16T12:00:00", E, { sombre });
      await ouvrir(p, 16);
      const chips = await p.evaluate(() => [...document.querySelectorAll("[data-fae-pari]")].map(x => x.dataset.faePari));
      await p.evaluate(() => document.querySelector('[data-fae-pari="Devlin"]').click()); await p.waitForTimeout(400);
      ok(chips.length === 5 && req.some(c => c.action === "faillesEvt" && c.op === "prophetie" && c.pilote === "Devlin") && /Ta prophétie : Devlin/.test(await texte(p, ".fae-case")), th + " · 16/12 : 5 pilotes au choix, pari sur Devlin envoyé au serveur et affiché", chips);
      await capt(p, "vrai-16-prophetie-" + th); ok(!err.length, th + " · 16/12 : 0 erreur JS", err); await ctx.close(); }
    { const { ctx, p } = await vrai("2027-12-17T12:00:00", { cases: [16], choix: { prophetie: "Devlin" } }, { sombre, ouvertes: [16] }); await ouvrir(p, 16);
      const t = await texte(p, ".fae-case"); ok(!(await p.$("[data-fae-pari]")) && /Ta prophétie : Devlin/.test(t) && /Résultat le 24/.test(t), th + " · 17/12 : pari verrouillé, résultat annoncé pour le 24", t.slice(0, 200));
      await ctx.close(); }
    // 👥 le 20 : Ton double
    { const E = {}; const { ctx, p, err } = await vrai("2027-12-20T12:00:00", E, { sombre });
      await ouvrir(p, 20);
      const t = await texte(p, ".fae-case");
      ok(/est à toi pour toujours/.test(t) && await p.evaluate(() => document.querySelectorAll(".fae-voit svg").length >= 2), th + " · 20/12 : ta voiture et son double, livrée gagnée (serveur)", t.slice(0, 200));
      ok(await p.evaluate(() => debloques("Kévin").has("livree.double27") && objetPropose("livree", "double27", "Kévin") && !objetPropose("livree", "double27", "Clément") && /^#[0-9a-f]{6}$/.test(couleurDouble("Kévin")) && couleurDouble("Kévin") !== couleurReelle(couleur("Kévin")).toLowerCase()),
        th + " · la livrée « Ton double 2027 » est dans l'écurie de Kévin seulement ; sa couleur est l'inverse de la sienne");
      await capt(p, "vrai-20-double-" + th); ok(!err.length, th + " · 20/12 : 0 erreur JS", err); await ctx.close(); }
  }
  // après le jour, case jamais ouverte : manquée, rien à rattraper
  { const { ctx, p, req } = await vrai("2027-12-21T12:00:00", {}, {});
    const e = await etatCase(p, 20); await p.evaluate(() => document.querySelector('.fa-c[data-fa="20"]').click()); await p.waitForTimeout(300);
    ok(e === "rate" && /manquée/.test(await toastTxt(p)) && !(await p.$(".fae-case")) && !req.some(c => c.op === "case"), "21/12 : la case du 20 jamais ouverte est manquée, rien à rattraper", e);
    await ctx.close(); }
  await b.close();
  console.log(ko ? "\n" + ko + " NON" : "\nTout est OUI"); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
