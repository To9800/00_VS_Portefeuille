/* Test (14/12/2026) · 🎬 la cérémonie et le résultat du concours photo 2027 (Théo, 14/12/2026) : 🥇 +3 · 🥈 +1, le petit mot rigolo, la révélation
   du dernier au premier (une fois, puis le résultat direct ; « Passer › »), 3e/4e/5e sur une ligne en petit, la carte postale tout en bas
   (« prise par … »), la vitrine (« prise par … » sur une ligne, cliquable), le classement 🎮 des jeux (🥇 +3, 🥈 +1), l'aperçu admin.
   Rien avant sa date : le résultat n'existe qu'après la clôture du vote (serveur). Noël 2026 ne change pas (+2, sans cérémonie).
   Serveur : le VRAI moteur (app_scripts/versus/Photo.js + JeuxSaison.js) dans un faux Apps Script ; images DESSINÉES (jamais une vraie photo).
   Lancer depuis la racine : python3 -m http.server 8796 &  puis  PORT=8796 SRV=<dossier versus du serveur> CAPTURES=<dossier> node outils-tests/tphoto-ceremonie.js */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const pw = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8796, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SRV || "/home/user/app_scripts/versus";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "photo-2027");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], CLES = { t: "Théo", k: "Kévin", c: "Clément", d: "Devlin", n: "Nicolas" };
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); if (!c) ko++; };
/* ---------- le vrai serveur, dans un faux Apps Script (comme outils/tester-photo.js) ---------- */
function serveur() {
  const feuilles = {}, PROPS = {}, CACHE = {}, HORLOGE = { ms: Date.parse("2027-01-07T09:00:00Z") };
  const F = nom => { const t = feuilles[nom]; return {
    getLastRow: () => t.length, getLastColumn: () => Math.max(1, ...t.map(l => (l || []).length)), getName: () => nom,
    getRange: (r, c, n, m) => ({ getValues: () => Array.from({ length: n || 1 }, (_, i) => Array.from({ length: m || 1 }, (_, k) => { const l = t[r - 1 + i] || []; const v = l[c - 1 + k]; return v === undefined ? "" : v; })),
      getValue() { return this.getValues()[0][0]; }, getDisplayValues() { return this.getValues().map(l => l.map(String)); },
      setValues(v) { v.forEach((l, i) => { const L = t[r - 1 + i] = t[r - 1 + i] || []; l.forEach((x, k) => { L[c - 1 + k] = x; }); }); return this; },
      setValue(v) { return this.setValues([[v]]); }, setFontWeight() { return this; }, setNumberFormat() { return this; } }),
    appendRow: l => { t.push(l.slice()); }, setFrozenRows() { }, hideSheet() { }, deleteRows() { throw new Error("jamais de suppression"); } }; };
  const pad = n => String(n).padStart(2, "0");
  class FausseDate extends Date { constructor(...a) { if (a.length) super(...a); else super(HORLOGE.ms); } static now() { return HORLOGE.ms; } }
  const sb = { console, JSON, Math, Date: FausseDate, Uint8Array, Set, PROPS,
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => PROPS[k] === undefined ? null : PROPS[k], getProperties: () => Object.assign({}, PROPS), setProperty: (k, v) => { PROPS[k] = String(v); }, setProperties: o => { Object.keys(o).forEach(k => { PROPS[k] = String(o[k]); }); }, deleteProperty: k => { delete PROPS[k]; }, getKeys: () => Object.keys(PROPS) }) },
    Utilities: { formatDate: (d, tz, f) => { const x = new Date(d.getTime() + 3600e3); return f.replace("yyyy", x.getUTCFullYear()).replace("MM", pad(x.getUTCMonth() + 1)).replace("dd", pad(x.getUTCDate())).replace("HH", pad(x.getUTCHours())).replace("mm", pad(x.getUTCMinutes())).replace("ss", pad(x.getUTCSeconds())); },
      getUuid: () => require("crypto").randomUUID(), computeDigest: (a, s) => Array.from(require("crypto").createHash("sha256").update(String(s), "utf8").digest()).map(b => b > 127 ? b - 256 : b), DigestAlgorithm: { SHA_256: "sha256" }, Charset: { UTF_8: "utf8" } },
    SpreadsheetApp: { flush() { }, getActive: () => ({ getSpreadsheetTimeZone: () => "Europe/Paris", getSheets: () => NOMS.map(n => ({ getName: () => "Data " + n })), getSheetByName: n => feuilles[n] ? F(n) : null, insertSheet: n => { feuilles[n] = []; return F(n); } }) },
    LockService: { getScriptLock: () => ({ tryLock() { return true; }, waitLock() { }, releaseLock() { }, hasLock() { return false; } }) },
    CacheService: { getScriptCache: () => ({ get: k => CACHE[k] === undefined ? null : CACHE[k], getAll: l => { const o = {}; l.forEach(k => { if (CACHE[k] !== undefined) o[k] = CACHE[k]; }); return o; }, put: (k, v) => { CACHE[k] = String(v); }, putAll: o => { Object.keys(o).forEach(k => { CACHE[k] = String(o[k]); }); }, remove: k => { delete CACHE[k]; } }) },
    MailApp: { sendEmail() { } }, ContentService: { MimeType: { JSON: "json" }, createTextOutput: t => ({ setMimeType() { return JSON.parse(t); } }) } };
  vm.createContext(sb);
  const fichiers = fs.readdirSync(SRV).filter(f => /\.js$/.test(f)).sort((a, b) => a === "API.js" ? -1 : b === "API.js" ? 1 : a.localeCompare(b));
  for (const f of fichiers) vm.runInContext(fs.readFileSync(path.join(SRV, f), "utf8"), sb, { filename: f });
  vm.runInContext("vsVerifierCle_ = c => { const n = " + JSON.stringify(CLES) + "[c]; if (!n) throw vsErreur_('cle', 'Clé inconnue'); return n === 'Théo' ? { role: 'admin' } : { role: 'perso', nom: n }; }; vsPersonnes_ = () => " + JSON.stringify(NOMS) + ";", sb);
  /** l'heure de Paris (hiver, UTC+1) : « 2027-01-08 10:00 » */
  sb.quand = paris => { const ms = Date.parse(paris.replace(" ", "T") + ":00+01:00"), x = new Date(ms + 3600e3), j = x.getUTCFullYear() * 10000 + (x.getUTCMonth() + 1) * 100 + x.getUTCDate(); HORLOGE.ms = ms; sb.J = j;
    vm.runInContext("VS_AVENT_AUJ_J = " + j + "; VS_AVENT_MIN = " + (x.getUTCHours() * 60 + x.getUTCMinutes()) + ";", sb); };
  sb.post = (cle, corps) => { const r = sb.doPost({ postData: { contents: JSON.stringify(Object.assign({ cle }, corps)) } }); delete r.srvMs; return r; };
  /** l'action « jeux » telle que le serveur la calcule pour le concours photo (grand jeu, petit jeu, fouille : rien dans ce test) */
  sb.jeux = () => { const j = sb.J, fin = Math.min(Math.floor(j / 100), 202712), mois = [];
    for (let m = 202701; m <= fin; m++) mois.push(sb.vsJxMoisCalcul_({ mois: m, grand: null, petits: [], chasse: null, enquete: null, photo: sb.vsPhotoMoisLu_(m, j) }, NOMS));
    return { ok: true, ouvert: true, saison: 2027, aujourdhui: j, mois, jours: {}, classement: sb.vsJxSaisonCalcul_(mois, NOMS), fini: false, champions: [] }; };
  return sb;
}

