/* Test oui/non (16/12/2026, « Check-up du Fléau ») · 💀 LA FINALE CONTRE LE FLÉAU (js/33-failles-finale.js, js/34-failles-entree.js, js/41-fleau-essai.js ;
   serveur app_scripts/versus/FaillesFinale.js). FAUX serveurs uniquement (https://script.google.com/** intercepté), fausses données. Vérifie :
   1. 🗓️ CALENDRIER : appli et serveur ont les mêmes dates (21 → 23/12/2027, dénouement le 24) ; un joueur, à l'heure de Paris, minute par minute aux
      bords (30/11 23 h 59, 20/12 23 h 59, 21/12 0 h 01, 23/12 23 h 59, 24/12 0 h 01, 31/12 23 h 59, 1/1/2028 0 h 01) : la carte de 🎮 Jeux, le combat, le
      dénouement s'ouvrent et se ferment au bon moment ; avant le 1/12/2027 rien (ni fichier, ni requête, ni texte, ni image du Fléau) ;
      du 1er au 20 : la case 24 scellée seulement (ni combat, ni barre, ni « faillesFin » de départ).
   2. 🤖 ROBOTS (débutant, moyen, fort, + bâclé et parfait) jouent avec le moteur de l'appli : personne ne reste bloqué (chaque partie finit, 3 min au
      plus) ; l'objectif commun (5 pilotes ; chaque jour, les 3 meilleures du jour) n'est pas atteint en 1 partie chacun ni en 1 jour à 3 parties, l'est en revenant le 22 ; le moteur du SERVEUR rejoue chaque trace et trouve
      exactement les mêmes dégâts et la même durée (anti-triche). Les robots et la barre sont PRIVÉS (lus dans APP_SCRIPTS, jamais écrits ici) ;
      la page d'essai publique n'a qu'un tableau déjà calculé (FAFE_TABLE) : chaque valeur est celle des robots privés, aucun code de robot.
   4. 👁️ APERÇU ADMIN : Réglages › Admin › Aperçus : le calendrier avec le combat jouable, rien n'est envoyé ; la date simulée du 22/12/2027
      (« vue joueur ») montre le combat sans rien envoyer ; un joueur n'a ni tuile ni fichier.
   🧪 L'ESSAI DE LA FINALE (Théo, 16/12/2026) : admin seul (tuile dans Aperçus) ; 3 robots sur la même partie, l'objectif commun au début ; jouée
      jusqu'au bilan (durée, comparaison aux 3 robots, « Trop facile / Trop dur ») ; aucun appel « failles* » ; seul l'avis part, dans la mémoire
      partagée (clé versus.essaiFinale, acceptée par le vrai Memoire.js du serveur), relu sur un autre appareil dans « Mes essais » ; 10 au plus ;
      deux appareils déjà synchronisés notent chacun un essai sans recharger : les deux restent (fusion par identifiant) ; en date simulée, « Noté ici » ;
      un joueur ne voit rien, même en forçant ; 390 et 360 px, clair et sombre, rien ne déborde.
   6. 🔭 JUSQU'EN 2050 : en décembre 2028, 2029, 2035, 2050, rien ne réapparaît (ni carte, ni fichier, ni combat, ni dénouement), même en forçant.
   CAPTURES=dossier (défaut : rien). Lancer depuis la racine :
   python3 -m http.server 18991 &  PORT=18991 APP_SCRIPTS=../app_scripts node outils-tests/tfinale-fleau.js   (SEUL=1,2,4,e,6 pour une partie) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), vm = require("vm");
const PORT = process.env.PORT || 18991, CAP = process.env.CAPTURES || "", SEUL = (process.env.SEUL || "").split(",").filter(Boolean);
const SRV = process.env.APP_SCRIPTS || path.join(__dirname, "../../app_scripts"), VSRV = path.join(SRV, "versus");
const faire = k => !SEUL.length || SEUL.includes(String(k));
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko++; };
const lire = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const bloc = (t, a, b) => { const i = t.indexOf(a), j = t.indexOf(b); return i >= 0 && j > i ? t.slice(i, j) : null; };
const APP33 = lire("js/33-failles-finale.js"), APP41 = lire("js/41-fleau-essai.js");
const M = new Function(bloc(APP33, "/* FINALE-MOTEUR-DEBUT */", "/* FINALE-MOTEUR-FIN */") + " return FINALE_MOTEUR;")();
/** les robots PRIVÉS (app_scripts/outils/robots-fleau.js) : jamais dans le dépôt public */
const ROB = (() => { try { return require(path.join(SRV, "outils/robots-fleau.js"))(M); } catch (e) { return null; } })();
/** le tableau de l'essai (js/41-fleau-essai.js) : [graine, dg, s, %] × 3 robots */
const TABLE = new Function(bloc(APP41, "/* TABLE-ESSAI-DEBUT */", "/* TABLE-ESSAI-FIN */") + " return FAFE_TABLE;")();
/** la vraie barre par pilote : seulement au serveur (dépôt privé) */
const PV_SRV = (() => { try { return +(/VS_FAF_PV_PILOTE = (\d+)/.exec(fs.readFileSync(path.join(VSRV, "FaillesFinale.js"), "utf8")) || [])[1] || 0; } catch (e) { return 0; } })();
const fausses = (session, genere) => ({ ok: true, version: 157, genere, majTexte: "", enveloppes: ["PEA"], personnes: NOMS.map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** le vrai nettoyage de la mémoire du serveur (versus/Memoire.js, vsMemNettoyer_) : la clé de l'essai passe-t-elle ? */
const MEMSRV = (() => { try { const sb = { Date, JSON, Math, console }; vm.createContext(sb); vm.runInContext(fs.readFileSync(path.join(VSRV, "Memoire.js"), "utf8"), sb); return sb; } catch (e) { return null; } })();

async function page(b, o) {
  const ctx = await b.newContext({ viewport: o.pc ? { width: 1366, height: 768 } : { width: o.w || 390, height: 844 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", hasTouch: !o.pc });
  const p = await ctx.newPage(), err = [], req = [], fichiers = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/failles|fleau/.test(r.url()) && !/34-failles-entree/.test(r.url())) fichiers.push(r.url()); });   // la porte (34) est chargée chez tous : elle ne contient ni jeu, ni texte, ni image
  await p.clock.install({ time: new Date(o.quand) });
  await p.route("https://script.google.com/**", async r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } req.push(c);
    const json = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (o.serveur) { const x = o.serveur(c); if (x) return json(x); }
    if (c.action === "faillesFin" && c.op === "essai") return json(o.session && o.session.role === "admin" ? { ok: true, pvPilote: PV_SRV } : { ok: false, erreur: "refus" });   // comme vsFafEssai_ (admin seul)
    if (c.action === "memoire" && o.mem) { const ch = c.changements || {}; Object.keys(ch).forEach(k => { o.mem[k] = ch[k]; }); return json({ ok: true, memoire: o.mem }); }
    if (["failles", "faillesEvt", "faillesFin", "tickets", "mj", "avent", "jeux", "semaine", "demarrage", "tresors", "coffre", "memoire"].includes(c.action)) return json({ ok: true, ouvert: false });
    json(fausses(o.session, o.quand)); });
  await p.addInitScript(a => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.tresorAide", "1"); localStorage.setItem("versus.saison1", "1");
    if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); Object.keys(a.ls || {}).forEach(k => localStorage.setItem(k, a.ls[k])); }, { admin: !!o.admin, ls: o.ls || {} });
  await p.goto("http://localhost:" + PORT + "/index.html");
  if (o.ls && o.ls["versus.dateSim"]) { await p.waitForFunction(() => !!window.DATE_SIM, null, { timeout: 25000 }); }
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 25000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .nvs, .ba, .bulle-portrait, .av-ov, .mj-rev, .f1, .f1-ov").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); });
  return { ctx, p, err, req, fichiers };
}
const charger = p => p.evaluate(() => new Promise((ok, ko) => { chargerFailles(ok); setTimeout(() => ko(new Error("Failles pas chargées")), 8000); }));
const capt = async (p, nom, sel) => { if (!CAP) return; fs.mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: path.join(CAP, nom + ".png"), fullPage: false }); };
const deborde = (p, sel) => p.evaluate(s => [...document.querySelectorAll(s + " *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest("svg") && !e.closest(".faf-scene"); }).map(e => e.className || e.tagName).slice(0, 5), sel);
const texte = (p, sel) => p.evaluate(s => { const z = document.querySelector(s); return z ? z.innerText.replace(/\s+/g, " ") : ""; }, sel);
/** deux boutons qui se recouvrent dans sel ? */
const recouvre = (p, sel) => p.evaluate(s => { const l = [...document.querySelectorAll(s + " button")].filter(x => x.offsetParent).map(x => x.getBoundingClientRect()), o = [];
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], c = l[j]; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) o.push([i, j]); } return o; }, sel);
const paris = (j, hm) => { const [h, m] = hm.split(":").map(Number); return new Date(Date.UTC(Math.floor(j / 10000), Math.floor(j / 100) % 100 - 1, j % 100, h - 1, m)).toISOString(); };   // heure de Paris en hiver (UTC+1)

