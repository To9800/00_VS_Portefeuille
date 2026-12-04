/* Test (02/12/2026, formule 2027 validée par Théo) · 🎯 LE PETIT JEU DE LA SEMAINE (js/17-semaine.js, serveur V129 Semaine.js) et les 3 petits jeux de janvier 2027.
   Fausses données uniquement (serveur Google intercepté : un faux serveur « semaine » ici, inventé). Serveur local ouvert :
   python3 -m http.server 8771 &  puis  node outils-tests/tsemaine.js   (PORT=… pour un autre port, CAPTURES=… pour le dossier des captures)
   Vérifie : dates d'ouverture et de fermeture (1-7, 8-14, 15-21, 22-fin, Paris, tolérance de 5 min) ; rien avant le 1/1/2027 ; le jeu fermé hors de sa
   semaine (aucun départ demandé) ; le même parcours pour tous (pilotes différents, graine propre à chaque petit jeu, autre que celle de Noël) ; 3 vies ;
   les essais ; les fantômes (le mien, celui du 1er ; un seul si je suis 1er ; la tempête suit le score) ; l'anti-triche côté appli (jeton de départ,
   durée, score hors limites ou impossible jamais envoyé, file sans réseau qui garde son jeton) ; l'aperçu admin qui n'envoie rien (et rien pour un joueur) ;
   la carte « 🎯 » du Podium ; 390 px en clair et en sombre ; mode repos et réglage 🔋 (un jeu n'est jamais mis au repos) ; fluidité ; 0 erreur JS ;
   l'Avent inchangé (aucune ligne de js/10-avent.js touchée par ce module).
   v21.73 (chasseur de failles) : « occupé » garde la partie et la renvoie ; le jeu attend son jeton (« ⏳ Départ… ») ; sans réseau au départ, un
   entraînement qui le dit ; départ refusé = pas de partie ; tracé à l'instant exact et de la bonne longueur ; mine d'Épice = une vie même pendant
   l'invincibilité ; maximum exact de la tempête (= le robot qui touche tout) ; plafond de l'Épice ≥ 1,5 × le joueur parfait ; la semaine 4 visible
   jusqu'au 7 du mois suivant ; deux doigts (on suit celui qui reste) ; une partie gardée qui ne compte pas laisse un mot sur la carte.
   v21.73 (relecture) : un téléphone dont la date est avancée ne montre rien : l'horloge part de l'écart connu (AVENT_DECAL) et la carte attend que
   le serveur ait confirmé l'heure (dans la session, ou une fois déjà, gardé sur l'appareil) ; idem pour la carte du mini-jeu du mois. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "semaine");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], MOI = "Clément", JOUEUR = { role: "perso", nom: MOI }, ADMIN = { role: "admin" };
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 125, genere: "2027-01-09T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const paris = t => Date.parse(t.replace(" ", "T") + ":00+01:00");   // heure de Paris en hiver
const PARIS = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }), jour = ms => +PARIS.format(new Date(ms)).replace(/-/g, "");
const SEMS = [[2, "glissade", 20270108, 20270114], [3, "tempete", 20270115, 20270121], [4, "epice", 20270122, 20270131]];
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", coder = l => l.map(v => B64[v >> 6] + B64[v & 63]).join("");
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko.push(m); };

/** le faux serveur « semaine » (inventé, mêmes règles de dates que Semaine.js) */
function faux(now) {
  const S = { now, req: [], scores: {}, essais: {}, fant: {}, panne: false, jeton: 0, parties: [], lent: 0, panneDebut: false, refusDebut: false, refusPartie: false, occupe: 0 };
  S.etat = () => { const j = jour(S.now), jt = jour(S.now - 5 * 60000); if (j < 20270101) return { ok: true, ouvert: false, maintenant: S.now };
    return { ok: true, ouvert: true, maintenant: S.now, aujourdhui: j, mois: 202701, semaines: SEMS.map(([s, jeu, d, f]) => { const et = j < d ? "avenir" : jt > f ? "fini" : "ouvert", o = { s, cle: "202701-" + s, jeu, debut: d, fin: f, etat: et };
      if (et !== "avenir") { o.classement = (S.scores[o.cle] || []).slice().sort((a, b) => b.score - a.score); o.mesEssais = S.essais[o.cle] || 0; } return o; }) }; };
  S.rep = c => {
    if (c.op === "debut") { const w = S.etat().semaines && S.etat().semaines.find(x => x.jeu === c.jeu && x.etat === "ouvert"); return w ? { ok: true, debut: true, jeton: "jt" + (++S.jeton), cle: w.cle, jeu: c.jeu } : { ok: false, erreur: "ferme", message: "Le petit jeu de la semaine n'est pas ouvert en ce moment." }; }
    if (c.op === "partie") { S.parties.push(c); const w = S.etat().semaines.find(x => x.jeu === c.jeu), l = S.scores[w.cle] = S.scores[w.cle] || [], m = l.find(x => x.nom === MOI);
      S.essais[w.cle] = (S.essais[w.cle] || 0) + 1; const rec = !m || c.score > m.score; if (!m) l.push({ nom: MOI, score: c.score, essais: 1 }); else { m.essais++; if (rec) m.score = c.score; }
      return Object.assign(S.etat(), { message: rec ? "Nouveau record de la semaine !" : "Ton record de la semaine reste " + m.score + ".", record: rec }); }
    const e = S.etat(); if (c.fantome) { const w = e.semaines.find(x => x.cle === c.fantome), p = w && w.classement && w.classement[0]; e.fantome = null; e.moi = !!p && p.nom === MOI; if (p && !e.moi && S.fant[c.fantome]) e.fantome = { nom: p.nom, score: p.score, t: S.fant[c.fantome] }; }
    return e; };
  return S;
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  const S = faux(paris(o.serveur || o.quand)), tel = paris(o.quand);   // o.serveur : l'heure du serveur quand le téléphone a une autre date
  if (o.installer) await p.clock.install({ time: new Date(tel) }); else await p.clock.setFixedTime(new Date(tel));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "semaine") { S.req.push(c); if (S.panne && c.op === "partie") return r.abort(); if (S.panneEtat && c.op === "etat") return r.abort();
      if (S.lentEtat && c.op === "etat") { const n = S.lentEtat; return new Promise(z => setTimeout(z, n)).then(() => r.fulfill({ contentType: "application/json", body: JSON.stringify(S.rep(c)) })); } if (S.panneDebut && c.op === "debut") return r.abort();
      const J = o => r.fulfill({ contentType: "application/json", body: JSON.stringify(o) });
      if (c.op === "debut" && S.refusDebut) return J({ ok: false, erreur: "refus", message: "Pilote inconnu." });
      if (c.op === "partie" && S.occupe > 0) { S.occupe--; return J({ ok: false, erreur: "occupe", message: "Le fichier est occupé, réessaie dans un instant." }); }
      if (c.op === "partie" && S.refusPartie) return J({ ok: false, erreur: "saisie", message: "Le tracé de la partie manque ou ne correspond pas à sa durée : partie refusée." });
      if (c.op === "debut" && S.lent) return new Promise(z => setTimeout(z, S.lent)).then(() => J(S.rep(c)));
      return J(S.rep(c)); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false } : c.action === "avent" ? { ok: true, ouvert: false, repart: 1 } : donnees(o.session || JOUEUR)) }); });
  await p.addInitScript(([adminOn, anim, ls]) => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); } localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712");
    if (anim) localStorage.setItem("versus.anim", anim); if (adminOn) sessionStorage.setItem("versus.adminOn", "1"); Object.keys(ls).forEach(k => localStorage.setItem(k, ls[k])); }, [!!o.adminOn, o.anim || "", o.ls || {}]);
  if (o.panneEtat) S.panneEtat = true; if (o.lentEtat) S.lentEtat = o.lentEtat;
  await require("./avant-ouverture.js")(p); await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  if (o.installer) await p.clock.runFor(3000); else await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()));
  // l'heure confirmée par le serveur (comme à l'ouverture, par la grande question) : sans elle, la carte ne s'affiche pas (section 9) ; requête non comptée
  if (!o.brut && S.now >= paris("2027-01-01 00:00")) { await p.evaluate(async () => { await chargerSemaine(0); SEM_SRV_T = 0; }); if (o.installer) await p.clock.runFor(600); else await p.waitForTimeout(400); S.req.length = 0; }
  return { ctx, p, err, S };
}
const podium = async p => { await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()); try { ETAT.podium = "gp"; GP_ETAPE = null; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(900); };
const carte = p => p.evaluate(() => { const el = document.querySelector(".sem-bloc"); if (!el) return null; return { lignes: [...el.querySelectorAll(".sem-l li")].map(li => ({ cl: li.className, t: li.innerText.replace(/\s+/g, " "), jouer: !!li.querySelector("[data-sem-jouer]") })), vis: el.getBoundingClientRect().height > 0 }; });
/** une partie pilotée dans la fenêtre ouverte : t secondes, le pilote qui évite / attrape ; vies remises tant qu'on ne veut pas finir */
const jouer = (p, t, finir, ph) => p.evaluate(([t, finir, ph]) => { const ov = document.querySelector(".sem-ov"), h = ov.jeu, G = h.etat(), J = h.J, id = Object.keys(SEM_DEFS).find(k => SEM_DEFS[k] === h.B);
  for (let k = 0; G.t < t && !G.fin; k++) { const x = 160 + 110 * Math.sin(G.t / 2 + (ph || 0));
    if (id === "tempete") { const f = G.s.f.filter(z => z.y > 0).sort((a, b) => b.y - a.y)[0]; if (f && k % 12 === 0) J.toucher(G, f.x, f.y, "down"); } else J.toucher(G, x, 300, "move");
    const tp = G.t, vp = G.semTrace ? h.B.fantX(G) : 0; avPas(J, G, 1 / 60); if (G.semTrace && !G.fin) semTracer(h.B, G, tp, vp); if (!finir) { G.vies = 3; G.inv = 0; } }
  if (finir) { G.vies = 1; G.inv = 0; avPerdre(G); } return { t: G.t, fin: G.fin, n: G.semTrace ? G.semTrace.length : -1, score: G.score }; }, [t, finir, ph || 0]);

