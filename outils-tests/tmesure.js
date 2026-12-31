/* Test (03/12/2026, serveur V133) · ⏱️ la vitesse du serveur, mesurée par l'appli (js/mouchard.js, partie 4) et lue par l'admin dans 🩺 Santé de l'appli.
   Le VRAI versus/API.js + versus/Mouchard.js (SRV=…/app_scripts/versus) répondent à la place de Google pour le mouchard et la Santé ; le reste : fausses données.
   A. agrégation sur l'appareil, par jour et par type d'appel : nombre, seaux de durée, temps dans le script (srvMs), échecs par genre
      (erreur du serveur, délai dépassé, hors ligne) ; le chargement principal (demarrage / data) compté aussi ; rien de personnel ; une mesure en panne ne casse jamais un appel ;
   B. envoi une fois par jour : le lendemain, la journée d'hier part une seule fois (avec le mouchard, sans nom), puis est oubliée ; le serveur la range ;
   C. l'admin voit le bloc « ⏱️ Vitesse du serveur » (synthèse 7 jours, tableau par jour, échecs Google à part des coupures réseau) à 360 et 390 px, clair et sombre.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tmesure.js   (PORT=… ; SRV=… ; CAPTURES=…) */
const { chromium } = require("playwright");
const vm = require("vm"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SRV || path.join(__dirname, "../../app_scripts/versus");
const OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "mesure"); fs.mkdirSync(OUT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, srvMs: 420, version: 133, genere: "2026-12-01T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 600))); if (!c) ko.push(m); };
const attendre = ms => new Promise(r => setTimeout(r, ms));

/** le vrai serveur (API.js + Mouchard.js) dans un faux Apps Script : feuilles en mémoire, horloge réglable, vrai TextOutput (srvMs) */
function serveur() {
  if (!fs.existsSync(path.join(SRV, "Mouchard.js"))) throw new Error("SRV introuvable : " + SRV);
  const feuilles = {}, PROPS = {}, H = { ms: Date.parse("2026-12-01T17:30:00Z") }, pad = n => String(n).padStart(2, "0");
  const F = nom => { const t = feuilles[nom]; return { getLastRow: () => t.length,
    getRange: (r, c, n, m) => ({ getValues: () => Array.from({ length: n }, (_, i) => Array.from({ length: m }, (_, k) => { const l = t[r - 1 + i] || []; const v = l[c - 1 + k]; return v === undefined ? "" : v; })),
      setValues(v) { v.forEach((l, i) => { const L = t[r - 1 + i] = t[r - 1 + i] || []; l.forEach((x, k) => { L[c - 1 + k] = x; }); }); return this; }, setFontWeight() { return this; } }),
    appendRow: l => t.push(l.slice()), deleteRows: (r, n) => t.splice(r - 1, n), setFrozenRows() { }, hideSheet() { } }; };
  class FausseDate extends Date { constructor(...a) { if (a.length) super(...a); else super(H.ms); } static now() { return H.ms; } }
  const sb = { console, JSON, Math, Date: FausseDate, feuilles, PROPS, H, MailApp: { sendEmail() { } },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => PROPS[k] === undefined ? null : PROPS[k], setProperty: (k, v) => { PROPS[k] = String(v); }, getKeys: () => Object.keys(PROPS), deleteProperty: k => { delete PROPS[k]; } }) },
    Utilities: { formatDate: (d, tz, f) => { const x = new Date(d.getTime() + 3600e3); return f.replace("yyyy", x.getUTCFullYear()).replace("MM", pad(x.getUTCMonth() + 1)).replace("dd", pad(x.getUTCDate())).replace("HH", pad(x.getUTCHours())).replace("mm", pad(x.getUTCMinutes())); } },
    SpreadsheetApp: { flush() { }, getActive: () => ({ getSpreadsheetTimeZone: () => "Europe/Paris", getSheets: () => [], getSheetByName: n => feuilles[n] ? F(n) : null, insertSheet: n => { feuilles[n] = [[]]; return F(n); } }) },
    LockService: { getScriptLock: () => ({ tryLock() { return true; }, waitLock() { }, hasLock() { return false; }, releaseLock() { } }) },
    CacheService: { getScriptCache: () => ({ get: () => null, put() { }, remove() { } }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: t => { let c = t; return { setMimeType() { return this; }, getContent: () => c, setContent(x) { c = x; return this; } }; } } };
  vm.createContext(sb);
  for (const f of ["API.js", "Eclats.js", "Tresors.js", "Avent.js", "TicketsOr.js", "MiniJeux.js", "MJ_Ver.js", "Ver.js", "Mouchard.js"]) if (fs.existsSync(path.join(SRV, f))) vm.runInContext(fs.readFileSync(path.join(SRV, f), "utf8"), sb, { filename: f });
  vm.runInContext("vsVerifierCle_ = c => { if (c === 'adm') return { role: 'admin' }; if (c === 'x') return { role: 'perso', nom: 'Kévin' }; throw vsErreur_('cle', 'Clé inconnue'); };", sb);
  sb.repondre = corps => sb.doPost({ postData: { contents: JSON.stringify(corps) } }).getContent();
  return sb;
}
const SB = serveur(), BUGS = [];