(async () => {
  /* ---------- 1. calendrier : les mêmes dates à l'appli et au serveur ---------- */
  if (faire(1)) {
    const fin = fs.existsSync(path.join(VSRV, "FaillesFinale.js")) ? fs.readFileSync(path.join(VSRV, "FaillesFinale.js"), "utf8") : "";
    const n = (re, t) => { const m = re.exec(t); return m ? +m[1] : NaN; };
    const app = { debut: n(/const FAF = \{ debut: (\d+)/, APP33), fin: n(/const FAF = \{ debut: \d+, fin: (\d+)/, APP33), jour: n(/const FAF = \{[^}]*jour: (\d+)/, APP33) };
    const srv = { debut: n(/VS_FAF_DEBUT = (\d+)/, fin), fin: n(/VS_FAF_FIN = (\d+)/, fin), pv: n(/VS_FAF_PV_PILOTE = (\d+)/, fin) };
    const ent = lire("js/34-failles-entree.js"), ech = lire("js/admin-echeancier.js");
    const fpe = { f: n(/fleau: (\d+)/, ent), ff: n(/finFleau: (\d+)/, ent), d: n(/derniere: (\d+)/, ent) }, echf = { a: n(/attaque: (\d+)/, ech), fa: n(/finAttaque: (\d+)/, ech), fi: n(/finale: (\d+)/, ech) };
    ok(fin && app.debut === 20271221 && app.fin === 20271223 && app.jour === 24 && srv.debut === app.debut && srv.fin === app.fin, "dates : appli (FAF) et serveur (VS_FAF_DEBUT/FIN) d'accord : combat du 21 au 23/12/2027, dénouement le 24", { app, srv });
    ok(fpe.f === 21 && fpe.ff === 23 && fpe.d === 24 && echf.a === 20271221 && echf.fa === 20271223 && echf.fi === 20271224, "dates : la porte d'entrée (FPE) et l'échéancier admin (ECH_FLEAU) disent la même chose", { fpe, echf });
    { const hors = APP41.slice(0, APP41.indexOf("function fafeStyle()")).replace(bloc(APP41, "/* TABLE-ESSAI-DEBUT */", "/* TABLE-ESSAI-FIN */"), "");
      ok(srv.pv > 0 && !/PV_PILOTE|par pilote|vraie barre :/i.test(APP41) && !new RegExp("\\b" + srv.pv + "\\b").test(hors), "dépôt public : la page d'essai n'écrit nulle part la valeur de la barre (ni FAFE_PV_PILOTE, ni « … par pilote »), seulement des %");
      // 🔐 relecture sécurité (17/12/2026) : aucun couple de nombres du fichier public ne redonne la barre (dégâts ÷ %, à 1, 3, 4 ou 5 pilotes)
      // le tableau ne garde que [graine, dégâts, durée] × 3 : des entiers, durées de 180 s au plus, aucun nombre à virgule (donc aucun %) ;
      // un % de la barre n'est jamais dans ce fichier : il vient du serveur (admin seul), si bien qu'aucun couple « dégâts ÷ % » n'existe ici
      const T = bloc(APP41, "/* TABLE-ESSAI-DEBUT */", "/* TABLE-ESSAI-FIN */"), dec = (APP41.slice(0, APP41.indexOf("function fafeStyle()")).replace(T, "").match(/\b\d+\.\d+\b/g) || []);
      ok(srv.pv > 0 && TABLE.every(l => l.length === 7 && l.slice(1).every(Number.isInteger) && [2, 4, 6].every(i => l[i] > 0 && l[i] <= 180)) && !/\d\.\d/.test(T) && !dec.length,
        "dépôt public : le tableau de l'essai n'a que des dégâts et des durées (entiers), aucun % ni nombre à virgule dans le fichier : aucun couple ne redonne la barre", dec.slice(0, 5)); }
    const b = await chromium.launch();
    // minute par minute aux bords, en joueur (Kévin), heure de Paris ; la carte de 🎮 Jeux est la vraie porte d'entrée
    const bords = [[20271130, "23:59", "rien"], [20271201, "00:01", "calendrier"], [20271220, "23:59", "calendrier"], [20271221, "00:01", "fleau"], [20271223, "23:59", "fleau"], [20271224, "00:01", "denouement"], [20271231, "23:59", "fini"], [20280101, "00:01", "rien"]];
    for (const [j, hm, att] of bords) { const tag = "joueur, " + String(j).replace(/(\d{4})(\d\d)(\d\d)/, "$3/$2/$1") + " " + hm + " (Paris)";
      const { ctx, p, err, req, fichiers } = await page(b, { quand: paris(j, hm), session: { role: "perso", nom: "Kévin" } });
      const e = await p.evaluate(() => ({ vis: fpeVisible(), ph: fpeVisible() ? fpePhase() : "rien", carte: (typeof fpeHtml === "function" ? fpeHtml() : "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ") }));
      if (att === "rien") {
        ok(!e.vis && !e.carte && !fichiers.some(u => /29-failles|33-failles|41-fleau|img\/failles/.test(u)) && !req.some(c => /^failles/.test(c.action || "")) && !/Fléau|Failles/.test(await p.evaluate(() => document.body.innerText)),
          tag + " : rien (ni carte, ni fichier, ni image, ni requête, ni le mot « Fléau »)", { e, fichiers });
      } else {
        await charger(p); const f = await p.evaluate(() => ({ combat: fafCombat(), den: fafDenouement(), band: (faFinBandeau() || "").length > 0 }));
        const bon = att === "fleau" ? f.combat && !f.den && f.band && /Combattre le Fléau/.test(e.carte) : att === "denouement" ? !f.combat && f.den && /dénouement/.test(e.carte) : att === "fini" ? !f.combat && f.den && !f.band : !f.combat && !f.den && !f.band && !/Fléau/.test(e.carte);
        ok(e.vis && e.ph === att && bon, tag + " : phase « " + att + " » (" + (att === "fleau" ? "combat ouvert, bandeau, la carte mène au combat" : att === "denouement" ? "combat fermé, dénouement ouvert" : att === "fini" ? "on revoit, plus de combat" : "calendrier seul : ni combat, ni barre, ni Fléau sur la carte") + ")", { e, f });
        if (att === "calendrier") { await p.evaluate(() => ouvrirFailles()); await p.waitForTimeout(500);
          ok(!(await p.$(".faf-bandeau")) && /se réveille le 21/.test(await texte(p, ".fa-reveil")) && !req.some(c => c.action === "faillesFin" && (c.op === "debut" || c.op === "degats")), tag + " : le calendrier ne montre que la case 24 scellée (« le Fléau se réveille le 21 »), aucun départ demandé"); } }
      ok(!err.length, tag + " : 0 erreur JS", err); await ctx.close(); }
    await b.close(); }

  /* ---------- 2. robots : débutant, moyen, fort (et bâclé, parfait) ; appli et serveur comptent la même chose ---------- */
  if (faire(2)) {
    ok(!/coder\(|rejouer|function robots|ROBOTS-FLEAU|\.partie\(|trace|parfait|bacle|NIV\b/.test(APP41), "dépôt public : la page d'essai (js/41-fleau-essai.js) ne contient ni robot, ni trace, ni niveau « parfait » ou « bâclé », ni coder(");
    ok(!!ROB, "les robots privés (APP_SCRIPTS/outils/robots-fleau.js) sont lus pour ce test", SRV);
    if (!ROB) { console.log("   (sans APP_SCRIPTS : la partie 2 s'arrête ici)"); }
    else {
    { const NV = ["debutant", "moyen", "bon"], faux = [];
      TABLE.forEach(l => NV.forEach((nv, i) => { const p = ROB.partie(nv, l[0], 3, 7); if (p.dg !== l[1 + i * 2] || Math.round(p.t) !== l[2 + i * 2]) faux.push([l[0], nv, p.dg, l[1 + i * 2]]); }));
      ok(TABLE.length >= 30 && TABLE.every(l => l.length === 7 && l.every(v => typeof v === "number")) && new Set(TABLE.map(l => l[0])).size === TABLE.length && !faux.length,
        "le tableau de l'essai (" + TABLE.length + " graines) a exactement les dégâts et durées des robots privés (débutant, moyen, fort) sur chaque graine", faux.slice(0, 5)); }
    const fin = fs.readFileSync(path.join(VSRV, "FaillesFinale.js"), "utf8"), MS = new Function(bloc(fin, "/* FINALE-MOTEUR-DEBUT */", "/* FINALE-MOTEUR-FIN */") + " return FINALE_MOTEUR;")();
    ok(bloc(fin, "/* FINALE-MOTEUR-DEBUT */", "/* FINALE-MOTEUR-FIN */") === bloc(APP33, "/* FINALE-MOTEUR-DEBUT */", "/* FINALE-MOTEUR-FIN */"), "le moteur du combat est identique au caractère près dans l'appli et au serveur");
    const N = 12, moy = a => a.reduce((s, x) => s + x, 0) / a.length, R = {}; let rejeuOk = 0, total = 0;
    for (const niv of ["bacle", "debutant", "moyen", "bon", "parfait"]) { R[niv] = [];
      for (let g = 1; g <= N; g++) { const graine = g * 15485863 % 2147483000 + 1, p = ROB.partie(niv, graine, 3, g + 100); R[niv].push(p);
        const r = MS.rejouer(graine, 3, p.trace); total++; if (r && r.dg === p.dg && r.t === Math.round(p.t * 60)) rejeuOk++; }
      const l = R[niv]; console.log("   " + niv.padEnd(9) + " durée moyenne " + moy(l.map(p => p.t)).toFixed(0) + " s (" + Math.min(...l.map(p => p.t)).toFixed(0) + "-" + Math.max(...l.map(p => p.t)).toFixed(0) + ")  dégâts " + moy(l.map(p => p.dg)).toFixed(0)); }
    const tous = Object.values(R).flat();
    ok(tous.every(p => (p.fin === 1 || p.fin === 2) && p.t > 0 && p.t <= 180), "personne ne reste bloqué : les " + tous.length + " parties de robots finissent toutes (3 minutes au plus)");
    ok(rejeuOk === total, "anti-triche : le moteur du SERVEUR rejoue les " + total + " traces des robots et trouve exactement les mêmes dégâts et la même durée (" + rejeuOk + "/" + total + ")");
    const T = n => moy(R[n].map(p => p.t));
    ok(T("debutant") < T("moyen") && T("moyen") < T("bon") && T("bon") < T("parfait"), "plus on joue bien, plus on tient : débutant " + T("debutant").toFixed(0) + " s < moyen " + T("moyen").toFixed(0) + " s < fort " + T("bon").toFixed(0) + " s < parfait " + T("parfait").toFixed(0) + " s");
    ok(T("debutant") >= 25 && T("debutant") <= 55 && T("moyen") >= 50 && T("moyen") <= 80 && T("bon") >= 85 && T("bon") <= 125, "durées dans la fourchette des jeux des Failles de Noël (débutant 25-55 s, moyen 50-80 s, fort 85-125 s)");
    // l'objectif commun : 5 pilotes (1 fort, 2 moyens, 2 débutants), la barre par pilote du serveur ; chaque jour, chacun garde ses 3 meilleures parties du jour
    const PV = PV_SRV * 5, best3 = l => l.slice().sort((a, b) => b - a).slice(0, 3).reduce((s, x) => s + x, 0);
    const part = (niv, k, n, jours) => { let s = 0; for (let d = 0; d < jours; d++) s += best3(R[niv].slice(k + d * n, k + (d + 1) * n).map(p => p.dg)); return s; };
    const groupe = (n, jours) => part("bon", 0, n, jours) + part("moyen", 0, n, jours) + part("moyen", 6, n, jours) + part("debutant", 0, n, jours) + part("debutant", 6, n, jours);
    const g1 = groupe(1, 1), j1 = groupe(3, 1), j2 = groupe(3, 2);
    ok(g1 < PV, "pas trop facile : 1 partie chacun ne fait pas tomber le Fléau (" + Math.round(g1 * 100 / PV) + " %)");
    ok(j1 < PV && j2 >= PV, "pas dès le 1er jour pour ce groupe, mais atteignable en revenant : 3 parties chacun le 21 (" + Math.round(j1 * 100 / PV) + " %), puis le 22 (" + Math.round(j2 * 100 / PV) + " %)"); } }

  /* ---------- 4. aperçu admin (et date simulée) ; un joueur ne voit rien ---------- */
  if (faire(4)) { const b = await chromium.launch();
    { const { ctx, p, err, req } = await page(b, { quand: "2026-12-16T15:00:00Z", session: { role: "admin", nom: "Théo" }, admin: true });
      await p.evaluate(() => { ouvrirReglages("regl-adm"); try { admOnglet("apercus", true); } catch (e) { } const t = document.querySelector("#regl-adm [data-bafailles]"), d = t && t.closest("details"); if (d) d.open = true; }); await p.waitForTimeout(300);
      const tu = await p.evaluate(() => ({ fa: !!document.querySelector("#regl-adm [data-bafailles]"), es: !!document.querySelector("#regl-adm [data-bafaessai]") }));
      ok(tu.fa && tu.es, "admin, 16/12/2026 : Réglages › Admin › Aperçus a « La guerre des Failles » et « 💀 Essai de la finale »", tu);
      const n0 = req.length; await p.click("#regl-adm [data-bafailles]"); await p.waitForSelector(".fa-ov .fa-grille", { timeout: 10000 }); await p.waitForTimeout(400);
      await p.evaluate(() => { FAF_AP = "combat"; document.querySelector(".fa-ov").redessiner(); }); await p.waitForTimeout(200);
      ok(!!(await p.$(".faf-bandeau")), "aperçu : le bandeau du combat est dans le calendrier (avant la date, pour l'admin seul)");
      await p.evaluate(() => document.querySelector('[data-faf="combat"]').click()); await p.waitForSelector(".faf-case canvas");
      await p.evaluate(() => document.querySelector('.faf-case [data-fafj="go"]').click()); await p.waitForTimeout(300);
      await p.evaluate(() => document.querySelector(".faf-case").jeu.avancer(20000)); await p.waitForTimeout(400);
      ok(/Aperçu admin/.test(await texte(p, ".faf-case .avj-voile")) && !req.slice(n0).some(c => /^failles/.test(c.action || "")), "aperçu : une partie entière jouée, l'écran de fin, rien d'envoyé au serveur");
      { const t = await p.evaluate(() => [4, 22].map(n => { const d = document.createElement("div"); d.innerHTML = fafHtmlMoi({ mes: { degats: 0, parties: 0 }, essais: n }); return d.textContent; }));
        ok(/Prochain combat : n° 5, le même parcours pour tous, un peu plus dur à chaque fois/.test(t[0]) && /n° 23 · un nouveau parcours, le même pour tous/.test(t[1]) && !/sur 20|au plus|limite/.test(t.join(" ")),
          "🎯 le prochain combat : « n° 5, le même parcours pour tous… » ; au-delà de 20 : « n° 23 · un nouveau parcours, le même pour tous » ; aucun texte de limite", t); }
      ok(!err.length, "aperçu : 0 erreur JS", err); await ctx.close(); }
    { // « vue joueur » à la date simulée du 22/12/2027 : le combat se voit et se joue, rien ne part
      const { ctx, p, err, req } = await page(b, { quand: "2026-12-16T15:00:00Z", session: { role: "admin", nom: "Théo" }, admin: true, ls: { "versus.vueJoueur": "Théo", "versus.dateSim": "2027-12-22" } });
      const e = await p.evaluate(() => ({ sim: window.DATE_SIM, vis: fpeVisible(), ph: fpePhase(), carte: /Combattre le Fléau/.test(fpeHtml()) }));
      ok(e.sim === "2027-12-22" && e.vis && e.ph === "fleau" && e.carte, "date simulée 22/12/2027 (admin) : la carte « ⚔️ Combattre le Fléau » de 🎮 Jeux", e);
      await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = fpeHtml(); document.body.appendChild(d); d.querySelector("[data-fpe]").click(); });
      await p.waitForSelector(".faf-case canvas", { timeout: 10000 }); await p.evaluate(() => document.querySelector('.faf-case [data-fafj="go"]').click()); await p.waitForTimeout(300);
      await p.evaluate(() => document.querySelector(".faf-case").jeu.avancer(20000)); await p.waitForTimeout(500);
      { const v = await texte(p, ".faf-case .avj-voile"); ok(/Date simulée/.test(v), "date simulée : l'écran de fin le dit (« 👁️ Date simulée (admin) : ni gardée ni envoyée »)", v); }
      ok(/💥 \d+ dégâts/i.test(await texte(p, ".faf-case .avj-voile")) && !req.some(c => c.action === "faillesFin" && (c.op === "debut" || c.op === "degats")), "date simulée : le combat se joue jusqu'au bout, aucun départ ni dégât envoyé");
      ok(!err.length, "date simulée : 0 erreur JS", err); await ctx.close(); }
    { const { ctx, p, err, fichiers } = await page(b, { quand: "2026-12-16T15:00:00Z", session: { role: "perso", nom: "Kévin" } });
      const r = await p.evaluate(() => ({ t: !!document.querySelector("[data-bafailles], [data-bafaessai]"), f: typeof fafEssai, a: typeof apercuFailles }));
      ok(!r.t && r.f === "undefined" && r.a === "undefined" && !fichiers.length, "joueur, 16/12/2026 : ni tuile, ni fichier des Failles ou de l'essai", { r, fichiers });
      ok(!err.length, "joueur : 0 erreur JS", err); await ctx.close(); }
    await b.close(); }

  /* ---------- 🧪 l'essai de la finale (admin seul) ---------- */
  if (faire("e")) { const b = await chromium.launch(), MEM = {};
    // un joueur : rien, même en forçant
    { const { ctx, p, err, req, fichiers } = await page(b, { quand: "2026-12-16T15:00:00Z", session: { role: "perso", nom: "Kévin" } });
      await p.evaluate(() => { try { chargerFleauEssai(); } catch (e) { } }); await p.waitForTimeout(800);
      ok(!fichiers.some(u => /41-fleau-essai/.test(u)) && !(await p.$(".faf-case")), "joueur : chargerFleauEssai() forcé ne charge rien (il faut le mode admin)");
      await charger(p); await p.addScriptTag({ url: "/js/41-fleau-essai.js" }); await p.evaluate(() => fafEssai()); await p.waitForTimeout(300);
      ok(!(await p.$(".faf-case")) && !/Essai de la finale/.test(await p.evaluate(() => document.body.innerText)), "joueur : même le fichier chargé à la main, fafEssai() n'ouvre rien");
      ok(!err.length && !req.some(c => /^failles/.test(c.action || "")), "joueur : 0 erreur JS, aucune requête « failles* »", err); await ctx.close(); }
    // l'admin, au téléphone : 390 px clair et sombre, 360 px
    let rang = 0;
    for (const [w, sombre] of [[390, false], [390, true], [360, false], [360, true]]) { const th = w + " px " + (sombre ? "sombre" : "clair"), cap = CAP && w === 390;
      const { ctx, p, err, req, fichiers } = await page(b, { quand: "2026-12-16T15:0" + (rang++) + ":00Z", session: { role: "admin", nom: "Théo" }, admin: true, sombre, w, dsf: cap ? 2 : 1, mem: MEM });
      await p.evaluate(() => { ouvrirReglages("regl-adm"); try { admOnglet("apercus", true); } catch (e) { } const t = document.querySelector("#regl-adm [data-bafaessai]"), d = t && t.closest("details"); if (d) d.open = true; if (t) t.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300);
      ok(/Essai de la finale/.test(await texte(p, "#regl-adm [data-bafaessai]")), th + " · la tuile « 💀 Essai de la finale du Fléau » dans Aperçus › Décembre 2027");
      const n0 = req.length; await p.click("#regl-adm [data-bafaessai]"); await p.waitForSelector(".faf-case .fafe-obj", { timeout: 10000 });
      await p.waitForFunction(() => /% abattus/.test(document.querySelector(".fafe-p").textContent), null, { timeout: 15000 });
      { const t = await texte(p, ".faf-case"), v = await p.evaluate(() => [0, 1, 2].map(i => parseFloat(document.querySelector(".fafe-barre i.r" + i).style.width)));
        ok(/Essai de la finale/i.test(t) && /même partie/i.test(t) && /Débutant/.test(t) && /Moyen/.test(t) && /Fort/.test(t) && /Toi/.test(t) && v.every(x => x > 0) && fichiers.some(u => /41-fleau-essai/.test(u)),
          th + " · au début : l'objectif commun avec les parts des 3 robots (sur la même partie) et la tienne", { v }); }
      ok(!(await deborde(p, ".faf-case")).length && !(await recouvre(p, ".faf-case")).length, th + " · au début : rien ne déborde, aucun bouton n'en recouvre un autre", [await deborde(p, ".faf-case"), await recouvre(p, ".faf-case")]);
      if (cap) await capt(p, "essai-debut-" + (sombre ? "sombre" : "clair"));
      await p.evaluate(() => { const og = FINALE_MOTEUR.nouveau; FINALE_MOTEUR.nouveau = (g, v) => { window.__graine = g; return og(g, v); }; document.querySelector('.faf-case [data-fafj="go"]').click(); }); await p.waitForTimeout(300);
      const g = await p.evaluate(() => window.__graine);
      // un « joueur » : le doigt suit la fissure 4 s, puis la partie continue jusqu'à sa vraie fin
      await p.evaluate(() => new Promise(fin => { const o = document.querySelector(".faf-case"), cv = o.querySelector("canvas"), t0 = performance.now();
        const f = () => { const e = o.jeu.etat(); if (!e.enJeu || performance.now() - t0 > 4000) return fin(); const r = cv.getBoundingClientRect();
          cv.dispatchEvent(new PointerEvent(e.S.t < 3 ? "pointerdown" : "pointermove", { clientX: r.left + (e.S.bx / 10) * r.width / 320, clientY: r.top + r.height * .85, pointerId: 1, pointerType: "touch", buttons: 1, pressure: .5, bubbles: true })); requestAnimationFrame(f); }; f(); }));
      const vie = await texte(p, ".fafe-obj .vm"); ok(/💥 [1-9]\d*/.test(vie), th + " · pendant la partie, ta part monte en direct dans l'objectif commun (" + vie + ")");
      if (cap) await capt(p, "essai-en-jeu-" + (sombre ? "sombre" : "clair"));
      await p.evaluate(() => document.querySelector(".faf-case").jeu.avancer(20000)); await p.waitForSelector(".fafe-bilan:not([hidden])", { timeout: 5000 }); await p.waitForTimeout(400);
      { const t = await texte(p, ".fafe-bilan"), n = await p.evaluate(() => document.querySelectorAll(".fafe-cl li").length);
        ok(/⏱️ \d+:\d\d · 💥 \d+ dégâts/.test(t) && n === 4 && /Débutant/.test(t) && /Fort/.test(t) && /(mieux que|font mieux)/.test(t) && /Trop facile/.test(t) && /Trop dur/.test(t), th + " · le bilan : durée, classement face aux 3 robots, verdict, « Trop facile / Trop dur »", t.slice(0, 220)); }
      ok(!(await deborde(p, ".faf-case")).length && !(await recouvre(p, ".faf-case")).length, th + " · bilan : rien ne déborde, aucun bouton n'en recouvre un autre", [await deborde(p, ".faf-case"), await recouvre(p, ".faf-case")]);
      await p.click('.fafe-bilan [data-fafe-avis="' + (sombre ? "facile" : "dur") + '"]'); await p.waitForTimeout(500);
      const L = await p.evaluate(() => JSON.parse(localStorage.getItem("versus.essaiFinale") || "[]"));
      const x = L[L.length - 1] || {};
      ok(x.avis === (sombre ? "facile" : "dur") && Number.isInteger(x.s) && Number.isInteger(x.dg) && Array.isArray(x.rob) && x.rob.length === 3 && Array.isArray(x.rs) && /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(x.j) && Object.keys(x).sort().join() === "avis,dg,j,rob,rs,s",
        th + " · l'avis est noté : date, durée, dégâts, ceux des 3 robots, avis (rien d'autre)", x);
      // les robots jouaient bien la même partie : on la rejoue ici avec la graine de la partie
      { const l = TABLE.find(y => y[0] === g), r = ROB ? ROB.partie("debutant", g, 3, 7) : null;
        ok(!!l && x.rob.join() === [l[1], l[3], l[5]].join() && (!r || r.dg === x.rob[0]), th + " · la partie jouée vient du tableau, et le robot débutant privé fait exactement la même chose sur cette graine (" + (r ? r.dg : "?") + " dégâts)"); }
      ok(!/(\d+ dégâts par pilote|vraie barre :)/i.test(await texte(p, ".faf-case")) && /%/.test(await texte(p, ".fafe-leg")), th + " · la barre ne parle qu'en % (aucune valeur de la barre affichée)", await texte(p, ".fafe-obj"));
      ok(/Mes essais/.test(await texte(p, ".faf-case")) && /(Trop dur|Trop facile)/.test(await texte(p, ".fafe-mes")), th + " · « Mes essais » en bas de la page : date, durée, avis");
      await p.evaluate(() => document.querySelector(".fafe-bilan").scrollIntoView({ block: "start" })); await p.waitForTimeout(250);
      if (cap) await capt(p, "essai-bilan-" + (sombre ? "sombre" : "clair"));
      await p.evaluate(() => document.querySelector(".fafe-mes").scrollIntoView({ block: "end" })); await p.waitForTimeout(250);
      if (cap) await capt(p, "essai-mes-essais-" + (sombre ? "sombre" : "clair"));
      await p.waitForTimeout(1500);   // l'échange de la mémoire 🧠 (300 ms après l'avis)
      const apres = req.slice(n0), mem = apres.filter(c => c.action === "memoire");
      ok(!apres.some(c => (/^failles/.test(c.action || "") && c.op !== "essai") || c.op === "debut" || c.op === "degats" || c.op === "score"), th + " · aucun appel au serveur pour jouer ni compter l'essai (" + apres.length + " appels pendant l'essai : " + [...new Set(apres.map(c => c.action))].join(", ") + ")", apres.map(c => c.action));
      ok(mem.length >= 1 && mem.every(c => Object.keys(c.changements || {}).every(k => k === "versus.essaiFinale" || !/essai|fleau|faf/i.test(k))) && mem.some(c => c.changements && c.changements["versus.essaiFinale"] && c.changements["versus.essaiFinale"][2] === "p"),
        th + " · seul l'avis part, dans la mémoire partagée (clé versus.essaiFinale, type réglage)", mem.map(c => Object.keys(c.changements || {})));
      ok(!/€|montant/.test(JSON.stringify(mem)), th + " · jamais un montant dans ce qui part");
      ok(!err.length, th + " · 0 erreur JS", err); await ctx.close(); }
    // le vrai serveur accepte la clé (versus/Memoire.js, vsMemNettoyer_), et un autre appareil la relit
    { const e = MEM["versus.essaiFinale"];
      ok(MEMSRV && e && Object.keys(MEMSRV.vsMemNettoyer_({ "versus.essaiFinale": e }))[0] === "versus.essaiFinale", "le vrai nettoyage de la mémoire du serveur (Memoire.js) garde la clé versus.essaiFinale (" + (e ? e[0].length : 0) + " caractères)");
      const L = JSON.parse(e[0]); ok(L.length === 4 && L.map(x => x.avis).join() === "dur,facile,dur,facile", "le faux serveur a les 4 essais avec leurs avis", L.map(x => x.avis));
      const { ctx, p, err } = await page(b, { quand: "2026-12-16T18:00:00Z", session: { role: "admin", nom: "Théo" }, admin: true, mem: MEM });
      await p.waitForFunction(() => !!localStorage.getItem("versus.essaiFinale"), null, { timeout: 15000 }).catch(() => null);
      await charger(p); await p.evaluate(() => chargerFleauEssai()); await p.waitForSelector(".faf-case .fafe-mes", { timeout: 10000 });
      const t = await texte(p, ".fafe-mes"), n = await p.evaluate(() => document.querySelectorAll(".fafe-mes-l li").length);
      ok(n === 4 && /Trop dur/.test(t) && /Trop facile/.test(t), "un autre appareil (nouvelle page) relit « Mes essais » depuis la mémoire partagée : 4 essais, avec leurs avis", t.slice(0, 200));
      // 10 au plus
      await p.evaluate(() => { const l = fafeEssais(); for (let i = 0; i < 12; i++) l.push({ j: "2027-06-0" + (i % 9 + 1) + " 10:00", s: 40 + i, dg: 300 + i, rob: [300, 500, 800], rs: [40, 70, 100], avis: "" }); fafeGarder(l); });
      ok(await p.evaluate(() => JSON.parse(localStorage.getItem("versus.essaiFinale")).length === 10 && fafeEssais().length === 10), "on ne garde que les 10 derniers essais");
      ok(!err.length, "relecture : 0 erreur JS", err); await ctx.close(); }
    // 🧠 deux appareils DÉJÀ synchronisés, chacun un essai sans recharger : les deux restent (fusion par identifiant, relue avant chaque écriture)
    { const M2 = {}, jouer = async p => { await p.evaluate(() => document.querySelector('.faf-case [data-fafj="go"]').click()); await p.waitForTimeout(300);
        await p.evaluate(() => document.querySelector(".faf-case").jeu.avancer(20000)); await p.waitForSelector(".fafe-bilan:not([hidden])", { timeout: 5000 }); await p.waitForTimeout(300); };
      const ouvrir = async q => { const x = await page(b, { quand: q, session: { role: "admin", nom: "Théo" }, admin: true, mem: M2 }); await charger(x.p); await x.p.evaluate(() => chargerFleauEssai());
        await x.p.waitForSelector(".faf-case .fafe-mes", { timeout: 10000 }); await x.p.waitForTimeout(1500); return x; };
      const A = await ouvrir("2026-12-16T19:00:00Z"), B = await ouvrir("2026-12-16T19:05:00Z");
      ok(await A.p.evaluate(() => MEM_DEJA) && await B.p.evaluate(() => MEM_DEJA), "deux appareils : les deux pages d'essai sont ouvertes et synchronisées (mémoire relue à l'ouverture)");
      await jouer(A.p); await A.p.waitForTimeout(1500);
      await jouer(B.p); await B.p.waitForTimeout(1500);   // B n'a pas rechargé depuis l'essai de A
      await B.p.click('.fafe-bilan [data-fafe-avis="bien"]'); await B.p.waitForTimeout(1500);
      await A.p.click('.fafe-bilan [data-fafe-avis="dur"]'); await A.p.waitForTimeout(1500);   // A n'a pas rechargé depuis l'essai de B
      const srv = JSON.parse((M2["versus.essaiFinale"] || ["[]"])[0]), la = await A.p.evaluate(() => fafeEssais()), lb = await B.p.evaluate(async () => { await fafeRelire(); return fafeEssais(); });
      ok(srv.length === 2 && srv.map(x => x.avis).sort().join() === "bien,dur" && la.length === 2 && lb.length === 2 && la.map(x => x.avis).sort().join() === "bien,dur",
        "deux appareils déjà synchronisés font chacun un essai sans recharger : les deux essais restent, chacun avec son avis (serveur, appareil A, appareil B)", { srv, la: la.map(x => x.j + " " + x.avis), lb: lb.map(x => x.j + " " + x.avis) });
      ok(/^\d+\/\d+\/\d{4} \d\d:\d\d/.test(await texte(A.p, ".fafe-mes-l li .d")) && (await A.p.evaluate(() => document.querySelectorAll(".fafe-mes-l li").length)) === 2, "deux appareils : « Mes essais » de A montre les deux essais");
      ok(!A.err.length && !B.err.length, "deux appareils : 0 erreur JS", A.err.concat(B.err)); await A.ctx.close(); await B.ctx.close(); }
    // en date simulée (memActif() n'envoie rien) : « Noté ici ; partagé avec tes autres appareils en revenant à aujourd'hui »
    { const M3 = {}, { ctx, p, err, req } = await page(b, { quand: "2026-12-16T20:00:00Z", session: { role: "admin", nom: "Théo" }, admin: true, mem: M3, ls: { "versus.dateSim": "2027-12-22" } });
      await charger(p); await p.evaluate(() => chargerFleauEssai()); await p.waitForSelector(".faf-case .fafe-mes", { timeout: 10000 });
      await p.evaluate(() => document.querySelector('.faf-case [data-fafj="go"]').click()); await p.waitForTimeout(300);
      await p.evaluate(() => document.querySelector(".faf-case").jeu.avancer(20000)); await p.waitForSelector(".fafe-bilan:not([hidden])", { timeout: 5000 });
      await p.click('.fafe-bilan [data-fafe-avis="facile"]'); await p.waitForTimeout(800);
      const t = await texte(p, ".fafe-ok");
      ok(/Noté ici ; partagé avec tes autres appareils en revenant à aujourd'hui/.test(t) && !/gardé avec ton compte/.test(await texte(p, ".faf-case")) && !req.some(c => c.action === "memoire") && (await p.evaluate(() => fafeEssais().length)) === 1,
        "date simulée : « 📝 Noté ici ; partagé avec tes autres appareils en revenant à aujourd'hui », rien n'est envoyé, l'essai est noté sur l'appareil", t);
      ok(!err.length, "date simulée (essai) : 0 erreur JS", err); await ctx.close(); }
    // après l'aperçu des Failles (2028) : plus d'essai
    { const { ctx, p, err } = await page(b, { quand: "2028-01-10T12:00:00Z", session: { role: "admin", nom: "Théo" }, admin: true });
      await p.evaluate(() => { ouvrirReglages("regl-adm"); try { admOnglet("apercus", true); } catch (e) { } }); await p.waitForTimeout(300);
      ok(!(await p.$("[data-bafaessai]")), "admin, 10/01/2028 : plus de tuile d'essai (l'aperçu des Failles est fini)");
      ok(!err.length, "admin 2028 : 0 erreur JS", err); await ctx.close(); }
    await b.close(); }

  /* ---------- 6. jusqu'en 2050 : la finale de 2027 ne réapparaît jamais ---------- */
  if (faire(6)) { const b = await chromium.launch();
    for (const [j, hm] of [[20281221, "12:00"], [20281224, "10:00"], [20291222, "12:00"], [20351223, "20:00"], [20501224, "09:00"]]) { const tag = "joueur, " + String(j).replace(/(\d{4})(\d\d)(\d\d)/, "$3/$2/$1");
      const { ctx, p, err, req, fichiers } = await page(b, { quand: paris(j, hm), session: { role: "perso", nom: "Kévin" } });
      const e = await p.evaluate(() => ({ vis: fpeVisible(), carte: fpeHtml(), mot: /Fléau|Failles/.test(document.body.innerText) }));
      ok(!e.vis && !e.carte && !e.mot && !fichiers.length && !req.some(c => /^failles/.test(c.action || "")), tag + " : ni carte, ni fichier, ni requête, ni mot « Fléau »", { e, fichiers });
      await charger(p); const f = await p.evaluate(() => { ouvrirFailles(); fpeOuvrir(null); return { combat: fafCombat(), den: fafDenouement(), band: faFinBandeau(), ov: !!document.querySelector(".fa-ov, .faf-case") }; });
      ok(!f.combat && !f.den && !f.band && !f.ov, tag + " : même en forçant (fichiers chargés, ouverture appelée) : ni combat, ni dénouement, rien ne s'ouvre", f);
      ok(!err.length, tag + " : 0 erreur JS", err); await ctx.close(); }
    await b.close(); }

  console.log(ko ? "\n" + ko + " NON" : "\nTout est OUI"); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
