/* Test (10/12/2026) · 📸 le concours photo DU MOIS de 2027 (Théo, 10/12/2026 : janvier → novembre, ouvert le 8 avec le petit jeu) et la carte postale du mois.
   Appli : js/photo.js (photoCarte2027, photoOuvrir2027, htmlBandeauCartePostale), js/18-jeux.js (🎮 Jouer), js/20-saison-jeux.js (📸 +2), js/4-grandprix.js (bandeau).
   Serveur : le VRAI moteur (app_scripts/versus/Photo.js + JeuxSaison.js), chargé ici dans un faux Apps Script ; les appels https://script.google.com/** de l'appli
   lui sont envoyés. Fausses données et images DESSINÉES (jamais une vraie photo de personne).
   Vérifie : 7/1 rien (carte verrouillée, pas de thème) ; 8/1 envoi possible (vraie prise de vue sur la carte 3D) ; 15/1 toujours les photos ; 16/1 le vote ;
   vote tout de suite quand les 5 photos sont là ; résultat quand tous ont voté ; 🥇 +3 · 🥈 +1 au bon endroit (14/12/2026) (classement 🎮 des jeux du mois : appli = serveur) ;
   carte postale tout en bas de 🏁 Bourse › Course, petite, et qui s'ouvre en grand ; décembre 2027 sans concours ; 0 erreur JS ; 390 px clair et sombre, rien ne déborde.
   Lancer depuis la racine : python3 -m http.server 8902 &  puis  PORT=8902 SRV=<dossier versus du serveur> node outils-tests/tphoto-mois.js  (CAPTURES=dossier) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const pw = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8902, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SRV || "/home/user/app_scripts/versus";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "photo-mois");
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
const deborde = p => p.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll(".ph-jxf *, .ph-ov *, .ph-cpb-z *, .ph-cpb-ov *, .jxs-photo *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1); }).map(e => e.className || e.tagName).slice(0, 5); });
const cap = async (p, nom) => { await p.evaluate(() => document.querySelectorAll(".tuto, .nv-bulle, .nvs, .ba, .bulle-portrait").forEach(x => x.remove())); await p.screenshot({ path: path.join(DOSSIER, nom + ".png") }); };   // sans les bulles et le « Ce mois-ci » qui n'ont rien à voir
const carteTxt = p => p.evaluate(() => { const s = document.querySelector(".ph-jxf"); return s ? s.textContent : ""; });
async function ouvrirConcours(p) { await p.evaluate(() => { document.querySelectorAll(".ph-ov").forEach(x => x.remove()); photoOuvrir2027(); }); await p.waitForSelector(".ph-ov .ph-zone :is(.ph-t, .ph-banniere)", { timeout: 15000 }).catch(() => { }); await p.waitForTimeout(700); }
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

(async () => {
  if (!fs.existsSync(path.join(SRV, "Photo.js")) || !/vsPhotoMoisLu_/.test(fs.readFileSync(path.join(SRV, "Photo.js"), "utf8"))) { console.log("NON serveur introuvable ou trop ancien (SRV=" + SRV + ") : il faut Photo.js avec vsPhotoMoisLu_ (V185)"); process.exit(1); }
  const b = await pw.chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const IM = await dessins(b);
  const tous = [];
  /* ===== A · 7 janvier : rien (carte verrouillée, pas de thème) ===== */
  { const S = serveur(); S.quand("2027-01-07 10:00");
    const { ctx, p, err, posts } = await page(b, S, { quand: "2027-01-07 10:00" });
    const t = await carteTxt(p);
    ok(/Le concours photo du mois/.test(t) && /Le concours de janvier/.test(t) && /🔒 ouvre le 8/.test(t) && !/Participer|Ouvrir/.test(t), "7/01 : 🎮 Jouer montre « 📸 Le concours photo de janvier » verrouillé (🔒 ouvre le 8), sans bouton", t.slice(0, 200));
    ok(!/Deux soleils/.test(await p.content()) && !posts.some(c => c.action === "photo"), "7/01 : aucun thème dans la page, rien demandé au concours");
    ok(S.post("k", { action: "photo" }).photo.theme === null, "7/01 : le serveur n'envoie pas encore le thème");
    await p.evaluate(() => { const s = document.querySelector(".ph-jxf"); if (s) s.scrollIntoView({ block: "center" }); }); await cap(p, "01-avant-7janv");
    ok(!(await deborde(p)).length, "7/01 : rien ne déborde à 390 px"); tous.push(...err); await ctx.close(); }
  /* ===== B · 8 → 16 janvier : envoi, attente, vote sans la 5e photo ===== */
  for (const sombre of [false, true]) {
    const S = serveur(), suf = sombre ? "-sombre" : ""; S.quand("2027-01-08 10:00");
    const { ctx, p, err, posts } = await page(b, S, { quand: "2027-01-08 10:00", sombre });
    await p.waitForTimeout(800); await p.evaluate(() => jxMajJouer()); await p.waitForTimeout(400);
    const t = await carteTxt(p);
    ok(/Deux soleils sur le sable/.test(t) && /Participer/.test(t), "8/01" + suf + " : la carte est ouverte, avec le thème et « 📸 Participer »", t.slice(0, 220));
    await p.evaluate(() => document.querySelector(".ph-jxf").scrollIntoView({ block: "center" })); await cap(p, "02-carte-8janv" + suf);
    await p.click(".ph-jxf [data-ph-mois]"); await p.waitForSelector(".ph-ov [data-ph-carte]", { timeout: 15000 });
    const z = await p.textContent(".ph-ov .ph-zone");
    ok(/Le thème du mois/.test(z) && /Personne n'a encore pris sa photo \(0 sur 5\)/.test(z) && /au plus tard le 16 janvier/.test(z) && /🥇 \+3 · 🥈 \+1 au classement 🎮 des jeux de janvier/.test(z) && !/case|roi de Noël/.test(z), "8/01" + suf + " : la fenêtre du concours : thème, « 0 photo sur 5 », vote au plus tard le 16, 🥇 +3 · 🥈 +1 au classement 🎮 des jeux de janvier (rien sur Noël)", z.slice(0, 300));
    await cap(p, "03-fenetre-8janv" + suf);
    // la vraie prise de vue : carte 3D en plein écran, « 📸 Prendre la photo », « ✓ Envoyer »
    await p.click(".ph-ov [data-ph-carte]");
    const pret = await p.waitForSelector(".gp-plein.ph-pp .ph-barre [data-ph-prendre]", { timeout: 25000 }).then(() => true).catch(() => false);
    ok(pret, "8/01" + suf + " : « 📸 Prendre ma photo » ouvre la carte 3D du mois en plein écran");
    if (pret) { await p.waitForTimeout(1200); await p.click("[data-ph-prendre]"); await p.waitForSelector(".ph-apercu [data-ph-envoyer]", { timeout: 8000 }); if (!sombre) await cap(p, "04-ta-photo");
      await p.click("[data-ph-envoyer]"); await p.waitForSelector(".ph-ov .ph-mienne", { timeout: 15000 }).catch(() => { }); await p.waitForTimeout(1500); }
    else await p.evaluate(async u => { const r = await posterAdmin({ action: "photo", op: "envoyer", id: "m202701", image: u }); PHOTO = r.photo; photoOuvrir2027(); }, IM[1]);   // filet si la 3D ne démarre pas ici
    const env = posts.find(c => c.action === "photo" && c.op === "envoyer");
    ok(env && env.id === "m202701" && /^data:image\/jpeg/.test(env.image) && env.image.length < 160000, "8/01" + suf + " : la photo part au serveur (JPEG, sous la limite)", env && env.image.length);
    const vk = S.post("k", { action: "photo" }).photo; ok(vk.moi && vk.compte.photos === 1, "8/01" + suf + " : le serveur a gardé la photo de Kévin", vk.compte);
    ok(await p.isVisible(".ph-ov .ph-mienne") && /1 sur 5 a pris sa photo/.test(await p.textContent(".ph-ov .ph-zone")), "8/01" + suf + " : retour dans la fenêtre du concours : « ✓ Ta photo est envoyée », « 1 photo sur 5 »");
    await p.waitForTimeout(800); await cap(p, "05-envoyee" + suf);
    // les autres envoient (sauf Nicolas)
    ["c", "d", "t"].forEach((c, i) => S.post(c, { action: "photo", op: "envoyer", id: "m202701", image: IM[i + 2] }));
    S.quand("2027-01-15 21:00"); await p.clock.setFixedTime(new Date("2027-01-15T21:00:00+01:00")); await ouvrirConcours(p);
    const z15 = await p.textContent(".ph-ov .ph-zone");
    ok(/4 sur 5 ont pris leur photo/.test(z15) && !(await p.$(".ph-ov .ph-grille")), "15/01" + suf + " : « 4 photos sur 5 », toujours la phase photos, aucune photo des autres", z15.slice(0, 160));
    ok(!posts.some(c => c.op === "image" && c.tok !== vk.moi.tok), "15/01" + suf + " : l'appli n'a jamais demandé la photo d'un autre");
    await cap(p, "06-attente-15janv" + suf);
    S.quand("2027-01-16 09:00"); await p.clock.setFixedTime(new Date("2027-01-16T09:00:00+01:00")); await ouvrirConcours(p);
    const z16 = await p.textContent(".ph-ov .ph-zone");
    ok(/Le vote est ouvert \(4 photos sur 5\)/.test(z16) && (await p.$$(".ph-ov .ph-it")).length === 4, "16/01" + suf + " : le vote s'ouvre sans la photo de Nicolas (4 photos)", z16.slice(0, 120));
    { const tv = await p.$eval(".ph-ov", z => { const c = z.cloneNode(true); c.querySelectorAll(".ph-manque").forEach(x => x.remove()); return c.textContent; }), man = await p.$$eval(".ph-ov .ph-manque", l => l.map(x => x.textContent).join(" | "));
      ok(!tv.match(/Clément|Devlin|Nicolas/) && /Pas encore voté : /.test(man), "16/01" + suf + " : vote anonyme (aucun nom d'auteur), seulement « ⏳ Pas encore voté : … » (14/12, Théo)", man); }
    ok(!(await deborde(p)).length, "8-16/01" + suf + " : rien ne déborde à 390 px", await deborde(p));
    tous.push(...err); await ctx.close(); }
  /* ===== C · les 5 photos dès le 9 : vote tout de suite ; résultat quand tous ont voté ; +2 ; carte postale ===== */
  for (const sombre of [false, true]) {
    const S = serveur(), suf = sombre ? "-sombre" : ""; S.quand("2027-01-09 10:00");
    Object.keys(CLES).forEach((c, i) => S.post(c, { action: "photo", op: "envoyer", id: "m202701", image: IM[i] }));
    const { ctx, p, err } = await page(b, S, { quand: "2027-01-09 10:00", sombre });
    await ouvrirConcours(p);
    const z = await p.textContent(".ph-ov .ph-zone");
    ok(/Les 5 photos sont là : à toi de voter/.test(z) && (await p.$$(".ph-ov .ph-it")).length === 5 && (await p.$$(".ph-ov .ph-it.mienne[disabled]")).length === 1, "9/01" + suf + " : les 5 photos sont là : le vote s'ouvre tout de suite (sa photo grisée : on ne vote pas pour soi)", z.slice(0, 120));
    await p.waitForFunction(() => [...document.querySelectorAll(".ph-ov .ph-it img")].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 10000 }).catch(() => { });
    await cap(p, "07-vote-9janv" + suf);
    // Kévin classe Clément 1er (jeton de Clément), puis les autres
    const tk = n => S.vsPhotoTok_("m202701", n, S.PROPS.VS_PHOTO_SEL), ordre = ["Clément", "Devlin", "Théo", "Nicolas"];
    for (const n of ordre) await p.click('.ph-ov [data-ph-classer="' + tk(n) + '"]');
    await cap(p, "08-vote-classe" + suf);
    await p.click(".ph-ov [data-ph-voter]"); await p.waitForTimeout(800);
    ok(/1 sur 5 a voté/.test(await p.textContent(".ph-ov .ph-zone")) && /tu as voté/.test(await p.textContent(".ph-ov .ph-zone")), "9/01" + suf + " : vote de Kévin enregistré : « 1 vote sur 5 · ✓ tu as voté », pas de résultat");
    ok(JSON.stringify(S.PROPS.VS_PHOTO_m202701 && JSON.parse(S.PROPS.VS_PHOTO_m202701).v["Kévin"]) === JSON.stringify(ordre.map(tk)), "le serveur a reçu le classement de Kévin, dans l'ordre touché");
    const autres = { c: ["Kévin", "Devlin", "Théo", "Nicolas"], d: ["Clément", "Kévin", "Théo", "Nicolas"], t: ["Clément", "Kévin", "Devlin", "Nicolas"] };
    Object.keys(autres).forEach(c => S.post(c, { action: "photo", op: "voter", id: "m202701", ordre: autres[c].map(tk) }));
    await ouvrirConcours(p); ok(/4 sur 5 ont voté/.test(await p.textContent(".ph-ov .ph-zone")), "9/01" + suf + " : 4 votes sur 5 : toujours pas de résultat");
    S.post("n", { action: "photo", op: "voter", id: "m202701", ordre: ["Clément", "Kévin", "Devlin", "Théo"].map(tk) });
    await ouvrirConcours(p);
    const zr = await p.textContent(".ph-ov .ph-zone");
    ok(/Clément gagne le concours photo : \+3 points au classement 🎮 des jeux de janvier/.test(zr) && /🥈 Kévin : \+1 point/.test(zr) && /La carte postale · prise par Clément/.test(zr), "9/01" + suf + " : le 5e vote dévoile le résultat : « 🏆 Clément gagne… +3 points au classement 🎮 des jeux de janvier », « 🥈 Kévin : +1 point », la carte postale en bas (14/12/2026)", zr.slice(0, 200));
    await p.waitForFunction(() => [...document.querySelectorAll(".ph-ov .r27 img")].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 10000 }).catch(() => { });
    await cap(p, "09-resultat" + suf);
    // +2 : appli = serveur (🎮 Jeux › 🏆 Classement, mois de janvier)
    await p.evaluate(() => { document.querySelectorAll(".ph-ov").forEach(x => x.remove()); JXS.t = 0; JXS.r = null; jxChoisirOnglet("classement"); rendreTrophees(); }); await p.waitForTimeout(2500);   // le classement des jeux se relit (2 min de cache dans l'appli comme au serveur)
    const J = S.jeux(), M = J.mois[0];
    ok(M.photo && M.photo.pts["Clément"] === 3 && M.photo.pts["Kévin"] === 1 && !M.photo.prov && M.total["Clément"] === 3 && M.total["Kévin"] === 1, "serveur : 🥇 +3 à Clément et 🥈 +1 à Kévin au classement 🎮 des jeux de janvier", M.photo);
    // 16/12/2026 : l'onglet 🏆 Classement des jeux a été refait le 15/12 (js/37-classement-jeux.js, « variante C » validée par Théo) : l'ancien bloc .jxs / .jxs-photo n'est plus affiché.
    // La saison : une ligne par pilote (.jxc-nm, .jxc-v) ; un mois : le tableau par jeu (js/39-par-jeu.js) avec la colonne 📸 (« +3 », « +1 »)
    const ptsC = J.classement.find(x => x.nom === "Clément").pts;
    const cl = await p.evaluate(() => { JXC.p27 = "saison"; rendreTrophees(); const li = [...document.querySelectorAll(".jxc li")].find(l => /Clément/.test((l.querySelector(".jxc-nm") || {}).textContent || ""));
      return li ? (li.querySelector(".jxc-v") || {}).textContent || "" : ""; });
    ok(new RegExp("^" + ptsC + "\\s*pts?$").test(cl.trim()), "appli = serveur : Clément a " + ptsC + " pts au classement des jeux", cl);
    await p.evaluate(() => { JXC.p27 = "202701"; rendreTrophees(); }); await p.waitForTimeout(600);
    const tab = await p.evaluate(() => { const t = document.querySelector(".pjx-t"); if (!t) return null; t.scrollIntoView({ block: "center" });
      const ip = [...t.querySelectorAll("thead th")].findIndex(h => /^photo\|/.test((h.querySelector("[data-pjx]") || { dataset: {} }).dataset.pjx || ""));
      const l = {}; t.querySelectorAll("tbody tr").forEach(tr => { const td = tr.querySelectorAll("td"); l[td[0].textContent.replace(/^\S+\s/, "").trim()] = ip >= 0 ? td[ip].textContent : ""; }); return l; });
    ok(tab && tab["Clément"] === "+3" && tab["Kévin"] === "+1", "appli : 📸 « +3 » pour Clément et « +1 » pour Kévin dans le tableau du mois de janvier", tab);
    await cap(p, "10-plus-deux" + suf);
    ok(!(await deborde(p)).length, "classement" + suf + " : rien ne déborde", await deborde(p));
    // la carte postale : un petit bandeau TOUT EN BAS de 🏁 Bourse › Course
    S.quand("2027-02-03 10:00"); await p.clock.setFixedTime(new Date("2027-02-03T10:00:00+01:00"));
    await p.evaluate(() => { PHOTO_CP = null; PH_CPB.t = 0; jxChoisir("bourse"); ETAT.podium = "gp"; GP_ETAPE = null; garder(); rendreTrophees(); }); await p.waitForSelector(".ph-cpb", { timeout: 15000 }).catch(() => { });
    const B = await p.evaluate(() => { const z = document.querySelector(".ph-cpb"); if (!z) return null; const r = z.getBoundingClientRect(), sc = document.querySelector("#v-trophees .s-corps"), apres = [...sc.querySelectorAll("*")].filter(e => z.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING && !z.contains(e) && e.getBoundingClientRect().height > 0);
      const liste = document.querySelector(".gp-liste, .gp-rideau, .rid"), piste = document.querySelector("#gp-piste");
      return { txt: z.textContent, h: r.height, apres: apres.map(e => e.className || e.tagName), sousListe: !liste || liste.getBoundingClientRect().bottom <= r.top, sousPiste: !!piste && piste.getBoundingClientRect().bottom <= r.top, img: !!z.querySelector("img") }; });
    ok(B && /Carte postale de janvier/.test(B.txt) && /Clément/.test(B.txt), "3/02" + suf + " : le bandeau « 📸 Carte postale de janvier » (photo gagnante · Clément)", B);
    ok(B && B.h <= 70 && !B.img, "le bandeau est petit (≤ 70 px de haut, pas de photo dans la page)", B && B.h);
    ok(B && B.sousListe && B.sousPiste && !B.apres.length, "le bandeau est tout en bas de la page Course, sous le classement et la carte", B && B.apres);
    await p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .bulle-portrait, .ba, .nvs, .nv-bulle").forEach(x => x.remove()); scrollTo(0, document.documentElement.scrollHeight); }); await p.waitForTimeout(400); await cap(p, "11-carte-postale-fermee" + suf);
    await p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .bulle-portrait, .ba, .nvs, .nv-bulle").forEach(x => x.remove()); scrollTo(0, document.documentElement.scrollHeight); }); await p.waitForTimeout(300);
    const T = await p.evaluate(() => { const z = document.querySelector(".ph-cpb").getBoundingClientRect(), t = document.querySelector(".tabbar"), r = t && getComputedStyle(t).display !== "none" ? t.getBoundingClientRect() : null; return { bas: z.bottom, tab: r ? r.top : innerHeight }; });
    ok(T.bas <= T.tab + 1, "tout en bas de la page, le bandeau reste au-dessus de la barre d'onglets (on peut le toucher)", T);
    await p.click(".ph-cpb"); await p.waitForSelector(".ph-cpb-ov img[src]", { timeout: 10000 }).catch(() => { }); await p.waitForTimeout(600);
    const O = await p.evaluate(() => { const o = document.querySelector(".ph-cpb-ov"), i = o && o.querySelector("img"); return o ? { txt: o.textContent, nat: i ? i.naturalWidth : 0, w: i ? i.getBoundingClientRect().width : 0 } : null; });
    ok(O && O.nat > 0 && O.w >= 300 && /Carte postale de janvier 2027/.test(O.txt) && /Deux soleils sur le sable/.test(O.txt) && /Clément/.test(O.txt), "toucher le bandeau ouvre la photo gagnante en grand (thème, auteur)", O);
    ok(!(await deborde(p)).length, "carte postale" + suf + " : rien ne déborde", await deborde(p));
    await cap(p, "12-carte-postale-ouverte" + suf);
    await p.keyboard.press("Escape"); ok(!(await p.$(".ph-cpb-ov")), "Échap referme la carte postale");
    tous.push(...err); await ctx.close(); }
  /* ===== D · décembre 2027 : pas de concours ===== */
  { const S = serveur(); S.quand("2027-12-10 10:00");
    const { ctx, p, err } = await page(b, S, { quand: "2027-12-10 10:00" });
    ok(!(await p.$(".ph-jxf")) && !(await p.evaluate(() => photoCarte2027(202712, 20271210))), "décembre 2027 : pas de carte « concours photo » dans 🎮 Jouer");
    const s = S.post("k", { action: "photo" }).photo; ok(!s || s.id === "m202711", "décembre 2027 : le serveur n'a aucun concours (au plus le résultat de novembre)", s && s.id);
    ok(S.jeux().mois[11].photo === null, "décembre 2027 : rien au classement des jeux");
    tous.push(...err); await ctx.close(); }
  /* ===== E · l'échéancier de l'admin : le 📸 du 8, janvier → novembre ===== */
  { const { ctx, p, err } = await page(b, serveur(), { quand: "2026-12-11 10:00", mode: "bourse" });
    await p.addScriptTag({ url: "/js/admin-echeancier.js" }).catch(() => { });
    const L = await p.evaluate(() => typeof echEvenements === "function" ? echEvenements().filter(x => x.sujet === "photo27").map(x => x.d) : null);
    ok(L && L.length === 11 && L.every(d => d % 100 === 8) && L[0] === 20270108 && L[10] === 20271108, "échéancier : 📸 concours photo le 8 de chaque mois, janvier → novembre 2027", L);
    ok(!(await p.evaluate(() => JSON.stringify(echEvenements()))).match(/Deux soleils|château aux mille/), "échéancier : jamais le thème");
    tous.push(...err); await ctx.close(); }
  ok(!tous.length, "0 erreur JS", tous.slice(0, 5));
  const interdits = new RegExp(["TWFydmVs", "U2VjcmV0IFdhcnM="].map(x => Buffer.from(x, "base64").toString()).join("|"), "i");   // 10/12/2026 : les noms interdits, codés pour ne jamais être écrits dans le dépôt public
  ok(!interdits.test(fs.readFileSync(path.join(__dirname, "../js/photo.js"), "utf8")), "aucun nom interdit dans js/photo.js");
  await b.close();
  console.log(ko ? "\n✗ " + ko + " NON" : "\nTout est OUI"); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
