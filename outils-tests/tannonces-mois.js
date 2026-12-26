/* Test (10/12/2026) · 📣 L'ANNONCE DU 20, CHAQUE MOIS DE 2027 (js/35-annonces.js)
   A. Un joueur (Clément), verrou ANN_JOUEURS ouvert, fait défiler les dates : 19/1, 20/1, 21/1, puis le 20 de chaque mois jusqu'au 20/11/2027, puis 20/12/2027.
      · l'annonce s'ouvre le bon jour (petite fenêtre « Février se prépare » + 👀 Voir), une seule fois (rien à la réouverture ni le lendemain) ;
      · « Voir » (11/12/2026 : 2 cartes) : 🏁 la Bourse (carte du mois, pronostic et pole quand ils jouent, jusqu'au dernier jour, bouton vers le Stand)
        puis 🎮 les jeux (noms du grand et du petit jeu + images floutées, 📸 sauf décembre, fouille + enquête, 🧭 5·3·2·1) ;
        rien ne déborde à 390 px ; le serveur reçoit « annonce du mois K vue » une fois ; « J'y vais » mène au Stand ;
      · 🎮 Jeux › 🏆 Classement › 📣 Annonces : seulement les annonces parues, janvier (20/12/2026) compris (jamais une future) ; « Voir » la rouvre ;
      · 20/12/2027 : aucune annonce (janvier 2028 n'existe pas).
   B. Un joueur qui ouvre l'appli le 27/1 pour la première fois depuis le 20 : l'annonce l'attend ; le 1/2, plus rien (c'est l'affichette du mois).
   C. Verrou fermé (aujourd'hui) : un joueur ne voit rien (ni fenêtre, ni liste) le 20/1.
   D. L'admin : Réglages › 🛠️ Admin › 🗓️ Échéancier › 📣 Annonces : « Février · vue par 4/5 », en touchant, qui et quand ; l'échéancier montre l'annonce
      du 20 chaque mois de 2027 (11 + celle du 20/12/2026) ; un joueur n'a pas cette section.
   F. (11/12/2026) La ligne « ta place au championnat » en haut de la feuille Bourse : juste (rang et écart recalculés ici), seulement des points ;
      le cas « 1er » (on ouvre l'appli comme le pilote en tête) ; rien dans l'aperçu de l'admin ; « +1 % » avec une espace insécable.
   E. 0 erreur JS ; 390 px en clair et en sombre ; captures (CAPTURES=dossier) pour la page de validation.
   Fausses données uniquement (serveur Google intercepté). Lancer depuis la racine : python3 -m http.server 8901 &  puis  PORT=8901 node outils-tests/tannonces-mois.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8901, URL = "http://localhost:" + PORT + "/index.html";
const CAP = process.env.CAPTURES || "", SEUL = process.env.SEUL || "ABCDF";   // SEUL=B : une seule partie
if (CAP) fs.mkdirSync(CAP, { recursive: true });
let nko = 0; const ok = (c, t, d) => { if (!c) nko++; console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); };
const MOIS_L = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const suiv = k => k % 100 === 12 ? k + 89 : k + 1;
const JOUEURS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const VUES = { 202701: { Théo: "2026-12-20 08:03", Kévin: "2026-12-20 09:12", Clément: "2026-12-20 12:40", Devlin: "2026-12-21 18:05", Nicolas: "2026-12-22 07:55" },
  202702: { Théo: "2027-01-20 07:31", Kévin: "2027-01-20 09:12", Clément: "2027-01-20 21:02", Devlin: "2027-01-23 13:44" } };

async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dpr || 1, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "reduce" });
  const p = await ctx.newPage(), err = [], posts = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|ERR_|404/.test(m.text())) err.push(m.text()); });
  await ctx.clock.setFixedTime(new Date(o.quand));
  await ctx.route(/\/js\/35-annonces\.js/, async r => { const t = await (await r.fetch()).text(); r.fulfill({ contentType: "application/javascript", body: t.replace(/let ANN_JOUEURS = (true|false);/, "let ANN_JOUEURS = " + (o.verrou !== false) + ";") }); });   // verrou ouvert depuis le 11/12/2026 ; « verrou: false » le referme pour le test
  await ctx.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); posts.push(c);
    const rep = c.action === "annonces" ? (c.op === "lire" ? (o.admin ? { ok: true, vues: VUES, joueurs: JOUEURS } : { ok: false, erreur: "refus" }) : { ok: true, vue: true })
      : c.action === "jeux" ? { ok: false } : c.action === "demarrage" ? { ok: false, erreur: "inconnue", message: "Action inconnue" }
      : ["tickets", "semaine", "enquete", "avent", "ver", "mj", "tresors", "voteNoel", "photo"].includes(c.action) ? { ok: true, ouvert: false, tresors: [], trouves: [] }
      : donnees(o.admin ? { role: "admin" } : { role: "perso", nom: o.nom || "Clément" }, o.jusqua || 202711);
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await ctx.addInitScript(f => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "chauffeFete:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "portraitOu:1", "confettis:x"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    ["atelier", "defi", "duels", "equipe", "finale", "gpspeciaux", "monaco", "niveaux", "pieges", "pioche", "pole", "prono", "regularite", "rival", "serie", "vote"].forEach(id => localStorage.setItem("versus.nouveaute." + id, "1"));
    for (let m = 202612; m <= 202812; m = m % 100 === 12 ? m + 89 : m + 1) { ["piegeMois", "mjRev", "mjFin", "bilanJeux"].forEach(c => localStorage.setItem("versus." + c + "." + m, "1")); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "999999"); localStorage.setItem("versus.baVu.2026", "999999");
    if (f.admin) sessionStorage.setItem("versus.adminOn", "1"); }, { admin: !!o.admin });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForTimeout(o.attente || 4000);
  return { ctx, p, err, posts, o };
}
/** change de jour et rouvre l'appli (même téléphone : sa mémoire reste) */
async function aller(X, quand) { const q = new Date(quand), m = q.getFullYear() * 100 + q.getMonth() + 1; X.o.jusqua = m % 100 === 1 ? m - 89 : m - 1;   // 11/12/2026 : données jusqu'au mois d'avant (réaliste)
  await X.ctx.clock.setFixedTime(new Date(quand)); await X.p.reload(); await X.p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await X.p.waitForTimeout(4000);
  // ⚔️ (v23.72) l'annonce des titres passe avant dans la file (rang 32 < 45) : on la ferme, comme un joueur, et l'annonce du 20 suit
  for (let i = 0; i < 3 && await X.p.evaluate(() => { const o = document.querySelector(".titres-an"); if (!o) return false; const b = o.querySelector("button"); if (b) b.click(); else o.remove(); return true; }); i++) await X.p.waitForTimeout(1500); }
