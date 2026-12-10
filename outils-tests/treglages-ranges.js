/* Test · RÉGLAGES RANGÉS (Théo, 09/12/2026 : « il y a toutes les fonctions mais c'est juste mal rangé, je suis perdu »). Contrôles OUI/NON.
   En joueur (Kévin), à 390 px, clair et sombre : 4 blocs dans l'ordre 👤 Moi · 🎛️ Confort · 🏠 Mon appli · 🔐 Connexion, chacun avec titre + petite phrase ;
   chaque réglage à sa place et qui marche (thème, couleur, animations, décors 3D, bandeau, écran d'ouverture, mode discret, petites aides) ;
   10/12/2026 (Théo) : les 4 blocs REPLIÉS à chaque ouverture (rien de mémorisé), un toucher sur l'en-tête déplie, un 2e replie ;
   Couleur de l'appli dans 🎛️ Confort ; 📅 Mon année et 👤 Mon portrait côte à côte (360 et 390 px) ; carte du relevé compacte.
   🔐 Connexion se déplie aussi quand l'onglet Moi envoie vers « Mon fichier » ; rien ne déborde ; 0 erreur JS.
   📋 Mon relevé du mois : demandé au serveur (action monReleve) sans nom de pilote, affiché sans aucun montant ni % (reçu, en retard, serveur ancien).
   Admin : le bloc 🛠️ Admin reste sous les 4 blocs. Ordinateur 1366×768 : rien ne déborde. Captures dans CAPTURES (par défaut : ./captures).
   Fausses données uniquement (serveur Google intercepté). Lancer depuis la racine : python3 -m http.server 8895 &  puis  PORT=8895 node outils-tests/treglages-ranges.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(process.cwd(), "captures");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); };

const NOMS = ["Théo", "Kévin", "Clément", "Devlin"];
let MOISK = [202609, 202610, 202611];
const MOISK_2027 = [202609, 202610, 202611, 202612, 202701, 202702, 202703];   // fausse saison 2027 en cours (test « Mon année » au 10/04/2027)
const versus = (session, MK) => { MK = MK || MOISK; return ({ ok: true, version: 170, genere: "2026-12-09T10:00:00", majTexte: "", enveloppes: ["PEA"],
  personnes: NOMS.map((nom, i) => ({ nom, rows: MK.map((k, j) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, 1000 + j * 30 + i, 0, 0, null, null, null, null], [50, 1000 + j * 30 + i, 0, Math.round(Math.sin(j * 1.7 + i * 2.3) * 300 + 100) / 10000, 0].concat(Array(20).fill(0))]) })),
  marche: { indices: ["S&P 500"], mois: MK.map(k => [k, 0.01]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} }); };
const RELEVES = {
  recu: { ok: true, nom: "Kévin", etat: "ok", releve: { mois: 202611, moisNom: "novembre 2026", etat: "recu", par: "fichier", jour: "30/11" }, photo: { etat: "ok", date: "08/12" }, prochain: "31/12", attendu: "08/12", ms: 900 },
  retard: { ok: true, nom: "Kévin", etat: "rouge", releve: { mois: 202611, moisNom: "novembre 2026", etat: "retard", par: "", jour: "" }, photo: { etat: "envoiAttendu", date: "" }, prochain: "31/12", attendu: "08/12", ms: 900 },
  ancien: { ok: false, erreur: "format", message: "Action inconnue." } };

async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "reduce", hasTouch: !o.ordi, isMobile: !o.ordi });
  const p = await ctx.newPage(), err = [], appels = [];
  p.on("pageerror", e => err.push(e.message));
  p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|favicon/i.test(m.text())) err.push("console: " + m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-09T14:00:00"));
  await p.route("https://script.google.com/**", r => {
    let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { c = {}; }
    appels.push(c);
    if (c.action === "monReleve") return r.fulfill({ contentType: "application/json", body: JSON.stringify(RELEVES[o.releve || "recu"]) });
    if (c.action === "codes") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, codes: [{ personne: "Théo", code: null }, { personne: "Kévin", code: "FAUX-AAAA" }, { personne: "Clément", code: "FAUX-BBBB" }, { personne: "Devlin", code: null }] }) });
    if (c.action === "genererCode") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, personne: c.personne, code: "NEUF-CCCC", message: "Nouveau code pour " + c.personne }) });
    if (c.action && !["data", "ping", "demarrage"].includes(c.action)) return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) });
    return r.fulfill({ contentType: "application/json", body: JSON.stringify(versus(o.session || { role: "perso", nom: "Kévin" }, o.quand && o.quand >= "2027" ? MOISK_2027 : null)) });
  });
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "KKKK-TEST"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1");
    localStorage.setItem("versus.reglOuverts", JSON.stringify({ "regl-connexion": true, "regl-profil": true, "regl-confort": true, "regl-appli": true })); });   // même si l'appareil se souvient de blocs ouverts, tout est replié
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 20000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => { document.querySelectorAll('.tuto, .regles, [role="dialog"]').forEach(x => { if (!x.closest("#reglages") && x.id !== "reglages") x.remove(); }); });
  await p.evaluate(() => document.getElementById("btn-reglages").click()); await p.waitForTimeout(700);
  if (o.deplier) { await p.evaluate(ids => ids.forEach(id => document.querySelector("#" + id + " > h4").click()), o.deplier); await p.waitForTimeout(150); }
  return { ctx, p, err, appels };
}
/** ce qui déborde à droite / gauche de la feuille (éléments visibles) */
const debords = () => { const f = document.querySelector("#reglages .feuille"), R = f.getBoundingClientRect(), out = [];
  if (f.scrollWidth > f.clientWidth + 1) out.push("feuille scrollWidth " + f.scrollWidth + " > " + f.clientWidth);
  f.querySelectorAll("*").forEach(x => { if (!x.getClientRects().length || x.closest("[hidden]")) return; const r = x.getBoundingClientRect(); if (r.width && (r.right > R.right + 1 || r.left < R.left - 1)) out.push((x.id || x.className || x.tagName) + " " + Math.round(r.left) + "→" + Math.round(r.right)); });
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push("page " + document.documentElement.scrollWidth);
  return out.slice(0, 8); };