/* ---------- l'appli ---------- */
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2027-01-07T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const KEVIN = { role: "perso", nom: "Kévin" };
async function page(b, srv, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", timezoneId: "Europe/Paris" }), p = await ctx.newPage(), err = [], posts = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|WebGL|GPU stall|GL Driver/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand.replace(" ", "T") + ":00+01:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); posts.push(c); let rep;
    if (c.action === "photo" || c.action === "jeux") { try { const c2 = Object.assign({}, c); delete c2.cle; rep = c.action === "jeux" ? srv.jeux() : srv.post("k", c2); } catch (e) { rep = { ok: false, message: String(e && e.message) }; } }
    else if (c.action === "avent" && c.op === "historique") rep = { ok: true, historique: { courant: null, archives: [] } };
    else if (c.action === "avent") rep = { ok: true, ouvert: false, aujourdhui: srv.J, cases: [], classements: {}, roi: [], mes: {}, nouveaux: [] };
    else if (c.action === "tickets" || c.action === "mj" || c.action === "semaine") rep = { ok: true, ouvert: false };
    else if (c.action === "tresors") rep = { ok: true, tresors: [], trouves: [], total: 0 };
    else if (c.action === "journal") rep = { ok: true, journal: [] };
    else if (c.action === "demarrage" || c.action === "enquete") rep = { ok: false, erreur: "format", message: "Action inconnue." };
    else rep = donnees(KEVIN);
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await p.addInitScript(f => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    localStorage.setItem("versus.api", "https://script.google.com/macros/s/faux/exec"); localStorage.setItem("versus.podMode", f.mode); localStorage.setItem("versus.jxOnglet", f.onglet); }, { mode: o.mode || "jeux", onglet: o.onglet || "jouer" });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .av-case, .f1-ov, .ann-ov").forEach(x => x.remove()));
  await p.evaluate(() => { try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(1500);
  await p.evaluate(() => { try { rendreTrophees(); } catch (e) { } }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .bulle-portrait, .ba, .nvs, .av-ov, .f1-ov, .ann-ov").forEach(x => x.remove()));
  return { ctx, p, err, posts };
}
/** des images de test DESSINÉES (un paysage de dunes, jamais une personne), en JPEG */
async function dessins(b) {
  const ctx = await b.newContext(), p = await ctx.newPage(); await p.setContent("<canvas></canvas>");
  const l = await p.evaluate(() => [["#FF9A3D", "#7A3A12", 1.0], ["#5CC8FF", "#1A3D7A", .6], ["#E77FB8", "#3B1A5A", .3], ["#9BE06A", "#1E4A2A", .8], ["#FFD35C", "#6A3F12", .45]].map(([c1, c2, s], i) => {
    const v = document.createElement("canvas"), por = i === 2; v.width = por ? 480 : 640; v.height = por ? 640 : 480; const g = v.getContext("2d"), W = v.width, H = v.height, gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, c2); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = "#FFF1C8"; g.beginPath(); g.arc(W * (.25 + s * .5), H * .25, 40, 0, 7); g.fill(); g.globalAlpha = .7; g.beginPath(); g.arc(W * (.35 + s * .5), H * .32, 22, 0, 7); g.fill(); g.globalAlpha = 1;
    for (let k = 0; k < 3; k++) { g.fillStyle = ["#C98A45", "#A0602A", "#6E3A12"][k]; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, H * (.6 + k * .12) + Math.sin(x / (60 + k * 20) + i + k) * 26); g.lineTo(W, H); g.fill(); }
    g.fillStyle = "rgba(255,255,255,.85)"; g.font = "bold 28px sans-serif"; g.fillText("Image de test " + (i + 1), 20, H - 24);
    return v.toDataURL("image/jpeg", .8); }));
  await ctx.close(); return l;
}


