/* Test (09/12/2026) · 🗂️ l'admin rangé par thème (sous-onglets), 🗓️ l'échéancier (js/admin-echeancier.js) et 🎮 le vrai joueur.
   Fausses données uniquement ; le serveur (https://script.google.com/**) est intercepté.
   Vérifie : chaque bouton du bloc admin d'AVANT (code de BASE, servi par interception) existe toujours, et chaque tuile s'ouvre ; les sous-onglets
   marchent au doigt (390 px, ligne qui défile) et à la souris (1366×768), et sont gardés ; l'échéancier est trié, « Aujourd'hui » marqué, le prochain
   n'est jamais une date passée, la jauge du mouchard en tête, rien de secret (aucun nom de jeu, énigme, lieu), aucun montant ; 🎮 vrai joueur :
   estAdmin() et adminActif() faux, aucun bouton admin, verrous ouverts seulement pour l'admin, rien n'est envoyé, « Revenir à l'admin » ;
   un joueur n'a rien (ni bloc, ni fichier de l'échéancier) ; 0 erreur JS ; captures 390 px clair et sombre de chaque sous-onglet + une PC.
   Lancer depuis la racine : python3 -m http.server 9045 &  puis  PORT=9045 node outils-tests/tadmin-themes.js   (CAPTURES=dossier, BASE=commit d'avant) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process");
const { genereDe } = require("./heure-serveur.js");
const PORT = process.env.PORT || 9045, URL = "http://localhost:" + PORT + "/index.html", RACINE = path.join(__dirname, "..");
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-admin-themes");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const BASE = process.env.BASE || "ae9ed5e";   // le code d'avant la réorganisation (09/12/2026)
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-09T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const SRV_JOURNAL = { ok: true, version: 170, jauge: null, mouchard: { n: 3, types: { erreur: 1, lent: 2 } }, journal: [] };
const ECRITURES = ["releve", "relevePct", "annuler", "objectif", "ecurie", "parametres", "liaison", "importer", "carte", "duel", "prono", "rival", "vote", "aventCase", "bug", "tresorDepart", "tresorArret", "tresorTrouve", "tresorAide", "deballer", "million", "bravo"];
const estEcriture = c => ECRITURES.includes(c.action) || ["score", "debut", "partie", "geste", "coup", "voter", "ranger"].includes(c.op);
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); if (!c) ko++; };

/** les fichiers changés depuis BASE, servis dans leur version d'avant (pour l'inventaire « avant ») */
let AVANT = {};
try { const l = execFileSync("git", ["diff", "--name-only", BASE, "--", "js", "css", "index.html"], { cwd: RACINE, encoding: "utf8" }).split("\n").filter(Boolean);
  l.forEach(f => { try { AVANT[f] = execFileSync("git", ["show", BASE + ":" + f], { cwd: RACINE, encoding: "utf8", maxBuffer: 64e6 }); } catch (e) { /* fichier nouveau : absent avant */ } }); } catch (e) { AVANT = null; }

