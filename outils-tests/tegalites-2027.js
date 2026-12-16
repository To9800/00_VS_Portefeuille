/* Test (Théo, 16/12/2026 à 18 h 45 : « pour les égalités, c'est pareil pour les jeux de 2027. Le premier à faire le record, c'est le premier qui est sur le classement »)
   🥇 Aux 11 grands jeux de 2027, à même score (et même départage), le premier à avoir atteint ce record passe devant et prend la meilleure place (5 · 3 · 2 · 1).
   Fausses données uniquement : le serveur Google est intercepté et répond avec le VRAI code du serveur (app_scripts/versus, faux Apps Script,
   le monde de outils/tester-semaine.js). Serveur local : python3 -m http.server 8797 &  puis  PORT=8797 node outils-tests/tegalites-2027.js
   (APP_SCRIPTS=… ou SERVEUR=… le dossier app_scripts ; CAPTURES=… le dossier des captures, par défaut /tmp/versus-captures/egalites-2027)
   Vérifie (oui/non), croquet de mars : Kévin et Théo à 50 points, Théo arrivé le premier (l'ordre des noms dirait Kévin) ; Clément 30 :
   1. serveur : le tableau du jeu = Théo, Kévin, Clément ; classement des jeux de mars : Théo 5 pts (la victoire), Kévin 3, Clément 2 ; un seul gagnant à la fin du mois ;
   2. appli : la carte du grand jeu (📊 Le tableau) dans le même ordre, « ⏳ arrivé en premier » chez Théo seulement ;
   3. appli : 🏆 le classement en direct du grand jeu (Jeux › Classement) : Théo 🥇 5, Kévin 🥈 3, Clément 🥉 2 (le même ordre et les mêmes points que le serveur) ;
   4. 390 px clair et sombre : rien ne déborde ; 0 erreur JS ; captures. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8797, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.APP_SCRIPTS || process.env.SERVEUR || path.join(__dirname, "..", "..", "app_scripts");
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "egalites-2027");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const litS = f => fs.readFileSync(path.join(SRV, f), "utf8");
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); if (!c) ko.push(m); };

/* ---------- le vrai serveur, dans node (le monde de outils/tester-semaine.js) ---------- */
function serveur() {
  const TS = litS("outils/tester-semaine.js"), src = TS.slice(TS.indexOf("const CLES"), TS.indexOf("\nlet ko"));
  if (!/MiniJeux\.js/.test(src) || !/Croquet\.js/.test(src) || !/JeuxSaison\.js/.test(src)) throw new Error("le monde de tester-semaine.js n'a pas pu être repris (liste des fichiers changée ?)");
  return new Function("vm", "fs", "path", "D", "require", src + "\nreturn monde();")(vm, fs, path, path.join(SRV, "versus"), require);
}
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], CLE = { "Kévin": "k", "Clément": "c", "Devlin": "d", "Théo": "t", "Nicolas": "n" };
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 125, genere: "2027-03-15T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202701, 1000, 0.01), ligne(202702, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202701, 0.01], [202702, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
function quand(sb, t) { sb.quand(t); const ms = sb.vsSemMs_(), j = sb.vsSemJour_(ms);
  vm.runInContext("VS_TRESORS_MAINTENANT = " + ms + "; VS_TRESORS_AUJ_J = " + j + "; VS_TRESORS_AUJ_K = " + Math.floor(j / 100) + "; VS_MJ_CACHE_ = null;", sb); }
const SERVIS = ["semaine", "mj", "croquet", "jeux"];
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], sb = o.sb;
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(sb.vsSemMs_()));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (SERVIS.includes(c.action)) return r.fulfill({ contentType: "application/json", body: JSON.stringify(sb.doPost({ postData: { contents: JSON.stringify(Object.assign({}, c, c.action === "jeux" ? { frais: true } : {})) } })) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "avent" ? { ok: true, ouvert: false, repart: 1 } : donnees(o.session)) }); });
  await p.addInitScript(cle => { for (const k of ["cle:" + cle, "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); } localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "999999"); localStorage.setItem("versus.baVu.2026", "999999"); }, CLE[o.session.nom]);
  await require("./avant-ouverture.js")(p); await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()));
  return { ctx, p, err };
}
const deborde = (p, sel) => p.evaluate(sel => { const l = []; if (document.documentElement.scrollWidth > innerWidth + 1) l.push("page " + document.documentElement.scrollWidth);
  document.querySelectorAll(sel).forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) l.push(e.className || e.tagName); }); return l.slice(0, 6); }, sel);