async function ouvrir(b, opts) {
  const ctx = await b.newContext({ viewport: { width: opts.largeur || 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true, colorScheme: opts.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|ERR_|internetdisconnected/i.test(m.text())) err.push(m.text()); });
  await p.clock.install({ time: new Date(opts.quand) }); await p.clock.resume();   // horloge qui avance au vrai rythme (les durées mesurées sont vraies)
  const session = opts.admin ? { role: "admin" } : { role: "perso", nom: "Kévin" };
  await p.route("https://script.google.com/**", async r => {
    const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "bug" || c.action === "mouchard") { if (c.action === "bug") BUGS.push(c); return r.fulfill({ contentType: "application/json", body: SB.repondre(c) }); }   // le vrai serveur
    if (c.action === "essaiOk") { await attendre(560); return r.fulfill({ contentType: "application/json", body: '{"srvMs":400,"ok":true,"message":"bien"}' }); }
    if (c.action === "essaiPanne") return r.fulfill({ contentType: "application/json", body: '{"srvMs":60,"ok":false,"erreur":"serveur","message":"Exception: Service Spreadsheets failed"}' });
    if (c.action === "essaiLent") { await attendre(2500); return r.fulfill({ contentType: "application/json", body: '{"ok":true}' }).catch(() => null); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : /^(data|demarrage|ping)$/.test(c.action) ? donnees(session) : { ok: true }) });
  });
  await p.addInitScript(a => { window.__MOUCHARD_TEST = true; window.VER_SON_OFF = true; if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    for (const k of ["versus.q3dAffichette", "versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.saison1", "versus.ecurieTeaser", "versus.chauffeFete", "versus.portraitOu", "versus.baVu.2026", "versus.aventVies", "versus.lutinVu"]) localStorage.setItem(k, "1");
    localStorage.setItem("versus.cle", a.cle); if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); }, { admin: !!opts.admin, cle: opts.admin ? "adm" : "x" });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err };
}
const mesures = p => p.evaluate(() => JSON.parse(localStorage.getItem("versus.mesure") || "{}"));
const somme = a => (a || []).reduce((x, y) => x + y, 0);