const teaser = p => p.evaluate(() => { const o = document.querySelector(".ann-tzo"); return o && o.getClientRects().length ? o.textContent.replace(/\s+/g, " ").trim() : ""; });
async function capt(p, nom) { if (!CAP) return; await p.screenshot({ path: path.join(CAP, nom + ".png") }); }
/** rien ne déborde dans la fenêtre ouverte (paquet ou petite fenêtre) */
const deborde = p => p.evaluate(() => { const c = document.querySelector(".nvs-c, .ann-tz"); if (!c) return ["pas de fenêtre"]; const b = c.getBoundingClientRect(), l = [];
  if (b.left < 0 || b.right > innerWidth + .5 || b.top < 0 || b.bottom > innerHeight + .5) l.push("fenêtre hors écran");
  if (document.documentElement.scrollWidth > innerWidth) l.push("défilement horizontal");
  const vis = c.querySelector(".nvs-carte:not([hidden])") || c;
  vis.querySelectorAll("*").forEach(x => { const q = x.getBoundingClientRect(); if (x.closest(".nvs-img")) return; if (q.width && (q.left < b.left - 8 || q.right > b.right + 8 || q.top < b.top - 1 || q.bottom > b.bottom + 1)) l.push((x.className || x.tagName) + " déborde"); });
  return [...new Set(l)]; });