(async () => {
  const b = await chromium.launch();
  // ---------------- 0 · l'Avent n'est pas touché ----------------
  { const src = fs.readFileSync(path.join(__dirname, "..", "js", "17-semaine.js"), "utf8");
    ok(!/JEUX_AVENT\s*\[[^\]]+\]\s*\.\s*\w+\s*=|JEUX_AVENT\.\w+\s*=|(^|[^.\w])AVENT\s*=|versus\.avent/.test(src), "le module ne modifie ni JEUX_AVENT, ni AVENT, ni la mémoire de l'Avent (versus.avent*) : il réutilise les mécaniques par référence"); }

  // ---------------- 1 · avant le 1/1/2027 : rien (joueur) ; l'aperçu admin, lui, n'envoie rien ----------------
  { const { ctx, p, err, S } = await page(b, { quand: "2026-12-31 23:50" });
    await podium(p);
    const r = await p.evaluate(() => ({ bloc: !!document.querySelector(".sem-bloc"), vis: semVisible(), ov: (apercuSemaine(), !!document.querySelector(".sem-ov")), ov2: !!ouvrirSemaine("202701-2") }));
    ok(!r.bloc && !r.vis && !r.ov && !r.ov2 && !S.req.length, "le 31/12/2026 à 23 h 50 (joueur) : aucune carte, aucun petit jeu, même en forçant ; rien demandé au serveur", r);
    ok(!err.length, "avant le 1/1 : 0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err, S } = await page(b, { quand: "2026-12-10 12:00", session: ADMIN, adminOn: true });
    await p.evaluate(() => { ouvrirReglages("regl-adm"); const d = document.getElementById("adm-apercus"); if (d) d.open = true; }); await p.waitForTimeout(300);
    const tuile = await p.evaluate(() => { const t = document.querySelector("[data-basem]"); return t ? t.innerText.replace(/\s+/g, " ") : null; });
    ok(!!tuile && /petits jeux de 2027/i.test(tuile), "🛠️ Admin › Aperçus : la tuile « 🎯 Les 36 petits jeux de 2027 » est là (" + tuile + ")");
    await p.click("[data-basem]"); await p.waitForTimeout(400);
    const a = await p.evaluate(() => { const ov = document.querySelector(".sem-ov"); return ov ? { tabs: [...ov.querySelectorAll(".sem-tabs [data-sem-tab]")].map(x => x.innerText), clas: ov.querySelector(".sem-clas").innerText, h3: ov.querySelector("h3").innerText } : null; });
    ok(a && a.tabs.length === 3 && /Pilote A/.test(a.clas) && /GLISSADE/i.test(a.h3), "l'aperçu s'ouvre sur la glissade, avec les 3 onglets et un classement INVENTÉ (Pilote A…)", a);
    const caps = [];
    for (const [cle, nom] of [["202701-2", "glissade"], ["202701-3", "tempete"], ["202701-4", "epice"]]) {
      await p.evaluate(c => { const t = document.querySelector('[data-sem-tab="' + c + '"]'); if (t) t.click(); }, cle); await p.waitForTimeout(200);
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(100);
      const g = await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return { f: (G.fants || []).map(f => f.nom), vies: G.vies }; });
      await jouer(p, 2.5, false, 1.3); await p.waitForTimeout(120);
      await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/apercu-" + nom + ".png" }); caps.push(nom);
      await jouer(p, 4, true); await p.waitForTimeout(300);
      const fin = await p.evaluate(() => document.querySelector(".sem-ov .sem-envoi") && document.querySelector(".sem-ov .sem-envoi").innerText);
      ok(g.vies === 3 && g.f.join() === "Pilote A" && /Aperçu : rien n'est envoyé/.test(fin || ""), "aperçu · " + nom + " : 3 vies, un fantôme inventé (Pilote A), « rien n'est envoyé ni gardé » en fin de partie", { g, fin });
    }
    const loc = await p.evaluate(() => ({ r: localStorage.getItem("versus.semRecords"), f: localStorage.getItem("versus.semFantomes"), q: localStorage.getItem("versus.semFile") }));
    ok(!S.req.length && !loc.r && !loc.f && !loc.q, "aperçu admin : AUCUNE requête « semaine » envoyée, rien gardé sur l'appareil (" + S.req.length + " requête)", loc);
    await p.keyboard.press("Escape").catch(() => { }); await p.evaluate(() => history.back()); await p.waitForTimeout(400);
    ok(!(await p.evaluate(() => !!document.querySelector(".sem-ov"))), "le bouton retour du téléphone ferme le petit jeu");
    ok(!err.length, "aperçu admin : 0 erreur JS", err); await ctx.close(); }

  // ---------------- 2 · dates d'ouverture et de fermeture (fonctions de l'appli, heure de Paris) ----------------
  { const { ctx, p, err } = await page(b, { quand: "2027-01-05 10:00" });
    const d = await p.evaluate(P => { const at = t => semEtatDe(semDeCle(t[0]), P[t[1]]);
      return { s2: at(["202701-2", "a"]), s2b: at(["202701-2", "b"]), s2c: at(["202701-2", "c"]), s2d: at(["202701-2", "d"]), s2e: at(["202701-2", "e"]), s4a: at(["202701-4", "f"]), s4b: at(["202701-4", "g"]), s4c: at(["202701-4", "h"]),
        jours: [2, 3, 4].map(s => { const S = semDe(202701, s); return [S.debut, S.fin, S.jeu]; }), fev: semDe(202702, 4).fin }; },
      { a: paris("2027-01-07 23:59"), b: paris("2027-01-08 00:00"), c: paris("2027-01-14 23:59"), d: paris("2027-01-15 00:04"), e: paris("2027-01-15 00:06"), f: paris("2027-01-21 23:00"), g: paris("2027-01-31 23:59"), h: paris("2027-02-01 00:06") });
    ok(JSON.stringify(d.jours) === JSON.stringify([[20270108, 20270114, "glissade"], [20270115, 20270121, "tempete"], [20270122, 20270131, "epice"]]) && d.fev === 20270228, "semaines de janvier : glissade 8-14, tempête 15-21, Épice 22-31 (et la semaine 4 de février finit le 28)", d.jours);
    ok(d.s2 === "avenir" && d.s2b === "ouvert" && d.s2c === "ouvert" && d.s2d === "ouvert" && d.s2e === "fini", "glissade : à venir le 7 à 23 h 59, ouverte le 8 à 0 h, encore le 14 à 23 h 59 et le 15 à 0 h 04 (tolérance), finie à 0 h 06", d);
    ok(d.s4a === "avenir" && d.s4b === "ouvert" && d.s4c === "fini", "Épice : à venir le 21, ouverte le 31 à 23 h 59, finie le 1er février à 0 h 06", d);
    const jj = await p.evaluate(ms => { const d0 = SEM_DECAL; SEM_HEURE = true; SEM_DECAL = ms - Date.now(); const r = { g: semJouable("202701-2"), t: semJouable("202701-3"), eg: semEtatDe(semDeCle("202701-2")) }; SEM_DECAL = d0; return r; }, paris("2027-01-15 00:03"));
    ok(jj.eg === "ouvert" && !jj.g && jj.t, "le 15 à 0 h 03 : la glissade reçoit encore les parties déjà parties (tolérance), mais aucune NOUVELLE partie ne démarre ; la tempête, oui", jj);
    await podium(p);
    const c = await carte(p);
    ok(c && c.vis && c.lignes.length === 3 && c.lignes.every(l => /sem-avenir/.test(l.cl) && !l.jouer) && /ouvre le vendredi 8 janvier/.test(c.lignes[0].t), "le 5 janvier : la carte « 🎯 » annonce les 3 petits jeux, la semaine à venir dit son jour d'ouverture (« ouvre le vendredi 8 janvier »)", c);
    await p.evaluate(() => ouvrirSemaine("202701-2")); await p.waitForTimeout(300);
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(200);
    const f = await p.evaluate(() => ({ m: (document.querySelector(".sem-ov .avj-pause") || {}).innerText, en: document.querySelector(".sem-ov").jeu.etat().enJeu }));
    ok(/ouvre le vendredi 8 janvier/.test(f.m || "") && !f.en, "jeu pas encore ouvert : « Jouer » ne démarre rien (" + f.m + ")", f);
    ok(!err.length, "le 5 janvier : 0 erreur JS", err); await ctx.close(); }

  // ---------------- 3 · la semaine de la glissade : carte, partie, jeton, envoi, essais, fantômes, anti-triche ----------------
  { const { ctx, p, err, S } = await page(b, { quand: "2027-01-09 19:00" });
    S.scores["202701-2"] = [{ nom: "Kévin", score: 3000, essais: 7 }, { nom: "Devlin", score: 900, essais: 2 }]; S.fant["202701-2"] = coder(Array.from({ length: 1800 }, (_, i) => Math.round(160 + 90 * Math.sin(i / 11))));
    await podium(p); await p.waitForTimeout(600);
    let c = await carte(p);
    ok(c && /sem-ouvert/.test(c.lignes[0].cl) && c.lignes[0].jouer && /du ven\. 8 janv\. au jeu\. 14 janv\./.test(c.lignes[0].t) && /sem-avenir/.test(c.lignes[1].cl), "le 9 janvier : la glissade est ouverte (▶ Jouer, du ven. 8 au jeu. 14 janv.), la tempête à venir", c && c.lignes.map(l => l.t));
    await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/carte-semaine-clair.png" });
    await p.click("[data-sem-jouer='202701-2']"); await p.waitForTimeout(700);
    const leg = await p.evaluate(() => { const z = document.querySelector(".sem-ov .avj-fant"); return z ? { t: z.querySelector(".avj-fant-q").textContent, h: z.hidden } : null; });
    ok(leg && !leg.h && leg.t === "👑 Kévin (1er)", "avant la 1re partie : le fantôme du 1er vient du serveur (« 👑 Kévin (1er) »)", leg);
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
    const deb = S.req.filter(c => c.op === "debut");
    ok(deb.length === 1 && deb[0].jeu === "glissade", "« Jouer » demande un jeton de départ au serveur (op debut, glissade)", deb);
    const g1 = await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return { vies: G.vies, f: (G.fants || []).map(f => ({ moi: !!f.moi, or: !!f.or, nom: f.nom || "" })) }; });
    ok(g1.vies === 3 && g1.f.length === 1 && g1.f[0].or && g1.f[0].nom === "Kévin", "1re partie : 3 vies, un seul fantôme (le 1er, doré)", g1);
    // 3 vies à la glissade : un choc coûte une vie (la luge de Noël finissait au premier choc)
    const choc = await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); G.s.o = [{ x: G.s.x, y: 104, r: 18, roc: true, t0: G.t }]; G.s.c = G.s.x; G.finir(); const a = { vies: G.vies, fin: G.fin }; G.finir(); return { a, b: { vies: G.vies, fin: G.fin } }; });
    ok(choc.a.vies === 2 && !choc.a.fin && choc.b.vies === 2, "glissade : un choc = une vie de moins (puis 1 s d'invincibilité), la partie continue", choc);
    const rt = await p.evaluate(() => { const z = document.createElement("div"), out = {};
      for (const [id, cle] of [["tempete", "202701-3"], ["epice", "202701-4"]]) { const h = jeuSemaine(z, id, { cle, apercu: true }); h.stop(); h.demarrer(); const G = h.etat(); G.son = () => { };
        G.inv = .8; const a = G.perdre(true), v1 = G.vies; G.t += .05; const b = G.perdre(true), v2 = G.vies; G.t += .3; G.inv = .5; const c = G.perdre(), v3 = G.vies; out[id] = [a, v1, b, v2, c, v3]; } return out; });
    const ram = await p.evaluate(() => new Promise(res => { const ov = document.querySelector(".sem-ov"), G = ov.jeu.etat(), t0 = G.t, v0 = G.vies, kk = setInterval(() => { G.vies = 3; G.inv = 0; }, 10); const fin = performance.now() + 300; while (performance.now() < fin) { }   // une image bloquée 0,3 s
      requestAnimationFrame(() => requestAnimationFrame(() => { const t1 = G.t, f2 = performance.now() + 700; while (performance.now() < f2) { }   // puis une de 0,7 s
        requestAnimationFrame(() => requestAnimationFrame(() => { clearInterval(kk); res({ rattrape: t1 - t0, apres: G.t - t1, vies: G.vies, v0 }); })); })); }));
    ok(ram.rattrape >= .28 && ram.apres < .2, "appareil qui rame (v21.67) : une image de 0,3 s est rattrapée en petits pas (" + ram.rattrape.toFixed(2) + " s de jeu), une de 0,7 s met en pause (" + ram.apres.toFixed(2) + " s)", ram);
    ok(JSON.stringify(rt.tempete) === "[true,2,false,2,false,2]", "règle des ratés (v21.66-67) · tempête : une rafale ratée coûte une vie même pendant l'invincibilité, deux dans le même instant n'en coûtent qu'une", rt);
    ok(JSON.stringify(rt.epice) === "[true,2,false,2,true,1]", "✨ Épice (v21.73, chasseur de failles) : un sac raté coûte une vie même pendant l'invincibilité, et une MINE attrapée aussi (avant : gratuite pendant 1 s)", rt);
    const mine = await p.evaluate(() => { const z = document.createElement("div"), h = jeuSemaine(z, "epice", { cle: "202701-4", apercu: true }); h.stop(); h.demarrer(); const G = h.etat(); G.son = () => { };
      G.t = 5; avPerdre(G, true); const v0 = G.vies, inv0 = G.inv; G.s.l = [{ x: 160, y: 340, v: 200, ch: true, ts: 4 }]; G.s.hx = 160; G.s.c = 160; G.s.p = 99; avPas(h.J, G, .05);
      const noel = (() => { const G2 = { W: 320, H: 400, t: 5, horloge: 0, score: 0, fin: false, enJeu: true, s: {}, vies: 3, inv: 0, rouge: 0, rp: avParcours("x"), son: () => { } }; G2.perdre = rt => avPerdre(G2, rt); G2.finir = () => { };
        JEUX_AVENT.cadeaux.init(G2); avPerdre(G2, true); G2.s.l = [{ x: 160, y: 340, v: 200, ch: true, ts: 4 }]; G2.s.hx = 160; G2.s.c = 160; G2.s.p = 99; const a = G2.vies; avPas(JEUX_AVENT.cadeaux, G2, .05); return [a, G2.vies]; })();
      return { inv0, v0, apres: G.vies, noel }; });
    ok(mine.inv0 > 0 && mine.apres === mine.v0 - 1 && mine.noel[0] === mine.noel[1], "Épice, le cas du chasseur : une mine attrapée pendant l'invincibilité coûte une vie (" + mine.v0 + " → " + mine.apres + ") ; les cadeaux de Noël, eux, ne changent pas", mine);
    await jouer(p, 30, false, 0.4);
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/glissade-clair.png" });
    const r1 = await jouer(p, 30, true); await p.waitForTimeout(800);
    const part = S.req.filter(c => c.op === "partie");
    ok(r1.fin && part.length === 1 && part[0].jeton === "jt1" && part[0].jeu === "glissade" && Number.isInteger(part[0].score) && Math.abs(part[0].duree - r1.t) < .02 && typeof part[0].trace === "string" && part[0].trace.length === 2 * r1.n && Math.abs(r1.n - Math.min(1800, part[0].duree * 10)) <= 2 && /^[A-Za-z0-9_-]+$/.test(part[0].trace),
      "fin de partie : elle part avec SON jeton, un score entier, sa durée de jeu (" + (part[0] && part[0].duree) + " s) et son tracé (" + r1.n + " positions = durée × 10, à 2 près, comme l'exige le serveur)", part.map(x => Object.assign({}, x, { trace: (x.trace || "").length })));
    const apres = await p.evaluate(() => ({ env: document.querySelector(".sem-ov .sem-envoi").innerText, clas: document.querySelector(".sem-ov .sem-clas").innerText.replace(/\s+/g, " "), rec: semRecords()["202701-2"], F: !!semLire("versus.semFantomes")["202701-2"] }));
    ok(/Nouveau record/.test(apres.env) && /Clément/.test(apres.clas) && apres.rec === part[0].score && apres.F, "réponse du serveur : « Nouveau record », le classement se met à jour, record et fantôme gardés sur l'appareil", apres);
    ok(/1 essai/.test(apres.clas) && /7 essais/.test(apres.clas), "essais : à côté de chaque score (Kévin 7 essais, moi 1 essai)", apres.clas);
    // partie suivante : mon fantôme + celui du 1er
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
    const g2 = await p.evaluate(() => (document.querySelector(".sem-ov").jeu.etat().fants || []).map(f => ({ moi: !!f.moi, or: !!f.or, nom: f.nom || "", n: f.tr.length })));
    ok(g2.length === 2 && g2[0].moi && g2[0].n === r1.n && g2[1].or && g2[1].nom === "Kévin", "partie suivante : mon fantôme (mon record) et celui du 1er", g2);
    // anti-triche côté appli : un score impossible n'est jamais envoyé
    const n0 = S.req.filter(c => c.op === "partie").length;
    await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); G.t = 5; G.score = 50000; G.vies = 1; G.inv = 0; avPerdre(G); }); await p.waitForTimeout(500);
    const t1 = await p.evaluate(() => ({ m: document.querySelector(".sem-ov .avj-voile").innerText, rec: semRecords()["202701-2"] }));
    ok(S.req.filter(c => c.op === "partie").length === n0 && /hors des limites/.test(t1.m) && t1.rec !== 50000, "anti-triche : 50 000 m en 5 s (impossible) n'est ni envoyé ni gardé", t1);
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(200);
    await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); G.t = 9000; G.score = 250000; G.vies = 1; G.inv = 0; avPerdre(G); }); await p.waitForTimeout(500);
    ok(S.req.filter(c => c.op === "partie").length === n0, "anti-triche : au-dessus du plafond (250 000) : jamais envoyé");
    // sans réseau à l'arrivée : la partie attend avec SON jeton, puis repart
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300); S.panne = true;
    await jouer(p, 12, true); await p.waitForTimeout(1200);
    const q = await p.evaluate(() => ({ f: semFile(), m: document.querySelector(".sem-ov .sem-envoi").innerText }));
    ok(q.f.length === 1 && /^jt\d+$/.test(q.f[0].jeton) && /attente/.test(q.m), "réseau coupé à l'arrivée : la partie attend sur l'appareil, avec son jeton (" + (q.f[0] && q.f[0].jeton) + ")", q);
    S.panne = false; await p.evaluate(() => envoyerFileSemaine()); await p.waitForTimeout(800);
    const q2 = await p.evaluate(() => semFile().length), dern = S.req.filter(c => c.op === "partie").pop();
    ok(q2 === 0 && dern.jeton === q.f[0].jeton, "le réseau revient : la partie repart avec son jeton d'origine, la file se vide", { q2, j: dern.jeton });
    // v21.73 · serveur « occupé » à l'arrivée : la partie est gardée et repart toute seule (avant : perdue)
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300); S.occupe = 1;
    await jouer(p, 12, true); await p.waitForTimeout(800);
    const oc = await p.evaluate(() => ({ f: semFile().map(x => x.jeton), m: document.querySelector(".sem-ov .sem-envoi").innerText }));
    await p.waitForTimeout(6500);
    const oc2 = await p.evaluate(() => semFile().length), dern2 = S.req.filter(c => c.op === "partie").slice(-2);
    ok(oc.f.length === 1 && /occupé/.test(oc.m) && oc2 === 0 && dern2.length === 2 && dern2[0].jeton === dern2[1].jeton && dern2[1].jeton === oc.f[0], "serveur occupé à l'arrivée : « " + oc.m + " », la partie attend avec son jeton puis repart toute seule (5 s) et compte", { oc, oc2 });
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300); S.occupe = 9;
    await jouer(p, 12, true); await p.waitForTimeout(800); await p.evaluate(() => envoyerFileSemaine()); await p.waitForTimeout(800);
    const oc3 = await p.evaluate(() => semFile().length); S.occupe = 0; await p.evaluate(() => envoyerFileSemaine()); await p.waitForTimeout(800);
    ok(oc3 === 1 && (await p.evaluate(() => semFile().length)) === 0, "renvoi depuis la file encore « occupé » : la partie reste dans la file (pas jetée), puis part", oc3);
    // v21.73 · le jeu attend le jeton : « ⏳ Départ… », la partie ne démarre qu'à sa réception
    S.lent = 1500; await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(400);
    const dp = await p.evaluate(() => { const ov = document.querySelector(".sem-ov"), G = ov.jeu.etat(); return { m: (ov.querySelector(".avj-pause") || {}).innerText, voile: !ov.querySelector(".avj-voile").hidden, en: G.enJeu, dis: ov.querySelector("[data-semj='go']").disabled }; });
    await p.waitForTimeout(1600); S.lent = 0;
    const dp2 = await p.evaluate(() => { const ov = document.querySelector(".sem-ov"), G = ov.jeu.etat(); return { en: G.enJeu, voile: !ov.querySelector(".avj-voile").hidden, dep: G.depart, t: G.t }; });
    ok(/Départ/.test(dp.m || "") && dp.voile && !dp.en && dp.dis && dp2.en && !dp2.voile && dp2.dep && dp2.dep.ok && /^jt\d+$/.test(dp2.dep.jeton) && dp2.t < .5, "« Jouer » : « ⏳ Départ… » tant que le jeton n'est pas là (le jeu ne tourne pas), puis la partie part avec lui", { dp, dp2 });
    await jouer(p, 3, true); await p.waitForTimeout(500);
    // v21.73 · pas de réseau au départ : un entraînement, dit clairement, rien n'est envoyé ni gardé comme record
    const nP = S.req.filter(c => c.op === "partie").length, rec0 = await p.evaluate(() => semRecords()["202701-2"]);
    S.panneDebut = true; await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(800);
    const en = await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return { en: G.enJeu, dep: G.depart }; });
    await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); G.t = 0; });
    const re = await jouer(p, 40, true); await p.waitForTimeout(600); S.panneDebut = false;
    const en2 = await p.evaluate(() => ({ m: document.querySelector(".sem-ov .sem-envoi").innerText, rec: semRecords()["202701-2"], f: semFile().length }));
    ok(en.en && en.dep && en.dep.ok === false && S.req.filter(c => c.op === "partie").length === nP && /entraînement/.test(en2.m) && en2.rec === rec0 && !en2.f,
      "pas de réseau au départ : la partie se joue quand même (bandeau « 📴 Entraînement »), rien n'est envoyé, le message le dit (« " + en2.m + " »)", { en, en2, re });
    // v21.73 · départ refusé par le serveur : pas de partie, le message s'affiche
    S.refusDebut = true; await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(600); S.refusDebut = false;
    const rf = await p.evaluate(() => { const ov = document.querySelector(".sem-ov"); return { m: (ov.querySelector(".avj-pause") || {}).innerText, en: ov.jeu.etat().enJeu }; });
    ok(/Pilote inconnu/.test(rf.m || "") && !rf.en, "départ refusé par le serveur : la partie ne démarre pas, le message s'affiche (« " + rf.m + " »)", rf);
    // 1er = moi : un seul fantôme
    S.scores["202701-2"].forEach(x => { if (x.nom !== MOI) x.score = 1; }); await p.evaluate(() => { SEM_FANT_T = {}; return chargerFantomeSemaine("202701-2"); }); await p.waitForTimeout(400);
    await p.evaluate(() => { const h = document.querySelector(".sem-ov").jeu; h.demarrer(); });
    const g3 = await p.evaluate(() => (document.querySelector(".sem-ov").jeu.etat().fants || []).map(f => ({ moi: !!f.moi, or: !!f.or })));
    ok(g3.length === 1 && g3[0].moi, "quand je suis le 1er : un seul fantôme, le mien", g3);
    await p.evaluate(() => fermerSemaine()); await p.waitForTimeout(300);
    c = await carte(p);
    ok(/Ton record : .* · 1er sur 3/.test(c.lignes[0].t) && /essai/.test(c.lignes[0].t), "la carte : ton record, ton rang (1er sur 3) et tes essais", c.lignes[0].t);
    // v21.73 · jamais perdue en silence : une partie gardée trop longtemps (plus de 2 h) ou refusée plus tard laisse un mot sur la carte
    await p.evaluate(() => { stock.set("versus.semFile", JSON.stringify([{ t: Date.now() - 3 * 3600e3, cle: "202701-2", jeu: "glissade", jeton: "jtvieux", score: 1, duree: 9, trace: "AA" }])); return envoyerFileSemaine(); }); await p.waitForTimeout(500);
    const n1 = await p.evaluate(() => { const z = document.querySelector(".sem-bloc .sem-note"); return { t: z && z.innerText, f: localStorage.getItem("versus.semFile") }; });
    ok(n1.t && /plus de 2 h/.test(n1.t) && !/jtvieux/.test(n1.f || ""), "une partie gardée sans réseau plus de 2 h : elle sort de la file et la carte le dit (« " + n1.t + " »)", n1);
    S.refusPartie = true; const rec1 = await p.evaluate(() => semRecords()["202701-2"]);
    await p.evaluate(r => { const R = semRecords(); R["202701-2"] = r + 777; stock.set("versus.semRecords", JSON.stringify(R)); stock.set("versus.semFile", JSON.stringify([{ t: Date.now(), cle: "202701-2", jeu: "glissade", jeton: "jtx", score: r + 777, duree: 9, trace: "AA" }])); return envoyerFileSemaine(); }, rec1); await p.waitForTimeout(500); S.refusPartie = false;
    const n2 = await p.evaluate(() => { const z = document.querySelector(".sem-bloc .sem-note"); return { t: z && z.innerText, rec: semRecords()["202701-2"], f: semFile().length }; });
    ok(n2.t && /n'a pas compté/.test(n2.t) && n2.rec !== rec1 + 777 && !n2.f, "une partie refusée en repartant de la file : la carte le dit, le record de l'appareil revient à celui du serveur", { n2, rec1 });
    await p.evaluate(() => ouvrirSemaine("202701-2")); await p.waitForTimeout(200); await p.evaluate(() => fermerSemaine()); await p.waitForTimeout(200);
    ok(!(await p.evaluate(() => !!document.querySelector(".sem-bloc .sem-note"))), "le mot s'efface quand on ouvre un petit jeu");
    ok(!err.length, "semaine de la glissade : 0 erreur JS", err); await ctx.close(); }

  // ---------------- 4 · même parcours pour tous (pilotes différents) et graine propre à chaque petit jeu ----------------
  { const { ctx, p, err } = await page(b, { quand: "2027-01-16 12:00" });
    const r = await p.evaluate(() => {
      const r6 = x => Math.round(x * 1e6) / 1e6;
      const LIRE = { glissade: (S, vu, out) => S.o.forEach(o => { if (!vu.has(o)) { vu.add(o); out.push([r6(o.x), r6(o.r), o.roc, r6(o.t0)]); } }),
        tempete: (S, vu, out) => S.f.forEach(f => { if (!vu.has(f)) { vu.add(f); out.push([r6(f.x0), r6(f.v), f.or, r6(f.r), r6(f.t0)]); } }),
        epice: (S, vu, out) => S.l.forEach(o => { if (!vu.has(o) && o.ts !== undefined) { vu.add(o); out.push([r6(o.x), o.ch, r6(o.v), r6(o.ts)]); } }) };
      const partie = (id, cle, pilote, graine) => { const z = document.createElement("div"), h = jeuSemaine(z, id, { cle, apercu: true }); h.stop(); h.demarrer(); const G = h.etat(), J = h.J; G.son = () => { };
        let s = graine >>> 0; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; const vu = new Set(), out = [];
        while (G.t < 300 && out.length < 40) { if (pilote === "parfait") { if (id === "tempete") { const f = G.s.f.filter(q => q.y > 0).sort((a, b) => b.y - a.y)[0]; if (f) J.toucher(G, f.x, f.y, "down"); }
            else if (id === "epice") { const g = G.s.l.filter(o => !o.ch && o.y < 372).sort((a, b) => b.y - a.y)[0]; if (g) J.toucher(G, g.x, 300, "move"); } else J.toucher(G, 160 + 120 * Math.sin(G.t), 300, "move"); }
          else if (rnd() < .3) J.toucher(G, rnd() * 320, rnd() * 400, rnd() < .5 ? "down" : "move");
          G.fin = false; G.vies = 3; avPas(J, G, 1 / 60); LIRE[id](G.s, vu, out); }
        return out; };
      const o = {}; for (const id of ["glissade", "tempete", "epice"]) { const cle = { glissade: "202701-2", tempete: "202701-3", epice: "202701-4" }[id];
        o[id] = { A: JSON.stringify(partie(id, cle, "parfait", 1)), B: JSON.stringify(partie(id, cle, "maladroit", 99)), autre: JSON.stringify(partie(id, "202702-2", "parfait", 1)) }; }
      // la graine de Noël (même mécanique) : un autre parcours
      const noel = (() => { const z = document.createElement("div"), h = jeuAvent(z, "luge"); h.stop(); h.demarrer(); const G = h.etat(), vu = new Set(), out = []; G.son = () => { }; G.finir = () => { };
        while (out.length < 40 && G.t < 300) { avPas(JEUX_AVENT.luge, G, 1 / 60); LIRE.glissade(G.s, vu, out); } return JSON.stringify(out); })();
      return { o, noel };
    });
    for (const id of ["glissade", "tempete", "epice"]) {
      const x = r.o[id]; ok(x.A === x.B && JSON.parse(x.A).length === 40, id + " : pilote parfait et pilote maladroit voient exactement les 40 mêmes apparitions (même parcours pour tous)", { A: x.A.slice(0, 120), B: x.B.slice(0, 120) });
      ok(x.A !== x.autre, id + " : la graine est propre à sa semaine (un autre mois donnerait un autre parcours)"); }
    ok(r.noel !== r.o.glissade.A, "la glissade n'a pas le parcours de la luge de Noël (graine différente)");
    // v21.73 · maximum exact de la tempête : le robot qui touche toutes les rafales dès leur arrivée fait EXACTEMENT semTempeteMax (pas à pas irréguliers)
    const tx = await p.evaluate(() => { const z = document.createElement("div"), h = jeuSemaine(z, "tempete", { cle: "202701-3", apercu: true }); h.stop(); h.demarrer(); const G = h.etat(), J = h.J; G.son = () => { };
      const pas = [1 / 60, 1 / 30, .05, 1 / 120], ec = []; let k = 0;
      for (const T of [30, 60, 120, 300]) { while (G.t < T) { avPas(J, G, pas[k++ % 4]); G.vies = 3; while (G.s.f.length) J.toucher(G, G.s.f[0].x, G.s.f[0].y, "down"); } ec.push([+G.t.toFixed(3), G.score, semTempeteMax("202701-3", G.t)]); }
      return { ec, p60: SEM_DEFS.tempete.plafond(60, "202701-3"), m60: semTempeteMax("202701-3", 60.01) }; });
    ok(tx.ec.every(([t, s, m]) => s === m) && tx.p60 === tx.m60, "tempête : le robot qui touche tout fait exactement le maximum calculé (" + tx.ec.map(x => x[1] + " en " + Math.round(x[0]) + " s").join(", ") + ") ; le plafond, c'est ce maximum (durée au centième près)", tx);
    // v21.73 · Épice : plafond resserré, toujours ≥ 1,5 × le joueur parfait (le robot qui attrape tout, vies infinies)
    const ep = await p.evaluate(() => { const z = document.createElement("div"), h = jeuSemaine(z, "epice", { cle: "202701-4", apercu: true }); h.stop(); h.demarrer(); const G = h.etat(), J = h.J; G.son = () => { };
      let pire = 1e9, a = 0;
      while (G.t < 600) { const sac = G.s.l.filter(o => !o.ch && o.y < 372).sort((x, y) => y.y - x.y)[0]; if (sac) { G.s.hx = sac.x; G.s.c = sac.x; } avPas(J, G, 1 / 60); G.vies = 3; G.inv = 0;
        const r = SEM_DEFS.epice.plafond(G.t) / Math.max(1, G.score); if (G.score > 20 && r < pire) { pire = r; a = G.t; } }
      return { score: G.score, pire, a, p60: SEM_DEFS.epice.plafond(60), p600: SEM_DEFS.epice.plafond(600) }; });
    ok(ep.pire >= 1.5 && ep.p60 === 248 && ep.p600 === 3320, "Épice : plafond resserré (248 en 1 min, 3 320 en 10 min, avant 620 et 6 020), toujours ≥ 1,5 × le joueur parfait (au plus juste ×" + ep.pire.toFixed(2) + ", " + ep.score + " sacs en 10 min)", ep);
    // v21.73 · deux doigts : un doigt se lève, l'autre reste posé → la glissade et l'Épice suivent celui qui reste
    for (const [cle, id] of [["202701-2", "glissade"], ["202701-4", "epice"]]) {
      const dd = await p.evaluate(([cle, id]) => { fermerSemaine(); const ov = ouvrirSemaine(cle, { apercu: true }); ov.querySelector("[data-semj='go']").click();
        const cv = ov.querySelector("canvas"), r = cv.getBoundingClientRect(), X = x => r.left + x * r.width / 320, Y = r.top + 300 * r.height / 400, G = ov.jeu.etat();
        const ev = (t, id2, x) => cv.dispatchEvent(new PointerEvent(t, { pointerId: id2, clientX: X(x), clientY: Y, bubbles: true, cancelable: true, pointerType: "touch", isPrimary: id2 === 1 }));
        ev("pointerdown", 1, 80); const a = G.s.c; ev("pointerdown", 2, 250); ev("pointermove", 2, 240); const b = G.s.c; ev("pointermove", 1, 90); const b2 = G.s.c;
        ev("pointerup", 2, 240); const c = G.s.c; ev("pointermove", 1, 120); const d = G.s.c; ev("pointerup", 1, 120); fermerSemaine();
        return { a, b, b2, c, d }; }, [cle, id]);
      ok(Math.abs(dd.a - 80) < 2 && Math.abs(dd.b - 240) < 2 && Math.abs(dd.b2 - 240) < 2 && Math.abs(dd.c - 90) < 2 && Math.abs(dd.d - 120) < 2,
        id + " à deux doigts : on suit le dernier posé (240) ; quand il se lève, on repart vers le doigt qui reste (90), qui continue de guider (120)", dd); }
    ok(!err.length, "même parcours : 0 erreur JS", err); await ctx.close(); }

  // ---------------- 5 · semaine passée (résultat final, jeu fermé), tempête et Épice : captures 390 px clair/sombre ----------------
  for (const sombre of [false, true]) {
    const tag = sombre ? "sombre" : "clair";
    const { ctx, p, err, S } = await page(b, { quand: "2027-01-23 10:00", sombre });
    S.scores["202701-2"] = [{ nom: "Devlin", score: 4100, essais: 12 }, { nom: MOI, score: 2500, essais: 4 }]; S.scores["202701-3"] = [{ nom: "Kévin", score: 160, essais: 9 }];
    S.scores["202701-4"] = [{ nom: "Théo", score: 70, essais: 3 }]; S.fant["202701-4"] = coder(Array.from({ length: 1800 }, (_, i) => Math.round(160 + 80 * Math.sin(i / 9))));
    await podium(p); await p.waitForTimeout(600);
    const c = await carte(p);
    ok(c && /sem-fini/.test(c.lignes[0].cl) && /Fini · 🥇 Devlin · toi 2e sur 2/.test(c.lignes[0].t) && /sem-fini/.test(c.lignes[1].cl) && /🥇 Kévin · tu n'as pas joué/.test(c.lignes[1].t) && c.lignes[2].jouer,
      "le 23 janvier (" + tag + ") : semaines passées = résultat final (🥇 et mon rang), l'Épice est ouverte", c && c.lignes.map(l => l.t));
    await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/carte-semaine-" + tag + ".png" });
    const lis = await p.evaluate(() => { const el = document.querySelector(".sem-bloc"), r = el.getBoundingClientRect(), cs = getComputedStyle(el.querySelector(".sem-t b")), bg = getComputedStyle(el).backgroundColor;
      return { dans: r.left >= 0 && r.right <= 390, sw: document.documentElement.scrollWidth, col: cs.color }; });
    ok(lis.dans && lis.sw <= 390, "carte à 390 px (" + tag + ") : tient dans l'écran, pas de défilement de côté", lis);
    // le jeu fermé de la semaine passée : rien ne démarre, aucun départ
    const n0 = S.req.filter(x => x.op === "debut").length;
    await p.evaluate(() => ouvrirSemaine("202701-2")); await p.waitForTimeout(300); await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(200);
    const fe = await p.evaluate(() => ({ m: (document.querySelector(".sem-ov .avj-pause") || {}).innerText, clas: document.querySelector(".sem-ov .sem-clas").innerText }));
    ok(/finie/.test(fe.m || "") && /final/i.test(fe.clas) && S.req.filter(x => x.op === "debut").length === n0, "glissade (" + tag + ") : semaine finie, « Jouer » refuse, classement final, aucun départ demandé", fe);
    // forcer : même en appelant le départ, le serveur refuse (faux serveur aux mêmes règles)
    const force = await p.evaluate(() => posterAdmin({ action: "semaine", op: "debut", jeu: "glissade" }));
    ok(!force.ok && force.erreur === "ferme", "même forcé, un départ de la glissade le 23 est refusé par le serveur", force);
    // la tempête (passée) et l'Épice (ouverte) : captures pendant le jeu (tempête via l'aperçu-moteur, sans envoi)
    for (const [cle, id] of [["202701-4", "epice"], ["202701-3", "tempete"]]) {
      await p.evaluate(c => ouvrirSemaine(c), cle); await p.waitForTimeout(500);
      if (id === "tempete") await p.evaluate(() => { const ov = document.querySelector(".sem-ov"); ov.jeu.stop(); ov.jeu = jeuSemaine(ov.querySelector(".sem-jeu"), "tempete", { cle: "202701-3", apercu: true }); ov.jeu.demarrer(); ov.jeu.etat().fants = [{ tr: semFantomeInvente("tempete"), nom: "Kévin", or: true }]; });
      else { await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300); }
      const g = await p.evaluate(() => (document.querySelector(".sem-ov").jeu.etat().fants || []).map(f => f.nom || "moi"));
      if (id === "epice") ok(g.join() === "Théo", "Épice : le fantôme du 1er (Théo, doré) est là dès la 1re partie", g);
      await jouer(p, 8, false, 2.1); await p.waitForTimeout(150);
      await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/" + id + "-" + tag + ".png" });
      const L = await p.evaluate(() => { const r = document.querySelector(".sem-ov .avj").getBoundingClientRect(), k = document.querySelector(".sem-ov .sem-carte").getBoundingClientRect(); return { j: r.left >= 0 && r.right <= 390, k: k.left >= 0 && k.right <= 390, sw: document.documentElement.scrollWidth }; });
      ok(L.j && L.k && L.sw <= 390, id + " à 390 px (" + tag + ") : le jeu et sa fenêtre tiennent dans l'écran", L);
      if (id === "epice") { const r = await jouer(p, 15, true); await p.waitForTimeout(700); const pa = S.req.filter(x => x.op === "partie").pop();
        ok(pa && pa.jeu === "epice" && pa.jeton && pa.score === Math.round(r.score), "Épice : la partie part avec son jeton et son score", pa && { jeu: pa.jeu, jeton: pa.jeton, score: pa.score }); }
      await p.evaluate(() => fermerSemaine());
    }
    ok(!err.length, "semaine 4 (" + tag + ") : 0 erreur JS", err); await ctx.close(); }

  // ---------------- 6 · mode repos et réglage 🔋 : un petit jeu n'est jamais mis au repos ; il tourne même avec « Aucune » ----------------
  for (const anim of ["eco", "aucune"]) {
    const { ctx, p, err } = await page(b, { quand: "2027-01-24 10:00", installer: true, anim });
    await podium(p); await p.clock.runFor(1000);
    await p.evaluate(() => ouvrirSemaine("202701-4")); await p.clock.runFor(500); await p.click(".sem-ov [data-semj='go']"); await p.clock.runFor(200);
    await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); G.son = () => { }; setInterval(() => { G.vies = 3; G.inv = 0; }, 200); });
    await p.clock.runFor(14000);
    const r = await p.evaluate(() => ({ repos: window.REPOS, t: document.querySelector(".sem-ov").jeu.etat().t, cls: document.documentElement.className }));
    ok(r.repos === false && r.t > 12, "🔋 « " + anim + " » : 14 s sans toucher l'écran pendant un petit jeu : pas de repos, le jeu tourne (" + r.t.toFixed(1) + " s de jeu)", r);
    await p.evaluate(() => fermerSemaine()); await p.clock.runFor(14000);
    if (anim === "eco") ok(await p.evaluate(() => window.REPOS === true), "témoin : sans jeu, le mode repos arrive bien après 10 s");
    ok(!err.length, "🔋 " + anim + " : 0 erreur JS", err); await ctx.close(); }

  // ---------------- 7 · fluidité : vraies images/s des 3 petits jeux et coût du dessin ----------------
  { const { ctx, p, err } = await page(b, { quand: "2027-01-24 10:00" });
    for (const [cle, id] of [["202701-2", "glissade"], ["202701-3", "tempete"], ["202701-4", "epice"]]) {
      await p.evaluate(([c, id]) => { fermerSemaine(); const ov = ouvrirSemaine("202701-4"); ov.jeu.stop(); ov.jeu = jeuSemaine(ov.querySelector(".sem-jeu"), id, { cle: c, apercu: true }); }, [cle, id]); await p.waitForTimeout(300);
      const m = await p.evaluate(() => new Promise(res => { const h = document.querySelector(".sem-ov").jeu; h.demarrer(); const G = h.etat(); G.son = () => { };
        const garde = setInterval(() => { G.vies = 3; G.inv = 0; }, 50); let n = 0, dts = [], last = 0; const t0 = performance.now();
        (function f(ts) { if (last) dts.push(ts - last); last = ts; n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else { clearInterval(garde); res({ fps: n / 3, lents: dts.filter(d => d > 50).length }); } })(); }));
      const cout = await p.evaluate(() => { const h = document.querySelector(".sem-ov").jeu, G = h.etat(), c = document.createElement("canvas").getContext("2d"); let tot = 0;
        for (let i = 0; i < 300; i++) { avPas(h.J, G, 1 / 60); G.vies = 3; const t0 = performance.now(); h.J.dessin(G, c, 1 / 60); tot += performance.now() - t0; } return tot / 300; });
      ok(m.fps >= 45 && m.lents <= 3 && cout < 4, id + " : fluide (" + m.fps.toFixed(1) + " images/s, " + m.lents + " image(s) lente(s), dessin " + cout.toFixed(2) + " ms par image)", m);
    }
    ok(!err.length, "fluidité : 0 erreur JS", err); await ctx.close(); }

  // ---------------- 8 · v21.73 · le classement final de la semaine 4 reste visible jusqu'à l'ouverture du petit jeu suivant ----------------
  for (const [quand, vu] of [["2027-02-03 10:00", true], ["2027-02-07 23:50", true], ["2027-02-08 00:10", false]]) {
    const { ctx, p, err, S } = await page(b, { quand });
    S.scores["202701-4"] = [{ nom: "Théo", score: 70, essais: 3 }, { nom: MOI, score: 41, essais: 5 }];
    await podium(p); await p.waitForTimeout(600);
    const c = await carte(p);
    if (vu) ok(c && c.lignes.length === 1 && /sem-fini/.test(c.lignes[0].cl) && /L'Épice qui tombe/.test(c.lignes[0].t) && /Fini · 🥇 Théo · toi 2e sur 2/.test(c.lignes[0].t) && !c.lignes[0].jouer,
      quand + " : la carte garde l'Épice de janvier (semaine 4), avec son classement final (🥇 Théo, toi 2e)", c && c.lignes.map(l => l.t));
    else ok(!c, quand + " : plus de carte de janvier (février n'a pas encore de petit jeu)", c);
    if (vu) { await p.evaluate(() => ouvrirSemaine("202701-4")); await p.waitForTimeout(400);
      const o = await p.evaluate(() => { const ov = document.querySelector(".sem-ov"); return ov ? ov.querySelector(".sem-clas").innerText.replace(/\s+/g, " ") : null; });
      ok(o && /final/i.test(o) && /Théo/.test(o), quand + " : le classement final s'ouvre aussi en grand", o); }
    ok(!err.length, quand + " : 0 erreur JS", err); await ctx.close(); }

  // ---------------- 9 · relecture : un téléphone dont on avance la date ne montre rien (l'heure doit être confirmée par le serveur) ----------------
  { const { ctx, p, err, S } = await page(b, { quand: "2027-01-10 10:00", serveur: "2026-12-20 10:00", brut: true, lentEtat: 1500 });
    await podium(p); const avant = await p.evaluate(() => ({ bloc: !!document.querySelector(".sem-bloc"), vis: semVisible(), heure: SEM_HEURE }));
    await p.waitForTimeout(2200); await podium(p);
    const apres = await p.evaluate(() => ({ bloc: !!document.querySelector(".sem-bloc"), vis: semVisible(), heure: SEM_HEURE, j: semNum(), ok: localStorage.getItem("versus.semOk"), ov: !!ouvrirSemaine("202701-2") }));
    ok(!avant.bloc && !avant.vis && !avant.heure, "téléphone avancé au 10/01/2027 (serveur au 20/12/2026) : rien tant que le serveur n'a pas répondu", avant);
    ok(!apres.bloc && !apres.vis && apres.heure && apres.j === 20261220 && !apres.ok && !apres.ov, "… puis le serveur répond « pas ouvert » : toujours aucune carte ni petit jeu, l'appli suit l'heure du serveur (20/12)", apres);
    ok(S.req.filter(c => c.op === "etat").length === 1 && !S.req.some(c => c.op !== "etat"), "… une seule question « etat », aucun départ", S.req);
    ok(!err.length, "téléphone avancé : 0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err, S } = await page(b, { quand: "2027-01-10 10:00", brut: true, panneEtat: true });
    await podium(p); await p.waitForTimeout(800); await podium(p);
    const r = await p.evaluate(() => ({ bloc: !!document.querySelector(".sem-bloc"), vis: semVisible(), heure: SEM_HEURE }));
    ok(!r.bloc && !r.vis && !r.heure && S.req.length >= 1, "sans réseau et heure jamais confirmée sur ce téléphone : aucune carte (même à la bonne date)", r);
    ok(!err.length, "sans réseau, jamais confirmée : 0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { quand: "2027-01-10 10:00", brut: true, panneEtat: true, ls: { "versus.semOk": "1" } });
    await podium(p); await p.waitForTimeout(800); await podium(p);
    const c = await carte(p);
    ok(c && c.vis && c.lignes.length === 3, "sans réseau mais le serveur a déjà confirmé une fois que les petits jeux étaient ouverts : la carte s'affiche", c && c.lignes.map(l => l.t));
    ok(!err.length, "sans réseau, déjà confirmée : 0 erreur JS", err); await ctx.close(); }
  { const decal = paris("2026-12-20 10:00") - paris("2027-01-10 10:00");
    const { ctx, p, err, S } = await page(b, { quand: "2027-01-10 10:00", serveur: "2026-12-20 10:00", brut: true, panneEtat: true, ls: { "versus.semOk": "1", "versus.aventDecal": String(decal) } });
    await podium(p); await p.waitForTimeout(800); await podium(p);
    const r = await p.evaluate(d => ({ dep: SEM_DECAL === d, j: semNum(), bloc: !!document.querySelector(".sem-bloc"), mj: mjOuvert() }), decal);
    ok(r.dep && r.j === 20261220 && !r.bloc && !r.mj && !S.req.length, "écart d'horloge déjà connu (Avent) : l'appli part de l'heure du serveur (20/12), ni carte 🎯 ni mini-jeu du mois, rien demandé", r);
    ok(!err.length, "écart connu : 0 erreur JS", err); await ctx.close(); }

  await b.close();
  console.log("Captures : " + DOSSIER);
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
