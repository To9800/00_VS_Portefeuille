/* Test (Théo, 08/12/2026) · 🗳️ LE VOTE DE NOËL 2026 (js/25-vote-noel.js, serveur versus/VoteNoel.js), fausses données (serveur Google intercepté).
   A. aperçu admin (8/12) : tuile Réglages › Aperçus → intro → 16 duels → le préféré → « Terminer » → merci ; résultats inventés ; RIEN n'est envoyé ; clair et sombre.
   B. le 24/12 (joueur, puis admin) : rien (ni bandeau, ni bouton dans le calendrier, ni pastille, ni appel « voteNoel », ni bloc dans 📊 Stats).
   C. le 25/12 (joueur) : bandeau « 🗳️ Vote pour ton jeu de Noël préféré » sous le calendrier (🎮 Jeux › Jouer), pastille 🎮, bouton dans le calendrier ;
      16 duels (deux images qui s'affichent, les deux visibles sans défiler, un seul choix par double toucher, « revenir ») → le préféré → envoi (16 duels valides) → « ✅ Tu as voté » ;
      revote → un 2e envoi ; la case du 18 suit ce que le joueur a connu (« Dessine ton aurore boréale » si la nouveauté n'a pas été ouverte).
   D. le 31/12 (joueur qui a voté, le serveur le dit) : « ✅ Tu as voté », pas de pastille.
   F. 🏁 le 27/12, les 5 ont voté : le dernier voit « Tu étais le dernier » et les résultats ; les autres : l'annonce une fois, plus de revote, plus de pastille.
   E. le 1/1/2027 (joueur) : l'annonce s'ouvre une fois (podium 🥇🥈🥉, % seulement), le bandeau des résultats, 📊 Stats ; recharger : pas de 2e annonce ; aucun montant ni nom de votant.
   14/12/2026 (Théo) : 20 jeux (+ 🔎 l'enquête, 📸 le concours photo), 19 duels puis 🔁 le repêchage (envoyé avec le vote), texte « visibles de tous après le résultat » ;
      après le résultat seulement : « 🗳️ Le vote de chacun › Son top 5 » (toucher un nom → son top 5 en vignettes + ses goûts) ; rien de nominatif avant.
   Partout : 390 px, clair et sombre, rien ne déborde, 0 erreur JS. Captures dans CAPTURES (par défaut /tmp/versus-captures/vote-noel).
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tvote-noel.js  (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html", OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "vote-noel");
fs.mkdirSync(OUT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const JEUX = ["cadeaux", "renne", "pile", "boules", "memory", "cheminees", "flocons", "chaussettes", "bonshommes", "guirlande", "livraison", "biscuits", "rennes", "suisaurore", "luge", "gobelets", "feux", "orientation", "enquete", "photo"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-03T10:00:00", majTexte: "", enveloppes: ["Portefeuille"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const aaaammjj = q => { const d = new Date(q); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const avent = (quand, nouveaux) => ({ ok: true, ouvert: true, repart: 1, aujourdhui: aaaammjj(quand), maintenant: Date.parse(quand), fige: aaaammjj(quand) > 20261224, cases: [1, 2, 3], mes: {}, nouveaux,
  classements: { cadeaux: [{ nom: "Kévin", score: 212, essais: 23 }, { nom: "Théo", score: 175, essais: 14 }] }, roi: [{ nom: "Kévin", or: 1, argent: 0, bronze: 0, jeux: 1, essais: 23 }], gagnants: [] });
/** un tournoi comme celui de l'appli (pour le « monVote » du serveur) */
const tournoi = l => { let t = l.slice(), d = []; while (t.length > 1) { const s = []; for (let i = 0; i + 1 < t.length; i += 2) { d.push([t[i], t[i + 1], t[i]]); s.push(t[i]); } if (t.length % 2) s.push(t[t.length - 1]); t = s; } return d; };
/** 🔁 le repêchage comme l'appli (le premier de chaque duel gagne : « gout » = l'ordre de la liste) */
const repechage = (d, gout) => { gout = gout || JEUX; const pref = (a, b) => gout.indexOf(a) < gout.indexOf(b) ? a : b, f = d[d.length - 1], c = f[2], fin = f[0] === c ? f[1] : f[0];
  let l = d.slice(0, -1).filter(x => x[2] === c).map(x => x[0] === c ? x[1] : x[0]), r = []; if (!l.length) return [];
  while (l.length > 1) { const s = []; for (let i = 0; i + 1 < l.length; i += 2) { const w = pref(l[i], l[i + 1]); r.push([l[i], l[i + 1], w]); s.push(w); } if (l.length % 2) s.push(l[l.length - 1]); l = s; }
  r.push([l[0], fin, pref(l[0], fin)]); return r; };
/** 👀 le vote de chacun (ce que le serveur envoie après le résultat seulement) : chaque pilote a son ordre de départ */
const CHACUN = {}; NOMS.forEach((n, k) => { const o = JEUX.slice(3 * k).concat(JEUX.slice(0, 3 * k)), d = tournoi(o); CHACUN[n] = { d, r: repechage(d, o) }; });
const RES = { participants: 5, jeux: [{ j: "luge", pct: 91, champ: 3 }, { j: "feux", pct: 80, champ: 1 }, { j: "cadeaux", pct: 74, champ: 1 }].concat(JEUX.filter(j => !/^(luge|feux|cadeaux)$/.test(j)).map((j, i) => ({ j, pct: 66 - i * 4, champ: 0 }))) };
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };

