/* Test (05/12/2026) · 📸 le concours photo des cartes 3D (js/photo.js ; serveur app_scripts/versus/Photo.js, testé par outils/tester-photo.js).
   Fausses données uniquement ; le serveur (https://script.google.com/**) est intercepté.
   Vérifie : 🆕 la bascule (un joueur garde « Le compte à rebours » tant que la case 13 n'est pas ouverte à tous, l'admin voit le concours) ;
   📸 (08/12, Théo) la photo se prend EN PLEIN ÉCRAN sur la carte 3D (vue Visite) : plein écran natif ou calque de l'appli (iPhone), écran net (rien
   que la petite barre « 📸 Prendre la photo · ✕ »), glisser/zoomer, photo au format de l'écran (portrait ET paysage) sous la limite du serveur,
   aperçu « Ta photo », Refaire (même cadrage), Envoyer (part au serveur, retour à la case), ✕ et Échap (rien ne part), sans 3D (message clair) ;
   photos portrait ET paysage au vote, au résultat et dans la vitrine sans déformation (object-fit: contain) ; phase photos (« 3 photos sur 5 », sa photo seule, jamais
   celles des autres) ; vote dès les 5 photos (« 📸 Les 5 photos sont là : à toi de voter ! ») ; filet de sécurité (« 4 photos sur 5 ») ; le vote
   (top 4, pas sa photo, « n votes sur 5 ») ; le résultat ; +2 dans la course au roi ; la carte postale dans la vitrine et le lien des stats ;
   aucun montant ; rien ne déborde à 390 px, clair et sombre ; 0 erreur JS.
   Lancer depuis la racine : python3 -m http.server 8881 &  puis  PORT=8881 node outils-tests/tphoto.js   (CAPTURES=dossier pour les images ; NAV=firefox) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const pw = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8881, URL = "http://localhost:" + PORT + "/index.html", NAV = process.env.NAV || "chromium";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
/** la limite du serveur (app_scripts/versus/Photo.js, VS_PHOTO_MAX), lue s'il est là */
const VS_PHOTO_MAX = (() => { try { const m = fs.readFileSync(path.join(__dirname, "../../app_scripts/versus/Photo.js"), "utf8").match(/VS_PHOTO_MAX = (\d+)/) || fs.readFileSync("/home/user/app_scripts/versus/Photo.js", "utf8").match(/VS_PHOTO_MAX = (\d+)/); return m ? +m[1] : 160000; } catch (e) { return 160000; } })();
/** tout ce qui se voit par-dessus le décor du plein écran (hors la toile 3D, la petite barre et le bandeau 🧪) : [] = écran net */
const interfaceVisible = () => { const P = GP_PLEIN; if (!P) return ["pas de plein écran"]; const cv = P.o.querySelector(".gp-scene canvas"), bad = [];
  for (const e of P.o.querySelectorAll("*")) { if (e.closest(".ph-barre, .ph-essai-band, .p3-joy") || e === cv || e.contains(cv) || e.closest(".gp-scene") && e.tagName === "CANVAS") continue;
    if (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) continue;
    const cs = getComputedStyle(e), txt = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()), fond = cs.backgroundColor !== "rgba(0, 0, 0, 0)" || cs.backgroundImage !== "none" || cs.borderStyle !== "none" && parseFloat(cs.borderWidth) > 0;
    if (txt || fond || /^(IMG|svg|BUTTON|INPUT)$/.test(e.tagName)) bad.push((e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className) + " " + e.tagName + " « " + (e.textContent || "").trim().slice(0, 24) + " »"); }
  const st = document.createElement("style"); st.textContent = "*{pointer-events:auto!important}"; document.head.appendChild(st);   // et rien de la page au-dessus du calque
  for (let i = 1; i < 10; i++) for (let j = 1; j < 16; j++) { const e = document.elementFromPoint(innerWidth * i / 10, innerHeight * j / 16); if (e && !P.o.contains(e)) bad.push("dessus : " + e.className + " " + e.tagName); }
  st.remove(); return [...new Set(bad)].slice(0, 12); };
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
  photo: base({ phase: "photo", nb: 3, compte: { photos: 3, votes: 0, sur: 5, sansPhoto: ["Kévin", "Devlin"], sansVote: [], horsJeu: [] }, votes: { n: 0, sur: 5 }, moi: { ms: 1, tok: TOKS[0] } }),
  vide: base({ phase: "photo", nb: 0, compte: { photos: 0, votes: 0, sur: 5 }, votes: { n: 0, sur: 5 }, moi: null }),
  vote5: base({ phase: "vote", voteAvant: true, nb: 5, compte: { photos: 5, votes: 2, sur: 5, sansPhoto: [], sansVote: ["Kévin", "Clément", "Devlin"], horsJeu: [] }, votes: { n: 2, sur: 5 }, moi: { ms: 1, tok: TOKS[0] }, photos: TOKS.map((t, i) => ({ tok: t, mienne: i === 0 })), monVote: [] }),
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
// 🗳️ 14/12 : le vote de chacun (cohérent : K C5 T3 N2 D1 · C K5 T3 D2 N1 · T K5 C3 D2 N1 · N K5 C3 T2 D1 ; Devlin n'a pas voté)
VUES.chacun = base({ phase: "resultat", nb: 5, compte: { photos: 5, votes: 4, sur: 5 }, votes: { n: 4, sur: 5 }, aVote: true, moi: { ms: 1, tok: TOKS[0] }, gagnant: "Kévin", gagnants: ["Kévin"],
  resultat: [{ nom: "Kévin", tok: TOKS[1], pts: 15, voix: 3, vote: true, gagnant: true }, { nom: "Clément", tok: TOKS[2], pts: 11, voix: 3, vote: true }, { nom: "Théo", tok: TOKS[0], pts: 8, voix: 3, vote: true },
    { nom: "Nicolas", tok: TOKS[4], pts: 4, voix: 3, vote: true }, { nom: "Devlin", tok: TOKS[3], pts: 6, voix: 4, vote: false }],
  qui: { "Kévin": ["Clément", "Théo", "Nicolas", "Devlin"], "Clément": ["Kévin", "Théo", "Devlin", "Nicolas"], "Théo": ["Kévin", "Clément", "Devlin", "Nicolas"], "Nicolas": ["Kévin", "Clément", "Théo", "Devlin"] } });
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); if (!c) ko++; };
let IMGS = [];
async function page(b, o) {
  const ctx = await b.newContext({ viewport: o.paysage ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], posts = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => {  if (m.type() === "error" && !/Failed to load resource|WebGL|GPU stall|GL Driver/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-13T10:00:00"));
  const etat = { vue: o.vue === undefined ? "photo" : o.vue };
  await p.route("https://script.google.com/**", async r => { const c = JSON.parse(r.request().postData() || "{}"); posts.push(c);
    let rep;
    if (o.course && c.action === "aventCase") { await new Promise(f => setTimeout(f, 1500)); etat.caseOk = true;
      return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, accepte: true, ouvert: true, aujourdhui: 20261213, cases: [13], classements: {}, roi: [], mes: {}, photoBonus: {}, nouveaux: [13] }) }); }
    if (o.course && c.action === "photo" && c.op === "etat" && !etat.caseOk) { const W = JSON.parse(JSON.stringify(VUES.photo)); W.peut = false; W.moi = null; W.compte = { photos: 0, votes: 0, sur: 0 };   // le serveur n'a pas encore noté la case
      return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, photo: W }) }); }
    if (c.action === "photo") {
      const V = etat.vue ? JSON.parse(JSON.stringify(VUES[etat.vue])) : null;
      if (c.op === "image" && o.pieges && /^piege\d$/.test(c.tok)) rep = { ok: true, id: c.id, tok: c.tok, image: o.pieges[+c.tok.slice(5)] };   // 🔒 16/12 : un serveur qui renverrait autre chose qu'une image JPEG
      else if (c.op === "image") rep = { ok: true, id: c.id, tok: c.tok, image: IMGS[Math.max(0, TOKS.indexOf(c.tok))] };
      else if (c.op === "cartes") rep = { ok: true, cartes: o.cartes ? [{ id: "noel2026", titre: "Le concours photo de Noël", quand: 202612, carte: "l'Atelier du Père Noël", gagnant: "Kévin", tok: TOKS[1] }] : [] };
      else if (c.op === "envoyer") { const W = JSON.parse(JSON.stringify(VUES.photo)); W.compte.photos = 4; rep = { ok: true, message: "📸 Photo envoyée.", photo: W }; }
      else if (c.op === "voter" && c.choix) { V.finale.monChoix = c.choix; V.finale.compte.n++; rep = { ok: true, message: "⚖️ Voix enregistrée (" + V.finale.compte.n + " sur 3).", photo: V }; etat.vue = null; etat.apres = V; }
      else if (c.op === "voter") { V.aVote = true; V.monVote = c.ordre; V.compte.votes++; rep = { ok: true, message: "🗳️ Vote enregistré (" + V.compte.votes + " votes sur 5).", photo: V }; etat.vue = null; etat.apres = V; }
      else rep = { ok: true, photo: etat.apres || V };
    } else if (c.action === "avent" && c.op === "historique") rep = { ok: true, historique: { courant: null, archives: [] } };
    else if (c.action === "avent") rep = { ok: true, ouvert: true, aujourdhui: 20261213, cases: o.course && !etat.caseOk ? [] : [13], classements: {}, roi: [], mes: {}, photoBonus: o.bonus ? { "Kévin": 2 } : {}, nouveaux: o.nouveaux || [] };
    else if (c.action === "tickets" || c.action === "mj") rep = { ok: true, ouvert: false };
    else if (c.action === "tresors") rep = { ok: true, tresors: [], trouves: [], total: 0 };
    else if (c.action === "journal") rep = { ok: true, journal: [] };
    else if (c.action === "demarrage") rep = { ok: false, erreur: "format", message: "Action inconnue." };
    else rep = donnees(o.session);
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await p.addInitScript(f => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const [a, v] = k.split(/:(.*)/); localStorage.setItem("versus." + a, v); }
    localStorage.setItem("versus.api", "https://script.google.com/macros/s/faux/exec"); if (f.adminOn) sessionStorage.setItem("versus.adminOn", "1");
    if (f.sansNatif) { delete Element.prototype.requestFullscreen; delete Element.prototype.webkitRequestFullscreen; } }, { adminOn: !!o.adminOn, sansNatif: !!o.sansNatif });   // comme l'iPhone : pas de plein écran natif d'un élément
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .av-case").forEach(x => x.remove()));
  await p.evaluate(() => typeof chargerAvent === "function" && chargerAvent(true)).catch(() => { }); await p.waitForTimeout(600);
  return { ctx, p, err, posts, etat };
}
const deborde = p => p.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll(".av-case *, .ph-barre *, .ph-apercu *, .ph-cp *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1); }).map(e => e.className || e.tagName).slice(0, 5); });
const cap = async (p, nom) => { await p.screenshot({ path: path.join(DOSSIER, nom + ".png") }); };
async function ouvrir13(p) { await p.evaluate(() => { document.querySelectorAll(".av-case").forEach(x => x.remove()); ouvrirCaseAvent(13); }); await p.waitForTimeout(900); }
/** les photos d'une liste : entières (contain), jamais étirées, cadre rempli ; combien en portrait / en paysage */
const sansDeformation = sel => { const l = [...document.querySelectorAll(sel + " .ph-cadre img[src]")].map(i => { const cs = getComputedStyle(i), c = i.closest(".ph-cadre"), rc = c.getBoundingClientRect(), ri = i.getBoundingClientRect();
    return { fit: cs.objectFit, nat: i.naturalWidth / i.naturalHeight, rempli: Math.abs(ri.width - rc.width) < 2 && Math.abs(ri.height - rc.height) < 2, fond: /url\(/.test(c.style.getPropertyValue("--ph-fond")) }; });
  return { n: l.length, portrait: l.filter(x => x.nat < 1).length, paysage: l.filter(x => x.nat > 1).length, ok: l.length > 0 && l.every(x => x.fit === "contain" && x.rempli && x.fond), l: l.filter(x => !(x.fit === "contain" && x.rempli && x.fond)).slice(0, 2) }; };
const zoneEnBas = p => p.evaluate(() => { const z = document.querySelector(".ph-zone"); if (z) z.scrollIntoView({ block: "start" }); });

(async () => {
  const b = await pw[NAV].launch();
  // de fausses photos JPEG (dessinées dans un navigateur, jamais une vraie photo)
  { const ctx = await b.newContext(), p = await ctx.newPage();
    IMGS = await p.evaluate(() => ["#2B4A8F", "#B4372E", "#2E7D4F", "#C98A1B", "#6A3FA0"].map((c, i) => { const v = document.createElement("canvas"), pt = i % 2 === 1; v.width = pt ? 360 : 780; v.height = pt ? 780 : 360; const g = v.getContext("2d");   // 1 et 3 en portrait, les autres en paysage (photos plein écran)
      const gr = g.createLinearGradient(0, 0, 0, v.height); gr.addColorStop(0, "#0B1640"); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, v.width, v.height); g.strokeStyle = "#fff"; g.lineWidth = 8; g.beginPath(); g.arc(v.width / 2, v.height / 2, 120, 0, 7); g.stroke();   // un rond : déformé, il deviendrait ovale
      g.fillStyle = "#fff"; g.font = "bold 90px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(["🎄", "🛷", "⛄", "🎁", "⭐"][i], v.width / 2, v.height / 2); return v.toDataURL("image/jpeg", .8); }));
    await ctx.close(); }

  // 1 · 🆕 la bascule : un joueur garde l'ancienne case tant que la case 13 n'est pas ouverte à tous
  { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Clément" } });
    await ouvrir13(p); const t = await p.evaluate(() => document.querySelector(".av-case h3").textContent + "|" + !!document.querySelector(".ph-zone") + "|" + !!document.querySelector(".av-rebours"));
    ok(/compte à rebours/.test(t) && /\|false\|true$/.test(t), "bascule fermée : le joueur voit toujours « Le compte à rebours » (pas le concours)", t);
    ok(!err.length, "0 erreur JS (joueur, bascule fermée)", err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Clément" }, nouveaux: [13] });
    await ouvrir13(p); const t = await p.evaluate(() => document.querySelector(".av-case h3").textContent);
    ok(/concours photo/.test(t), "bascule ouverte (nouveaux: [13]) : le joueur voit le concours photo", t); ok(!err.length, "0 erreur JS (joueur, bascule ouverte)", err); await ctx.close(); }

  // 2 · 📸 la prise de vue EN PLEIN ÉCRAN (Théo, 08/12) : iPhone (pas de plein écran natif : le calque de l'appli) en portrait, plein écran natif en paysage, clair et sombre
  for (const [nomCas, o2] of [["iPhone portrait, clair", { sansNatif: true }], ["natif paysage, sombre", { paysage: true, sombre: true }]]) {
    const { ctx, p, err, posts } = await page(b, Object.assign({ session: { role: "admin" }, adminOn: true, vue: "vide" }, o2));
    await ouvrir13(p); if (!o2.sombre) await cap(p, "ph-0-case-vide-clair");
    ok(/📸 Prendre ma photo/.test(await p.textContent(".ph-zone")), "case 13 (" + nomCas + ") : le bouton « 📸 Prendre ma photo »");
    await p.click("[data-ph-carte]");
    const pret = await p.waitForSelector(".gp-plein.ph-pp .ph-barre", { timeout: 20000 }).then(() => true).catch(() => false);
    const info = await p.evaluate(() => { const P = GP_PLEIN, r = P && P.o.getBoundingClientRect(), cv = P && P.o.querySelector(".gp-scene canvas"), c = cv && cv.getBoundingClientRect();
      return { plein: !!P, net: !!P && P.o.classList.contains("net"), natif: !!document.fullscreenElement, r: r && [r.left, r.top, r.width, r.height], cv: c && [Math.round(c.width), Math.round(c.height)], vw: innerWidth, vh: innerHeight, en3d: !!(GP_INST && GP_INST.api.type === "3d"), vue: ETAT.gpVue3, cas: !!document.querySelector(".av-case") }; });
    ok(pret && info.plein && info.net && info.en3d && info.vue === "visite" && !info.cas && info.r[2] === info.vw && info.r[3] === info.vh && Math.abs(info.cv[0] - info.vw) <= 2 && Math.abs(info.cv[1] - info.vh) <= 2 && info.natif === !o2.sansNatif,
      "le plein écran s'ouvre (" + nomCas + ") : carte 3D Visite, toile " + (info.cv || []).join("×") + " = l'écran, " + (info.natif ? "plein écran natif" : "calque de l'appli (comme sur iPhone)"), info);
    await p.waitForTimeout(4200);   // l'aide « Glisse pour tourner » s'efface
    const rien = await p.evaluate(interfaceVisible);
    ok(!rien.length, "écran net (" + nomCas + ") : rien par-dessus le décor, sauf la petite barre « 📸 Prendre la photo · ✕ » et le joystick", rien);
    const joy = await p.evaluate(() => { const j = document.querySelector(".gp-plein.ph-pp .p3-joy"), b = document.querySelector(".ph-barre"), f = j && j.querySelectorAll(".p3-incl button");
      if (!j || !b) return null; const r = j.getBoundingClientRect(), rb = b.getBoundingClientRect(), fl = f ? [...f].map(x => x.getBoundingClientRect()) : [];
      const sep = (a, c) => a.right <= c.left || c.right <= a.left || a.bottom <= c.top || c.bottom <= a.top;
      return { vis: j.checkVisibility() && r.width > 40, fleches: fl.length === 4 && fl.every(x => x.width > 20), dedans: r.right <= innerWidth && r.bottom <= innerHeight && fl.every(x => x.left >= 0), libre: sep(r, rb) && fl.every(x => sep(x, rb)) }; });
    ok(joy && joy.vis && joy.fleches && joy.dedans && joy.libre, "🕹️ pendant la photo (" + nomCas + ") : joystick et flèches ▲ ▼ visibles d'emblée, dans l'écran, sans toucher la barre", joy);
    { const z0 = await p.evaluate(() => GP_INST.api.cible ? JSON.stringify(GP_INST.api.cible()) : ""); const jb = await p.$eval(".gp-plein .p3-joy", e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      await p.mouse.move(jb[0], jb[1]); await p.mouse.down(); await p.mouse.move(jb[0], jb[1] - 30, { steps: 4 }); await p.waitForTimeout(500); await p.mouse.up(); await p.waitForTimeout(200);
      const z1 = await p.evaluate(() => GP_INST.api.cible ? JSON.stringify(GP_INST.api.cible()) : ""); await p.waitForTimeout(600); const encore = await p.$eval(".gp-plein .p3-joy", e => !e.hidden && e.checkVisibility());
      ok(z0 !== z1 && encore && !!(await p.$(".gp-plein.ph-pp .ph-barre")), "🕹️ pousser le joystick déplace la vue, il reste affiché, la prise de vue reste ouverte", { z0, z1, encore }); }
    const bar = await p.evaluate(() => { const b = document.querySelector(".ph-barre"), r = b.getBoundingClientRect(); return { txt: b.innerText.replace(/\s+/g, " ").trim(), surf: r.width * r.height / (innerWidth * innerHeight), dedans: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }; });
    ok(/^📸 Prendre la photo ✕$/.test(bar.txt) && bar.surf < .06 && bar.dedans, "la barre est petite (" + Math.round(bar.surf * 100) + " % de l'écran) : « 📸 Prendre la photo » et « ✕ »", bar);
    // glisser pour tourner, la molette (le pincement de l'ordinateur) pour zoomer
    const cam0 = await p.evaluate(() => [GP_INST.api.orbite(), GP_INST.api.zoom()]);
    await p.mouse.move(info.vw / 2, info.vh / 3); await p.mouse.down(); await p.mouse.move(info.vw / 2 + 120, info.vh / 3, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(300);
    await p.mouse.move(info.vw / 2, info.vh / 3); await p.mouse.wheel(0, -400); await p.waitForTimeout(500);
    const cam1 = await p.evaluate(() => [GP_INST.api.orbite(), GP_INST.api.zoom()]);
    ok(Math.abs(cam1[0] - cam0[0]) > .05 && Math.abs(cam1[1] - cam0[1]) > .01 && await p.$(".gp-plein.ph-pp"), "glisser tourne la carte, zoomer zoome, et le plein écran reste ouvert", { cam0, cam1 });
    await cap(p, "pp-1-cadrage-" + (o2.paysage ? "paysage" : "portrait") + (o2.sombre ? "-sombre" : "-clair"));
    // la photo
    await p.click("[data-ph-prendre]"); await p.waitForSelector(".gp-plein .ph-apercu img", { timeout: 5000 }).catch(() => { });
    const src = await p.evaluate(() => { const i = document.querySelector(".ph-apercu img"); return i ? i.src : ""; });
    const dim = await p.evaluate(s => new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = 40; c.height = 30; const g = c.getContext("2d"); g.drawImage(im, 0, 0, 40, 30);
      const d = g.getImageData(0, 0, 40, 30).data; let mn = 765, mx = 0; for (let k = 0; k < d.length; k += 4) { const v = d[k] + d[k + 1] + d[k + 2]; mn = Math.min(mn, v); mx = Math.max(mx, v); } res({ w: im.naturalWidth, h: im.naturalHeight, ecart: mx - mn }); }; im.onerror = () => res(null); im.src = s; }), src);
    const rEcran = info.vw / info.vh, rPhoto = dim ? dim.w / dim.h : 0;
    ok(/^data:image\/jpeg/.test(src) && dim && Math.abs(rPhoto / rEcran - 1) < .02 && Math.max(dim.w, dim.h) >= 400 && src.length >= 2000 && src.length <= 150000 && src.length < VS_PHOTO_MAX && dim.ecart > 40,
      "📸 la photo a le format du plein écran (" + (dim ? dim.w + "×" + dim.h : "?") + " pour un écran " + info.vw + "×" + info.vh + ", " + (rPhoto < 1 ? "portrait" : "paysage") + "), réduite sous la limite (" + Math.round(src.length / 1000) + " k caractères ≤ 150 k < " + VS_PHOTO_MAX / 1000 + " k du serveur), pas vide", dim);
    ok(await p.isVisible(".gp-plein .ph-apercu [data-ph-refaire]") && await p.isVisible("[data-ph-envoyer]") && /Ta photo/.test(await p.textContent(".ph-apercu")) && !(await p.isVisible(".ph-barre")), "l'aperçu « Ta photo » s'ouvre, avec « 🔁 Refaire » et « ✓ Envoyer cette photo » (la barre se cache)");
    const apImg = await p.$eval(".ph-apercu .ph-ap-c > img", i => { const r = i.getBoundingClientRect(); return { r: r.width / r.height, nat: i.naturalWidth / i.naturalHeight, bas: r.bottom <= innerHeight, bout: document.querySelector("[data-ph-envoyer]").getBoundingClientRect().bottom <= innerHeight }; });
    ok(Math.abs(apImg.r / apImg.nat - 1) < .03 && apImg.bout, "l'aperçu montre la photo entière, sans déformation, et « Envoyer » reste à l'écran", apImg);
    await cap(p, "pp-2-apercu-" + (o2.paysage ? "paysage" : "portrait") + (o2.sombre ? "-sombre" : "-clair"));
    ok(!(await deborde(p)).length, "rien ne déborde (aperçu, " + nomCas + ")", await deborde(p));
    // Refaire : le plein écran, même cadrage
    await p.click("[data-ph-refaire]"); await p.waitForTimeout(400);
    const cam2 = await p.evaluate(() => [GP_INST.api.orbite(), GP_INST.api.zoom()]);
    ok(!(await p.$(".ph-apercu")) && await p.isVisible(".gp-plein.ph-pp .ph-barre") && Math.abs(cam2[0] - cam1[0]) < 1e-6 && Math.abs(cam2[1] - cam1[1]) < 1e-6 && !(await p.evaluate(interfaceVisible)).length,
      "« 🔁 Refaire » revient au plein écran net, au même cadrage", { cam1, cam2 });
    ok(!posts.some(c => c.op === "envoyer"), "rien n'est parti tant qu'on n'a pas touché « Envoyer »");
    await p.click("[data-ph-prendre]"); await p.waitForSelector(".ph-apercu img"); const src2 = await p.$eval(".ph-apercu img", i => i.src);
    await p.click("[data-ph-envoyer]"); await p.waitForTimeout(1200);
    const env = posts.find(c => c.action === "photo" && c.op === "envoyer");
    ok(env && env.id === "noel2026" && env.image === src2 && !(await p.$(".gp-plein")) && !(await p.$(".ph-apercu, .ph-barre")) && await p.isVisible(".av-case .ph-zone"),
      "« Envoyer » : la photo part au serveur, le plein écran se ferme et on revient à la case 13", env && { id: env.id, n: (env.image || "").length });
    ok(!err.length, "0 erreur JS (prise de vue, " + nomCas + ", " + NAV + ")", err); await ctx.close();
  }
  // ✕ et Échap (le retour de l'ordinateur) : on quitte sans rien envoyer
  { const { ctx, p, err, posts } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "vide", sansNatif: true });
    await ouvrir13(p); await p.click("[data-ph-carte]"); await p.waitForSelector(".gp-plein.ph-pp .ph-barre", { timeout: 20000 });
    await p.click("[data-ph-annuler]"); await p.waitForTimeout(600);
    ok(!(await p.$(".gp-plein, .ph-barre, .ph-apercu")) && await p.isVisible(".av-case .ph-zone") && !posts.some(c => c.op === "envoyer"), "✕ : le plein écran se ferme, retour à la case, rien n'est parti");
    await p.click("[data-ph-carte]"); await p.waitForSelector(".gp-plein.ph-pp .ph-barre", { timeout: 20000 }); await p.click("[data-ph-prendre]"); await p.waitForSelector(".ph-apercu img");
    await p.keyboard.press("Escape"); await p.waitForTimeout(600);
    ok(!(await p.$(".gp-plein, .ph-barre, .ph-apercu")) && !posts.some(c => c.op === "envoyer") && await p.evaluate(() => PH_PP === null && PHOTO_MODE === null), "Échap (ou le retour) même pendant l'aperçu : on quitte, rien n'est parti");
    ok(!err.length, "0 erreur JS (✕ et Échap)", err); await ctx.close(); }
  // la 3D ne démarre pas : un message clair, pas un écran vide
  { const { ctx, p, err, posts } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "vide", sansNatif: true });
    await p.evaluate(() => { Piste.supporteVite = () => false; Piste.supporte = () => false; });
    await ouvrir13(p); await p.click("[data-ph-carte]"); await p.waitForSelector(".ph-pp-err", { timeout: 8000 }).catch(() => { });
    const t = await p.textContent(".ph-pp-err").catch(() => "");
    ok(/La carte 3D n'a pas démarré/.test(t) && await p.isVisible("[data-ph-pp-reessayer]") && !(await p.$(".gp-plein, .ph-barre")), "sans 3D : « 📺 La carte 3D n'a pas démarré », la raison, « Réessayer » et « Retour à la case »", t.slice(0, 160));
    await cap(p, "pp-9-sans-3d");
    await p.click("[data-ph-pp-retour]"); await p.waitForTimeout(500);
    ok(await p.isVisible(".av-case .ph-zone") && !posts.some(c => c.op === "envoyer"), "« Retour à la case » : la case 13 revient, rien n'est parti");
    ok(!err.length, "0 erreur JS (sans 3D)", err); await ctx.close(); }
  // 🐞 13/12/2026 (Théo, 0 h 02) : la case du jour tout juste ouverte, le serveur la note en 1,5 s ; l'état du concours ne doit être demandé qu'après
  { const { ctx, p, err, posts } = await page(b, { session: { role: "perso" }, vue: "photo", course: true, nouveaux: [13] });
    await p.evaluate(() => { stock.set("versus.avent", "[]"); localStorage.removeItem("versus.photoEtat"); PHOTO = null; });
    await p.evaluate(() => { document.querySelectorAll(".av-case").forEach(x => x.remove()); marquerOuverte(13); ouvrirCaseAvent(13); }); await p.waitForTimeout(3500); const t = await p.textContent(".ph-zone", { timeout: 3000 }).catch(() => "");
    const iCase = posts.findIndex(c => c.action === "aventCase"), iEtat = posts.map(c => c.action === "photo" && c.op === "etat").lastIndexOf(true);
    ok(iCase >= 0 && iEtat > iCase && !/Il fallait ouvrir/.test(t) && /Prendre ma photo|Refaire ma photo/.test(t), "case ouverte à minuit : l'état du concours est demandé APRÈS « case 13 ouverte », plus de « Il fallait ouvrir cette case le jour même »", t.slice(0, 160));
    await p.evaluate(() => { document.querySelectorAll(".av-case").forEach(x => x.remove()); ouvrirCaseAvent(13); }); await p.waitForTimeout(200);
    const t2 = await p.textContent(".ph-zone").catch(() => "");
    ok(/Prendre ma photo|Refaire ma photo/.test(t2) && !/Chargement/.test(t2), "⚡ case rouverte : le concours s'affiche tout de suite (dernier état connu, < 0,2 s), le serveur met à jour derrière", t2.slice(0, 120));
    ok(!err.length, "0 erreur JS (case tout juste ouverte)", err); await ctx.close(); }
  // 3 · les phases, en clair et en sombre
  for (const sombre of [false, true]) { const th = sombre ? "sombre" : "clair";
    { const { ctx, p, err, posts } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "photo", sombre });
      await ouvrir13(p); await p.waitForTimeout(600); const t = await p.textContent(".ph-zone");
      ok(/⏳ Il manque : Kévin, Devlin/.test(t), "⏳ 14/12 (Théo) : « Il manque : Kévin, Devlin » sous le compteur des photos", t.slice(0, 200));
      ok(/3 sur \d ont pris leur photo/.test(t) && !/ouvert la case/.test(t) && /Refaire ma photo/.test(t) && await p.$("img[data-ph-tok][src]"), "phase photos le 13 (" + th + ") : « 3 sur N ont pris leur photo » (une seule ligne, sans « ouvert la case »), ta photo, « Refaire »", t.slice(0, 120));
      ok(posts.filter(c => c.op === "image").every(c => c.tok === TOKS[0]), "phase photos : seule SA photo est demandée au serveur, jamais celle des autres");
      { await p.click(".ph-mienne .ph-voir"); await p.waitForTimeout(250); const ok3 = await p.isVisible(".ph-grand img"); await p.keyboard.press("Escape");
        ok(ok3 && !(await p.$(".ph-grand")) && await p.isVisible(".ph-zone"), "🔍 sa propre photo s'ouvre en grand (⤢), Échap la referme, la case reste ouverte"); }
      await zoneEnBas(p); await cap(p, "ph-3-phase-photos-" + th); ok(!(await deborde(p)).length, "rien ne déborde à 390 px (phase photos, " + th + ")", await deborde(p)); ok(!err.length, "0 erreur JS", err); await ctx.close(); }
    { const { ctx, p, err, posts } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "vote5", sombre });
      await ouvrir13(p); await p.waitForTimeout(800); const t = await p.textContent(".ph-zone");
      ok(/\(5 · 3 · 2 · 1 pts de vote\)/.test(t) && /au plus tard le 23 décembre à 23 h 59 ; en cas d'égalité en tête, finale jusqu'au 24 décembre à 20 h/.test(t), "règle affichée (" + th + ") : barème 5·3·2·1, 1er vote jusqu'au 23 à 23 h 59, finale jusqu'au 24 à 20 h", t.slice(-420));
      ok(/⏳ Pas encore voté : Kévin, Clément, Devlin/.test(t), "⏳ 14/12 : « Pas encore voté : Kévin, Clément, Devlin » sous le compteur des votes");
      ok(/📸 Les 5 photos sont là : à toi de voter !/.test(t) && /2 sur 5 ont voté/.test(t), "vote dès les 5 photos (" + th + ") : le message bien visible et « 2 votes sur 5 »", t.slice(0, 140));
      await p.waitForFunction(() => document.querySelectorAll(".ph-it img[src]").length === 5, null, { timeout: 6000 }).catch(() => { });
      const fo = await p.evaluate(sansDeformation, ".ph-it");
      ok(fo.n === 5 && fo.portrait >= 2 && fo.paysage >= 2 && fo.ok, "vote (" + th + ") : photos portrait (" + fo.portrait + ") ET paysage (" + fo.paysage + ") entières, sans déformation (object-fit: contain, fond flou)", fo);
      await zoneEnBas(p); await cap(p, "ph-4-vote-5-photos-" + th);
      ok(await p.$eval('[data-ph-classer="' + TOKS[0] + '"]', e => e.disabled) && await p.$eval("[data-ph-voter]", e => e.disabled), "sa propre photo n'est pas choisissable ; « Valider » attend le top 4");
      { const nl = (await p.$$(".ph-itz .ph-loupe")).length; await p.click('.ph-itz:has([data-ph-classer="' + TOKS[2] + '"]) .ph-loupe'); await p.waitForTimeout(250);
        const g = await p.evaluate(() => { const o = document.querySelector(".ph-grand"), im = o && o.querySelector("img"), r = im && im.getBoundingClientRect(); return o && im ? { src: (im.src || "").slice(0, 12), tourne: o.classList.contains("tourne"), pay: im.naturalWidth > im.naturalHeight, w: r.width, h: r.height, vw: innerWidth, vh: innerHeight, dedans: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, plein: Math.max(r.width / innerWidth, r.height / innerHeight) > .97 } : null; });
        const rien = await p.$$eval(".ph-it .ph-badge:not(.moi)", l => l.length);
        ok(nl === 5 && g && /^data:image\//.test(g.src) && rien === 0 && g.dedans && g.plein && (g.pay ? g.tourne : !g.tourne), "🔍 vote (" + th + ") : ⤢ sur les 5 photos, la photo s'ouvre en grand (en paysage : tournée pour remplir l'écran), sans la classer", g);
        if (th === "sombre") await cap(p, "ph-4b-photo-en-grand");
        await p.click(".ph-grand"); ok(!(await p.$(".ph-grand")) && (await p.$$(".ph-it .ph-badge:not(.moi)")).length === 0, "🔍 toucher referme, rien n'est classé"); }
      for (const t2 of [TOKS[2], TOKS[4], TOKS[1], TOKS[3]]) await p.click('[data-ph-classer="' + t2 + '"]');
      const rangs = await p.$$eval(".ph-it .ph-badge:not(.moi)", l => l.map(x => x.textContent).join(","));
      ok(rangs.split(",").sort().join() === "1,2,3,4" && !(await p.$eval("[data-ph-voter]", e => e.disabled)), "toucher 4 photos les classe 1 · 2 · 3 · 4, « Valider mon vote » s'allume", rangs);
      await zoneEnBas(p); await cap(p, "ph-5-vote-classe-" + th);
      await p.click("[data-ph-voter]"); await p.waitForTimeout(700); const v = posts.find(c => c.op === "voter");
      ok(v && v.ordre.join() === [TOKS[2], TOKS[4], TOKS[1], TOKS[3]].join() && /3 sur 5 ont voté/.test(await p.textContent(".ph-zone")) && /tu as voté/.test(await p.textContent(".ph-zone")), "le vote part dans l'ordre choisi ; « 3 votes sur 5 · ✓ tu as voté », aucun nom", v && v.ordre);
      ok(!/Kévin|Clément|Devlin|Nicolas/.test(await p.$eval(".ph-zone", z => { const c = z.cloneNode(true); c.querySelectorAll(".ph-manque").forEach(x => x.remove()); return c.textContent; })), "pendant le vote : aucun nom d'auteur affiché (seulement « Pas encore voté »)");
      ok(!(await deborde(p)).length, "rien ne déborde (vote, " + th + ")", await deborde(p)); ok(!err.length, "0 erreur JS", err); await ctx.close(); }
    { const { ctx, p, err } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "filet", sombre });
      await ouvrir13(p); await p.waitForTimeout(700); const t = await p.textContent(".ph-zone");
      ok(/Le vote est ouvert \(4 photos sur 5\)/.test(t) && (await p.$$(".ph-it")).length === 4 && /3 à classer/.test(t), "🛟 filet de sécurité (" + th + ") : « vote ouvert (4 photos sur 5) », les 3 photos des autres à classer", t.slice(0, 160));
      await zoneEnBas(p); await cap(p, "ph-6-filet-" + th); ok(!err.length, "0 erreur JS", err); await ctx.close(); }
    { const { ctx, p, err } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "resultat", sombre, bonus: true });
      await ouvrir13(p); await p.waitForTimeout(800); const t = await p.textContent(".ph-zone");
      ok(/Kévin gagne le concours photo : \+2 points/.test(t) && /n'a pas voté : ne peut pas gagner/.test(t) && (await p.$$(".ph-res li")).length === 5, "résultat (" + th + ") : le gagnant, +2, et « Devlin n'a pas voté : ne peut pas gagner »", t.slice(0, 160));
      await p.waitForFunction(() => document.querySelectorAll(".ph-res img[src]").length === 5, null, { timeout: 6000 }).catch(() => { });
      const fr = await p.evaluate(sansDeformation, ".ph-res li");
      { await p.click(".ph-res li .ph-voir"); await p.waitForTimeout(250); const ok4 = await p.isVisible(".ph-grand img"); await p.click(".ph-grand-x");
        ok(ok4 && !(await p.$(".ph-grand")), "🔍 résultat : chaque photo s'ouvre en grand, ✕ referme"); }
      ok(fr.n === 5 && fr.portrait && fr.paysage && fr.ok, "résultat (" + th + ") : portrait et paysage sans déformation", fr);
      await zoneEnBas(p); await cap(p, "ph-7-resultat-" + th);
      const roi = await p.evaluate(() => htmlCourseRoi());
      ok(/avr-ph[^>]*>📸 \+2/.test(roi) && /Kévin/.test(roi), "course au roi de Noël : « 📸 +2 » à côté de Kévin (bonus du serveur ajouté aux points)");
      ok(!(await deborde(p)).length, "rien ne déborde (résultat, " + th + ")", await deborde(p)); ok(!err.length, "0 erreur JS", err); await ctx.close(); }
    { const { ctx, p, err, posts } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "finale", sombre });
      await ouvrir13(p); await p.waitForTimeout(800); const t = await p.textContent(".ph-zone");
      ok(/⚖️ Égalité ! Finale entre 2 photos : à toi de départager/.test(t) && (await p.$$(".ph-it")).length === 2 && /1 sur 3 a choisi/.test(t) && /24 décembre à 20 h/.test(t), "⚖️ finale (" + th + ") : le message bien visible, les 2 photos à égalité seulement, « 1 sur 3 a choisi », limite le 24 à 20 h", t.slice(0, 200));
      ok(!/Kévin|Clément|Devlin|Nicolas|pts/.test(t) && await p.$eval("[data-ph-fvoter]", e => e.disabled), "finale anonyme (aucun nom, aucun point) ; « Valider » attend un choix");
      await p.click('[data-ph-finale="' + TOKS[1] + '"]'); await p.click('[data-ph-finale="' + TOKS[2] + '"]');
      ok((await p.$$(".ph-it.choisie")).length === 1 && await p.$eval('[data-ph-finale="' + TOKS[2] + '"]', e => e.classList.contains("choisie")), "une seule photo choisie à la fois (une voix)");
      await zoneEnBas(p); await cap(p, "ph-9-finale-" + th);
      await p.click("[data-ph-fvoter]"); await p.waitForTimeout(600); const v = posts.find(c => c.op === "voter");
      ok(v && v.choix === TOKS[2] && !v.ordre && /2 sur 3 ont choisi/.test(await p.textContent(".ph-zone")), "le choix part au serveur (une voix) : « 2 sur 3 ont choisi · ✓ tu as choisi »", v);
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
    { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Théo" }, vue: "chacun", sombre, nouveaux: [13], cartes: true });
      await ouvrir13(p); await p.waitForTimeout(800); const t = await p.textContent(".ph-zone");
      ok((await p.$$(".ph-res li")).length === 5, "Noël 2026 : le résultat directement (pas de cérémonie)");
      const kev = await p.$eval(".ph-res li:first-child .ph-dequi", e => e.textContent);
      ok(/Clément 5/.test(kev) && /Nicolas 5/.test(kev) && /Théo 5/.test(kev) && !/Kévin/.test(kev), "sous la photo de Kévin : d'où viennent ses points (Clément 5 · Nicolas 5 · Théo 5)", kev);
      ok(/Le vote de chacun/.test(t) && (await p.$$(".ph-nom")).length === 4 && /Pas de vote : Devlin/.test(t), "« 🗳️ Le vote de chacun » : 4 noms (ceux qui ont voté), « Pas de vote : Devlin »", t.slice(-200));
      const vis = () => p.$$eval(".ph-son:not([hidden]) .ph-son-l li", l => l.map(x => x.textContent.replace(/\s+/g, " ").trim()));
      const v1 = await vis(); ok(v1.length === 4 && /🥇 Clément/.test(v1[0]) && /4\. Devlin/.test(v1[3]), "1er nom (Kévin) choisi d'office : son top 4, 🥇 Clément … 4. Devlin", v1);
      const ligne = await p.evaluate(() => { const t = l => new Set([...document.querySelectorAll(l)].filter(e => e.offsetParent).map(e => Math.round(e.getBoundingClientRect().top))).size;
        const noms = t(".ph-chacun .ph-nom"), top4 = t(".ph-son:not([hidden]) .ph-son-l li"), z = document.querySelector(".ph-chacun"), Q = Object.assign({}, PHOTO.qui, { "Devlin": ["Kévin", "Clément", "Théo", "Nicolas"] }), d = document.createElement("div"); d.className = "ph-zone"; d.style.width = z.clientWidth + "px";
        z.after(d); d.innerHTML = htmlPhChacun(Object.assign({}, PHOTO, { qui: Q }), PHOTO.resultat); const n5 = d.querySelector(".ph-noms"), r = { noms, top4, cinq: new Set([...d.querySelectorAll(".ph-nom")].map(e => Math.round(e.getBoundingClientRect().top))).size, deb5: n5.scrollWidth - n5.clientWidth }; d.remove(); return r; });
      ok(ligne.noms === 1 && ligne.top4 === 1 && ligne.cinq === 1 && ligne.deb5 <= 0, "compact (Théo, 14/12) : les noms sur UNE ligne (même à 5), le top 4 sur UNE ligne", ligne);
      await p.click('[data-ph-qui="Nicolas"]'); await p.waitForTimeout(150); const v2 = await vis();
      ok(v2.length === 4 && /🥇 Kévin/.test(v2[0]) && /🥈 Clément/.test(v2[1]) && await p.$eval('[data-ph-qui="Nicolas"]', e => e.getAttribute("aria-pressed") === "true") && (await p.$$(".ph-son:not([hidden])")).length === 1, "toucher « Nicolas » : SON top 4 (🥇 Kévin, 🥈 Clément), un seul affiché", v2);
      await p.waitForFunction(() => document.querySelectorAll(".ph-son:not([hidden]) img[src]").length === 4, null, { timeout: 6000 }).catch(() => { });
      ok((await p.$$(".ph-son:not([hidden]) img[src]")).length === 4, "les 4 vignettes sont chargées");
      await p.click(".ph-son:not([hidden]) .ph-voir"); await p.waitForTimeout(250); ok(await p.isVisible(".ph-grand img"), "une vignette s'ouvre en grand"); await p.click(".ph-grand-x");
      { const pod = await p.evaluate(() => { const L = [...document.querySelectorAll(".ph-pod li")], top = e => Math.round(e.getBoundingClientRect().top);
          return { n: L.length, haut: L.filter(x => x.classList.contains("haut")).length, l1: new Set(L.slice(0, 2).map(top)).size, l2: new Set(L.slice(2).map(top)).size,
            ordre: [...document.querySelector(".ph-zone").children].map(e => e.className).filter(c => /ph-res|ph-cp-voir|ph-chacun/.test(c)).join(" > ") }; });
        const bad = await p.evaluate(() => [...document.querySelectorAll(".ph-pod li")].map(l => ({ pl: (l.querySelector(".ph-place") || {}).textContent, pts: !!l.querySelector(".ph-pt .ph-ps") })));
        ok(bad.map(x => x.pl).join() === "1,2,3,4,5" && bad.every(x => x.pts), "chaque photo a son badge de place (1 à 5) et ses points à côté du nom", bad);
        ok(pod.n === 5 && pod.haut === 2 && pod.l1 === 1 && pod.l2 === 1 && /ph-res.*> ph-chacun > ph-cp-voir$/.test(pod.ordre), "🏆 podium compact : le 1er et le 2e côte à côte, 3e-4e-5e sur une ligne ; puis le vote de chacun, la carte postale tout en bas", pod); }
      await p.$eval(".ph-pod", e => e.scrollIntoView({ block: "start" })); await cap(p, "ph-13-podium-" + th);
      await p.$eval(".ph-chacun", e => e.scrollIntoView({ block: "center" })); await cap(p, "ph-12-chacun-" + th);
      ok(!(await deborde(p)).length, "rien ne déborde (vote de chacun, " + th + ")", await deborde(p));
      { const l = await p.$eval(".ph-cp-voir", e => ({ h: e.getBoundingClientRect().height, t: e.textContent })); await p.click(".ph-cp-voir");
        const vu = await p.waitForFunction(() => { const f = document.querySelector("#ph-cp .ph-cp-it"); if (!f) return false; const r = f.getBoundingClientRect(); return !document.querySelector(".av-case") && r.top >= 0 && r.bottom <= innerHeight + 2; }, null, { timeout: 8000 }).then(() => true).catch(() => false);
        await p.waitForTimeout(500); await cap(p, "ph-14-vitrine-carte-" + th);
        ok(l.h < 48 && /La carte postale du mois/.test(l.t) && vu, "📸 « la voir › » (Noël) : la case se ferme, la vitrine s'ouvre À l'endroit de la carte postale, bien visible", l); } ok(!err.length, "0 erreur JS", err); await ctx.close(); }
    // la vitrine et le lien des stats
    { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Théo" }, nouveaux: [13], cartes: true, sombre });
      await p.evaluate(() => ouvrirVitrine("collection")); await p.waitForTimeout(1500);
      const ok1 = await p.waitForSelector("#ph-cp img[src]", { timeout: 6000 }).then(() => true).catch(() => false);
      ok(ok1 && /Kévin/.test(await p.textContent("#ph-cp")) && /décembre 2026/i.test(await p.textContent("#ph-cp")), "vitrine (" + th + ") : la rubrique « 📸 Cartes postales » (décembre 2026, photo de Kévin)");
      const fv = await p.evaluate(sansDeformation, ".ph-cp-it");
      ok(fv.n === 1 && fv.portrait === 1 && fv.ok, "vitrine (" + th + ") : la carte postale en portrait, entière et sans déformation", fv);
      await p.$eval("#ph-cp", e => e.scrollIntoView({ block: "start" })); await cap(p, "ph-8-vitrine-" + th);
      { const lp = await p.isVisible("#ph-cp .ph-cp-it .ph-loupe"); await p.click("#ph-cp .ph-cp-it .ph-voir"); await p.waitForTimeout(250); const g = await p.isVisible(".ph-grand img"); if (g) await p.click(".ph-grand-x");
        ok(lp && g, "vitrine (" + th + ") : la loupe ⤢ sur la carte postale, un toucher l'ouvre en grand"); }
      ok(/data-ph-cartes/.test(await p.evaluate(() => htmlLienCartesPostales())), "le lien discret « 📸 Les cartes postales » est prêt pour le bas des stats");
      ok(!(await deborde(p)).length, "rien ne déborde (vitrine, " + th + ")", await deborde(p)); ok(!err.length, "0 erreur JS", err); await ctx.close(); }
  }
  { const { ctx, p } = await page(b, { session: { role: "perso", nom: "Théo" }, nouveaux: [13] }); await p.evaluate(() => ouvrirVitrine("collection")); await p.waitForTimeout(1200);
    ok(!(await p.$("#ph-cp")), "sans carte postale : aucune rubrique vide dans la vitrine"); await ctx.close(); }
  /* 🔒 16/12/2026 · une photo reçue n'entre dans la page que si c'est une image JPEG en base64 (même règle que le serveur) ; sinon elle est ignorée */
  { const PIEGES = ['x" onerror="window.__piege=1', "https://exemple.invalid/suivi.png", "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIG9ubG9hZD0id2luZG93Ll9fcGllZ2U9MSIvPg==",
      "data:text/html;base64,PHNjcmlwdD53aW5kb3cuX19waWVnZT0xPC9zY3JpcHQ+", 'data:image/jpeg;base64,AAAA");background:url("https://exemple.invalid/x', { src: "objet" }, "javascript:window.__piege=1", "data:image/jpeg;base64,"];
    const { ctx, p, err, posts } = await page(b, { session: { role: "perso", nom: "Théo" }, pieges: PIEGES }), dehors = [];
    p.on("request", r => { if (/exemple\.invalid/.test(r.url())) dehors.push(r.url()); });
    const r = await p.evaluate(async n => { const l = [];
      for (let i = 0; i < n; i++) { const u = await photoImage("noel2026", "piege" + i), c = document.createElement("span"); c.className = "ph-cadre"; const im = document.createElement("img"); c.appendChild(im); document.body.appendChild(c);
        phPoser(im, typeof PHOTO_IMG !== "undefined" && PHOTO_IMG["noel2026|piege" + i] || u || ""); l.push({ u, garde: !!PHOTO_IMG["noel2026|piege" + i], src: im.getAttribute("src"), fond: c.style.getPropertyValue("--ph-fond"), ok: c.classList.contains("ok") }); c.remove(); }
      const bon = await photoImage("noel2026", "t0"); const d = document.createElement("div"); d.innerHTML = '<span class="ph-cadre"' + phFond('x" onmouseover="window.__piege=1') + '><img alt="" src="' + phImgSure('x" onerror="window.__piege=1') + '"></span>'; document.body.appendChild(d); await new Promise(f => setTimeout(f, 400));
      const at = [...d.querySelectorAll("*")].flatMap(e => [...e.attributes].map(a => a.name)); d.remove();
      return { l, bon: /^data:image\/jpeg;base64,/.test(bon || ""), sure: phImgSure(bon) === bon, at, piege: window.__piege || 0 }; }, PIEGES.length);
    ok(r.l.length === PIEGES.length && r.l.every(x => x.u === null && !x.garde && !x.src && !x.fond && !x.ok), "🔒 photo reçue qui n'est pas un JPEG en base64 (balise, adresse, SVG, HTML, style, objet, vide) : ignorée, jamais gardée ni posée dans la page", r.l.filter(x => x.u !== null || x.garde || x.src || x.fond || x.ok).slice(0, 3));
    ok(r.bon && r.sure, "🔒 une vraie photo JPEG passe toujours", { bon: r.bon, sure: r.sure });
    ok(!r.piege && !r.at.some(a => /^on/.test(a)) && !dehors.length, "🔒 aucun code exécuté, aucun attribut « on… » créé, aucune adresse extérieure appelée", { piege: r.piege, at: r.at, dehors });
    ok(posts.filter(c => c.op === "image" && /^piege/.test(c.tok)).length === PIEGES.length && !err.length, "🔒 les photos pièges ont bien été demandées au faux serveur, 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  await b.close();
  console.log(ko ? "\n✗ " + ko + " NON" : "\nTout est OUI (" + NAV + ")");
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
