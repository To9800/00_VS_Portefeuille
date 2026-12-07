/* Test (05/12/2026) · 📸 le concours photo des cartes 3D (js/photo.js ; serveur app_scripts/versus/Photo.js, testé par outils/tester-photo.js).
   Fausses données uniquement ; le serveur (https://script.google.com/**) est intercepté.
   Vérifie : 🆕 la bascule (un joueur garde « Le compte à rebours » tant que la case 13 n'est pas ouverte à tous, l'admin voit le concours) ;
   la photo se prend VRAIMENT sur la carte 3D (vue Visite) et part au serveur en JPEG ; phase photos (« 3 photos sur 5 », sa photo seule, jamais
   celles des autres) ; vote dès les 5 photos (« 📸 Les 5 photos sont là : à toi de voter ! ») ; filet de sécurité (« 4 photos sur 5 ») ; le vote
   (top 4, pas sa photo, « n votes sur 5 ») ; le résultat ; +2 dans la course au roi ; la carte postale dans la vitrine et le lien des stats ;
   aucun montant ; rien ne déborde à 390 px, clair et sombre ; 0 erreur JS.
   Lancer depuis la racine : python3 -m http.server 8881 &  puis  PORT=8881 node outils-tests/tphoto.js   (CAPTURES=dossier pour les images ; NAV=firefox) */