(async () => {
  const b = await chromium.launch();
  /* ---------- A + B : Kévin, le 1er décembre puis le lendemain ---------- */
  { const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-01T18:30:00" });
    const r1 = await p.evaluate(async () => [await posterAdmin({ action: "essaiOk" }), await posterAdmin({ action: "essaiOk" }), await posterAdmin({ action: "essaiOk", op: "etat" }), await posterAdmin({ action: "essaiPanne" }), await posterAdmin({ action: "essaiLent" }, 1000)]);
    ok(r1[0].ok && r1[0].message === "bien" && r1[3].ok === false && r1[3].erreur === "serveur" && r1[4].ok === false && /Délai dépassé/.test(r1[4].message), "A. les appels répondent comme avant (ok, erreur du serveur, délai dépassé)", r1);
    await ctx.setOffline(true);
    const r2 = await p.evaluate(() => posterAdmin({ action: "essaiOk" })); await ctx.setOffline(false);
    ok(r2.ok === false && r2.erreur === "reseau", "A. hors ligne : posterAdmin répond « 📴 Hors connexion » comme avant", r2);
    const m = await mesures(p), d = (m.d || {})["2026-12-01"] || {};
    const okk = d.essaiOk || {}, et = d["essaiOk·etat"] || {}, pa = d.essaiPanne || {}, le = d.essaiLent || {};
    ok(okk.n === 3 && somme(okk.b) === 2 && okk.b[2] === 2 && okk.s[1] === 2 && okk.e.horsligne === 1, "A. essaiOk : 3 appels (2 réussis vers 0,56 s dans le seau 0,5-0,75 s, script 0,4 s), 1 hors ligne compté à part sans durée", okk);
    ok(et.n === 1 && somme(et.b) === 1, "A. le type d'appel tient compte de « op » (essaiOk·etat à part)", et);
    ok(pa.n === 1 && pa.e.serveur === 1 && somme(pa.b) === 1 && pa.b[0] === 1 && pa.s[0] === 1, "A. erreur du serveur (ok:false, code serveur) comptée, avec sa durée", pa);
    ok(le.n === 1 && le.e.delai === 1 && le.b[4] === 1, "A. délai dépassé compté « delai », dans le seau 1-1,5 s (délai de 1 s)", le);
    ok((d.demarrage && d.demarrage.n >= 1) || (d.data && d.data.n >= 1), "A. le chargement principal (demarrage / data) est mesuré aussi", Object.keys(d));
    ok(!/Kévin|Théo|€|\b1000\b/.test(JSON.stringify(m)), "A. rien de personnel ni de montant dans les mesures");
    const r3 = await p.evaluate(async () => { const v = Mouchard.mesure; Mouchard.mesure = () => { throw new Error("panne"); }; const r = await posterAdmin({ action: "essaiOk" }); Mouchard.mesure = v; return r; });
    ok(r3 && r3.ok === true, "A. une mesure en panne ne casse jamais l'appel", r3);
    ok(!BUGS.some(c => c.mesures), "B. le jour même, rien ne part");
    // le lendemain
    SB.H.ms = Date.parse("2026-12-02T08:00:00Z");
    await p.clock.setSystemTime(new Date("2026-12-02T09:00:00"));
    // 31/12/2026 : le 1er envoi est raté par Google → rien n'est perdu, pas de rafale, il repart 10 min plus tard
    await p.evaluate(() => { const f0 = window.fetch; window.__rates = 0; window.fetch = (u, o) => { if (o && /"mesures"/.test(o.body || "") && !window.__rates) { window.__rates++; return Promise.resolve(new Response("<html>panne</html>")); } return f0(u, o); }; });
    await p.evaluate(() => posterAdmin({ action: "essaiOk" })); await p.waitForTimeout(6500);
    await p.evaluate(() => Mouchard.envoyerMesures()); await p.waitForTimeout(300);
    const mr = await mesures(p); ok(await p.evaluate(() => window.__rates === 1) && !BUGS.some(c => c.mesures) && !!mr.d["2026-12-01"] && mr.env !== "2026-12-02", "B. envoi raté par Google : la journée d'hier est gardée, pas de rafale", { env: mr.env, ess: mr.ess });
    await p.clock.setSystemTime(new Date("2026-12-02T09:11:00"));
    await p.evaluate(() => posterAdmin({ action: "essaiOk" })); await p.waitForTimeout(6500);
    const env = BUGS.filter(c => c.mesures);
    ok(env.length === 1 && env[0].mesures.length === 1 && env[0].mesures[0].jour === "2026-12-01" && env[0].famille && Array.isArray(env[0].items) && !env[0].items.length, "B. le lendemain, la journée d'hier part une fois (jour, famille d'appareil, compteurs)", env.map(c => ({ m: c.mesures.map(x => x.jour), f: c.famille })));
    ok(env[0] && !/Kévin|nom/.test(JSON.stringify(env[0].mesures)) && !("nom" in env[0]), "B. l'envoi ne porte aucun nom de joueur (seulement la clé, comme le mouchard)");
    const m2 = await mesures(p);
    ok(!m2.d["2026-12-01"] && m2.d["2026-12-02"] && m2.env === "2026-12-02", "B. envoi réussi : la journée d'hier est oubliée sur l'appareil, aujourd'hui continue", { jours: Object.keys(m2.d), env: m2.env });
    const vit = (SB.feuilles["Vitesse serveur"] || []).slice(1), o = vit[0] && JSON.parse(vit[0][2]);
    ok(vit.length === 1 && /2026-12-01/.test(vit[0][0]) && o.essaiOk.n === 3 && o.essaiPanne.e.serveur === 1, "B. le vrai serveur (Mouchard.js) range la journée dans « Vitesse serveur »", vit);
    await p.evaluate(async () => { await posterAdmin({ action: "essaiOk" }); Mouchard.envoyerMesures(); }); await p.waitForTimeout(6500);
    ok(BUGS.filter(c => c.mesures).length === 1, "B. pas de deuxième envoi le même jour");
    ok(!err.length, "A-B. 0 erreur JS", err.slice(0, 3));
    await ctx.close(); }

  /* ---------- C : quelques jours de plus (3 familles d'appareils), puis l'admin lit la Santé ---------- */
  SB.H.ms = Date.parse("2026-12-03T08:00:00Z");
  const s = (...p) => { const x = Array(14).fill(0); p.forEach(([i, n]) => { x[i] = n; }); return x; };
  for (let k = 0; k < 9; k++) {
    const jour = "2026-11-" + String(23 + k).padStart(2, "0"), a = 30 + 7 * k;
    if (k === 8) break;
    SB.vsMesureRecevoir_({ famille: "Android", mesures: [{ jour, t: { demarrage: { n: a, b: s([4, a - 8], [5, 5], [7, 2], [10, k % 3 ? 0 : 1]), s: s([2, a - 10], [3, 10]), e: k % 3 ? {} : { delai: 1, reseau: 2 } }, "avent·score": { n: 12, b: s([3, 10], [5, 2]), s: s([1, 12]), e: {} } } }] });
    SB.vsMesureRecevoir_({ famille: "iPhone/iPad", mesures: [{ jour, t: { demarrage: { n: 20, b: s([4, 12], [5, 6], [6, 2]), s: s([2, 20]), e: k === 5 ? { occupe: 1 } : {} } } }] });
    if (k % 2) SB.vsMesureRecevoir_({ famille: "Windows", mesures: [{ jour, t: { tresors: { n: 6, b: s([3, 6]), s: s([1, 6]), e: { horsligne: 1 } } } }] });
  }
  for (const v of [{ largeur: 390 }, { largeur: 390, sombre: true }, { largeur: 360 }]) {
    const nom = v.largeur + (v.sombre ? "-sombre" : "-clair");
    const { ctx, p, err } = await ouvrir(b, Object.assign({ quand: "2026-12-03T09:00:00", admin: true }, v));
    await p.evaluate(() => { document.querySelector("#reglages").hidden = false; document.querySelector("#liaison-mouchard").click(); });
    await p.waitForSelector(".vitesse table", { state: "attached", timeout: 8000 }).catch(() => null);
    await p.evaluate(() => { let d = document.querySelector("#liaison-res").closest("details"); while (d) { d.open = true; d = d.parentElement && d.parentElement.closest("details"); } });   // la rubrique 🩺 Santé ouverte
    const t = await p.evaluate(() => { const e = document.querySelector(".vitesse"); return e ? e.innerText : ""; });
    const lignes = await p.evaluate(() => [...document.querySelectorAll(".vit-table tbody tr")].map(r => [...r.cells].map(c => c.innerText)));
    if (v.largeur === 390 && !v.sombre) {
      ok(/⏱️ Vitesse du serveur/.test(t) && /temps typique \d+,\d s · 1 appel sur 10 au-dessus de \d+,\d s · \d+,\d % d'échecs Google/.test(t), "C. synthèse sur 7 jours en une phrase (typique · 1 sur 10 · échecs Google)", t.slice(0, 300));
      ok(/Coupures réseau chez les joueurs : \d+,\d %/.test(t) && /Dans le script Google/.test(t) && /Android/.test(t) && /iPhone/.test(t), "C. coupures réseau à part, temps dans le script, détail par appareil", t);
      const d1 = lignes.find(l => l[0] === "01/12");
      ok(lignes.length === 9 && lignes[0][0] === "01/12" && d1 && Number(d1[1]) >= 7 && /%/.test(d1[4]) && d1[4] !== "0 %" && d1[5] !== "0 %", "C. tableau par jour (le plus récent d'abord) : appels, typique, lent 90 %, échecs Google, réseau ; le 01/12 de Kévin y est avec son échec Google et sa coupure", lignes.slice(0, 3));
      const R = await p.evaluate(() => { const T = (n, b, e) => ({ n, b: Array.from({ length: 14 }, (_, i) => b[i] || 0), e: e || {} }), J = x => vitJuge(x).join("");
        return { bon: J(T(100, { 4: 100 })), moyen: J(T(100, { 7: 80, 9: 20 }, { delai: 3, reseau: 7 })), rouge: J(T(100, { 8: 50, 12: 50 }, { serveur: 6, reseau: 12 })), peu: J(T(13, { 12: 13 })), rien: J(T(0, {})),
          verdict: document.querySelectorAll(".vitesse .vit-verdict .vit-pt").length, pts: [...document.querySelectorAll(".vit-table tbody tr")].every(r => r.querySelectorAll(".vit-pt[aria-label]").length === 4), leg: document.querySelectorAll(".vit-leg tbody tr").length }; });
      ok(R.bon === "0000" && R.moyen === "1111" && R.rouge === "2222" && R.peu === "3333" && R.rien === "3333", "C. 🚦 pastilles : vert, orange, rouge selon les seuils ; gris sous 30 appels", R);
      ok(R.verdict === 1 && R.pts && R.leg === 5, "C. 🚦 un verdict en haut, 4 pastilles par jour, la légende des 5 colonnes", R);
      ok(/Rien à signaler|souci|signalement|mouchard/i.test(await p.evaluate(() => document.querySelector("#liaison-res").innerText)), "C. la liste du mouchard reste dessous");
    }
    const deborde = await p.evaluate(() => { const r = document.querySelector("#liaison-res"), v = document.querySelector(".vitesse"); return !v || v.scrollWidth > v.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll(".vit-table th, .vit-table td")].some(c => c.getBoundingClientRect().right > r.getBoundingClientRect().right + 1); });
    ok(!deborde, "C. " + nom + " : rien ne déborde");
    await p.evaluate(() => document.querySelector(".vitesse").scrollIntoView({ block: "start" }));
    const el = await p.$(".vitesse"); if (el) await el.screenshot({ path: path.join(OUT, "vitesse-" + nom + ".png") });
    ok(!err.length, "C. " + nom + " : 0 erreur JS", err.slice(0, 3));
    await ctx.close();
  }
  /* ---------- C bis : sans aucune mesure, une phrase simple ---------- */
  { const garde = SB.feuilles["Vitesse serveur"]; delete SB.feuilles["Vitesse serveur"];
    const { ctx, p } = await ouvrir(b, { quand: "2026-12-03T09:00:00", admin: true });
    await p.evaluate(() => { document.querySelector("#reglages").hidden = false; document.querySelector("#liaison-mouchard").click(); }); await p.waitForTimeout(1500);
    ok(/Pas encore de mesure/.test(await p.evaluate(() => document.querySelector("#liaison-res").textContent)), "C. sans mesure : « Pas encore de mesure »");
    SB.feuilles["Vitesse serveur"] = garde; await ctx.close(); }
  await b.close();
  console.log("Captures : " + OUT);
  console.log(ko.length ? "\n" + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