async function ouvrir(b, quand, session, o) {
  o = o || {};
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], vn = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(quand));
  const S = o.serveur || {};
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "voteNoel") { vn.push(c); const a = aaaammjj(quand), vis = a >= 20261225 || session.role === "admin";
      if (c.op === "voter") { if (S.complet) return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false, erreur: "tard", message: "Tout le monde a voté : le vote de Noël est clos." }) });
        S.mon = c.d; S.monR = c.r; if (S.dernier) S.complet = true;   // 🏁 le 5e vote : le serveur ferme le vote et renvoie les résultats
        return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, message: S.complet ? "Merci ! Tout le monde a voté : les résultats sont arrivés 🗳️" : "Merci ! Ton vote est enregistré 🗳️",
          voteNoel: { ok: true, visible: true, ouvert: !S.complet, participants: S.complet ? 5 : 2, manquent: S.complet ? [] : ["Devlin", "Nicolas", "Clément"], joueurs: 5, complet: !!S.complet, monVote: { d: c.d, r: c.r }, res: S.complet ? RES : undefined, chacun: S.complet ? CHACUN : undefined } }) }); }
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(!vis ? { ok: true, visible: false } : { ok: true, visible: true, ouvert: a >= 20261225 && a <= 20261231 && !S.complet, participants: S.complet ? 5 : 2, manquent: S.complet ? [] : ["Devlin", "Nicolas", "Clément"], joueurs: 5, complet: !!S.complet,
        monVote: S.mon ? { d: S.mon, r: S.monR || [] } : null, res: a >= 20270101 || S.complet ? RES : undefined, chacun: a >= 20270101 || S.complet ? CHACUN : undefined }) }); }
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify(c.op === "historique" ? { ok: true, historique: { courant: null, archives: [] } } : avent(quand, o.nouveaux || [9, 13, 18, 22])) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : /^(semaine|tickets|mj|jeux|awards|photo|enquete|orientation)$/.test(c.action) ? { ok: true, ouvert: false } : donnees(session)) }); });
  await p.addInitScript(a => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.portraitOu", "versus.baVu.2026", "versus.baVu.2027", "versus.chauffeFete2026", "versus.aventVies", "versus.lutinVu"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.avent", "[1,2,3]"); localStorage.setItem("versus.podMode", "jeux"); localStorage.setItem("versus.jxOnglet", a.onglet || "jouer");
    if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); window.VER_SON_OFF = true; }, { admin: !!o.admin, onglet: o.onglet });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await nettoyer(p);
  await p.evaluate(() => { try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(2900);
  await p.evaluate(() => { try { rendreTrophees(); } catch (e) { } }); await p.waitForTimeout(600);
  return { ctx, p, err, vn, S };
}
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".revel, .tuto, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov, .regles:not(.vn-ov)").forEach(x => x.remove()));
const deborde = sel => p => p.evaluate(s => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll(s + " *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1) && !e.closest(".jxc-per"); }).slice(0, 4).map(e => e.className || e.tagName); }, sel);
const etape = p => p.evaluate(() => VNV && VNV.etape);
async function duels(p, n, autre) { for (let i = 0; i < n; i++) { await p.click(".vn-c >> nth=" + (autre && i % 2 ? 1 : 0)); await p.waitForTimeout(320); } }
/** jusqu'au bout : les duels qui restent, puis le 🔁 repêchage ; rend le nombre de duels de repêchage joués */
async function bout(p, autre, arret) { let n = 0; for (let i = 0; i < 40; i++) { const e = await etape(p); if (e !== "duel" && e !== "rep") break; if (e === "rep") { if (arret) return n; n++; } await p.click(".vn-c >> nth=" + (autre && i % 2 ? 1 : 0)); await p.waitForTimeout(320); } return n; }
const imgsOk = p => p.evaluate(() => Promise.all([...document.querySelectorAll(".vn-ov img, .vn-stats img")].filter(i => i.getClientRects().length).map(i => Promise.race([new Promise(ok => setTimeout(() => ok(false), 5000)), i.decode().then(() => i.naturalWidth > 0, () => false)]))));   // les images visibles (un vote caché, en « lazy », ne se charge pas)

(async () => {
  const b = await chromium.launch();
  // ---------- A · aperçu admin ----------
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err, vn } = await ouvrir(b, "2026-12-08T10:00:00", { role: "admin" }, { admin: true, sombre });
    await p.evaluate(() => { document.querySelector("#reglages").hidden = false; if (typeof rendreAdmin === "function") rendreAdmin(); });
    const tuile = await p.evaluate(() => { const t = document.querySelector('[data-bavn="1"]'); return t ? t.textContent : null; });
    if (!sombre) ok(!!tuile && /jeu de Noël préféré/.test(tuile), "admin, 8/12 : Réglages › Aperçus › « 🗳️ Le jeu de Noël préféré »", tuile);
    if (tuile) await p.evaluate(() => document.querySelector('[data-bavn="1"]').click()); else await p.evaluate(() => ouvrirVoteNoel({ apercu: true }));
    await p.waitForTimeout(400);
    const intro = await p.evaluate(() => document.querySelector(".vn-ov").innerText);
    ok(/Quel jeu de Noël as-tu préféré/i.test(intro) && /20 jeux, 19 duels \+ jusqu'à 4 de repêchage/.test(intro) && /on les rejoue/.test(intro) && /Après le résultat \(pas avant\), chacun pourra voir ton top 5\./.test(intro) && !/Anonyme/i.test(intro) && /rien n'est envoyé/.test(intro), "aperçu : intro (20 jeux, 19 duels, repêchage, « tes duels seront visibles de tous après le résultat », rien n'est envoyé)" + tag, intro);
    await p.click('[data-vn="go"]'); await p.waitForTimeout(300);
    const d1 = await p.evaluate(() => ({ n: document.querySelectorAll(".vn-c").length, t: document.querySelector(".aw-duel-t").innerText, bas: Math.max(...[...document.querySelectorAll(".vn-c")].map(x => x.getBoundingClientRect().bottom)) }));
    ok(d1.n === 2 && /duel 1 \/ 19/.test(d1.t) && d1.bas <= 844, "aperçu : duel 1 / 19, deux jeux visibles sans défiler" + tag, d1);
    await duels(p, 19, true); const nr = await bout(p, true);
    ok(await etape(p) === "fin" && await p.evaluate(() => VNV.T.duels.length === 19 && new Set(VNV.T.duels.flatMap(d => [d[0], d[1]])).size === 20) && nr >= 1 && nr <= 4, "aperçu : 19 duels, les 20 jeux vus, puis " + nr + " duel(s) de repêchage → le préféré" + tag);
    await p.click('[data-vn="envoyer"]'); await p.waitForTimeout(300);
    ok(await etape(p) === "merci" && /rien n'a été envoyé/.test(await p.evaluate(() => document.querySelector(".vn-ov").innerText)), "aperçu : « Fin de l'aperçu », rien envoyé" + tag);
    await p.click('[data-vn="res"]'); await p.waitForTimeout(300);
    const res = await p.evaluate(() => ({ pod: document.querySelectorAll(".vn-pod figure").length, l: document.querySelectorAll(".vn-l li").length, t: document.querySelector(".vn-ov").innerText }));
    ok(res.pod === 3 && res.l === 17 && /inventés/.test(res.t) && /%/.test(res.t), "aperçu : résultats inventés (podium + 17 lignes en %)" + tag, res);
    const av = await p.evaluate(() => { const z = document.querySelector(".vn-ov .vt-chacun"); return z ? { noms: z.querySelectorAll(".vt-nom").length, v: z.querySelectorAll(".vt-son:not([hidden]) .vt-v li").length, g: /Ses goûts/.test(z.innerText) } : null; });
    ok(!!av && av.noms === 5 && av.v >= 5 && av.g, "aperçu : « Le vote de chacun » inventé (5 noms, top 5, ses goûts)" + tag, av);
    ok(!vn.some(c => c.op === "voter"), "aperçu : aucun vote envoyé au serveur" + tag, vn);
    ok(!err.length, "aperçu : 0 erreur JS" + tag, err);
    await ctx.close();
  }
  // ---------- B · le 24/12 : rien ----------
  for (const [qui, session, admin] of [["joueur", { role: "perso", nom: "Kévin" }, false], ["admin", { role: "admin" }, true]]) {
    const { ctx, p, err, vn } = await ouvrir(b, "2026-12-24T22:00:00", session, { admin });
    await p.evaluate(() => { try { ouvrirAvent(); } catch (e) { } }); await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ band: !!document.querySelector(".vn-zone, .vn-band"), cal: !!document.querySelector(".vn-avent"), pas: typeof vnAFaire === "function" && vnAFaire(), txt: /vote de Noël|jeu de Noël préféré/i.test(document.body.innerText) }));
    await p.evaluate(() => { document.querySelectorAll(".av-ov").forEach(x => x.remove()); jxChoisirOnglet("stats"); rendreTrophees(); }); await p.waitForTimeout(400);
    const st = await p.evaluate(() => ({ stats: !!document.querySelector(".vn-stats"), txt: /jeu de Noël préféré/i.test(document.body.innerText) }));
    ok(!r.band && !r.cal && !r.pas && !r.txt && !st.stats && !st.txt, "24/12, " + qui + " : rien (ni bandeau, ni bouton dans le calendrier, ni pastille, ni Stats)", { r, st });
    ok(!vn.length, "24/12, " + qui + " : aucun appel « voteNoel » au serveur", vn);
    ok(!err.length, "24/12, " + qui + " : 0 erreur JS", err);
    await ctx.close();
  }
  // ---------- C · le 25/12 : voter ----------
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err, vn, S } = await ouvrir(b, "2026-12-25T09:30:00", { role: "perso", nom: "Kévin" }, { sombre });
    const e = await p.evaluate(() => { const z = document.querySelector("#v-trophees > .vn-zone"), r = z && z.getBoundingClientRect(), av = document.querySelector("#v-trophees > .av-bloc");
      return { z: !!z, vis: !!r && r.height > 30 && r.top < innerHeight, t: z ? z.innerText : "", apres: !!(av && z && (av.compareDocumentPosition(z) & 4)), pas: !!document.querySelector(".jx-switch .jx-pas:not([hidden])") }; });
    ok(e.z && e.vis && /Vote pour ton jeu de Noël préféré/.test(e.t) && /2 minutes/.test(e.t) && e.apres && e.pas, "25/12 : bandeau « 🗳️ Vote pour ton jeu de Noël préféré » sous le calendrier, visible, pastille sur 🎮 Jeux" + tag, e);
    ok(!(await deborde("#v-trophees")(p)).length, "25/12 : rien ne déborde dans 🎮 Jeux" + tag, await deborde("#v-trophees")(p));
    await p.screenshot({ path: OUT + "/1-entree" + suf + ".png" });
    if (!sombre) { await p.evaluate(() => ouvrirAvent()); await p.waitForTimeout(600);
      const cal = await p.evaluate(() => { const x = document.querySelector(".av-ov .vn-avent"); return x ? x.textContent : ""; });
      ok(/Vote pour ton jeu de Noël préféré/.test(cal), "25/12 : le bouton du vote dans le calendrier de l'Avent", cal);
      await p.screenshot({ path: OUT + "/1b-calendrier" + suf + ".png" });
      await p.click(".av-ov .vn-avent"); await p.waitForTimeout(400);
      ok(await p.evaluate(() => !document.querySelector(".av-ov") && !!document.querySelector(".vn-ov")), "le bouton du calendrier ferme le calendrier et ouvre le vote");
      await p.evaluate(() => document.querySelector(".vn-ov .rg-x").click()); }
    await p.click("#v-trophees .vn-band"); await p.waitForTimeout(500);
    const intro = await p.evaluate(() => document.querySelector(".vn-ov").innerText);
    ok(/Quel jeu de Noël as-tu préféré/i.test(intro) && /revoter jusqu'au 31 décembre/.test(intro) && /2 sur 5 ont voté/.test(intro) && /⏳ Pas encore voté : Devlin, Nicolas, Clément/.test(intro), "intro : règle, revote jusqu'au 31/12, « 2 sur 5 ont voté » et « ⏳ Pas encore voté : … » (14/12, Théo)" + tag, intro);
    ok(!(await deborde(".vn-ov")(p)).length, "intro : rien ne déborde" + tag, await deborde(".vn-ov")(p));
    await p.screenshot({ path: OUT + "/2-intro" + suf + ".png" });
    await p.click('[data-vn="go"]'); await p.waitForTimeout(400);
    const d1 = await p.evaluate(() => ({ n: document.querySelectorAll(".vn-c").length, noms: [...document.querySelectorAll(".vn-cn")].map(x => x.innerText), bas: Math.max(...[...document.querySelectorAll(".vn-c")].map(x => x.getBoundingClientRect().bottom)), l: [...document.querySelectorAll(".vn-c")].map(x => Math.round(x.getBoundingClientRect().width)) }));
    ok(d1.n === 2 && d1.bas <= 844 && d1.l.every(w => w >= 150) && d1.noms.every(t => /case du \d+ déc\./.test(t)), "duel : deux jeux (image, nom, case), assez grands (≥ 150 px), visibles sans défiler" + tag, d1);
    const im = await imgsOk(p); ok(im.length === 2 && im.every(Boolean), "duel : les deux images s'affichent" + tag, im);
    ok(!(await deborde(".vn-ov")(p)).length, "duel : rien ne déborde" + tag, await deborde(".vn-ov")(p));
    await p.screenshot({ path: OUT + "/3-duel" + suf + ".png" });
    await p.evaluate(() => { const c = document.querySelectorAll(".vn-c"); c[0].click(); c[1].click(); }); await p.waitForTimeout(400);
    ok(await p.evaluate(() => VNV.T.duels.length === 1), "double toucher rapide : un seul choix compté" + tag);
    await duels(p, 2); await p.click('[data-vn="annuler"]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => VNV.T.duels.length === 2), "« Revenir au duel d'avant » : un duel en moins" + tag);
    await duels(p, 17, true);
    ok(await etape(p) === "rep" && await p.evaluate(() => VNV.T.duels.length === 19 && !!VNV.T.champ), "19 duels → 🔁 le repêchage commence (pas encore le préféré)" + tag);
    const rp = await p.evaluate(() => { const e = awRepEtat(VNV.T); return { tot: e.total, t: document.querySelector(".vn-ov").innerText, n: document.querySelectorAll(".vn-c").length, liste: e.liste, d: e.duel, champ: VNV.T.champ, bas: Math.max(...[...document.querySelectorAll(".vn-c")].map(x => x.getBoundingClientRect().bottom)) }; });
    ok(/🔁 Repêchage/i.test(rp.t) && /n'ont perdu que contre ton n°1/.test(rp.t) && /on les rejoue/.test(rp.t) && new RegExp("duel 20 / " + (19 + rp.tot)).test(rp.t) && rp.tot >= 1 && rp.tot <= 4 && rp.n === 2 && rp.bas <= 844 && rp.liste.indexOf(rp.d[0]) >= 0 && rp.d[0] !== rp.champ && rp.d[1] !== rp.champ, "🔁 repêchage : « duel 20 / 19 + n » (compteur continu), « on les rejoue », « ces jeux n'ont perdu que contre ton n°1 », deux jeux battus par le n°1 (pas lui), visibles sans défiler" + tag, rp);
    ok(!(await deborde(".vn-ov")(p)).length, "repêchage : rien ne déborde" + tag, await deborde(".vn-ov")(p));
    ok((await imgsOk(p)).every(Boolean), "repêchage : les images s'affichent" + tag);
    await p.screenshot({ path: OUT + "/3b-repechage" + suf + ".png" });
    { const nrep = await p.evaluate(() => awRepEtat(VNV.T).total); if (nrep > 1) { await duels(p, 1); await p.click('[data-vn="annuler"]'); await p.waitForTimeout(250);
        ok(await p.evaluate(() => VNV.etape === "rep" && (VNV.T.r || []).length === 0), "repêchage : « Revenir au duel d'avant » marche aussi" + tag); } }
    for (let k = 0; k < 6 && await p.evaluate(() => VNV.etape === "rep" && !awRepEtat(VNV.T).second); k++) { await p.click(".vn-c >> nth=0"); await p.waitForTimeout(320); }
    if (await etape(p) === "rep") { const sec = await p.evaluate(() => { const e = awRepEtat(VNV.T); return { s: e.second, t: document.querySelector(".vn-ov").innerText.replace(/\s+/g, " "), fin: awFinaliste(VNV.T.duels), d: e.duel, nf: vnIco(e.duel[1]) + " " + vnNom(e.duel[1]), ng: vnIco(e.duel[0]) + " " + vnNom(e.duel[0]), tot: 19 + e.total }; });
      ok(sec.d.indexOf(sec.fin) >= 0 && sec.s && /🥈 Ta 2e place/i.test(sec.t) && !/🔁 Repêchage/i.test(sec.t) && sec.t.indexOf("Pour ta 2e place : " + sec.nf + " (battu en finale par ton n°1) contre " + sec.ng + (sec.tot === 20 ? " (repêché)" : " (gagnant du repêchage)")) >= 0 && sec.t.indexOf("duel " + sec.tot + " / " + sec.tot) >= 0,
        "🥈 le dernier duel : en-tête « 🥈 Ta 2e place », les deux jeux nommés (battu en finale par ton n°1 / gagnant du repêchage), « duel " + sec.tot + " / " + sec.tot + " »" + tag, sec);
      if (!sombre && sec.s) await p.screenshot({ path: OUT + "/3c-deuxieme-place" + suf + ".png" }); }
    await bout(p, true);
    const ch = await p.evaluate(() => ({ e: VNV.etape, n: VNV.T.duels.length, t: document.querySelector(".vn-ov").innerText }));
    ok(ch.e === "fin" && ch.n === 19 && /Ton jeu de Noël préféré/.test(ch.t) && /🥈/.test(ch.t) && /🥉/.test(ch.t) && /Envoyer mon vote/.test(ch.t), "19 duels + repêchage → « 👑 Ton jeu de Noël préféré », 🥈 et 🥉, « Envoyer mon vote »" + tag, ch);
    ok((await imgsOk(p)).every(Boolean), "le préféré : son image s'affiche" + tag);
    await p.screenshot({ path: OUT + "/4-prefere" + suf + ".png" });
    await p.click('[data-vn="envoyer"]'); await p.waitForTimeout(500);
    const v = vn.filter(c => c.op === "voter");
    ok(v.length === 1 && Array.isArray(v[0].d) && v[0].d.length === 19 && new Set(v[0].d.flatMap(d => [d[0], d[1]])).size === 20 && v[0].d.every(d => d[2] === d[0] || d[2] === d[1]) && !("nom" in v[0]), "envoi : 19 duels valides, aucun nom dans la demande (la clé suffit)" + tag, v);
    { const d = v[0].d, r = v[0].r || [], c = d[18][2], fin = d[18][0] === c ? d[18][1] : d[18][0], R = d.slice(0, -1).filter(x => x[2] === c).map(x => x[0] === c ? x[1] : x[0]);
      ok(r.length === R.length && r.length >= 1 && r[r.length - 1].indexOf(fin) >= 0 && r.every(x => x[2] === x[0] || x[2] === x[1]) && r.slice(0, -1).flatMap(x => [x[0], x[1]]).every(x => R.indexOf(x) >= 0), "envoi : le repêchage avec (" + r.length + " duels : les battus du n°1, puis la 2e place contre le finaliste)" + tag, r); }
    const m = await p.evaluate(() => ({ e: VNV.etape, t: document.querySelector(".vn-ov").innerText }));
    ok(m.e === "merci" && /Tu as voté/.test(m.t), "merci : « ✅ Tu as voté ! »" + tag, m);
    await p.screenshot({ path: OUT + "/5-fin" + suf + ".png" });
    await p.click('[data-vn="fermer"]'); await p.waitForTimeout(400);
    const apres = await p.evaluate(() => ({ t: document.querySelector("#v-trophees .vn-band").innerText, pas: !!document.querySelector(".jx-switch .jx-pas:not([hidden])") }));
    ok(/Tu as voté/.test(apres.t) && !apres.pas, "après : « ✅ Tu as voté » dans le bandeau, plus de pastille" + tag, apres);
    const tb = await p.evaluate(() => { const t = [...document.querySelectorAll(".toast")].find(x => x.getBoundingClientRect().height > 0 && /Merci/.test(x.textContent)), n = document.querySelector(".nv-bulle");
      if (!t) return { ok: false, pas: "message" }; const a = t.getBoundingClientRect(); if (!n) return { ok: true, bulle: false }; const c = n.getBoundingClientRect(); return { ok: a.bottom <= c.top + 1 || a.top >= c.bottom - 1, t: [a.top, a.bottom], b: [c.top, c.bottom], bulle: true }; });
    ok(tb.ok, "le message « Merci ! Ton vote est enregistré » reste lisible : jamais sous la bulle « ✨ nouveaux objets »" + tag, tb);
    if (!sombre) { await p.screenshot({ path: OUT + "/6-a-vote" + suf + ".png" });
      await p.click("#v-trophees .vn-band"); await p.waitForTimeout(400);
      ok(/Revoter/.test(await p.evaluate(() => document.querySelector(".vn-ov").innerText)), "revote : « Revoter » et le préféré rappelé");
      await p.click('[data-vn="go"]'); await p.waitForTimeout(300); await bout(p); await p.click('[data-vn="envoyer"]'); await p.waitForTimeout(500);
      ok(vn.filter(c => c.op === "voter").length === 2, "revote : un 2e vote envoyé (le serveur garde le dernier)"); }
    ok(!(await p.evaluate(() => !!document.querySelector(".vt-chacun"))), "25/12 : rien de nominatif (pas de « top 5 de chacun » avant le résultat)" + tag);
    ok(!err.length, "25/12 : 0 erreur JS" + tag, err);
    await ctx.close();
  }
  { // la case du 18 telle que le joueur l'a connue
    const { ctx, p, err } = await ouvrir(b, "2026-12-26T09:30:00", { role: "perso", nom: "Kévin" }, { nouveaux: [9, 13, 22] });
    const n = await p.evaluate(() => [vnNom("suisaurore"), vnImg("suisaurore")]);
    ok(n[0] === "Dessine ton aurore boréale" && /aurore\.webp$/.test(n[1]), "case du 18 pas ouverte à tous : le joueur vote pour « Dessine ton aurore boréale » (son image)", n);
    const nv = await p.evaluate(async () => { const f = async u => (await fetch(u)).status; return { e: [vnIco("enquete"), vnNom("enquete"), vnCase("enquete"), await f(vnImg("enquete"))], ph: [vnIco("photo"), vnNom("photo"), vnCase("photo"), await f(vnImg("photo"))], o: [vnNom("orientation"), vnCase("orientation")],
      types: VN_JEUX.every(j => VN_TYPES[VN_TYPE[j]]), tous: (await Promise.all(VN_JEUX.map(j => f(vnImg(j))))).every(x => x === 200) }; });
    ok(nv.e.join("|") === "🔎|L'enquête de l'Atelier|case du 22 déc.|200" && nv.ph.join("|") === "📸|Le concours photo|case du 13 déc.|200" && nv.o[1] === "case du 9 déc.", "🔎 l'enquête (case du 22) et 📸 le concours photo (case du 13) : nom, icône, case et image", nv);
    ok(nv.types && nv.tous, "les 20 jeux ont leur image et leur type de jeu (ses goûts)", nv);
    // l'ordre d'un votant (awOrdre) : un tournoi connu
    const o = await p.evaluate(([d, r]) => { const L = awOrdre(d, r), T = awTopN(d, r, 5); return { L: L.map(x => x.c + ":" + x.pl + (x.eq ? "=" : "")), T: T.map(x => x.c), n: L.length }; }, [CHACUN["Théo"].d, CHACUN["Théo"].r]);
    { const d = CHACUN["Théo"].d, r = CHACUN["Théo"].r, z = r[r.length - 1];
      ok(o.n === 20 && o.T[0] === d[18][2] && o.T[1] === z[2] && o.T[2] === (z[0] === z[2] ? z[1] : z[0]) && o.T.length >= 5 && o.T.length <= 6, "l'ordre d'un votant : 🥇 son n°1, 🥈 le gagnant du duel pour la 2e place, 🥉 le perdant, puis 4e, 5e", o); }
    ok(await p.evaluate(([d]) => awOrdre(d, [])[1].c === awFinaliste(d) && awOrdre(d, null)[0].c === d[18][2], [CHACUN["Théo"].d]), "sans repêchage (ancien vote) : 🥈 = le finaliste");
    ok(await p.evaluate(([d, r]) => { const z = r.map(x => x.slice()); z[0][2] = "pile"; return awOrdre(d, z)[1].c === awFinaliste(d); }, [CHACUN["Théo"].d, CHACUN["Théo"].r]), "un repêchage qui ne colle pas au tournoi : ignoré (🥈 = le finaliste)");
    ok(!err.length, "26/12 : 0 erreur JS", err); await ctx.close();
  }
  // ---------- D · le 31/12 : déjà voté (le serveur le dit) ----------
  { const { ctx, p, err } = await ouvrir(b, "2026-12-31T22:30:00", { role: "perso", nom: "Clément" }, { serveur: { mon: tournoi(JEUX) } });
    const r = await p.evaluate(() => ({ t: (document.querySelector("#v-trophees .vn-band") || {}).innerText || "", pas: !!document.querySelector(".jx-switch .jx-pas:not([hidden])") }));
    ok(/Tu as voté/.test(r.t) && /Les cadeaux du traîneau/.test(r.t) && !r.pas, "31/12 : le serveur dit « déjà voté » → « ✅ Tu as voté » (avec le préféré), pas de pastille", r);
    await p.evaluate(() => ouvrirVoteNoel()); await p.waitForTimeout(500);
    ok(await p.evaluate(() => !document.querySelector(".vt-chacun") && !/Théo|Kévin|Devlin|Nicolas/.test(document.querySelector(".vn-ov").innerText.replace(/Pas encore voté :[^\n]*/, ""))), "31/12 : avant le résultat, aucun vote nominatif (seulement qui n'a pas encore voté)");
    ok(!err.length, "31/12 : 0 erreur JS", err); await ctx.close(); }
  // ---------- E2 · v22.86 (Théo, 10/12) : en février, les résultats dans 🏆 Classement › 📜 Mois passés ----------
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err } = await ouvrir(b, "2027-02-05T10:00:00", { role: "perso", nom: "Devlin" }, { sombre });
    await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .regles, .nvs, .ba, .nv-bulle").forEach(x => x.remove()); jxChoisir("jeux"); jxChoisirOnglet("classement"); JX_ARCHV.on = true; allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    const s0 = await p.evaluate(() => { const d = document.querySelector(".vn-arch-d"); if (!d) return null; d.open = true; d.scrollIntoView({ block: "start" }); return true; }); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const d = document.querySelector(".vn-arch-d"); return d ? { t: d.innerText, pod: d.querySelectorAll(".vn-pod figure").length, l: d.querySelectorAll(".vn-l li").length } : null; });
    ok(!!s0 && r && r.pod === 3 && r.l === 17 && /Le jeu de Noël préféré/.test(r.t) && /vote de chacun/.test(r.t) && /Son top 5/.test(r.t) && /% = part des duels gagnés · 👑 = préféré d'un pilote/.test(r.t) && !/€/.test(r.t), "5/2 : 📜 Mois passés › 🗳️ Le jeu de Noël préféré (podium + 17 lignes en % + le top 5 de chacun)" + tag, r && { pod: r.pod, l: r.l });
    ok(!(await p.evaluate(() => !!document.querySelector(".ba"))), "5/2 : aucune bande-annonce toute seule" + tag);
    ok(!(await deborde("#v-trophees")(p)).length, "5/2 : rien ne déborde" + tag, await deborde("#v-trophees")(p));
    await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .regles, .nvs, .ba, .nv-bulle, .mj-rev, [aria-modal=true]").forEach(x => x.remove()); const d = document.querySelector(".vn-arch-d"); if (d) d.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(300);
    await p.screenshot({ path: OUT + "/10-archives" + suf + ".png" });
    ok(!err.length, "5/2 : 0 erreur JS" + tag, err); await ctx.close(); }
  // ---------- E · le 1/1/2027 : résultats ----------
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err, vn } = await ouvrir(b, "2027-01-01T10:00:00", { role: "perso", nom: "Devlin" }, { sombre });
    await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .regles:not(.vn-ov), .nvs, .ba").forEach(x => x.remove()); vnAnnonceUneFois(); }); await p.waitForTimeout(3500);
    await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .regles:not(.vn-ov), .nvs, .ba").forEach(x => x.remove()); }); await p.waitForTimeout(3500);
    // v22.85 (Théo, 10/12) : plus de fenêtre toute seule le 1/1 ; les résultats s'ouvrent en touchant le bandeau
    ok(!(await p.evaluate(() => !!document.querySelector(".vn-ov"))), "1/1 : aucune fenêtre ne s'ouvre toute seule" + tag);
    await p.evaluate(() => { try { allerA("trophees"); rendreTrophees(); } catch (e) { } }); await p.waitForTimeout(800);
    await p.evaluate(() => ouvrirVoteNoel({ etape: "res" })); await p.waitForTimeout(800);
    const a = await p.evaluate(() => { const o = document.querySelector(".vn-ov"); return o ? { t: o.innerText, pod: o.querySelectorAll(".vn-pod figure").length, l: o.querySelectorAll(".vn-l li").length } : null; });
    ok(!!a && a.pod === 3 && a.l === 17 && /🥇/.test(a.t) && /91 %/.test(a.t) && /préféré de 3 pilotes/.test(a.t), "1/1 : les résultats s'ouvrent (podium 🥇🥈🥉 + 17 lignes en %)" + tag, a);
    ok(a && !/€/.test(a.t), "1/1 : aucun montant" + tag);
    // 👀 le top 5 de chacun (après le résultat)
    const c0 = await p.evaluate(() => { const z = document.querySelector(".vn-ov .vt-chacun"); if (!z) return null; z.scrollIntoView({ block: "center" });
      return { noms: [...z.querySelectorAll(".vt-nom")].map(x => x.textContent), sel: (z.querySelector('.vt-nom[aria-pressed="true"]') || {}).textContent, vis: z.querySelectorAll(".vt-son:not([hidden])").length }; });
    ok(!!c0 && c0.noms.join() === "Clément,Devlin,Kévin,Nicolas,Théo" && c0.vis === 1, "1/1 : « 🗳️ Le vote de chacun » : les 5 noms sur une ligne, un seul vote affiché" + tag, c0);
    await p.click('.vn-ov .vt-nom:has-text("Kévin")'); await p.waitForTimeout(250);
    const c1 = await p.evaluate(() => { const z = document.querySelector('.vn-ov .vt-son:not([hidden])'), L = [...z.querySelectorAll(".vt-v li")], r = L.map(x => x.getBoundingClientRect());
      return { qui: z.dataset.vtSon, n: L.length, pl: L.map(x => x.querySelector(".vt-pl").textContent).join(""), lignes: r.slice(0, 3).every(x => Math.abs(x.top - r[0].top) < 2) && r[3].top > r[0].top + 20 && Math.abs(r[4].top - r[3].top) < 2, propre: L.every(x => { const n = x.querySelector(".vt-n"), f = parseFloat(getComputedStyle(n).fontSize); return f >= 11 && n.scrollHeight <= 2 * parseFloat(getComputedStyle(n).lineHeight) + 3 && n.scrollWidth <= n.clientWidth + 1 && getComputedStyle(n).overflowWrap === "normal"; }), titre: (z.closest(".vt-chacun").querySelector(".vt-t") || {}).textContent, sous: (z.querySelector(".vt-cat") || {}).textContent, g: (z.querySelector(".vt-gout") || {}).textContent || "", noms: L.map(x => x.querySelector(".vt-n").textContent),
        img: L.every(x => x.querySelector("img")), or: getComputedStyle(L[0].querySelector(".vt-pl")).backgroundImage }; });
    { const k = CHACUN["Kévin"], z = k.r[k.r.length - 1];
      ok(c1.qui === "Kévin" && c1.n >= 5 && c1.n <= 6 && /^12345/.test(c1.pl) && c1.lignes && c1.propre && /🗳️ Le vote de chacun/.test(c1.titre) && /Son top 5/.test(c1.sous) && c1.img && /gradient/.test(c1.or), "toucher « Kévin » : « 🗳️ Le vote de chacun › Son top 5 », vignettes 3 puis 2, noms jamais coupés (≥ 11 px, 2 lignes au plus), badges 1 à 5, le 1er en or" + tag, c1);
      ok(await p.evaluate(([c, w]) => { const z = document.querySelector('.vn-ov .vt-son:not([hidden])'), n = [...z.querySelectorAll(".vt-n")].map(x => x.textContent), e = [...z.querySelectorAll(".vt-e")].map(x => x.textContent); return n[0] === vnCourt(c) && n[1] === vnCourt(w) && e[0] === vnIco(c) && e[1] === vnIco(w) && e.length === n.length; }, [k.d[18][2], z[2]]), "son 🥇 = son n°1, son 🥈 = le gagnant de son duel pour la 2e place" + tag);
      ok(/Ses goûts : (🏃|⚡|🧠|👀|🎯|🧩|🎨)/.test(c1.g), "« Ses goûts : … » (son type de jeu préféré)" + tag, c1.g); }
    ok(!(await deborde(".vn-ov")(p)).length, "1/1 : le top 5 de chacun ne déborde pas" + tag, await deborde(".vn-ov")(p));
    ok((await imgsOk(p)).every(Boolean), "1/1 : les vignettes s'affichent" + tag);
    await p.evaluate(() => { const z = document.querySelector(".vn-ov .vt-chacun"); z.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(200);
    await p.screenshot({ path: OUT + "/7b-top5-chacun" + suf + ".png" });
    await p.evaluate(() => { const c = document.querySelector(".vn-ov .vn-corps"); if (c) c.scrollTop = 0; });
    ok((await imgsOk(p)).every(Boolean), "1/1 : les images du podium s'affichent" + tag);
    ok(!(await deborde(".vn-ov")(p)).length, "1/1 : rien ne déborde" + tag, await deborde(".vn-ov")(p));
    await p.screenshot({ path: OUT + "/7-resultat" + suf + ".png" });
    await p.evaluate(() => document.querySelector(".vn-ov .rg-x").click()); await p.waitForTimeout(300);
    const band = await p.evaluate(() => (document.querySelector("#v-trophees .vn-band") || {}).innerText || "");
    ok(!band, "1/1 : plus de bandeau des résultats dans 🎮 Jouer (rangé le 28/12/2026)" + tag, band);
    await p.evaluate(() => { jxChoisirOnglet("stats"); rendreTrophees(); }); await p.waitForTimeout(800); ok(await p.evaluate(() => !document.querySelector("#vn-stats") && !!document.querySelector('[data-jx27-n26="1"]')), "1/1 : « 🎮 Saison 2027 » : plus rien de Noël, il est rangé dans « 🎄 Noël 2026 »" + tag); await p.click('[data-jx27-n26="1"]'); await p.waitForTimeout(800); await p.evaluate(() => scrollTo(0, 0));
    const st = await p.evaluate(() => { const s = document.querySelector("#vn-stats"); return s ? { t: s.innerText, pod: s.querySelectorAll(".vn-pod figure").length, apres: !!(document.querySelector("#v-trophees .jxc").compareDocumentPosition(s) & 4), haut: s.getBoundingClientRect().top < innerHeight } : null; });
    ok(st && st.apres, "🎄 Noël 2026 : le classement d'abord, le vote du jeu préféré après (v24.84)", st);
    ok(!!st && st.pod === 3 && /jeu de Noël préféré/.test(st.t), "1/1 : 🎮 Jeux › 📊 🏆 Classement › 🎄 Noël 2026 : le podium du vote et le classement en %" + tag, st);
    ok(!(await deborde("#v-trophees")(p)).length, "1/1 : Stats, rien ne déborde" + tag, await deborde("#v-trophees")(p));
    await p.evaluate(() => { const s = document.querySelector("#vn-stats"); if (s) s.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(200);
    await p.screenshot({ path: OUT + "/8-stats" + suf + ".png" });
    if (!sombre) { await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes); await p.waitForTimeout(1500);
      await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .regles:not(.vn-ov), .nvs, .ba").forEach(x => x.remove()); try { allerA("trophees"); rendreTrophees(); } catch (e) { } }); await p.waitForTimeout(4000);
      ok(!(await p.evaluate(() => !!document.querySelector(".vn-ov"))), "1/1, rechargé : pas de 2e annonce"); }
    ok(!vn.some(c => c.op === "voter"), "1/1 : rien d'envoyé" + tag);
    ok(!err.length, "1/1 : 0 erreur JS" + tag, err);
    await ctx.close();
  }
  // ---------- F · 🏁 (Théo, 08/12) les 5 ont voté le 27/12 : résultats tout de suite, vote fermé ----------
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    { // Nicolas vote le dernier
      const { ctx, p, err, vn } = await ouvrir(b, "2026-12-27T20:00:00", { role: "perso", nom: "Nicolas" }, { sombre, serveur: { dernier: true } });
      await p.click("#v-trophees .vn-band"); await p.waitForTimeout(400); await p.click('[data-vn="go"]'); await p.waitForTimeout(300); await bout(p); await p.click('[data-vn="envoyer"]'); await p.waitForTimeout(600);
      const m = await p.evaluate(() => document.querySelector(".vn-ov").innerText);
      ok(/Tu étais le dernier/.test(m) && /les 5 pilotes ont voté/.test(m) && /Voir les résultats/.test(m), "27/12, le 5e vote : « Tu étais le dernier… le vote est fermé », bouton « Voir les résultats »" + tag, m);
      await p.click('[data-vn="res"]'); await p.waitForTimeout(400);
      const r = await p.evaluate(() => ({ pod: document.querySelectorAll(".vn-ov .vn-pod figure").length, l: document.querySelectorAll(".vn-ov .vn-l li").length }));
      ok(r.pod === 3 && r.l === 17 && await p.evaluate(() => !!document.querySelector(".vn-ov .vt-chacun")), "27/12 : le podium, le classement en % et le top 5 de chacun tout de suite" + tag, r);
      await p.evaluate(() => document.querySelector(".vn-ov .rg-x").click()); await p.waitForTimeout(3500);
      ok(!(await p.evaluate(() => !!document.querySelector(".vn-ov"))), "27/12 : résultats déjà vus depuis le merci : pas d'annonce en plus" + tag);
      ok(!err.length, "27/12, Nicolas : 0 erreur JS" + tag, err); await ctx.close(); }
    { // Kévin ouvre l'appli après
      const { ctx, p, err, vn } = await ouvrir(b, "2026-12-27T21:00:00", { role: "perso", nom: "Kévin" }, { sombre, serveur: { complet: true, mon: tournoi(JEUX) } });
      await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .regles:not(.vn-ov), .nvs, .ba").forEach(x => x.remove()); vnAnnonceUneFois(); }); await p.waitForTimeout(3500);
      ok(!(await p.evaluate(() => !!document.querySelector(".vn-ov"))), "27/12, Kévin : aucune fenêtre toute seule (v22.85)" + tag);
      await p.evaluate(() => { try { allerA("trophees"); rendreTrophees(); } catch (e) { } }); await p.waitForTimeout(800);
      await p.click("#v-trophees .vn-band"); await p.waitForTimeout(800);
      const a = await p.evaluate(() => { const o = document.querySelector(".vn-ov"); return o ? { t: o.innerText, pod: o.querySelectorAll(".vn-pod figure").length, go: !!o.querySelector('[data-vn="go"]') } : null; });
      ok(!!a && /5 pilotes ont voté/.test(a.t) && a.pod === 3 && !a.go, "27/12, Kévin : le bandeau ouvre les résultats tout de suite (« les 5 pilotes ont voté »), sans bouton pour revoter" + tag, a);
      ok(a && !/€/.test(a.t), "27/12 : jamais un montant" + tag);
      await p.screenshot({ path: OUT + "/9-resultat-anticipe" + suf + ".png" });
      await p.evaluate(() => document.querySelector(".vn-ov .rg-x").click()); await p.waitForTimeout(300);
      await p.evaluate(() => ouvrirAvent()); await p.waitForTimeout(500);
      const z = await p.evaluate(() => ({ band: (document.querySelector("#v-trophees .vn-band") || {}).textContent || "", cal: !!document.querySelector(".av-ov .vn-avent"), pas: typeof vnAFaire === "function" && vnAFaire() }));
      ok(/les résultats/.test(z.band) && !z.cal && !z.pas, "27/12 : bandeau des résultats, plus de bouton de vote dans le calendrier, pas de pastille" + tag, z);
      await p.evaluate(() => { document.querySelectorAll(".av-ov").forEach(x => x.remove()); ouvrirVoteNoel(); }); await p.waitForTimeout(400);
      ok(await p.evaluate(() => VNV.etape === "res" && !document.querySelector('.vn-ov [data-vn="go"]')), "27/12 : rouvrir le vote montre les résultats (plus de revote)" + tag);
      await p.evaluate(() => document.querySelector(".vn-ov .rg-x").click());
      if (!sombre) { await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes); await p.waitForTimeout(1500);
        await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .regles:not(.vn-ov), .nvs, .ba").forEach(x => x.remove()); try { allerA("trophees"); rendreTrophees(); } catch (e) { } }); await p.waitForTimeout(4000);
        ok(!(await p.evaluate(() => !!document.querySelector(".vn-ov"))), "27/12, rechargé : pas de 2e annonce"); }
      ok(!vn.some(c => c.op === "voter"), "27/12, Kévin : rien d'envoyé" + tag);
      ok(!err.length, "27/12, Kévin : 0 erreur JS" + tag, err); await ctx.close(); }
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON :\n- " + ko.join("\n- ") : "\nTout est OUI · captures : " + OUT);
  process.exit(ko.length ? 1 : 0);
})();