const cap = async (p, nom) => { await p.evaluate(() => document.querySelectorAll(".tuto, .nv-bulle, .nvs, .ba, .bulle-portrait").forEach(x => x.remove())); await p.screenshot({ path: path.join(DOSSIER, nom + ".png") }); };
async function ouvrirConcours(p) { await p.evaluate(() => { document.querySelectorAll(".ph-ov").forEach(x => x.remove()); photoOuvrir2027(); }); await p.waitForSelector(".ph-ov .ph-zone :is(.ph-t, .ph-banniere, .r27)", { timeout: 15000 }).catch(() => { }); }
/** rien ne se recouvre dans le résultat : tuiles, textes, et rien ne déborde de l'écran */
const recouvre = p => p.evaluate(() => { const W = document.documentElement.clientWidth, P = [];
  const el = [...document.querySelectorAll(".ph-ov .r27-t")], bx = el.map(e => e.getBoundingClientRect());
  for (let i = 0; i < bx.length; i++) for (let k = i + 1; k < bx.length; k++) { const a = bx[i], b = bx[k]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) P.push("tuiles " + i + "/" + k); }
  document.querySelectorAll(".ph-ov .r27 *").forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1)) P.push("déborde : " + (e.className || e.tagName)); });
  document.querySelectorAll(".ph-ov .r27-t").forEach(t => { const r = t.getBoundingClientRect(); t.querySelectorAll(".r27-n, .r27-v, .r27-mot, .r27-g, .r27-med").forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > r.right + 1 || q.left < r.left - 1)) P.push("sort de sa tuile : " + e.className); }); });
  document.querySelectorAll(".ph-ov .r27-n").forEach(e => { if (e.scrollWidth > e.clientWidth + 1 && !/…/.test(e.textContent)) { /* coupé par « … » : accepté */ } });
  return P.slice(0, 6); });
const PH_MOTS_OK = ["Si près… et rien du tout !", "0 point, mais quelle vue", "La prochaine fois !", "Le mois prochain, c'est le tien", "L'art ne se note pas", "Le jury n'a pas vu le génie"];