(async () => {
  const sb = serveur(); quand(sb, "2027-03-15 10:00");
  /* Théo fait 50 points le premier, Kévin égale plus tard (l'ordre des noms mettrait Kévin devant) ; Clément 30 */
  sb.PROPS.VS_CQ_202703 = JSON.stringify({ "Kévin": 50, "Théo": 50, "Clément": 30 });
  sb.vsMjQuandNoter_(202703, "Clément"); sb.avance(60); sb.vsMjQuandNoter_(202703, "Théo"); sb.avance(3600); sb.vsMjQuandNoter_(202703, "Kévin");

  /* 1 · le serveur */
  const T = sb.post("c", { action: "mj", op: "etat" }).courant.etat.tableau.filter(x => x.val !== null);
  ok(T.map(x => x.nom).join() === "Théo,Kévin,Clément", "serveur : le tableau du croquet = Théo (50, le premier), Kévin (50), Clément (30)", T.map(x => x.nom + " " + x.txt));
  const J = sb.post("c", { action: "jeux", frais: true }).mois.find(m => m.mois === 202703);
  ok(J && J.grand.pts["Théo"] === 5 && J.grand.pts["Kévin"] === 3 && J.grand.pts["Clément"] === 2 && J.victoires["Théo"] === 1 && !J.victoires["Kévin"],
    "serveur : classement des jeux de mars, Théo 1er (5 pts, la victoire), Kévin 2e (3 pts), Clément 3e (2 pts)", J && { pts: J.grand.pts, vic: J.victoires });

  const b = await chromium.launch();
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err } = await ouvrir(b, { sb, session: { role: "perso", nom: "Clément" }, sombre });
    /* 2 · la carte du grand jeu (la même carte que sous la piste, posée seule en haut de la page) */
    await p.evaluate(async () => { AVENT_DECAL = SEM_DECAL = 0; await chargerMJ(true); const C = MJ && MJ.courant; if (!C) return;
      document.querySelectorAll("body *").forEach(x => { if (getComputedStyle(x).position === "fixed") x.style.display = "none"; }); document.querySelectorAll(".vue, .tabs, header, nav").forEach(x => x.style.display = "none");
      const z = document.createElement("div"); z.className = "app tegal"; z.style.padding = "8px 16px"; z.innerHTML = MJ_PEINTRES[C.type].carte(C, C.etat, {}); document.body.prepend(z); });
    await p.waitForSelector(".tegal .mj-tab", { timeout: 15000 });
    await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .nvs, .ba").forEach(x => x.remove()); [...document.body.children].forEach(x => { if (!x.classList.contains("tegal")) x.style.visibility = "hidden"; }); const d = document.querySelector(".tegal .mj-tab"); d.open = true; d.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300);
    const L = await p.evaluate(() => [...document.querySelectorAll(".tegal .mj-tab li")].map(li => li.innerText.replace(/\s+/g, " ").trim()));
    const ordre = L.filter(t => /\d+ point/.test(t)).map(t => t.split(" ")[0]);
    ok(ordre.join() === "Théo,Kévin,Clément", "appli : 📊 Le tableau du grand jeu dans le même ordre que le serveur (Théo, Kévin, Clément)" + tag, L);
    ok(/⏳ arrivé en premier/.test(L[0]) && L.slice(1).every(t => !/⏳/.test(t)), "appli : « ⏳ arrivé en premier » chez Théo seulement" + tag, L);
    ok(!(await deborde(p, ".tegal .mj-tab *")).length, "390 px : le tableau ne déborde pas" + tag, await deborde(p, ".tegal .mj-tab *"));
    await p.evaluate(() => { const st = document.createElement("style"); st.id = "tegal-seul"; st.textContent = "body > *:not(.tegal) { display: none !important; }"; document.head.appendChild(st); }); await p.waitForTimeout(150);   // la capture : la carte seule (les annonces du jour passent devant)
    await p.locator(".tegal .mj-tab").screenshot({ path: DOSSIER + "/tableau-grand-jeu" + suf + ".png" });
    await p.evaluate(() => document.getElementById("tegal-seul").remove());
    /* 3 · 🏆 le classement en direct du grand jeu (Jeux › Classement) : points du serveur, ordre du jeu */
    await p.evaluate(async () => { document.querySelector(".tegal").remove(); [...document.body.children].forEach(x => { x.style.visibility = ""; }); document.querySelectorAll(".vue, .tabs, header, nav").forEach(x => x.style.display = ""); JXS.t = 0; await chargerJxs(); pjxOuvrir("grand", 202703); });
    await p.waitForSelector(".pjx-ov .pjx-l li", { timeout: 15000 }); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelectorAll(".revel:not(.pjx-ov), .tuto, .nvs, .ba").forEach(x => x.remove()));
    const P = await p.evaluate(() => [...document.querySelectorAll(".pjx-ov .pjx-l li")].map(li => ({ rg: (li.querySelector(".pjx-rg") || {}).innerText, nom: (li.querySelector(".pjx-nm") || {}).innerText, sc: (li.querySelector(".pjx-sc") || {}).innerText, pt: (li.querySelector(".pjx-pt") || {}).innerText })));
    const vu = P.slice(0, 3).map(x => x.nom.replace(/\s*\(toi\)/, "").trim() + " " + x.rg + " " + x.pt.replace(/\s+/g, " ")).join(" | ");
    ok(/^Théo 🥇 5 pts? \| Kévin 🥈 3 pts? \| Clément 🥉 2 pts?$/.test(vu), "appli : 🏆 classement en direct du grand jeu, Théo 🥇 5, Kévin 🥈 3, Clément 🥉 2 (= serveur)" + tag, P);
    ok(/⏳ arrivé en premier/.test(P[0].sc) && !/⏳/.test(P[1].sc), "appli : la mention passe en petit sous le score de Théo" + tag, P.slice(0, 2));
    ok(!(await deborde(p, ".pjx-ov *")).length, "390 px : le classement en direct ne déborde pas" + tag, await deborde(p, ".pjx-ov *"));
    await p.locator(".pjx-ov .rg-c").screenshot({ path: DOSSIER + "/classement-direct" + suf + ".png" });
    ok(!err.length, "0 erreur JS" + tag, err); await ctx.close();
  }
  await b.close();

  /* 4 · fin du mois : un seul gagnant, le premier arrivé */
  quand(sb, "2027-04-02 10:00");
  const f = sb.post("c", { action: "mj", op: "etat" }).finis.find(x => x.mois === 202703);
  ok(f && f.gagnants.join() === "Théo" && !/Ex æquo/.test(f.texte), "fin de mars : un seul gagnant du croquet, Théo (arrivé le premier)", f && { g: f.gagnants, t: f.texte });

  console.log("\nCaptures : " + DOSSIER);
  console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