async function page(b, o) {
  const ctx = await b.newContext(o.pc ? { viewport: { width: 1366, height: 768 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }
    : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" });
  const p = await ctx.newPage(), err = [], posts = [], fichiers = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => fichiers.push(r.url()));
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-09T10:00:00"));
  if (o.avant) await p.route(/\/(js|css)\/[^?]+\.(js|css)(\?.*)?$/, r => { const f = new globalThis.URL(r.request().url()).pathname.slice(1);
    if (AVANT[f] !== undefined) r.fulfill({ contentType: f.endsWith(".css") ? "text/css" : "application/javascript", body: AVANT[f] }); else r.continue(); });
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); posts.push(c);
    const rep = c.action === "journal" ? SRV_JOURNAL : c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false }
      : c.action === "avent" && c.op === "historique" ? { ok: true, historique: { courant: null, archives: [] } } : c.action === "avent" ? { ok: true, ouvert: true, cases: [], classements: {}, roi: [], mes: {} }
      : c.action === "demarrage" ? { ok: false, erreur: "format", message: "Action inconnue." } : Object.assign(donnees(o.session), { genere: genereDe(Date.parse(o.quand || "2026-12-09T10:00:00")) });   // audit 15/12 : datées à l'heure du test
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await p.addInitScript(f => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    localStorage.setItem("versus.api", "https://script.google.com/macros/s/faux/exec");
    if (f.adminOn && !sessionStorage.getItem("versus.dejaLa")) { sessionStorage.setItem("versus.adminOn", "1"); sessionStorage.setItem("versus.dejaLa", "1"); }
    if (f.forceVrai) { sessionStorage.setItem("versus.vraiJoueur", "1"); sessionStorage.setItem("versus.verrous", "1"); } }, { adminOn: !!o.adminOn, forceVrai: !!o.forceVrai });
  await p.goto(URL); await pret(p);
  return { ctx, p, err, posts, fichiers };
}
async function pret(p) {
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 15000 }); await p.waitForTimeout(900);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov").forEach(x => x.remove()));
}
const ouvrirRegl = p => p.evaluate(() => { try { ouvrirReglages("regl-adm"); } catch (e) { document.getElementById("btn-reglages").click(); } });
/** l'inventaire des boutons du bloc admin (hors échéancier et journal, hors sous-onglets) : attributs data-* (avec leur valeur pour les puces) et id */
const inventaire = p => p.evaluate(() => { const blk = document.getElementById("regl-adm"); if (!blk) return null; const s = new Set();
  blk.querySelectorAll("button, input").forEach(b => { if (b.closest("#ech-zone, #jn-zone")) return; if (b.id) s.add("#" + b.id);
    [...b.attributes].forEach(a => { if (!/^data-/.test(a.name) || /^data-(adm-onglet|voir-mode|verrous)$/.test(a.name)) return; s.add(/^data-(dsim|dmois|djour|madm|admin-on|etape)$/.test(a.name) ? a.name + "=" + a.value : a.name); }); });
  return [...s].sort(); });