/** ouvre l'annonce par « 👀 Voir » et lit chaque carte */
async function lirePaquet(p, tag, captures) {
  const ids = await p.evaluate(() => [...document.querySelectorAll(".ann-ov .nvs-carte")].map(x => x.dataset.nvsCarte)), cartes = [], db = [];
  for (let i = 0; i < ids.length; i++) {
    if (i) { await p.keyboard.press("ArrowRight"); await p.waitForTimeout(250); }
    const c = await p.evaluate(() => { const x = document.querySelector(".ann-ov .nvs-carte:not([hidden])"), te = x.querySelector(".nvs-tete");
      return { id: x.dataset.nvsCarte, tete: te ? te.textContent : "", brut: x.textContent, t: x.textContent.replace(/\s+/g, " ").trim(), imgs: [...x.querySelectorAll(".nvs-li-v.flou img")].map(i => ({ src: i.getAttribute("src"), flou: getComputedStyle(i).filter })),
        lignes: [...x.querySelectorAll(".nvs-liste li")].map(l => l.textContent.replace(/\s+/g, " ").trim()) }; });
    cartes.push(c); const d = await deborde(p); if (d.length) db.push(c.id + " : " + d.join(", "));
    if (captures) await capt(p, tag + "-" + String(i + 1).padStart(2, "0") + "-" + c.id);
  }
  return { ids, cartes, db };
}