(async () => {
  if (!/vsPhotoGainsCalc_/.test(fs.readFileSync(path.join(SRV, "Photo.js"), "utf8"))) { console.log("NON serveur trop ancien (SRV=" + SRV + ") : il faut Photo.js avec vsPhotoGainsCalc_"); process.exit(1); }
  const b = await pw.chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const IM = await dessins(b), tous = [];
  /** un mois de janvier joué jusqu'au bout : 5 photos le 9, Clément 1er, Kévin 2e, puis Devlin, Théo, Nicolas */
  const monde = () => { const S = serveur(); S.quand("2027-01-09 10:00");
    Object.keys(CLES).forEach((c, i) => S.post(c, { action: "photo", op: "envoyer", id: "m202701", image: IM[i] }));
    const tk = n => S.vsPhotoTok_("m202701", n, S.PROPS.VS_PHOTO_SEL);
    const V = { k: ["Clément", "Devlin", "Théo", "Nicolas"], c: ["Kévin", "Devlin", "Théo", "Nicolas"], d: ["Clément", "Kévin", "Théo", "Nicolas"], t: ["Clément", "Kévin", "Devlin", "Nicolas"], n: ["Clément", "Kévin", "Devlin", "Théo"] };
    Object.keys(V).forEach(c => S.post(c, { action: "photo", op: "voter", id: "m202701", ordre: V[c].map(tk) })); S.tk = tk; return S; };
  /* ===== A · le résultat de janvier : la cérémonie (clair et sombre), puis le résultat direct ===== */
  for (const sombre of [false, true]) {
    const S = monde(), suf = sombre ? "-sombre" : ""; S.quand("2027-01-10 10:00");
    const R = S.post("k", { action: "photo" }).photo; ok(R.phase === "resultat" && R.gagnant === "Clément" && R.bonus === 3, "serveur : résultat de janvier, Clément gagne (+3)", { ph: R.phase, g: R.gagnant });
    const { ctx, p, err } = await page(b, S, { quand: "2027-01-10 10:00", sombre });
    await p.evaluate(() => { PHOTO = null; try { localStorage.removeItem("versus.photoEtat"); } catch (e) { } });
    const t0 = Date.now(); await ouvrirConcours(p);
    ok(await p.$(".ph-ov .r27.cer"), "10/01" + suf + " : 1re ouverture du résultat : la cérémonie se joue");
    const ecart = () => Date.now() - t0;
    const etape = async (ms, nom) => { const w = ms - ecart(); if (w > 0) await p.waitForTimeout(w); await cap(p, nom + suf);
      return p.evaluate(() => [...document.querySelectorAll(".ph-ov .r27-t")].map(t => ({ n: t.querySelector(".r27-n").textContent, o: +getComputedStyle(t).opacity }))); };
    const e1 = await etape(250, "c1-ceremonie-debut");
    ok(e1.every(x => x.o < 0.5) && await p.isVisible(".ph-ov [data-ph-cer-passer]"), "début" + suf + " : rien n'est encore dévoilé, « Passer › » est là", e1);
    const e2 = await etape(1250, "c2-ceremonie-5e-4e");
    const vu2 = e2.filter(x => x.o > 0.9).map(x => x.n); ok(vu2.includes("Nicolas") && !vu2.includes("Clément") && !vu2.includes("Kévin"), "après ~1 s" + suf + " : le bas se dévoile d'abord (le dernier en premier), ni le 🥈 ni le 🥇", e2);
    const e3 = await etape(2500, "c3-ceremonie-2e-tambour");
    const vu3 = e3.filter(x => x.o > 0.9).map(x => x.n); ok(vu3.includes("Kévin") && !vu3.includes("Clément") && await p.isVisible(".ph-ov .r27-tambour"), "après ~2,5 s" + suf + " : le 🥈 est là, 🥁 « Et la plus belle photo est… », le 🥇 pas encore", e3);
    const e4 = await etape(4300, "c4-ceremonie-gagnant");
    ok(e4.every(x => x.o > 0.9), "après ~4,3 s" + suf + " : tout est dévoilé (cérémonie courte)", e4);
    await p.waitForFunction(() => [...document.querySelectorAll(".ph-ov .r27 .ph-cadre img")].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 10000 }).catch(() => { });
    await p.waitForTimeout(1200); await p.evaluate(() => { const c = document.querySelector(".ph-ov"); if (c) c.scrollTop = 0; });
    await cap(p, "c5-resultat-haut" + suf);
    const T = await p.evaluate(() => { const z = document.querySelector(".ph-ov .r27"), q = s => [...z.querySelectorAll(s)];
      return { cer: z.classList.contains("cer"), haut: q(".r27-haut .r27-t").map(t => ({ n: t.querySelector(".r27-n").textContent, g: (t.querySelector(".r27-g") || {}).textContent, m: t.querySelector(".r27-med").textContent, loupe: !!t.querySelector(".ph-loupe") })),
        bas: q(".r27-bas .r27-t").map(t => ({ n: t.querySelector(".r27-n").textContent, mot: (t.querySelector(".r27-mot") || {}).textContent || "", m: t.querySelector(".r27-med").textContent, loupe: !!t.querySelector(".ph-loupe"), top: Math.round(t.getBoundingClientRect().top), h: t.getBoundingClientRect().height, w: t.getBoundingClientRect().width })),
        hautW: q(".r27-haut .r27-t").map(t => t.getBoundingClientRect().width), ban: z.querySelector(".ph-banniere").textContent, deux: (z.querySelector(".r27-2") || {}).textContent || "",
        ordre: q(".r27-fin > *").map(e => e.className), vu: localStorage.getItem("versus.phCerVu.m202701") }; });
    ok(!T.cer && T.vu === "1", "fin de la cérémonie" + suf + " : « vue » retenue (clé versus.phCerVu.m202701, voyage avec la mémoire 🧠)", T.vu);
    ok(/Clément gagne le concours photo : \+3 points au classement 🎮 des jeux de janvier/.test(T.ban) && /🥈 Kévin : \+1 point/.test(T.deux), "bannière" + suf + " : « 🏆 Clément gagne… +3 points au classement 🎮 des jeux de janvier » et « 🥈 Kévin : +1 point »", [T.ban, T.deux]);
    ok(T.haut.length === 2 && T.haut[0].n === "Clément" && T.haut[0].g === "+3" && T.haut[0].m === "🥇" && T.haut[1].n === "Kévin" && T.haut[1].g === "+1" && T.haut[1].m === "🥈" && T.haut.every(x => x.loupe), "🥇 Clément +3 et 🥈 Kévin +1 côte à côte, en grand, avec la petite loupe", T.haut);
    ok(T.bas.length === 3 && new Set(T.bas.map(x => x.top)).size === 1 && T.bas[0].m === "🥉" && T.bas.map(x => x.m).join() === "🥉,4,5" && T.bas.every(x => x.loupe), "3e, 4e, 5e sur une seule ligne (🥉, 4, 5), avec la loupe", T.bas.map(x => [x.n, x.m, x.top]));
    ok(T.bas.every(x => x.w < T.hautW[0] * 0.8), "3e, 4e, 5e plus petits que les deux premiers", [T.bas.map(x => Math.round(x.w)), T.hautW.map(Math.round)]);
    const mots = T.bas.map(x => x.mot.replace(/^\S+\s/, "").trim());
    ok(mots.every(m => PH_MOTS_OK.includes(m)) && new Set(mots).size === 3, "chacun des 3 sans point a un petit mot (avec smiley), tous différents", T.bas.map(x => x.mot));
    ok(await p.evaluate(() => { const f = document.querySelector(".ph-ov .r27-fin"), c = f && f.querySelector(".ph-cp-voir"); return !!c && c === f.lastElementChild; }), "la carte postale du mois est tout en bas, après « Le vote de chacun »", T.ordre);
    const CP = await p.evaluate(() => { const c = document.querySelector(".ph-ov .r27-cp"), ch = document.querySelector(".ph-ov .ph-chacun"); return c ? { t: c.textContent, h: c.getBoundingClientRect().height, coupe: [...c.querySelectorAll('i, b')].some(e => e.scrollWidth > e.clientWidth + 1), apres: !!ch && (ch.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING) > 0 } : null; });
    ok(CP && /prise par Clément/.test(CP.t) && CP.h < 50 && CP.apres && !CP.coupe, "« 📸 La carte postale · prise par Clément › » sur une ligne, entière, après les votes", CP);
    ok(!(await recouvre(p)).length, "390 px" + suf + " : rien ne se recouvre, rien ne déborde", await recouvre(p));
    await p.evaluate(() => { const c = document.querySelector(".ph-ov .r27-bas"); if (c) c.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(300); await cap(p, "c6-resultat-bas-ligne" + suf);
    await p.evaluate(() => { const c = document.querySelector(".ph-ov .r27-cp"); if (c) c.scrollIntoView({ block: "end" }); }); await p.waitForTimeout(300); await cap(p, "c7-resultat-fin-carte-postale" + suf);
    // la loupe : la photo en grand
    await p.click(".ph-ov .r27-bas .r27-t .ph-voir"); await p.waitForSelector(".ph-grand img", { timeout: 5000 }).catch(() => { });
    ok(await p.$(".ph-grand"), "toucher une petite photo (3e) l'ouvre en grand"); await p.keyboard.press("Escape");
    // 2e ouverture : plus de cérémonie, mêmes mots (tirage stable)
    await ouvrirConcours(p); await p.waitForTimeout(300);
    const T2 = await p.evaluate(() => ({ cer: !!document.querySelector(".ph-ov .r27.cer"), mots: [...document.querySelectorAll(".ph-ov .r27-bas .r27-mot")].map(x => x.textContent) }));
    ok(!T2.cer && JSON.stringify(T2.mots) === JSON.stringify(T.bas.map(x => x.mot)), "2e ouverture" + suf + " : le résultat directement (pas de cérémonie), les mêmes petits mots", T2);
    // la carte « 📸 Le concours photo du mois » de 🎮 Jouer
    await p.evaluate(() => { document.querySelectorAll(".ph-ov").forEach(x => x.remove()); jxMajJouer(); }); await p.waitForTimeout(400);
    const cj = await p.evaluate(() => (document.querySelector(".ph-jxf") || {}).textContent || "");
    // 16/12/2026 : la règle de la carte est raccourcie (Théo, 15/12 : « moins il y a de texte, mieux c'est ») : « 🥇 +3, 🥈 +1 »
    ok(/🥇 Clément \+3 · 🥈 Kévin \+1/.test(cj) && /🥇 \+3, 🥈 \+1/.test(cj), "🎮 Jouer" + suf + " : « 🥇 Clément +3 · 🥈 Kévin +1 » et la règle « 🥇 +3, 🥈 +1 »", cj.slice(0, 260));
    // le classement 🎮 des jeux de janvier. 16/12/2026 : l'onglet 🏆 Classement a été refait le 15/12 (js/37-classement-jeux.js, maquette « variante C » validée par Théo) :
    // un mois = le tableau par jeu (js/39-par-jeu.js), avec la colonne 📸 (« +3 », « +1 ») et la légende du barème (l'ancien bloc .jxs-photo / #jxs-regles n'est plus affiché)
    await p.evaluate(() => { JXS.t = 0; JXS.r = null; jxChoisirOnglet("classement"); JXC.p27 = "202701"; rendreTrophees(); }); await p.waitForTimeout(2500);
    const tab = await p.evaluate(() => { const t = document.querySelector(".pjx-t"); if (!t) return null; t.scrollIntoView({ block: "center" });
      const ths = [...t.querySelectorAll("thead th")], ip = ths.findIndex(h => /^photo\|/.test((h.querySelector("[data-pjx]") || { dataset: {} }).dataset.pjx || ""));
      const l = {}; t.querySelectorAll("tbody tr").forEach(tr => { const td = tr.querySelectorAll("td"); l[td[0].textContent.replace(/^\S+\s/, "").trim()] = { photo: ip >= 0 ? td[ip].textContent : "", total: td[td.length - 1].textContent }; });
      return { l, leg: (document.querySelector(".pjx-leg") || {}).textContent || "" }; });
    const J = S.jeux(); ok(J.mois[0].photo.pts["Clément"] === 3 && J.mois[0].photo.pts["Kévin"] === 1 && tab && tab.l["Clément"] && tab.l["Clément"].photo === "+3" && tab.l["Kévin"].photo === "+1", "classement 🎮 des jeux de janvier" + suf + " : 📸 « +3 » pour Clément, « +1 » pour Kévin (appli = serveur)", tab && tab.l);
    await cap(p, "c8-classement-jeux" + suf);
    ok(tab && /📸 🥇 \+3, 🥈 \+1/.test(tab.leg), "barème du classement des jeux : 📸 🥇 +3, 🥈 +1", tab && tab.leg);
    // la vitrine : « prise par … » sur une ligne, juste sous la photo, cliquable
    await p.evaluate(() => { PHOTO_CP = null; PHOTO_CP_T = 0; ouvrirVitrine("collection"); }); await p.waitForSelector("#ph-cp .ph-cp-par-b", { timeout: 15000 }).catch(() => { });
    const V = await p.evaluate(() => { const b = document.querySelector("#ph-cp .ph-cp-par-b"); if (!b) return null; b.scrollIntoView({ block: "center" }); const im = b.closest(".ph-cp-it").querySelector(".ph-cadre").getBoundingClientRect(), r = b.getBoundingClientRect();
      return { t: b.textContent, h: r.height, sous: r.top >= im.bottom - 1 && r.top - im.bottom < 40, lh: parseFloat(getComputedStyle(b).lineHeight) }; });
    ok(V && /prise par Clément/.test(V.t) && V.h <= V.lh * 1.3 && V.sous, "vitrine" + suf + " : « 📸 prise par Clément » sur une ligne, juste sous la photo", V);
    await p.waitForTimeout(500); await cap(p, "c9-vitrine-prise-par" + suf);
    await p.click("#ph-cp .ph-cp-par-b"); await p.waitForSelector(".ph-grand img", { timeout: 5000 }).catch(() => { });
    ok(await p.$(".ph-grand"), "vitrine" + suf + " : toucher « prise par … » ouvre la photo en grand"); await p.keyboard.press("Escape");
    tous.push(...err); await ctx.close(); }
  /* ===== B · « Passer › » ===== */
  { const S = monde(); S.quand("2027-01-10 10:00"); const { ctx, p, err } = await page(b, S, { quand: "2027-01-10 10:00" });
    await ouvrirConcours(p); await p.waitForTimeout(300); await p.click(".ph-ov [data-ph-cer-passer]"); await p.waitForTimeout(150);
    const o = await p.evaluate(() => ({ cer: !!document.querySelector(".ph-ov .r27.cer"), op: [...document.querySelectorAll(".ph-ov .r27-t")].map(t => +getComputedStyle(t).opacity), vu: localStorage.getItem("versus.phCerVu.m202701") }));
    ok(!o.cer && o.op.every(x => x > 0.99) && o.vu === "1", "« Passer › » : tout s'affiche tout de suite, et c'est retenu", o);
    tous.push(...err); await ctx.close(); }
  /* ===== C · égalité en tête → finale → 🥈 = le perdant de la finale ; puis ex aequo après la finale ===== */
  for (const ex of [false, true]) {
    const S = serveur(); S.quand("2027-01-09 10:00"); Object.keys(CLES).forEach((c, i) => S.post(c, { action: "photo", op: "envoyer", id: "m202701", image: IM[i] }));
    const tk = n => S.vsPhotoTok_("m202701", n, S.PROPS.VS_PHOTO_SEL), D = JSON.parse(S.PROPS.VS_PHOTO_m202701), K = "Kévin", Cl = "Clément", De = "Devlin", T = "Théo", N = "Nicolas";
    const v = { [K]: [Cl, De, T, N], [Cl]: [K, De, T, N], [De]: [K, T, Cl, N], [T]: [Cl, K, De, N], [N]: [De, Cl, K, T] };   // Kévin et Clément à égalité en tête
    D.v = {}; Object.keys(v).forEach(x => { D.v[x] = v[x].map(tk); }); D.f1 = 202701091100; D.fv = ex ? { [De]: tk(Cl), [T]: tk(K) } : { [De]: tk(Cl), [T]: tk(Cl), [N]: tk(K) }; D.ff = 202701101000;
    S.PROPS.VS_PHOTO_m202701 = JSON.stringify(D); S.quand("2027-01-10 12:00");
    const { ctx, p, err } = await page(b, S, { quand: "2027-01-10 12:00" });
    await p.evaluate(() => localStorage.setItem("versus.phCerVu.m202701", "1")); await ouvrirConcours(p); await p.waitForTimeout(400);
    const F = await p.evaluate(() => { const z = document.querySelector(".ph-ov .r27"); return { ban: z.querySelector(".ph-banniere").textContent, deux: (z.querySelector(".r27-2") || {}).textContent || "", haut: [...z.querySelectorAll(".r27-haut .r27-t")].map(t => t.querySelector(".r27-n").textContent + " " + t.querySelector(".r27-g").textContent + " " + t.querySelector(".r27-med").textContent), nbBas: z.querySelectorAll(".r27-bas .r27-t").length }; });
    const srv = S.vsPhotoMoisLu_(202701, 20270110).pts;
    if (!ex) ok(/Clément gagne le concours photo en finale : \+3/.test(F.ban) && /🥈 Kévin : \+1 point \(finale\)/.test(F.deux) && F.haut.join() === "Clément +3 🥇,Kévin +1 🥈" && srv["Clément"] === 3 && srv["Kévin"] === 1, "finale 2-1 : 🥇 Clément +3, 🥈 Kévin (le perdant de la finale) +1 — appli = serveur", { F, srv });
    else ok(/Ex aequo ! (Clément et Kévin|Kévin et Clément) gagnent le concours photo : \+3 points chacun/.test(F.ban) && /pas de 2e/.test(F.deux) && F.haut.every(h => / \+3 🥇$/.test(h)) && F.nbBas === 3 && srv["Clément"] === 3 && srv["Kévin"] === 3 && Object.keys(srv).length === 2, "finale 1-1 : ex aequo, +3 chacun, pas de 2e — appli = serveur", { F, srv });
    ok(!(await recouvre(p)).length, "finale" + (ex ? " ex aequo" : "") + " : rien ne se recouvre", await recouvre(p));
    await p.waitForFunction(() => [...document.querySelectorAll(".ph-ov .r27 .ph-cadre img")].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 10000 }).catch(() => { });
    await cap(p, ex ? "c11-exaequo-apres-finale" : "c10-finale-2e-perdant"); tous.push(...err); await ctx.close(); }
  /* ===== D · rien avant la date : pendant le vote, aucun résultat ni cérémonie ===== */
  { const S = serveur(); S.quand("2027-01-09 10:00"); Object.keys(CLES).forEach((c, i) => S.post(c, { action: "photo", op: "envoyer", id: "m202701", image: IM[i] }));
    const { ctx, p, err } = await page(b, S, { quand: "2027-01-09 10:00" }); await ouvrirConcours(p); await p.waitForTimeout(300);
    ok(!(await p.$(".ph-ov .r27")) && /🥇 \+3 · 🥈 \+1 au classement 🎮 des jeux de janvier/.test(await p.textContent(".ph-ov .ph-zone")), "pendant le vote : pas de résultat ni de cérémonie ; la règle dit « 🥇 +3 · 🥈 +1 »");
    tous.push(...err); await ctx.close(); }
  /* ===== E · l'aperçu admin (date simulée) et Noël 2026 inchangé ===== */
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await page(b, serveur(), { quand: "2026-12-15 10:00", sombre }); const suf = sombre ? "-sombre" : "";
    await p.evaluate(() => photoApercu2027(202701)); await p.waitForTimeout(2600); await cap(p, "c12-apercu-admin-en-cours" + suf); await p.waitForTimeout(2200);
    const A = await p.evaluate(() => ({ k: (document.querySelector(".ph-ov-apercu .av-k") || {}).textContent, haut: [...document.querySelectorAll(".ph-ov-apercu .r27-haut .r27-g")].map(x => x.textContent), vu: Object.keys(localStorage).filter(k => /phCerVu/.test(k)) }));
    ok(/Aperçu admin/.test(A.k) && A.haut.join() === "+3,+1" && !A.vu.length, "aperçu admin" + suf + " : un résultat d'exemple avec sa cérémonie (+3, +1), rien n'est gardé", A);
    await cap(p, "c13-apercu-admin" + suf);
    await p.click(".ph-ov-apercu [data-ph-ap-ex]"); await p.waitForTimeout(4800);
    ok(/Ex aequo/.test(await p.textContent(".ph-ov-apercu .ph-banniere")) && !(await recouvre(p)).length, "aperçu admin" + suf + " : l'exemple « ex aequo » (+3 chacun, pas de 2e)");
    await cap(p, "c14-apercu-admin-exaequo" + suf);
    // Noël 2026 : rien ne change (+2, pas de cérémonie)
    const N = await p.evaluate(() => { document.querySelectorAll(".ph-ov").forEach(x => x.remove()); const z = document.createElement("div"); document.body.appendChild(z);
      photoRendre(z, { id: "noel2026", avent: 13, mois: null, phase: "resultat", points: [5, 3, 2, 1], bonus: 2, bonus2: 0, dates: {}, compte: { photos: 5, votes: 5, sur: 5 },
        resultat: [{ nom: "Devlin", tok: "a", pts: 20, vote: true, gagnant: true }, { nom: "Kévin", tok: "b", pts: 10, vote: true }], gagnants: ["Devlin"], gagnant: "Devlin" });
      const t = z.textContent, r = !!z.querySelector(".r27"); z.remove(); return { t, r }; });
    ok(!N.r && /Devlin gagne le concours photo : \+2 points dans la course au roi de Noël/.test(N.t) && !/\+3|\+1 point/.test(N.t), "Noël 2026 inchangé : +2 au gagnant, pas de 2e, pas de cérémonie", N.t.slice(0, 160));
    tous.push(...err); await ctx.close(); }
  ok(!tous.length, "0 erreur JS", tous.slice(0, 5));
  await b.close();
  console.log(ko ? "\n✗ " + ko + " NON" : "\nTout est OUI"); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