(async () => {
  const b = await chromium.launch();
  // 📅 Mon année : avant la saison (09/12/2026) puis en cours d'année (10/04/2027, fausse saison janvier → mars), clair et sombre
  { const { ctx, p, err } = await ouvrir(b, { deplier: ["regl-profil"] });
    const a = await p.evaluate(() => { const el = document.getElementById("mon-annee"); return { vis: !el.hidden && el.offsetParent !== null, txt: el.innerText }; });
    ok(a.vis && /Mon année/.test(a.txt) && /Dès janvier 2027/.test(a.txt) && !/undefined|NaN|null/.test(a.txt), "📅 Mon année, avant la saison (09/12/2026) : « Dès janvier 2027 »", a);
    ok(!err.length, "Mon année avant la saison · 0 erreur JS", err); await ctx.close(); }
  for (const sombre of [false, true]) {
    const th = sombre ? "sombre" : "clair", { ctx, p, err } = await ouvrir(b, { quand: "2027-04-10T14:00:00", sombre, deplier: ["regl-profil"] });
    const t0 = await p.evaluate(async () => { const b = document.getElementById("mon-annee-b"), det = document.getElementById("mon-annee-l"), o = { ferme: det.hidden && b.getAttribute("aria-expanded") === "false", court: b.innerText };
      b.click(); await new Promise(r => setTimeout(r, 80)); o.ouvert = !det.hidden && b.getAttribute("aria-expanded") === "true"; return o; });
    ok(t0.ferme && t0.ouvert && /Mon année/i.test(t0.court) && /\d(re|e) sur \d en 2027/.test(t0.court), th + " · 📅 tuile « Mon année » (« 4e sur 4 en 2027 » en une ligne), le détail se déplie en la touchant", t0);
    const a = await p.evaluate(() => { const el = document.getElementById("mon-annee-l"), autres = D.personnes.map(x => x.nom).filter(n => n !== "Kévin");
      return { vis: !el.hidden && el.offsetParent !== null, premier: document.querySelector("#regl-profil > h4").nextElementSibling.contains(document.getElementById("mon-annee")), txt: el.innerText + " " + document.getElementById("mon-annee").innerText, lignes: [...el.querySelectorAll("[data-an-va]")].map(b => b.dataset.anVa + " | " + b.innerText.replace(/\s+/g, " ")),
        autres: autres.filter(n => el.innerText.includes(n)), classement: championnat(2027).classement, places: championnat(2027).mois.map(m => m.places.Kévin) }; });
    ok(a.vis && a.premier && /Mon année/i.test(a.txt) && /en 2027/.test(a.txt), th + " · 📅 Mon année 2027 en haut du bloc 👤 Moi (10/04/2027)", a);
    const rg = a.classement.indexOf("Kévin") + 1, fr = n => n === 1 ? "1re" : n + "e", best = Math.min(...a.places);
    ok(a.lignes.some(l => l.startsWith("podium") && l.includes(fr(rg) + " sur " + a.classement.length + " au classement")), th + " · ma place actuelle (" + fr(rg) + " sur " + a.classement.length + ") → Podium", a.lignes);
    ok(a.lignes.some(l => l.includes("Meilleure place : " + fr(best))), th + " · ma meilleure place de l'année (" + fr(best) + ")", a.lignes);
    ok(a.lignes.some(l => /^podium \| 🏆 /.test(l)) && a.lignes.some(l => /^podium \| 🏅 /.test(l)) && a.lignes.some(l => /^butin \| 🎁 /.test(l)), th + " · mois gagnés / podiums, défis réussis (→ Podium), objets gagnés (→ Butin)", a.lignes);
    ok(!/€|undefined|NaN|null|\d+[.,]\d+\s?%/.test(a.txt) && !a.autres.length, th + " · aucun montant, aucun %, aucune valeur vide, aucun autre pilote", a);
    const d = await p.evaluate(debords); ok(!d.length, th + " · Mon année : rien ne déborde à 390 px", d);
    await p.locator("#regl-profil").screenshot({ path: path.join(DOSSIER, "390-mon-annee-2027-" + th + ".png") });
    if (!sombre) { await p.evaluate(() => document.querySelector('#mon-annee-l [data-an-va="butin"]').click()); await p.waitForTimeout(800);
      const v = await p.evaluate(() => ({ ferme: document.getElementById("reglages").hidden, vue: vueActive(), mode: stock.get("versus.podMode"), onglet: stock.get("versus.jxOnglet") }));
      ok(v.ferme && v.vue === "trophees" && v.mode === "jeux" && v.onglet === "objets", "toucher « objets gagnés » mène au 🎖️ Butin", v); }
    ok(!err.length, th + " · Mon année 2027 · 0 erreur JS", err); await ctx.close(); }
  if (process.env.SEUL === "annee") { await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0); }
  for (const sombre of [false, true]) {
    const th = sombre ? "sombre" : "clair", { ctx, p, err, appels } = await ouvrir(b, { sombre });
    const r = await p.evaluate(() => {
      const vis = x => !!x && !!x.getClientRects().length && !x.closest("[hidden]");
      const secs = [...document.querySelectorAll("#reglages .feuille > section.regl")].filter(vis);
      const dans = (sel, bloc) => { const x = document.querySelector(sel); return !!x && !!x.closest("#" + bloc); };
      return { ordre: secs.map(s => s.id), titres: secs.map(s => ({ t: (s.querySelector(".rg-t b") || {}).textContent || "", p: (s.querySelector(".rg-t small") || {}).textContent || "" })),
        places: { portrait: dans("#ouvrir-portrait", "regl-profil"), jeSuis: dans("#bloc-moi", "regl-profil"), couleur: dans("[data-accent-choix]", "regl-confort"), releve: dans("#mon-releve", "regl-profil"),
          theme: dans("[data-theme-choix]", "regl-confort"), anim: dans("[data-anim]", "regl-confort"), q3d: dans("[data-q3d]", "regl-confort"), son: dans("#son-test", "regl-confort"), aides: dans("[data-aides-choix]", "regl-confort"), qr: dans("[data-qr-choix]", "regl-confort"),
          ouverture: dans("[data-ouverture]", "regl-appli"), bandeau: dans("[data-bandeau]", "regl-appli"), discret: dans("[data-discret]", "regl-appli"),
          fichier: dans("#moi-api", "regl-connexion"), acces: dans("#champ-api", "regl-connexion") },
        cxFerme: document.getElementById("regl-connexion").classList.contains("ferme"), apiVisible: vis(document.getElementById("moi-api")) && document.getElementById("moi-api").offsetParent !== null,
        tousReplies: ["regl-profil", "regl-confort", "regl-appli", "regl-connexion"].map(id => { const s = document.getElementById(id), h = s.querySelector(":scope > h4");
          return s.classList.contains("ferme") && h.getAttribute("role") === "button" && h.getAttribute("aria-expanded") === "false" && h.getBoundingClientRect().height >= 44; }),
        rienVisible: ["#ouvrir-portrait", "[data-theme-choix]", "[data-accent-choix]", "[data-ouverture]", "[data-discret]", "#mon-releve"].every(s => document.querySelector(s).offsetParent === null),
        admin: !!document.getElementById("regl-adm"),
        releve: { vis: vis(document.getElementById("mon-releve")), txt: document.getElementById("mon-releve").innerText, cl: document.getElementById("mon-releve").className } };
    });
    ok(r.tousReplies.every(Boolean) && r.rienVisible, th + " · à l'ouverture, les 4 blocs sont repliés (en-tête bouton ≥ 44 px, aria-expanded=false), même si l'appareil se souvenait de blocs ouverts", r.tousReplies);
    await p.evaluate(() => document.querySelector("#regl-profil > h4").click()); await p.waitForTimeout(100);
    r.releve = await p.evaluate(() => { const x = document.getElementById("mon-releve"); return { vis: !x.hidden && x.offsetParent !== null, txt: x.innerText, cl: x.className, h: Math.round(x.getBoundingClientRect().height) }; });
    ok(r.ordre.join() === "regl-profil,regl-confort,regl-appli,regl-connexion", th + " · les 4 blocs, dans l'ordre Moi · Confort · Mon appli · Connexion", r.ordre);
    ok(["Moi", "Confort", "Mon appli", "Connexion"].every((t, i) => r.titres[i] && r.titres[i].t === t && r.titres[i].p.length > 15), th + " · chaque bloc a son titre et sa petite phrase", r.titres);
    ok(Object.values(r.places).every(Boolean), th + " · chaque réglage est dans le bon bloc (portrait, Je suis, couleur, relevé · thème, animations, 3D, son, aides · ouverture, bandeau, montants · fichier, accès)", r.places);
    ok(r.cxFerme && !r.apiVisible, th + " · 🔐 Connexion repliée par défaut (même si l'appareil l'avait laissée ouverte)", r);
    ok(!r.admin, th + " · joueur : aucun bloc 🛠️ Admin");
    ok(r.releve.vis && /novembre est bien arrivé\s✓/.test(r.releve.txt) && /30\/11/.test(r.releve.txt) && /31\/12/.test(r.releve.txt) && /\bok\b/.test(r.releve.cl), th + " · 📋 « Mon relevé de novembre est bien arrivé ✓ », reçu le 30/11, prochain le 31/12", r.releve);
    ok(r.releve.h <= 100, th + " · 📋 carte du relevé compacte (≤ 100 px de haut à 390 px)", r.releve.h);
    ok(!/€|%|\d[\d\s.,]{3,}/.test(r.releve.txt), th + " · l'état du relevé n'affiche aucun montant ni %", r.releve.txt);
    const mr = appels.filter(c => c.action === "monReleve");
    ok(mr.length === 1 && mr.every(c => !("personne" in c) && !("nom" in c) && c.cle === "KKKK-TEST"), th + " · un seul appel monReleve, identifié par le code, sans nom de pilote", mr);
    const d0 = await p.evaluate(debords);
    ok(!d0.length, th + " · 390 px : rien ne déborde (Connexion repliée)", d0);
    await p.screenshot({ path: path.join(DOSSIER, "390-" + th + ".png"), fullPage: false });
    await p.evaluate(() => { const f = document.querySelector("#reglages .feuille"); f.scrollTop = 0; });
    // capture de toute la feuille (hauteur réelle)
    { const h = await p.evaluate(() => document.querySelector("#reglages .feuille").scrollHeight + 80);
      await p.setViewportSize({ width: 390, height: Math.min(h, 4000) }); await p.waitForTimeout(250);
      await p.screenshot({ path: path.join(DOSSIER, "390-" + th + "-entier.png") }); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(200); }

    if (!sombre) {
      // chaque réglage marche toujours
      const m = await p.evaluate(async () => {
        const att = ms => new Promise(r => setTimeout(r, ms)), clic = s => document.querySelector(s).click(), presse = s => document.querySelector(s).getAttribute("aria-pressed") === "true", o = {};
        clic('[data-theme-choix="dark"]'); await att(80); o.sombre = document.documentElement.dataset.theme === "dark";
        clic('[data-theme-choix="light"]'); await att(80); o.clair = document.documentElement.dataset.theme === "light";
        clic('[data-theme-choix="auto"]'); await att(80); o.auto = !document.documentElement.dataset.theme || document.documentElement.dataset.theme === "auto";
        clic('[data-accent-choix="bleu"]'); await att(80); o.couleur = document.documentElement.dataset.accent === "bleu" && presse('[data-accent-choix="bleu"]');
        clic('[data-accent-choix="violet"]'); await att(80);
        clic('[data-anim="aucune"]'); await att(80); o.anim = presse('[data-anim="aucune"]') && !presse('[data-anim="complet"]');
        clic('[data-anim="eco"]'); await att(80);
        clic('[data-q3d="leger"]'); await att(80); o.q3d = presse('[data-q3d="leger"]');
        clic('[data-bandeau="masque"]'); await att(80); o.bandeau = ETAT.bandeau === "masque" && presse('[data-bandeau="masque"]');
        clic('[data-bandeau="fige"]'); await att(80);
        clic('[data-ouverture="mois"]'); await att(80); o.ouverture = ETAT.ouverture === "mois" && presse('[data-ouverture="mois"]') && JSON.parse(stock.get(CLES.etat) || "{}").ouverture === "mois";
        clic('[data-discret="oui"]'); await att(150); o.discret = ETAT.discret === "oui" && presse('[data-discret="oui"]');
        clic('[data-discret="non"]'); await att(80);
        clic('[data-aides-choix="0"]'); await att(80); o.aides = presse('[data-aides-choix="0"]'); clic('[data-aides-choix="1"]');
        clic('[data-qr-choix="0"]'); await att(80); o.qr = presse('[data-qr-choix="0"]'); clic('[data-qr-choix="1"]');
        o.son = typeof document.getElementById("son-test").onclick !== "undefined";
        o.portrait = typeof ouvrirPortrait === "function";
        return o; });
      ok(m.sombre && m.clair && m.auto, "thème : Sombre, Clair puis Système s'appliquent", m);
      ok(m.couleur, "couleur de l'appli : Bleu s'applique", m);
      ok(m.anim, "animations : « Aucune » se choisit", m);
      ok(m.q3d && m.bandeau, "décors 3D et bandeau des marchés se choisissent", m);
      ok(m.ouverture, "écran à l'ouverture : « Mois » choisi et gardé sur l'appareil", m);
      ok(m.discret, "montants en euros : mode discret s'allume", m);
      ok(m.aides && m.qr, "petits « ? » d'aide (Moi et jeu) se règlent", m);
      // Connexion : se déplie au toucher ; « Mon fichier » appelé depuis l'onglet Moi l'ouvre ; ré-ouvrir les Réglages la replie
      const c = await p.evaluate(async () => {
        const att = ms => new Promise(r => setTimeout(r, ms)), h = document.querySelector("#regl-connexion > h4"), o = {};
        o.bouton = h.getAttribute("role") === "button" && h.getAttribute("aria-expanded") === "false";
        h.click(); await att(100); o.ouverte = !document.getElementById("regl-connexion").classList.contains("ferme") && document.getElementById("moi-api").offsetParent !== null && h.getAttribute("aria-expanded") === "true";
        document.getElementById("fermer-reglages").click(); await att(50);
        ouvrirReglages(); await att(100); o.repliee = document.getElementById("regl-connexion").classList.contains("ferme");
        document.getElementById("fermer-reglages").click(); await att(50);
        ouvrirReglages("regl-moi"); await att(200); o.versFichier = !document.getElementById("regl-connexion").classList.contains("ferme") && document.getElementById("moi-api").offsetParent !== null;
        return o; });
      ok(c.bouton && c.ouverte, "🔐 Connexion se déplie quand on touche son titre", c);
      ok(c.repliee, "🔐 Connexion se replie à la réouverture des Réglages", c);
      ok(c.versFichier, "« Connecter mon fichier » (onglet Moi → regl-moi) ouvre bien Connexion sur Mon fichier", c);
      const d1 = await p.evaluate(debords);
      ok(!d1.length, "390 px : rien ne déborde, Connexion dépliée", d1);
      await p.screenshot({ path: path.join(DOSSIER, "390-clair-connexion.png") });
    }
    ok(!err.length, th + " · 0 erreur JS", err);
    await ctx.close();
  }
  // 10/12/2026 (Théo) · blocs repliés : 360 et 390 px, clair et sombre
  for (const w of [360, 390]) for (const sombre of [false, true]) {
    const th = w + " px " + (sombre ? "sombre" : "clair"), { ctx, p, err } = await ouvrir(b, { w, sombre, quand: "2027-04-10T14:00:00" });
    const IDS = ["regl-profil", "regl-confort", "regl-appli", "regl-connexion"];
    const replie = () => p.evaluate(ids => ids.map(id => document.getElementById(id).classList.contains("ferme") && document.querySelector("#" + id + " > h4").getAttribute("aria-expanded") === "false"), IDS);
    ok((await replie()).every(Boolean), th + " · tout replié à l'ouverture des Réglages");
    const t = await p.evaluate(async ids => { const att = ms => new Promise(r => setTimeout(r, ms)), o = {};
      for (const id of ids) { const s = document.getElementById(id), h = s.querySelector(":scope > h4");
        h.click(); await att(60); const ouv = !s.classList.contains("ferme") && h.getAttribute("aria-expanded") === "true" && [...s.children].some(x => x !== h && x.offsetParent !== null);
        h.click(); await att(60); o[id] = ouv && s.classList.contains("ferme") && h.getAttribute("aria-expanded") === "false"; }
      const h = document.querySelector("#regl-confort > h4"); h.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await att(60);
      o.clavier = !document.getElementById("regl-confort").classList.contains("ferme"); h.click(); return o; }, IDS);
    ok(IDS.every(id => t[id]), th + " · chaque bloc : un toucher déplie, un 2e replie", t);
    ok(t.clavier, th + " · l'en-tête se déplie aussi au clavier (Entrée)", t);
    // tout déplié : rien ne déborde ; Mon année et Mon portrait côte à côte, même hauteur
    await p.evaluate(ids => ids.forEach(id => document.querySelector("#" + id + " > h4").click()), IDS); await p.waitForTimeout(150);
    const duo = await p.evaluate(() => { const a = document.getElementById("mon-annee").getBoundingClientRect(), b = document.getElementById("ouvrir-portrait").getBoundingClientRect(),
      tb = [...document.querySelectorAll("#mon-annee .rg-tuile b, #ouvrir-portrait b")].map(x => x.scrollWidth <= x.clientWidth + 1);
      return { meme: Math.abs(a.top - b.top) < 1 && Math.abs(a.height - b.height) < 1 && a.right <= b.left, h: Math.round(a.height), titresEntiers: tb, couleurConfort: !!document.querySelector("#regl-confort [data-accent-choix]") && !document.querySelector("#regl-profil [data-accent-choix]") }; });
    ok(duo.meme && duo.h <= 90 && duo.titresEntiers.every(Boolean), th + " · 📅 Mon année et 👤 Mon portrait côte à côte, même hauteur, titres entiers", duo);
    ok(duo.couleurConfort, th + " · Couleur de l'appli dans 🎛️ Confort (plus dans Moi)", duo);
    const d = await p.evaluate(debords); ok(!d.length, th + " · tout déplié : rien ne déborde", d);
    await p.evaluate(() => { document.getElementById("fermer-reglages").click(); ouvrirReglages(); }); await p.waitForTimeout(150);
    ok((await replie()).every(Boolean), th + " · fermer puis rouvrir les Réglages : tout est replié de nouveau");
    const v = await p.evaluate(async () => { document.getElementById("fermer-reglages").click(); ouvrirReglages("regl-moi"); await new Promise(r => setTimeout(r, 120));
      return ["regl-profil", "regl-confort", "regl-appli", "regl-connexion"].map(id => !document.getElementById(id).classList.contains("ferme")); });
    ok(v.join() === "false,false,false,true", th + " · envoyé vers « Mon fichier » (regl-moi) : seul 🔐 Connexion s'ouvre", v);
    if (w === 390 && !sombre) {   // réouverture de l'appli
      await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && SOURCE === "api", null, { timeout: 20000 }); await p.waitForTimeout(800);
      await p.evaluate(() => { document.querySelectorAll('.tuto, .regles, [role="dialog"]').forEach(x => { if (!x.closest("#reglages") && x.id !== "reglages") x.remove(); }); document.getElementById("btn-reglages").click(); }); await p.waitForTimeout(300);
      ok((await replie()).every(Boolean), "réouverture de l'appli : tout est replié (rien de mémorisé)"); }
    ok(!err.length, th + " · blocs repliés · 0 erreur JS", err); await ctx.close(); }
  // 📋 relevé en retard, puis serveur pas encore à jour
  { const { ctx, p, err } = await ouvrir(b, { releve: "retard", deplier: ["regl-profil"] });
    const t = await p.evaluate(() => ({ txt: document.getElementById("mon-releve").innerText, cl: document.getElementById("mon-releve").className }));
    ok(/pas encore arrivé/.test(t.txt) && /➕/.test(t.txt) && /rouge/.test(t.cl) && !/€|%/.test(t.txt), "relevé en retard : « pas encore arrivé », conseil ➕, en rouge, sans montant", t);
    await p.evaluate(() => { const f = document.querySelector("#reglages .feuille"); f.scrollTop = 0; });
    await p.locator("#regl-profil").screenshot({ path: path.join(DOSSIER, "390-releve-retard.png") });
    ok(!err.length, "relevé en retard · 0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err } = await ouvrir(b, { releve: "ancien" });
    const t = await p.evaluate(() => document.getElementById("mon-releve").hidden);
    ok(t && !err.length, "serveur pas encore à jour (action inconnue) : la carte du relevé reste cachée, 0 erreur JS", err); await ctx.close(); }
  // admin : le bloc 🛠️ Admin toujours là, sous les 4 blocs
  { const { ctx, p, err } = await ouvrir(b, { session: { role: "admin" } });
    await p.waitForTimeout(500);
    const a = await p.evaluate(() => { const adm = document.getElementById("regl-adm"), cx = document.getElementById("regl-connexion");
      return { adm: !!adm && adm.offsetParent !== null, apres: !!adm && !!(cx.compareDocumentPosition(adm) & Node.DOCUMENT_POSITION_FOLLOWING), nom: (document.getElementById("mon-releve").innerText || "") }; });
    ok(a.adm && a.apres, "admin : le bloc 🛠️ Admin s'affiche, sous 🔐 Connexion", a);
    ok(!err.length, "admin · 0 erreur JS", err); await ctx.close(); }
  // 👥 codes des joueurs dans 🔐 Connexion : admin, mode admin ÉTEINT (rien dans sessionStorage) ; joueur : aucune trace dans la page
  { const { ctx, p, err, appels } = await ouvrir(b, { session: { role: "admin" } });
    await p.waitForTimeout(400);
    const a = await p.evaluate(async () => {
      const att = ms => new Promise(r => setTimeout(r, ms)), o = { modeEteint: !adminActif() };
      document.querySelector("#regl-connexion > h4").click(); await att(150);
      let blk = document.getElementById("rg-codes"); const cx = document.getElementById("regl-connexion");
      o.dansConnexion = !!blk && cx.contains(blk) && blk.offsetParent !== null;
      o.lignes = blk ? [...blk.querySelectorAll(".code-l")].map(l => l.innerText.replace(/\s+/g, " ")) : [];
      const visible = () => blk.innerText, oeil = () => blk.querySelector('.code-l:first-child [data-cv]');   // 1re ligne : Kévin (Théo, l'admin, n'est pas listé)
      o.masqueDefaut = /FAUX-••••/.test(visible()) && !/FAUX-AAAA|FAUX-BBBB/.test(visible());
      oeil().click(); await att(80); o.affiche = /FAUX-AAAA/.test(visible()) && !/FAUX-BBBB/.test(visible()) && /Masquer/.test(oeil().textContent);
      oeil().click(); await att(80); o.remasque = !/FAUX-AAAA/.test(visible());
      window.__copie = null; try { Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async t => { window.__copie = t; } } }); } catch (e) { }
      blk.querySelector('.code-l:first-child [data-cc]').click(); await att(150);
      o.copie = /FAUX-AAAA/.test(window.__copie || "") && !/FAUX-AAAA/.test(visible());
      oeil().click(); await att(80); document.getElementById("fermer-reglages").click(); await att(50); ouvrirReglages(); await att(400);
      o.remasqueReouverture = !/FAUX-AAAA/.test(document.getElementById("rg-codes").innerText);
      document.querySelector("#regl-connexion > h4").click(); await att(100);
      o.cle = !!blk && !!blk.querySelector("#champ-nouvelle-cle") && blk.querySelector("#changer-cle").offsetParent !== null;
      const g = document.querySelector('#rg-codes [data-cg]'); if (g) { g.click(); await att(400); }
      o.apres = [...document.querySelectorAll("#rg-codes .code-l .c")].map(x => x.textContent);
      o.neufCache = !/NEUF-CCCC/.test(document.getElementById("rg-codes").innerText) && /NEUF-••••/.test(document.getElementById("rg-codes").innerText);
      o.toast = (document.getElementById("toast") || {}).textContent || "";
      blk = document.getElementById("rg-codes");
      blk.querySelector("#champ-nouvelle-cle").value = "court"; blk.querySelector("#changer-cle").click(); await att(150);
      o.refusCourt = /12 caractères/.test(document.getElementById("etat-source").textContent);
      blk.querySelector("#champ-nouvelle-cle").value = "une-cle-de-test-assez-longue"; blk.querySelector("#changer-cle").click(); await att(400);
      return o; });
    ok(a.modeEteint && a.dansConnexion && a.lignes.length === 3 && a.lignes.some(l => /Kévin.*FAUX-••••.*Afficher.*Copier le message.*Nouveau code.*Révoquer/.test(l)), "admin, mode éteint : 👥 codes des joueurs visibles dans 🔐 Connexion (nom, code, Copier, Nouveau code, Révoquer)", a);
    ok(a.masqueDefaut, "codes masqués par défaut (« FAUX-•••• », aucun code complet à l'écran)", a);
    ok(a.affiche && a.remasque, "👁️ Afficher montre le code de ce joueur seul, Masquer le recache", a);
    ok(a.copie, "« Copier le message à envoyer » copie le code complet sans l'afficher", a);
    ok(a.remasqueReouverture, "un code affiché redevient masqué à la réouverture des Réglages", a);
    ok(appels.some(c => c.action === "genererCode") && a.neufCache && /touche 👁️ pour le voir/.test(a.toast), "« Nouveau code » : demande envoyée, nouveau code masqué, message « touche 👁️ pour le voir »", { a, appels: appels.map(c => c.action) });
    ok(a.cle && a.refusCourt && appels.some(c => c.action === "changerCle" && c.nouvelleCle === "une-cle-de-test-assez-longue"), "admin, mode éteint : « Changer ma clé » refuse une clé trop courte et envoie une bonne clé", { a, appels: appels.map(c => c.action) });
    await p.evaluate(() => { document.getElementById("rg-codes").scrollIntoView({ block: "start" }); });
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(DOSSIER, "390-admin-codes.png") });
    ok(!err.length, "admin codes · 0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err } = await ouvrir(b, {});
    const t = await p.evaluate(async () => { try { ouvrirReglages("regl-moi"); majCodesConnexion(); } catch (e) { } await new Promise(r => setTimeout(r, 300));
      const h = document.documentElement.outerHTML; return ["rg-codes", "liste-codes", "bloc-codes", "champ-nouvelle-cle", "changer-cle", "bloc-nouvelle-cle", "Codes des joueurs"].filter(x => h.includes(x)); });
    ok(!t.length && !err.length, "joueur : aucune trace des codes ni de la clé admin dans la page, même Connexion ouverte", { t, err }); await ctx.close(); }
  // ordinateur 1366×768 (js/ordi.js), clair et sombre
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { w: 1366, h: 768, ordi: true, sombre });
    const o = await p.evaluate(() => document.documentElement.classList.contains("ordi"));
    const d = await p.evaluate(debords);
    ok(o && !d.length, "ordinateur 1366×768" + (sombre ? " sombre" : "") + " : version ordinateur, rien ne déborde", { ordi: o, d });
    await p.screenshot({ path: path.join(DOSSIER, "ordi-1366" + (sombre ? "-sombre" : "") + ".png") });
    ok(!err.length, "ordinateur · 0 erreur JS", err); await ctx.close(); }
  await b.close();
  console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