(async () => {
  const b = await chromium.launch();
  const tous = [];
  /* ---------- A. le défilement des dates ---------- */
  for (const sombre of SEUL.includes("A") ? [false, true] : []) {
    const th = sombre ? "sombre" : "clair";
    const X = await ouvrir(b, { quand: "2027-01-19T10:00:00+01:00", sombre }); tous.push(X);
    const { p } = X;
    ok(!(await teaser(p)), "[" + th + "] 19/1 : pas d'annonce");
    let h = await p.evaluate(() => document.documentElement.innerHTML);
    ok(!/data-ann-voir|ann-liste/.test(h), "[" + th + "] 19/1 : aucune liste d'annonces dans la page");
    ok(!/annonce de février|Février se prépare/i.test(h), "[" + th + "] 19/1 : rien de l'annonce de février dans la page");
    for (let k = 202702; k <= 202712; k = suiv(k)) {
      const prec = k % 100 === 1 ? k - 89 : k - 1, date = Math.floor(prec / 100) + "-" + String(prec % 100).padStart(2, "0") + "-20T08:30:00+01:00", m = MOIS_L[k % 100 - 1], M = m[0].toUpperCase() + m.slice(1);
      await aller(X, date);
      const tz = await teaser(p);
      ok(new RegExp(M + " se prépare").test(tz) && /👀 Voir/.test(tz), "[" + th + "] 20/" + (prec % 100) + " : la petite fenêtre « " + M + " se prépare » avec 👀 Voir", tz);
      if (k === 202702 || k === 202703) { if (CAP && k === 202702) await capt(p, th + "-0-fenetre-fevrier"); const d = await deborde(p); ok(!d.length, "[" + th + "] petite fenêtre : rien ne déborde à 390 px", d); }
      const nPosts = X.posts.filter(c => c.action === "annonces" && c.op === "vue" && c.k === k).length;
      ok(nPosts === 0, "[" + th + "] rien n'est envoyé tant qu'on n'a pas touché « Voir »");
      await p.click('.ann-tzo [data-ann="voir"]'); await p.waitForTimeout(500);
      const P = await lirePaquet(p, th + "-" + k, CAP && (k === 202702 || k === 202703 || k === 202712));
      const ids = P.ids.join(",");
      ok(ids === "bourse,jeux", "[" + th + "] " + M + " : deux cartes, la Bourse puis les jeux (" + ids + ")");
      ok(!P.db.length, "[" + th + "] " + M + " : rien ne déborde à 390 px", P.db);
      const Bo = P.cartes.find(c => c.id === "bourse") || { t: "", brut: "", lignes: [] }, Je = P.cartes.find(c => c.id === "jeux") || { t: "", lignes: [], imgs: [] };
      // 🏁 la Bourse : seulement ce qui joue vraiment ce mois-là (les règles du code)
      const R = await p.evaluate(k => ({ prono: regleActive("prono", k), pole: regleActive("pole", k), duels: regleActive("duels", k), defi: !!(regleVisible("defi") && regleActive("defi", k) && defiDuMois(k)),
        fin: finFenetre(k), gp: GPS[circuitDe(k)].gp }), k);
      ok(/La Bourse/.test(Bo.t) && /Pose ta carte du mois/.test(Bo.t) && Bo.t.includes("jusqu'au " + R.fin + " à 23 h 59") && /révélé le 1er/.test(Bo.t) && Bo.t.includes(R.gp),
        "[" + th + "] " + M + " : 🏁 carte du mois, jusqu'au " + R.fin + ", circuit " + R.gp, Bo.t);
      ok(/pronostic/i.test(Bo.t) === R.prono && /pole/i.test(Bo.t) === R.pole && /duel/i.test(Bo.t) === R.duels && /défi du mois/i.test(Bo.t) === R.defi,
        "[" + th + "] " + M + " : pronostic " + R.prono + ", pole " + R.pole + ", duel " + R.duels + ", défi " + R.defi + " (rien d'inventé)", Bo.lignes);
      // 🏁 ma place : recalculée ici à partir du championnat de l'appli
      const A = await p.evaluate(k => { const c = championnat(Math.floor(k / 100)), L = c.classement, me = moiPilote(), pts = n => c.tot[n].pts;
        if (!c.mois.length) return { n: 0 };
        return { n: c.mois.length, rang: 1 + L.filter(n => pts(n) > pts(me)).length, me: pts(me), top: pts(L[0]), sec: Math.max(...L.filter(n => n !== me).map(pts)) }; }, k);
      const attT = !A.n ? /^🏁 Tout le monde part à 0 point$/ : A.rang === 1 ? new RegExp("^🏁 1er") : new RegExp("^🏁 " + A.rang + "e( ex æquo)? · il te manque " + (A.top - A.me) + "\u00a0pts? sur ");
      ok(attT.test(Bo.tete) && !/€|euro/i.test(Bo.tete), "[" + th + "] " + M + " : ma place « " + Bo.tete + " »", A);
      ok(!/\+1 %/.test(Bo.brut) && (!R.prono || Bo.brut.includes("+1\u00a0%")), "[" + th + "] " + M + " : « +1 % » avec une espace insécable");
      ok(!/J'y vais/.test(Bo.t) && /Suite : les jeux du mois/.test(Bo.t), "[" + th + "] " + M + " : 1re carte : « Suite : les jeux du mois › » (pas de « J'y vais » qui ferait sauter la 2e, Théo 12/12)");
      // 🎮 les jeux : noms montrés dès le 20 (Théo, 11/12/2026), images floutées
      const J = await p.evaluate(k => (typeof PREPA !== "undefined" ? PREPA.jeux : []).filter(j => Math.floor(j.d / 100) === k).map(j => ({ type: j.type, nom: j.nom, id: j.id })), k);
      const gj = J.find(j => j.type === "grand"), pj = J.find(j => j.type === "petit"), pair = true;
      ok(k === 202712 ? /mois spécial/i.test(Je.t) && !pj && !/petit jeu/i.test(Je.t) : !!gj && Je.t.includes(gj.nom) && !!pj && Je.t.includes(pj.nom), "[" + th + "] " + M + " : les noms du grand et du petit jeu", { g: gj && gj.nom, p: pj && pj.nom, t: Je.t });
      const srcs = Je.imgs.map(i => i.src);
      ok(k === 202712 ? !srcs.length : srcs.includes("img/awards/jeu-" + k + ".webp") && srcs.some(x => /^img\/pj\/[a-z0-9-]+\.webp$/.test(x)) && Je.imgs.every(i => /blur\(\d+px\)/.test(i.flou)), "[" + th + "] " + M + " : images floutées", Je.imgs);
      ok(/concours photo/i.test(Je.t) === (k !== 202712), "[" + th + "] " + M + " : 📸 concours photo " + (k !== 202712 ? "annoncé" : "absent (décembre)"));
      ok(/fouille/i.test(Je.t) && /enquête/i.test(Je.t) && (k === 202712 ? /le 5/.test(Je.t) : /le 16/.test(Je.t)), "[" + th + "] " + M + " : fouille et enquête (" + (k === 202712 ? "fouille le 5" : "le 16") + ")", Je.lignes);
      ok(/orientation/i.test(Je.t) === pair && (!pair || (M.includes("202702") || /février/i.test(M) ? /le 14/ : /le 16/).test(Je.t) && /5·3·2·1/.test(Je.t)), "[" + th + "] " + M + " : 🧭 orientation " + (pair ? "le 16 (février : 14), 5·3·2·1" : "absente"), Je.lignes);
      ok(/Compris 🏁/.test(Je.t) && /J'y vais \(le Stand\)/.test(Je.t) && !/Toutes les règles|À toi de jouer/.test(Je.t), "[" + th + "] " + M + " : « J'y vais (le Stand) » et « Compris 🏁 » à la fin");
      const txt = P.cartes.map(c => c.t).join(" ");
      ok(!/€|\d+[  ]?euros?/i.test(txt), "[" + th + "] " + M + " : aucun montant");
      if (k === 202704) {   // « J'y vais » (sur la dernière carte) : ferme l'annonce et ouvre le Stand ; sur la 1re, « Suite › » mène à la 2e
        await p.keyboard.press("ArrowLeft"); await p.waitForTimeout(250);
        await p.click('.ann-ov .nvs-fin-b [data-nvs="1"]'); await p.waitForTimeout(500);
        ok(await p.evaluate(() => document.querySelector(".ann-ov .nvs-n").textContent === "2"), "[" + th + "] « Suite : les jeux du mois › » mène à la 2e carte");
        await p.click(".ann-ov [data-ann-stand]"); await p.waitForTimeout(700);
        const st = await p.evaluate(() => ({ ov: !!document.querySelector(".ann-ov"), pod: ETAT.podium }));
        ok(!st.ov && st.pod === "stand", "[" + th + "] « J'y vais » ferme l'annonce et ouvre le Stand", st);
      } else {
      await p.click('.ann-ov [data-nv="ok"]'); await p.waitForTimeout(600);
      ok(!(await p.$(".ann-ov")), "[" + th + "] « Compris 🏁 » ferme l'annonce");
      }
      ok(X.posts.filter(c => c.action === "annonces" && c.op === "vue" && c.k === k).length === 1, "[" + th + "] le serveur reçoit « annonce " + k + " vue » une fois");
      // le lendemain et à la réouverture : plus rien
      if (k === 202702) {
        await aller(X, "2027-01-20T18:00:00+01:00"); ok(!(await teaser(p)), "[" + th + "] 20/1 au soir (réouverture) : l'annonce ne revient pas");
        await aller(X, "2027-01-21T09:00:00+01:00"); ok(!(await teaser(p)), "[" + th + "] 21/1 : l'annonce ne revient pas");
      }
      // 🎮 Jeux › 🏆 Classement › 📣 Annonces (v23.10 : au-dessus de 📜 Mois passés)
      await p.evaluate(() => { document.querySelectorAll(".tuto").forEach(x => x.remove()); if (typeof jxActif === "function" && jxActif()) { jxChoisir("jeux"); jxChoisirOnglet("classement"); } allerA("trophees"); rendreTrophees(); });
      await p.waitForTimeout(700);
      const L = await p.evaluate(() => ({ ks: [...document.querySelectorAll("[data-ann-voir]")].map(x => +x.dataset.annVoir), html: document.documentElement.innerHTML,
        deb: [...document.querySelectorAll(".ann-liste *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className || e.tagName) }));
      const parues = []; for (let x = 202701; x <= k; x = suiv(x)) parues.push(x);
      ok(L.ks.join() === parues.reverse().join(), "[" + th + "] 20/" + (prec % 100) + " : 📣 Annonces = " + L.ks.join(" "), parues);
      const fut = []; for (let x = suiv(k); x <= 202712; x = suiv(x)) fut.push(x);
      ok(fut.every(x => !L.html.includes('data-ann-voir="' + x + '"')), "[" + th + "] aucune annonce future dans la page");
      ok(!L.deb.length, "[" + th + "] la liste ne déborde pas", L.deb);
      if (CAP && (k === 202703 || k === 202707)) { await p.evaluate(() => { const z = document.querySelector(".ann-liste"); if (z) z.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(200); await capt(p, th + "-liste-" + k); }
      if (k === 202703) {
        await p.evaluate(() => { const d = document.querySelector(".ann-plus"); if (d) d.open = true; }); await p.click('[data-ann-voir="202702"]'); await p.waitForTimeout(400);
        const r = await p.evaluate(() => { const o = document.querySelector(".ann-ov"); return o ? o.getAttribute("aria-label") + " | " + o.querySelector(".nvs-carte:not([hidden])").textContent.replace(/\s+/g, " ") : ""; });
        ok(/La Bourse de février/.test(r), "[" + th + "] « Voir » dans la liste rouvre l'annonce de février", r);
        await p.keyboard.press("Escape"); await p.waitForTimeout(300);
        ok(X.posts.filter(c => c.action === "annonces" && c.op === "vue" && c.k === 202702).length === 1, "[" + th + "] la revoir n'envoie rien de plus");
        // janvier (20/12/2026) : la liste rouvre les nouvelles règles de la case 20 de l'Avent
        await p.evaluate(() => { const b = document.querySelector('[data-ann-voir="202701"]'); if (b) b.scrollIntoView({ block: "center" }); });
        await p.click('[data-ann-voir="202701"]'); await p.waitForTimeout(500);
        const rj = await p.evaluate(() => { const o = document.querySelector(".nvs-c"); return o ? o.textContent.replace(/\s+/g, " ").slice(0, 200) : ""; });
        ok(/La Bourse de janvier/.test(rj), "[" + th + "] « Voir » janvier rouvre l'annonce compacte de janvier (comme les autres mois, Théo 15/12/2026)", rj);
        await p.keyboard.press("Escape"); await p.waitForTimeout(300);
        // une annonce future forcée à la main : refusée
        await p.evaluate(() => { const b = document.createElement("button"); b.dataset.annVoir = "202712"; document.body.appendChild(b); b.click(); b.remove(); }); await p.waitForTimeout(300);
        ok(!(await p.$(".ann-ov")), "[" + th + "] un bouton forcé vers une annonce future n'ouvre rien");
      }
    }
    await aller(X, "2027-12-20T08:30:00+01:00");
    ok(!(await teaser(p)), "[" + th + "] 20/12/2027 : pas d'annonce (janvier 2028 n'existe pas)");
    ok(X.err.length === 0, "[" + th + "] 0 erreur JS pendant tout le défilement", X.err.slice(0, 5));
    await X.ctx.close();
  }
  /* ---------- B. un joueur qui revient tard ---------- */
  if (SEUL.includes("B")) {
    const X = await ouvrir(b, { quand: "2027-01-27T19:00:00+01:00" }); tous.push(X);
    if (process.env.DEBUG) console.log(await X.p.evaluate(() => JSON.stringify({ a: annAVoir(), j: annAuj(), v: annVisible(), f: FILE1.q.map(x => x.id), cur: FILE1.cur && FILE1.cur.id, vus: [...FILE1.vus], jour: FILE1.jour, fen: f1Fenetres().map(x => x.className) })));
    for (let i = 0; i < 4 && await X.p.evaluate(() => { const t = document.querySelector(".ta-ov [data-nv=passer]"); if (t) { t.click(); return true; }   // 🎞️ 16/12/2026 : « Ton année » (v23.84, dès le 5 janvier) passe aussi avant ; on la passe comme un joueur
      const o = document.querySelector(".titres-an"); if (!o) return false; const b = o.querySelector("button"); if (b) b.click(); else o.remove(); return true; }); i++) await X.p.waitForTimeout(1500);   // ⚔️ v23.72 : les titres passent avant
    await X.p.waitForSelector(".ann-tzo", { timeout: 8000 }).catch(() => null);
    ok(/Février se prépare/.test(await teaser(X.p)), "27/1, première ouverture depuis le 20 : l'annonce l'attend");
    const Y = await ouvrir(b, { quand: "2027-02-01T10:00:00+01:00" }); tous.push(Y);
    ok(!(await teaser(Y.p)), "1/2 sans l'avoir vue : plus de fenêtre (c'est le mois lui-même)");
    await Y.p.evaluate(() => { if (typeof jxActif === "function" && jxActif()) { jxChoisir("jeux"); jxChoisirOnglet("classement"); } allerA("trophees"); rendreTrophees(); }); await Y.p.waitForTimeout(500);
    ok(await Y.p.evaluate(() => /pas encore vue/.test((document.querySelector(".ann-liste") || {}).innerText || "")), "1/2 : la liste la garde, « pas encore vue »");
    ok(X.err.length + Y.err.length === 0, "B : 0 erreur JS", X.err.concat(Y.err));
    await X.ctx.close(); await Y.ctx.close();
  }
  /* ---------- C. verrou fermé ---------- */
  if (SEUL.includes("C")) {
    const X = await ouvrir(b, { quand: "2027-01-20T09:00:00+01:00", verrou: false }); tous.push(X);
    ok(!(await teaser(X.p)), "verrou fermé : un joueur ne voit pas l'annonce le 20/1");
    await X.p.evaluate(() => { if (typeof jxActif === "function" && jxActif()) { jxChoisir("jeux"); jxChoisirOnglet("jouer"); } allerA("trophees"); rendreTrophees(); }); await X.p.waitForTimeout(500);
    ok(!(await X.p.$(".ann-liste")), "verrou fermé : pas de liste 📣 Annonces");
    ok(!X.posts.some(c => c.action === "annonces"), "verrou fermé : rien n'est envoyé");
    ok(!(await X.p.$("#adm-annonces")), "un joueur n'a pas la section admin 📣 Annonces");
    await X.ctx.close();
  }
  /* ---------- D. l'admin ---------- */
  for (const sombre of SEUL.includes("D") ? [false, true] : []) {
    const th = sombre ? "sombre" : "clair";
    const X = await ouvrir(b, { quand: "2027-01-24T10:00:00+01:00", admin: true, verrou: false, sombre }); tous.push(X);
    const { p } = X;
    await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .nvs").forEach(x => x.remove()));
    await p.evaluate(() => { try { ouvrirReglages("regl-adm"); } catch (e) { document.getElementById("btn-reglages").click(); } }); await p.waitForTimeout(500);
    await p.evaluate(() => { const b = document.querySelector('[data-adm-onglet="echeancier"]'); if (b) b.click(); }); await p.waitForTimeout(800);
    await p.evaluate(() => { const d = document.getElementById("adm-annonces"); d.open = true; d.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(800);
    const A = await p.evaluate(() => { const z = document.getElementById("ann-adm-zone"); return { t: z.innerText.replace(/\s+/g, " "), n: z.querySelectorAll(".ann-m").length,
      deb: [...z.querySelectorAll("*")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className || e.tagName) }; });
    ok(/Février\s*vue par 4\/5/.test(A.t) && /Janvier · case 20 de l'Avent\s*vue par 5\/5/.test(A.t), "[" + th + "] admin : « Février · vue par 4/5 », « Janvier · vue par 5/5 »", A.t.slice(0, 300));
    ok(/Mars\s*paraît le 20 févr\./.test(A.t) && A.n === 12, "[" + th + "] admin : 12 lignes, mars « paraît le 20 févr. »", A.t.slice(0, 400));
    ok(!A.deb.length, "[" + th + "] admin : rien ne déborde", A.deb);
    await p.evaluate(() => document.querySelectorAll(".nv-bulle, .bulle-portrait").forEach(x => x.remove()));
    if (CAP) await capt(p, th + "-admin-1-liste");
    await p.evaluate(() => { const d = document.querySelectorAll(".ann-m")[1]; d.open = true; d.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(300);
    const Q = await p.evaluate(() => document.querySelectorAll(".ann-m")[1].innerText.replace(/\s+/g, " "));
    ok(/✅ Kévin le 20\/1 à 9 h 12/.test(Q) && /⏳ Nicolas pas encore/.test(Q), "[" + th + "] admin : en touchant février, qui et quand (Kévin le 20/1 à 9 h 12, Nicolas pas encore)", Q);
    if (CAP) await capt(p, th + "-admin-2-fevrier");
    await p.evaluate(() => { const b = document.querySelector('[data-ann-ap="202703"]'); b.closest("details").open = true; b.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(200);
    await p.click('[data-ann-ap="202703"]'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => !!document.querySelector(".ann-ov.ann-apercu")), "[" + th + "] admin : 👁️ aperçu de l'annonce de mars");
    ok(await p.evaluate(() => !document.querySelector(".ann-ov .nvs-tete")), "[" + th + "] admin : l'aperçu ne montre pas de place au championnat");
    await p.keyboard.press("Escape"); await p.waitForTimeout(300);
    ok(!X.posts.some(c => c.action === "annonces" && c.op === "vue" && c.k === 202703), "[" + th + "] l'aperçu de l'admin n'envoie rien");
    const E = await p.evaluate(() => typeof echEvenements === "function" ? echEvenements().filter(e => e.sujet === "annonce20").map(e => e.d) : null);
    ok(E && E.length === 12 && E[0] === 20261220 && E[11] === 20271120 && E.every(d => d % 100 === 20), "[" + th + "] échéancier : l'annonce du 20 chaque mois (20/12/2026 → 20/11/2027)", E);
    ok(X.err.length === 0, "[" + th + "] admin : 0 erreur JS", X.err);
    await X.ctx.close();
  }
  /* ---------- F. le cas « 1er » : on ouvre l'appli comme le pilote en tête ---------- */
  for (const sombre of SEUL.includes("F") ? [false, true] : []) {
    const th = sombre ? "sombre" : "clair";
    // données arrêtées à fin mai, annonce de juillet le 20 juin (le jeu d'exemple a un seul pilote en tête à ce moment-là)
    const JF = +process.env.JF || 202707, QF = "2027-" + String(JF % 100 + 1).padStart(2, "0") + "-20T08:30:00+01:00";
    const X0 = await ouvrir(b, { quand: QF, jusqua: JF }); tous.push(X0);
    const chef = await X0.p.evaluate(() => { const c = championnat(2027); return c.mois.length ? c.classement[0] : ""; }); await X0.ctx.close();
    ok(!!chef, "[" + th + "] F : un pilote en tête (" + chef + ")");
    if (!chef) continue;
    const X = await ouvrir(b, { quand: QF, jusqua: JF, nom: chef, sombre }); tous.push(X);
    // 16/12/2026 : ⚔️ l'annonce des titres (v23.72) passe avant celle du 20 dans la file : on la ferme comme un joueur (comme en B et dans aller())
    for (let i = 0; i < 3 && await X.p.evaluate(() => { const o = document.querySelector(".titres-an"); if (!o) return false; const b = o.querySelector("button"); if (b) b.click(); else o.remove(); return true; }); i++) await X.p.waitForTimeout(1500);
    await X.p.waitForSelector(".ann-tzo", { timeout: 8000 }).catch(() => null);
    await X.p.click('.ann-tzo [data-ann="voir"]'); await X.p.waitForTimeout(500);
    const t = await X.p.evaluate(() => (document.querySelector(".ann-ov .nvs-tete") || {}).textContent || "");
    const A = await X.p.evaluate(() => { const c = championnat(2027), L = c.classement, pts = n => c.tot[n].pts, me = moiPilote(), p2 = Math.max(...L.filter(n => n !== me).map(pts)); return { me, ecart: pts(me) - p2, eq: L.filter(n => n !== me && pts(n) === pts(me)).length }; });
    const att = A.eq ? /^🏁 1er ex æquo/ : new RegExp("^🏁 1er · " + A.ecart + "\u00a0pts? d'avance sur ");
    ok(A.me === chef && att.test(t), "[" + th + "] F : en tête, « " + t + " »", A);
    ok(!(await deborde(X.p)).length, "[" + th + "] F : rien ne déborde");
    if (CAP) await capt(X.p, th + "-premier-bourse");
    ok(X.err.length === 0, "[" + th + "] F : 0 erreur JS", X.err);
    await X.ctx.close();
  }
  await b.close();
  console.log(nko ? "\n" + nko + " NON" : "\nTout est OUI");
  process.exit(nko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