const pw = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8881, URL = "http://localhost:" + PORT + "/index.html", NAV = process.env.NAV || "chromium";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-13T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const DATES = { photoDe: 20261213, photoA: 20261219, voteDe: 20261220, voteA: 20261223, finaleA: 202612242000, resultat: 20261224 };
const base = o => Object.assign({ id: "noel2026", titre: "Le concours photo de Noël", carte: "l'Atelier du Père Noël", circuit: "abudhabi", avent: 13, dates: DATES, peut: true, points: [5, 3, 2, 1], bonus: 2, aVote: false }, o);
const TOKS = ["t0aaaa", "t1bbbb", "t2cccc", "t3dddd", "t4eeee"];
const VUES = {
  photo: base({ phase: "photo", nb: 3, compte: { photos: 3, votes: 0, sur: 5 }, votes: { n: 0, sur: 5 }, moi: { ms: 1, tok: TOKS[0] } }),
  vide: base({ phase: "photo", nb: 0, compte: { photos: 0, votes: 0, sur: 5 }, votes: { n: 0, sur: 5 }, moi: null }),
  vote5: base({ phase: "vote", voteAvant: true, nb: 5, compte: { photos: 5, votes: 2, sur: 5 }, votes: { n: 2, sur: 5 }, moi: { ms: 1, tok: TOKS[0] }, photos: TOKS.map((t, i) => ({ tok: t, mienne: i === 0 })), monVote: [] }),
  filet: base({ phase: "vote", nb: 4, compte: { photos: 4, votes: 0, sur: 5 }, votes: { n: 0, sur: 5 }, moi: { ms: 1, tok: TOKS[0] }, photos: TOKS.slice(0, 4).map((t, i) => ({ tok: t, mienne: i === 0 })), monVote: [] }),
  finale: base({ phase: "finale", nb: 5, compte: { photos: 5, votes: 5, sur: 5 }, votes: { n: 5, sur: 5 }, aVote: true, moi: { ms: 1, tok: TOKS[0] },
    finale: { photos: [{ tok: TOKS[2], mienne: false }, { tok: TOKS[1], mienne: false }], compte: { n: 1, sur: 3 }, peut: true, enFinale: false, monChoix: null } }),
  finaleAuteur: base({ phase: "finale", nb: 5, compte: { photos: 5, votes: 5, sur: 5 }, votes: { n: 5, sur: 5 }, aVote: true, moi: { ms: 1, tok: TOKS[0] },
    finale: { photos: [{ tok: TOKS[0], mienne: true }, { tok: TOKS[1], mienne: false }], compte: { n: 0, sur: 3 }, peut: false, enFinale: true, monChoix: null } }),
  exaequo: base({ phase: "resultat", nb: 5, compte: { photos: 5, votes: 5, sur: 5 }, votes: { n: 5, sur: 5 }, aVote: true, moi: { ms: 1, tok: TOKS[0] }, gagnant: null, gagnants: ["Kévin", "Clément"], exaequo: true,
    finaleRes: { noms: ["Kévin", "Clément"], voix: { "Kévin": 1, "Clément": 1 } },
    resultat: [{ nom: "Kévin", tok: TOKS[1], pts: 13, voix: 4, vote: true, gagnant: true }, { nom: "Clément", tok: TOKS[2], pts: 13, voix: 4, vote: true, gagnant: true }, { nom: "Devlin", tok: TOKS[3], pts: 8, voix: 4, vote: false },
      { nom: "Théo", tok: TOKS[0], pts: 7, voix: 3, vote: true }, { nom: "Nicolas", tok: TOKS[4], pts: 0, voix: 0, vote: true }] }),
  resultat: base({ phase: "resultat", nb: 5, compte: { photos: 5, votes: 4, sur: 5 }, votes: { n: 4, sur: 5 }, aVote: true, moi: { ms: 1, tok: TOKS[0] }, gagnant: "Kévin",
    resultat: [{ nom: "Kévin", tok: TOKS[1], pts: 11, voix: 4, vote: true, gagnant: true }, { nom: "Clément", tok: TOKS[2], pts: 11, voix: 4, vote: true }, { nom: "Théo", tok: TOKS[0], pts: 6, voix: 4, vote: true },
      { nom: "Nicolas", tok: TOKS[4], pts: 1, voix: 1, vote: true }, { nom: "Devlin", tok: TOKS[3], pts: 1, voix: 2, vote: false }] })
};
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); if (!c) ko++; };
let IMGS = [];
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], posts = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|WebGL|GPU stall|GL Driver/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-13T10:00:00"));
  const etat = { vue: o.vue === undefined ? "photo" : o.vue };
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); posts.push(c);
    let rep;
    if (c.action === "photo") {
      const V = etat.vue ? JSON.parse(JSON.stringify(VUES[etat.vue])) : null;
      if (c.op === "image") rep = { ok: true, id: c.id, tok: c.tok, image: IMGS[Math.max(0, TOKS.indexOf(c.tok))] };
      else if (c.op === "cartes") rep = { ok: true, cartes: o.cartes ? [{ id: "noel2026", titre: "Le concours photo de Noël", quand: 202612, carte: "l'Atelier du Père Noël", gagnant: "Kévin", tok: TOKS[1] }] : [] };
      else if (c.op === "envoyer") { const W = JSON.parse(JSON.stringify(VUES.photo)); W.compte.photos = 4; rep = { ok: true, message: "📸 Photo envoyée.", photo: W }; }
      else if (c.op === "voter" && c.choix) { V.finale.monChoix = c.choix; V.finale.compte.n++; rep = { ok: true, message: "⚖️ Voix enregistrée (" + V.finale.compte.n + " sur 3).", photo: V }; etat.vue = null; etat.apres = V; }
      else if (c.op === "voter") { V.aVote = true; V.monVote = c.ordre; V.compte.votes++; rep = { ok: true, message: "🗳️ Vote enregistré (" + V.compte.votes + " votes sur 5).", photo: V }; etat.vue = null; etat.apres = V; }
      else rep = { ok: true, photo: etat.apres || V };
    } else if (c.action === "avent" && c.op === "historique") rep = { ok: true, historique: { courant: null, archives: [] } };
    else if (c.action === "avent") rep = { ok: true, ouvert: true, aujourdhui: 20261213, cases: [13], classements: {}, roi: [], mes: {}, photoBonus: o.bonus ? { "Kévin": 2 } : {}, nouveaux: o.nouveaux || [] };
    else if (c.action === "tickets" || c.action === "mj") rep = { ok: true, ouvert: false };
    else if (c.action === "tresors") rep = { ok: true, tresors: [], trouves: [], total: 0 };
    else if (c.action === "journal") rep = { ok: true, journal: [] };
    else if (c.action === "demarrage") rep = { ok: false, erreur: "format", message: "Action inconnue." };
    else rep = donnees(o.session);
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await p.addInitScript(f => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const [a, v] = k.split(/:(.*)/); localStorage.setItem("versus." + a, v); }
    localStorage.setItem("versus.api", "https://script.google.com/macros/s/faux/exec"); if (f.adminOn) sessionStorage.setItem("versus.adminOn", "1"); }, { adminOn: !!o.adminOn });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .av-case").forEach(x => x.remove()));
  await p.evaluate(() => typeof chargerAvent === "function" && chargerAvent(true)).catch(() => { }); await p.waitForTimeout(600);
  return { ctx, p, err, posts, etat };
}
const deborde = p => p.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll(".av-case *, .ph-barre *, .ph-apercu *, .ph-cp *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1); }).map(e => e.className || e.tagName).slice(0, 5); });
const cap = async (p, nom) => { await p.screenshot({ path: path.join(DOSSIER, nom + ".png") }); };
async function ouvrir13(p) { await p.evaluate(() => { document.querySelectorAll(".av-case").forEach(x => x.remove()); ouvrirCaseAvent(13); }); await p.waitForTimeout(900); }
const zoneEnBas = p => p.evaluate(() => { const z = document.querySelector(".ph-zone"); if (z) z.scrollIntoView({ block: "start" }); });

(async () => {
  const b = await pw[NAV].launch();
  // de fausses photos JPEG (dessinées dans un navigateur, jamais une vraie photo)
  { const ctx = await b.newContext(), p = await ctx.newPage();
    IMGS = await p.evaluate(() => ["#2B4A8F", "#B4372E", "#2E7D4F", "#C98A1B", "#6A3FA0"].map((c, i) => { const v = document.createElement("canvas"); v.width = 480; v.height = 360; const g = v.getContext("2d");
      const gr = g.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, "#0B1640"); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 480, 360); g.fillStyle = "#fff"; g.font = "bold 90px sans-serif"; g.fillText(["🎄", "🛷", "⛄", "🎁", "⭐"][i], 180, 220); return v.toDataURL("image/jpeg", .8); }));
    await ctx.close(); }

  // 1 · 🆕 la bascule : un joueur garde l'ancienne case tant que la case 13 n'est pas ouverte à tous
  { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Clément" } });
    await ouvrir13(p); const t = await p.evaluate(() => document.querySelector(".av-case h3").textContent + "|" + !!document.querySelector(".ph-zone") + "|" + !!document.querySelector(".av-rebours"));
    ok(/compte à rebours/.test(t) && /\|false\|true$/.test(t), "bascule fermée : le joueur voit toujours « Le compte à rebours » (pas le concours)", t);
    ok(!err.length, "0 erreur JS (joueur, bascule fermée)", err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Clément" }, nouveaux: [13] });
    await ouvrir13(p); const t = await p.evaluate(() => document.querySelector(".av-case h3").textContent);
    ok(/concours photo/.test(t), "bascule ouverte (nouveaux: [13]) : le joueur voit le concours photo", t); ok(!err.length, "0 erreur JS (joueur, bascule ouverte)", err); await ctx.close(); }

  // 2 · la photo sur la carte 3D (admin, clair)
  { const { ctx, p, err, posts, etat } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "vide" });
    await ouvrir13(p); await cap(p, "ph-0-case-vide-clair");
    ok(/Aller prendre ma photo/.test(await p.textContent(".ph-zone")), "admin (avant validation) : la case 13 montre le concours et le bouton « 📸 Aller prendre ma photo »");
    await p.click("[data-ph-carte]"); await p.waitForTimeout(2500);
    const ok3d = await p.waitForFunction(() => typeof GP_INST !== "undefined" && GP_INST && GP_INST.api && GP_INST.api.type === "3d", null, { timeout: 15000 }).then(() => true).catch(() => false);
    ok(ok3d && !(await p.$(".av-case")) && await p.isVisible(".ph-barre"), "le bouton ferme le calendrier, ouvre la carte 3D (vue Visite) et pose la barre « 📸 Prendre la photo »", { ok3d });
    await p.waitForTimeout(1500); await cap(p, "ph-1-cadrage-clair");
    await p.click("[data-ph-prendre]"); await p.waitForSelector(".ph-apercu img", { timeout: 5000 }).catch(() => { });
    const src = await p.evaluate(() => { const i = document.querySelector(".ph-apercu img"); return i ? i.src : ""; });
    const vide = await p.evaluate(s => new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = 40; c.height = 30; const g = c.getContext("2d"); g.drawImage(im, 0, 0, 40, 30);
      const d = g.getImageData(0, 0, 40, 30).data; let mn = 255, mx = 0; for (let k = 0; k < d.length; k += 4) { const v = d[k] + d[k + 1] + d[k + 2]; mn = Math.min(mn, v); mx = Math.max(mx, v); } res(mx - mn); }; im.onerror = () => res(-1); im.src = s; }), src);
    ok(/^data:image\/jpeg/.test(src) && src.length > 2000 && src.length <= 150000 && vide > 40, "📸 la photo est prise sur la carte 3D : un JPEG de " + Math.round(src.length / 1000) + " k caractères, pas une image vide (écart de lumière " + vide + ")");
    await cap(p, "ph-2-apercu-clair");
    await p.click("[data-ph-envoyer]"); await p.waitForTimeout(800);
    const env = posts.find(c => c.action === "photo" && c.op === "envoyer");
    ok(env && env.id === "noel2026" && env.image === src && !(await p.$(".ph-apercu")) && !(await p.$(".ph-barre")), "« Envoyer » : la photo part au serveur, l'aperçu et la barre se ferment", env && { id: env.id, n: (env.image || "").length });
    ok(!err.length, "0 erreur JS (prise de vue, " + NAV + ")", err); await ctx.close(); }

  // 3 · les phases, en clair et en sombre
  for (const sombre of [false, true]) { const th = sombre ? "sombre" : "clair";
    { const { ctx, p, err, posts } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "photo", sombre });
      await ouvrir13(p); await p.waitForTimeout(600); const t = await p.textContent(".ph-zone");
      ok(/3 photos sur 5/.test(t) && /Refaire ma photo/.test(t) && await p.$("img[data-ph-tok][src]"), "phase photos (" + th + ") : « 3 photos sur 5 », ta photo, « Refaire »", t.slice(0, 120));
      ok(posts.filter(c => c.op === "image").every(c => c.tok === TOKS[0]), "phase photos : seule SA photo est demandée au serveur, jamais celle des autres");
      await zoneEnBas(p); await cap(p, "ph-3-phase-photos-" + th); ok(!(await deborde(p)).length, "rien ne déborde à 390 px (phase photos, " + th + ")", await deborde(p)); ok(!err.length, "0 erreur JS", err); await ctx.close(); }
    { const { ctx, p, err, posts } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "vote5", sombre });
      await ouvrir13(p); await p.waitForTimeout(800); const t = await p.textContent(".ph-zone");
      ok(/5 pts de vote à sa photo préférée, 3 à la 2e, 2 à la 3e, 1 à la 4e/.test(t) && /au plus tard le 23 décembre à 23 h 59 ; en cas d'égalité en tête, finale jusqu'au 24 décembre à 20 h/.test(t), "règle affichée (" + th + ") : barème 5·3·2·1, 1er vote jusqu'au 23 à 23 h 59, finale jusqu'au 24 à 20 h", t.slice(-420));
      ok(/📸 Les 5 photos sont là : à toi de voter !/.test(t) && /2 votes sur 5/.test(t), "vote dès les 5 photos (" + th + ") : le message bien visible et « 2 votes sur 5 »", t.slice(0, 140));
      await zoneEnBas(p); await cap(p, "ph-4-vote-5-photos-" + th);
      ok(await p.$eval('[data-ph-classer="' + TOKS[0] + '"]', e => e.disabled) && await p.$eval("[data-ph-voter]", e => e.disabled), "sa propre photo n'est pas choisissable ; « Valider » attend le top 4");
      for (const t2 of [TOKS[2], TOKS[4], TOKS[1], TOKS[3]]) await p.click('[data-ph-classer="' + t2 + '"]');
      const rangs = await p.$$eval(".ph-it .ph-badge:not(.moi)", l => l.map(x => x.textContent).join(","));
      ok(rangs.split(",").sort().join() === "1,2,3,4" && !(await p.$eval("[data-ph-voter]", e => e.disabled)), "toucher 4 photos les classe 1 · 2 · 3 · 4, « Valider mon vote » s'allume", rangs);
      await zoneEnBas(p); await cap(p, "ph-5-vote-classe-" + th);
      await p.click("[data-ph-voter]"); await p.waitForTimeout(700); const v = posts.find(c => c.op === "voter");
      ok(v && v.ordre.join() === [TOKS[2], TOKS[4], TOKS[1], TOKS[3]].join() && /3 votes sur 5/.test(await p.textContent(".ph-zone")) && /tu as voté/.test(await p.textContent(".ph-zone")), "le vote part dans l'ordre choisi ; « 3 votes sur 5 · ✓ tu as voté », aucun nom", v && v.ordre);
      ok(!/Kévin|Clément|Devlin|Nicolas/.test(await p.textContent(".ph-zone")), "pendant le vote : aucun nom d'auteur affiché");
      ok(!(await deborde(p)).length, "rien ne déborde (vote, " + th + ")", await deborde(p)); ok(!err.length, "0 erreur JS", err); await ctx.close(); }
    { const { ctx, p, err } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "filet", sombre });
      await ouvrir13(p); await p.waitForTimeout(700); const t = await p.textContent(".ph-zone");
      ok(/Le vote est ouvert \(4 photos sur 5\)/.test(t) && (await p.$$(".ph-it")).length === 4 && /3 à classer/.test(t), "🛟 filet de sécurité (" + th + ") : « vote ouvert (4 photos sur 5) », les 3 photos des autres à classer", t.slice(0, 160));
      await zoneEnBas(p); await cap(p, "ph-6-filet-" + th); ok(!err.length, "0 erreur JS", err); await ctx.close(); }
    { const { ctx, p, err } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "resultat", sombre, bonus: true });
      await ouvrir13(p); await p.waitForTimeout(800); const t = await p.textContent(".ph-zone");
      ok(/Kévin gagne le concours photo : \+2 points/.test(t) && /n'a pas voté : ne peut pas gagner/.test(t) && (await p.$$(".ph-res li")).length === 5, "résultat (" + th + ") : le gagnant, +2, et « Devlin n'a pas voté : ne peut pas gagner »", t.slice(0, 160));
      await zoneEnBas(p); await cap(p, "ph-7-resultat-" + th);
      const roi = await p.evaluate(() => htmlCourseRoi());
      ok(/avr-ph[^>]*>📸 \+2/.test(roi) && /Kévin/.test(roi), "course au roi de Noël : « 📸 +2 » à côté de Kévin (bonus du serveur ajouté aux points)");
      ok(!(await deborde(p)).length, "rien ne déborde (résultat, " + th + ")", await deborde(p)); ok(!err.length, "0 erreur JS", err); await ctx.close(); }
    { const { ctx, p, err, posts } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "finale", sombre });
      await ouvrir13(p); await p.waitForTimeout(800); const t = await p.textContent(".ph-zone");
      ok(/⚖️ Égalité ! Finale entre 2 photos : à toi de départager/.test(t) && (await p.$$(".ph-it")).length === 2 && /1 voix sur 3/.test(t) && /24 décembre à 20 h/.test(t), "⚖️ finale (" + th + ") : le message bien visible, les 2 photos à égalité seulement, « 1 voix sur 3 », limite le 24 à 20 h", t.slice(0, 200));
      ok(!/Kévin|Clément|Devlin|Nicolas|pts/.test(t) && await p.$eval("[data-ph-fvoter]", e => e.disabled), "finale anonyme (aucun nom, aucun point) ; « Valider » attend un choix");
      await p.click('[data-ph-finale="' + TOKS[1] + '"]'); await p.click('[data-ph-finale="' + TOKS[2] + '"]');
      ok((await p.$$(".ph-it.choisie")).length === 1 && await p.$eval('[data-ph-finale="' + TOKS[2] + '"]', e => e.classList.contains("choisie")), "une seule photo choisie à la fois (une voix)");
      await zoneEnBas(p); await cap(p, "ph-9-finale-" + th);
      await p.click("[data-ph-fvoter]"); await p.waitForTimeout(600); const v = posts.find(c => c.op === "voter");
      ok(v && v.choix === TOKS[2] && !v.ordre && /2 voix sur 3/.test(await p.textContent(".ph-zone")), "le choix part au serveur (une voix) : « 2 voix sur 3 · ✓ tu as choisi »", v);
      ok(!(await deborde(p)).length, "rien ne déborde (finale, " + th + ")", await deborde(p)); ok(!err.length, "0 erreur JS", err); await ctx.close(); }
    { const { ctx, p, err } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "finaleAuteur", sombre });
      await ouvrir13(p); await p.waitForTimeout(700); const t = await p.textContent(".ph-zone");
      ok(/Ta photo est en finale : les autres départagent/.test(t) && !(await p.$("[data-ph-fvoter]")) && await p.$$eval(".ph-it", l => l.every(x => x.disabled)), "auteur en finale (" + th + ") : prévenu, aucun bouton pour voter", t.slice(0, 120));
      await zoneEnBas(p); await cap(p, "ph-10-finale-auteur-" + th); ok(!err.length, "0 erreur JS", err); await ctx.close(); }
    { const { ctx, p, err } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "exaequo", sombre, bonus: true });
      await ouvrir13(p); await p.waitForTimeout(800); const t = await p.textContent(".ph-zone");
      ok(/Ex aequo ! Kévin et Clément gagnent le concours photo : \+2 points chacun/.test(t) && (await p.$$(".ph-res li.or")).length === 2 && /finale : 1 voix/.test(t) && /cartes postales/.test(t), "résultat ex aequo (" + th + ") : les 2 gagnants, +2 chacun, voix de la finale, toutes cartes postales", t.slice(0, 200));
      await zoneEnBas(p); await cap(p, "ph-11-exaequo-" + th);
      ok(!(await deborde(p)).length, "rien ne déborde (ex aequo, " + th + ")", await deborde(p)); ok(!err.length, "0 erreur JS", err); await ctx.close(); }
    // la vitrine et le lien des stats
    { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Théo" }, nouveaux: [13], cartes: true, sombre });
      await p.evaluate(() => ouvrirVitrine("montrer")); await p.waitForTimeout(1500);
      const ok1 = await p.waitForSelector("#ph-cp img[src]", { timeout: 6000 }).then(() => true).catch(() => false);
      ok(ok1 && /Kévin/.test(await p.textContent("#ph-cp")) && /décembre 2026/i.test(await p.textContent("#ph-cp")), "vitrine (" + th + ") : la rubrique « 📸 Cartes postales » (décembre 2026, photo de Kévin)");
      await p.$eval("#ph-cp", e => e.scrollIntoView({ block: "start" })); await cap(p, "ph-8-vitrine-" + th);
      ok(/data-ph-cartes/.test(await p.evaluate(() => htmlLienCartesPostales())), "le lien discret « 📸 Les cartes postales » est prêt pour le bas des stats");
      ok(!(await deborde(p)).length, "rien ne déborde (vitrine, " + th + ")", await deborde(p)); ok(!err.length, "0 erreur JS", err); await ctx.close(); }
  }
  { const { ctx, p } = await page(b, { session: { role: "perso", nom: "Théo" }, nouveaux: [13] }); await p.evaluate(() => ouvrirVitrine("montrer")); await p.waitForTimeout(1200);
    ok(!(await p.$("#ph-cp")), "sans carte postale : aucune rubrique vide dans la vitrine"); await ctx.close(); }
  await b.close();
  console.log(ko ? "\n✗ " + ko + " NON" : "\nTout est OUI (" + NAV + ")");
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