/** le sous-onglet qui contient le sélecteur s */
const ongletDe = (p, s) => p.evaluate(s => { const x = document.querySelector("#regl-adm " + s); const pan = x && x.closest(".adm-pan"); return pan ? pan.dataset.rub : null; }, s);
async function toucherOnglet(p, id, souris) {
  await p.evaluate(id => { const b = document.querySelector('[data-adm-onglet="' + id + '"]'); if (b) b.scrollIntoView({ block: "center", inline: "center" }); }, id); await p.waitForTimeout(150);
  if (souris) await p.click('[data-adm-onglet="' + id + '"]'); else await p.tap('[data-adm-onglet="' + id + '"]');
  await p.waitForTimeout(250);
  return p.evaluate(id => { const pan = document.getElementById("adm-" + id), b = document.querySelector('[data-adm-onglet="' + id + '"]');
    const ouverts = [...document.querySelectorAll("#regl-adm .adm-pan")].filter(x => x.open && getComputedStyle(x).display !== "none").map(x => x.dataset.rub);
    const rb = b.getBoundingClientRect(), rr = b.parentElement.getBoundingClientRect();
    return { sel: b.getAttribute("aria-selected"), ouverts, vu: pan.getBoundingClientRect().height > 40, vis: rb.left >= rr.left - 1 && rb.right <= rr.right + 1 }; }, id);
}
const deborde = p => p.evaluate(() => [...document.querySelectorAll("#regl-adm *")].filter(e => { if (e.closest(".adm-onglets")) return false; const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className || e.tagName).slice(0, 5));

(async () => {
  const b = await chromium.launch();
  const ONGLETS = ["echeancier", "apercus", "outils", "sante", "quicompte"];   // 10/12/2026 : les 4 sous-onglets thématiques d'aperçus réunis dans 👁️ Aperçus (groupes du calendrier) ; 15/12/2026 : + 🎚️ Qui compte
  // ---------- 0. l'inventaire d'avant (code de BASE) ----------
  let avant = null;
  // 15/12/2026 : comparaison faite pour la réorganisation du 09/12 ; depuis, des boutons ont été retirés exprès (🎮 vrai joueur…) et de nouveaux
  // fichiers sont arrivés (l'ancien code ne se charge plus à côté) → seulement à la demande : BASE=<commit> node outils-tests/tadmin-themes.js
  if (AVANT && process.env.BASE) { const S = await page(b, { session: { role: "admin" }, adminOn: true, avant: true }); avant = await inventaire(S.p); await S.ctx.close(); }
  if (process.env.BASE) ok(avant && avant.length > 30, "inventaire d'avant lu (code " + BASE + ") : " + (avant ? avant.length : 0) + " boutons", avant);

  for (const sombre of [false, true]) {
    const th = sombre ? "sombre" : "clair";
    const S = await page(b, { session: { role: "admin" }, adminOn: true, sombre }), { p, err, posts } = S;
    await ouvrirRegl(p); await p.waitForTimeout(500);
    // ---------- 1. rien ne disparaît ----------
    const RETIRES = ["data-adm-reserve", "#p-taux", "#p-comp", "#p-enregistrer", "#changer-cle", "#champ-nouvelle-cle", "data-cc", "data-cg", "data-cr", "data-madm=joueur"];   // sortis exprès (Théo, 09/12/2026 ; « Vue joueur » du haut : 11/12, elle reste dans « Voir en joueur ») : 🗄️ Archives, 📈 Indicateurs de risque, 🔑 codes et clé (Réglages › 🔐 Connexion)
    const apres = await inventaire(p), manque = (avant || []).filter(x => !apres.includes(x) && !RETIRES.includes(x));
    ok(apres && !manque.length, th + " · chaque bouton d'avant est toujours là (mêmes attributs) : " + (apres || []).length + " boutons", manque);
    ok(RETIRES.every(x => !apres.includes(x)) && await p.evaluate(() => !document.querySelector("#regl-adm #regl-params, #regl-adm #adm-archives, #regl-adm #bloc-codes, #regl-adm #bloc-nouvelle-cle, #regl-adm #liste-codes")), th + " · plus de 🗄️ Archives, ni de 📈 Indicateurs de risque, ni de 🔑 codes et clé dans l'admin", apres.filter(x => RETIRES.includes(x)));
    const ong = await p.evaluate(() => [...document.querySelectorAll("[data-adm-onglet]")].filter(x => !x.hidden).map(x => x.dataset.admOnglet));
    ok(ong.join() === ONGLETS.join(), th + " · 5 sous-onglets (Échéancier, Aperçus, Voir en joueur, Santé, Qui compte), l'Échéancier en premier", ong);
    // ---------- 2. (10/12, Théo : « pas de liste qui défile, en ligne compact sur 2 lignes ») : 4 boutons en 2 × 2, rien ne défile ni ne déborde ----------
    const bar = await p.evaluate(() => { const r = document.querySelector(".adm-onglets"), bs = [...r.querySelectorAll("button:not([hidden])")].map(b => b.getBoundingClientRect());
      return { sw: r.scrollWidth, cw: r.clientWidth, lignes: new Set(bs.map(q => Math.round(q.top))).size, h: Math.round(r.getBoundingClientRect().height), coupe: [...r.querySelectorAll("button")].some(b => b.scrollWidth > b.clientWidth + 1) }; });
    ok(bar.sw <= bar.cw + 1 && bar.lignes === 2 && !bar.coupe && bar.h < 100, th + " · 390 px : les 5 sous-onglets tiennent sur 2 lignes, sans défiler ni couper un nom", bar);
    for (const id of ONGLETS) {
      const r = await toucherOnglet(p, id);
      ok(r.sel === "true" && r.ouverts.join() === id && r.vu && r.vis, th + " · toucher « " + id + " » : seul son panneau est ouvert, l'onglet reste visible", r);
      if (id === "echeancier") await p.waitForFunction(() => document.querySelector("#ech-zone .ech-liste"), null, { timeout: 8000 }).catch(() => {});
      if (id === "sante") await p.waitForTimeout(400);
      await p.evaluate(() => { const x = document.querySelector("#regl-adm"); if (x) x.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(150);
      await p.screenshot({ path: path.join(DOSSIER, "390-" + th + "-" + (ONGLETS.indexOf(id) + 1) + "-" + id + ".png"), fullPage: false });
    }
    ok(!(await deborde(p)).length, th + " · rien ne déborde à 390 px", await deborde(p));
    // ---------- 3. l'échéancier ----------
    await toucherOnglet(p, "echeancier"); await p.waitForTimeout(600);
    const E = await p.evaluate(() => { const z = document.getElementById("ech-zone"), dates = [...z.querySelectorAll(".ech-liste > li[data-ech-d]")].map(l => +l.dataset.echD);
      const pr = z.querySelector(".ech-l.prochain"), auj = echAuj();
      const secrets = [].concat(typeof PREPA !== "undefined" ? PREPA.jeux.map(j => j.nom) : [], typeof AW_GROS !== "undefined" ? Object.values(AW_GROS).map(g => g[1]) : [],
        typeof ADM_MJ !== "undefined" ? ADM_MJ.map(m => m[2]).filter(s => s !== "simple") : [], [], [],   // 16/12/2026 : plus les identifiants de SEM_JEUX (« bulle », « pont »… sont aussi des mots courants : « toucher un badge = sa bulle ») ; les vrais noms des petits jeux restent contrôlés via PREPA.jeux   // 15/12/2026 : les jeux de Noël 2026 (VN_JEUX) ne sont plus secrets : déjà joués, et cités dans les chantiers de l'admin   // la course d'orientation est connue de tous (case du 9/12) et revient en 2027 : son nom n'est pas un secret
       
        // 16/12/2026 : « Ver », « Hibou », « Anneau » retirés : Théo connaît les grands jeux 2027 (check-up v23.86, réglages de durée validés v23.89, liste « Mois par mois » de l'admin) et l'échéancier n'est vu que par l'admin (contrôlé plus bas)
        ["énigme", "indice", "cachette", "Chocolaterie", "Dune", "Pandora", "Ratatouille", "Mer de dunes"]);
      const t = z.textContent, fuites = secrets.filter(s => s && s.length > 3 && !/^photo$/i.test(s) && t.toLowerCase().includes(String(s).toLowerCase()));
      const fa = typeof FA_JEUX_CASES !== "undefined" ? Object.keys(FA_JEUX_CASES).filter(k => t.toLowerCase().includes(k)) : [];
      return { n: dates.length, trie: dates.slice(0, -3).every((d, i, a) => !i || a[i - 1] <= d), prochain: pr ? +pr.dataset.echD : 0, auj, carte: (z.querySelector(".ech-prochain") || {}).innerText || "",
        aujMarque: !!z.querySelector(".ech-auj"), alerte: (z.querySelector(".ech-alerte") || {}).innerText || "", fuites: fuites.concat(fa), euro: /€|\d+\s?(k€|euros)/.test(t),
        chantiers: z.querySelectorAll(".ech-ch .ech-l").length, ps: z.querySelectorAll(".ech-l .ech-ps").length, passe: z.querySelectorAll(".ech-l.passe").length,
        noel: /Vote du jeu de Noël préféré/.test(t) && /Le Fléau attaque/.test(t) && /Versus Awards 2027/.test(t) && /Bascule en 2028/.test(t) && /Saison 2030/.test(t),
        voir: [...z.querySelectorAll("[data-ech-voir]")].map(x => x.dataset.echVoir), t: t.slice(0, 300) }; });
    ok(E.n > 60 && E.trie, th + " · échéancier : " + E.n + " lignes datées, dans l'ordre", E.n);
    ok(E.prochain >= E.auj && /prochain/i.test(E.carte) && /dans \d+ jours|demain|aujourd'hui/.test(E.carte), th + " · « Prochain : … dans N jours », jamais une date passée", { prochain: E.prochain, auj: E.auj, carte: E.carte });
    ok(E.aujMarque, th + " · « 📍 Aujourd'hui » marqué", E);
    ok(/3 soucis/.test(E.alerte), th + " · la jauge du mouchard (3 soucis récents) en tête de l'échéancier", E.alerte);
    ok(!E.fuites.length && !E.euro, th + " · rien de secret (aucun nom de jeu, énigme, lieu) ni montant", E.fuites);
    ok(E.noel && E.chantiers >= 8 && E.ps > 60, th + " · Noël 2026 → Failles, Fléau, Awards, 2028-2030 ; " + E.chantiers + " chantiers ; 3 pastilles par ligne", E);
    ok(["data-bavn", "data-bafailles", "data-baaw", "data-bava", "data-ba2028"].every(v => E.voir.includes(v)), th + " · « 👁️ Voir » vers l'aperçu correspondant", E.voir);
    if (!sombre) {   // « Voir » ouvre bien la tuile du vote de Noël
      await p.evaluate(() => document.querySelector('#ech-zone [data-ech-voir="data-bavn"]').scrollIntoView({ block: "center" })); await p.tap('#ech-zone [data-ech-voir="data-bavn"]'); await p.waitForTimeout(800);
      const v = await p.evaluate(() => ({ regl: document.getElementById("reglages").hidden, vn: !!document.querySelector(".vn-ov") }));
      ok(v.regl && v.vn, "« Voir » du vote de Noël : l'aperçu du vote s'ouvre", v);
      await p.evaluate(() => document.querySelectorAll(".vn-ov").forEach(x => x.remove()));
    }
    // ---------- 4. mémorisé ----------
    await ouvrirRegl(p); await toucherOnglet(p, "apercus");
    await p.reload(); await pret(p); await ouvrirRegl(p); await p.waitForTimeout(400);
    const mem = await p.evaluate(() => ({ sel: (document.querySelector('[data-adm-onglet][aria-selected="true"]') || {}).dataset, ls: localStorage.getItem("versus.admOnglet") }));
    ok(mem.sel && mem.sel.admOnglet === "apercus" && mem.ls === "apercus", th + " · le sous-onglet est gardé après réouverture", mem);
    ok(!posts.some(estEcriture), th + " · aucune écriture envoyée au serveur", posts.filter(estEcriture));
    ok(!err.length, th + " · 0 erreur JS", err);
    await S.ctx.close();
  }

  // ---------- 5. chaque tuile s'ouvre (un toucher, dans son sous-onglet) ----------
  {
    const S = await page(b, { session: { role: "admin" }, adminOn: true }), { p, err } = S;
    await ouvrirRegl(p); await p.waitForTimeout(400);
    const tuiles = await p.evaluate(() => [...document.querySelectorAll("#regl-adm .adm-pan .adm-tuile")].filter(t => !t.closest("#adm-sante, #adm-acces"))
      .map(t => [...t.attributes].find(a => /^data-/.test(a.name)).name));
    const pasOuvertes = [];
    for (const a of tuiles) {
      await p.reload(); await pret(p); await ouvrirRegl(p); await p.waitForTimeout(300);
      const id = await ongletDe(p, "[" + a + "]"); await toucherOnglet(p, id);
      const n0 = await p.evaluate(() => document.body.children.length);
      await p.evaluate(a => { const x = document.querySelector("#regl-adm .adm-pan [" + a + "]"), g = x.closest("details.adm-groupe"); if (g) g.open = true; x.scrollIntoView({ block: "center" }); }, a); await p.waitForTimeout(100);
      await p.tap("#regl-adm .adm-pan [" + a + "]"); await p.waitForTimeout(1800);
      const r = await p.evaluate(n0 => ({ regl: document.getElementById("reglages").hidden, n: document.body.children.length - n0, ov: !!document.querySelector(".mj-apercu, .enq-ov, [class$='-ov'], .c28-gal, .ba") }), n0);
      if (!(r.regl || r.n > 0 || r.ov)) pasOuvertes.push(a + " " + JSON.stringify(r));
    }
    ok(tuiles.length >= 18 && !pasOuvertes.length, "chaque tuile (" + tuiles.length + ") s'ouvre d'un toucher depuis son sous-onglet", pasOuvertes);
    ok(!err.length, "tuiles : 0 erreur JS", err);
    await S.ctx.close();
  }

  // ---------- 6. ordinateur (souris, 1366×768) ----------
  {
    const S = await page(b, { session: { role: "admin" }, adminOn: true, pc: true }), { p, err } = S;
    await ouvrirRegl(p); await p.waitForTimeout(500);
    let bon = true, cache = []; for (const id of ONGLETS) { const r = await toucherOnglet(p, id, true); if (!(r.sel === "true" && r.ouverts.join() === id)) bon = false;
      const v = await p.evaluate(() => { const b = document.querySelector('[data-adm-onglet][aria-selected="true"]').getBoundingClientRect(), r = document.querySelector(".adm-onglets").getBoundingClientRect(); return b.left >= r.left - 1 && b.right <= r.right + 1; });
      if (!v) cache.push(id); }
    ok(bon, "ordinateur : chaque sous-onglet s'ouvre à la souris");
    ok(!cache.length, "ordinateur : l'onglet choisi reste visible dans la ligne", cache);
    await toucherOnglet(p, "echeancier", true); await p.waitForTimeout(800);
    await p.evaluate(() => { const x = document.querySelector("#regl-adm"); if (x) x.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(DOSSIER, "pc-1366-echeancier.png") });
    ok(!err.length, "ordinateur : 0 erreur JS", err);
    await S.ctx.close();
  }

  // ---------- 6 bis. plus tard (10 février 2027) : le passé s'estompe, le prochain reste dans le futur ----------
  {
    const S = await page(b, { session: { role: "admin" }, adminOn: true, quand: "2027-02-10T10:00:00" }), { p, err } = S;
    await ouvrirRegl(p); await toucherOnglet(p, "echeancier"); await p.waitForFunction(() => document.querySelector("#ech-zone .ech-liste"), null, { timeout: 8000 }).catch(() => {});
    const E = await p.evaluate(() => { const z = document.getElementById("ech-zone"), pr = z.querySelector(".ech-l.prochain"), l = [...z.querySelectorAll(".ech-liste > li[data-ech-d]")];
      const auj = echAuj(), mal = l.filter(x => x.classList.contains("passe") !== (+x.dataset.echD < auj && !x.classList.contains("encours")) && +x.dataset.echD < 20280101);
      return { auj, prochain: pr ? +pr.dataset.echD : 0, passe: z.querySelectorAll(".ech-l.passe").length, mal: mal.map(x => x.dataset.echD), op: getComputedStyle(z.querySelector(".ech-l.passe")).opacity }; });
    ok(E.prochain >= E.auj && E.passe > 10 && !E.mal.length && +E.op < .7, "10/2/2027 : " + E.passe + " lignes passées estompées, aucune date passée en « prochain »", E);
    ok(!err.length, "10/2/2027 : 0 erreur JS", err);
    await S.ctx.close();
  }

  // ---------- 7. un joueur : rien ----------
  {
    const S = await page(b, { session: { role: "perso", nom: "Kévin" }, forceVrai: true }), { p, err, fichiers } = S;
    const r = await p.evaluate(() => { try { ouvrirReglages(); } catch (e) { } return { blk: !!document.getElementById("regl-adm"), aw: (() => { AW_JOUEURS = false; try { ouvrirVerrous(); } catch (e) { } const v = AW_JOUEURS; AW_JOUEURS = true; return v; })(),   /* 12/12/2026 : tous les verrous sont ouverts dans les fichiers ; on en referme un le temps du contrôle */ band: !document.getElementById("simu-band").hidden, vj: vraiJoueurActif(), adm: estAdmin() || adminActif() }; });
    ok(!r.blk && !r.adm && !fichiers.some(f => /admin-echeancier/.test(f)), "joueur : ni bloc admin, ni fichier de l'échéancier", r);
    ok(r.aw === false && !r.band && !r.vj, "joueur qui force « vrai joueur + verrous » : un verrou refermé (pour le contrôle) n'est pas rouvert par « ouvrir les verrous », aucun bandeau", r);
    ok(!err.length, "joueur : 0 erreur JS", err);
    await S.ctx.close();
  }

  // ---------- 8. 🎮 vrai joueur : retiré des boutons le 12/12/2026 (Théo : « autant garder uniquement la vue joueur », v23.10) ----------
  {
    const S = await page(b, { session: { role: "admin" }, adminOn: true }), { p, err } = S;
    await ouvrirRegl(p); await p.waitForTimeout(300); await toucherOnglet(p, "outils");
    ok(!(await p.$('#adm-corps-outils [data-voir-mode="vrai"]')) && !!(await p.$('#adm-corps-outils [data-dsim]')), "👁️ Voir comme un joueur : plus de bouton « 🎮 Vrai joueur », la vue joueur par date reste");
    ok(!err.length, "vue joueur seule : 0 erreur JS", err); await S.ctx.close();
  }
  // (l'ancien essai du vrai joueur, gardé pour le jour où VRAI_JOUEUR_DISPO repasse à true : VRAI_JOUEUR=1 node outils-tests/tadmin-themes.js)
  if (process.env.VRAI_JOUEUR) {
    const S = await page(b, { session: { role: "admin" }, adminOn: true }), { p, err, posts } = S;
    await ouvrirRegl(p); await p.waitForTimeout(300); await toucherOnglet(p, "outils");
    await p.tap('#adm-corps-outils [data-voir-mode="vrai"]'); await p.waitForTimeout(800);
    const liste = await p.evaluate(() => (document.getElementById("adm-verrous-liste") || {}).innerText || "");
    ok(/Versus Awards 2027/.test(liste) && /guerre des Failles/.test(liste), "la liste des verrous fermés est lue dans les fichiers (Awards, Failles…)", liste);
    await p.evaluate(() => document.querySelector("#adm-corps-outils [data-verrous]").scrollIntoView({ block: "center" })); await p.tap("#adm-corps-outils [data-verrous]");
    await p.evaluate(() => document.querySelector('#adm-corps-outils [data-dsim=""]').scrollIntoView({ block: "center" }));
    const n0 = posts.length;
    await p.tap('#adm-corps-outils [data-dsim=""]'); await p.waitForLoadState("load"); await pret(p);
    const V = await p.evaluate(() => { try { ouvrirReglages(); } catch (e) { } const vis = s => [...document.querySelectorAll(s)].filter(x => x.offsetParent !== null).length;
      return { estAdmin: estAdmin(), adminActif: adminActif(), vraiAdmin: vraiAdmin(), apercu: apercuAutorise(), blk: !!document.getElementById("regl-adm"), boutons: vis(".adm-pil, .barre-admin, [data-madm], [data-adm-onglet], .adm-tuile, [id^='liaison-']"),
        aw: AW_JOUEURS, va: VA27_JOUEURS, sim: simulation(), band: document.getElementById("simu-band").innerText, dateSim: !!window.DATE_SIM }; });
    ok(!V.estAdmin && !V.adminActif && !V.vraiAdmin && !V.apercu && !V.blk && V.boutons === 0, "🎮 vrai joueur : estAdmin() et adminActif() faux, aucun bouton admin visible", V);
    ok(V.aw === true && V.sim && /🎮 Vue joueur \(verrous ouverts\)/.test(V.band) && /Revenir à l'admin/.test(V.band) && !V.dateSim, "verrous ouverts : AW_JOUEURS vrai pour cette session, rien n'est envoyé, bandeau « 🎮 Vue joueur (verrous ouverts) · Revenir à l'admin »", V);
    await p.evaluate(() => { document.getElementById("reglages").hidden = true; window.scrollTo(0, 0); }); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(DOSSIER, "390-vrai-joueur-bandeau.png") });
    ok(!posts.slice(n0).some(estEcriture), "vrai joueur verrous ouverts : aucune écriture envoyée", posts.slice(n0).filter(estEcriture));
    // ◀ ▶ : avec une date (le 16 janvier 2027, par « Revenir à l'admin » puis date par date)
    await p.tap("#simu-admin"); await p.waitForLoadState("load"); await pret(p); await p.waitForTimeout(600);
    const R = await p.evaluate(() => ({ adminActif: adminActif(), blk: !!document.getElementById("regl-adm"), regl: !document.getElementById("reglages").hidden, ong: (document.querySelector('[data-adm-onglet][aria-selected="true"]') || {}).dataset }));
    ok(R.adminActif && R.blk && R.regl && R.ong && R.ong.admOnglet === "outils", "« Revenir à l'admin » : l'admin est rallumé, de retour sur 👁️ Voir comme un joueur", R);
    await p.evaluate(() => document.querySelector('#adm-corps-outils [data-dmois="202701"]').click()); await p.waitForTimeout(200);
    await p.evaluate(() => document.querySelector('#adm-corps-outils [data-djour="2027-01-16"]').scrollIntoView({ block: "center" })); await p.tap('#adm-corps-outils [data-djour="2027-01-16"]');
    await p.waitForLoadState("load"); await pret(p);
    const D2 = await p.evaluate(() => ({ estAdmin: estAdmin(), adminActif: adminActif(), sim: simulation(), date: window.DATE_SIM, band: document.getElementById("simu-band").innerText, nav: document.querySelectorAll("#simu-band [data-simj]").length }));
    ok(!D2.estAdmin && !D2.adminActif && D2.date === "2027-01-16" && D2.sim && /🎮 Vue joueur/.test(D2.band) && D2.nav === 2, "vrai joueur au 16 janvier 2027 : date simulée, ◀ ▶ dans le bandeau, rien n'est envoyé", D2);
    await p.screenshot({ path: path.join(DOSSIER, "390-vrai-joueur-16-janv.png") });
    ok(!err.length, "vrai joueur : 0 erreur JS", err);
    await S.ctx.close();
  }
  await b.close();
  console.log(ko ? "\n❌ " + ko + " NON" : "\n✅ tout est OUI"); console.log("Captures : " + DOSSIER);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
