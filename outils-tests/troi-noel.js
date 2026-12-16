/* Test (16/12/2026, Théo : « fais la petite cérémonie du 25 au matin… les trois premiers, tout le podium… les récompenses qui s'affichent pour le premier »)
   👑 La cérémonie du Roi de Noël 2026 (js/43-roi-noel.js).
   Vérifie : rien le 24/12 à 23 h 59 (Paris), même si le roi est déjà sur l'appareil ; à 0 h 01 le 25/12 la cérémonie s'ouvre toute seule, une seule fois (pas au rechargement) ;
   podium = les 3 premiers du serveur (2e · 1er · 3e à l'écran, points des jeux) ; le roi : « C'est toi ! », ses 3 objets nets et « 🏎️ Équiper maintenant » ;
   les autres : « Bravo X ! » et leur place, ni « C'est toi » ni bouton Équiper ; un toucher montre tout, « Passer ✕ » ferme ; animations réduites : tout d'un coup ;
   rien après le 31/12 ; aperçu admin depuis l'échéancier (👁️ Aperçu sur « 👑 Le Roi de Noël 2026 est couronné », rien n'est noté, version « C'est toi ! ») ;
   ligne « 📜 Les jeux de Noël entrent dans les archives » retirée ; aucun montant ; 390 et 360 px, clair et sombre, rien ne déborde ; 0 erreur JS.
   Fausses données uniquement ; le serveur (https://script.google.com/**) est intercepté. Heure du navigateur en UTC (Paris = UTC+1 en décembre).
   Lancer depuis la racine : python3 -m http.server 18999 &  puis  PORT=18999 node outils-tests/troi-noel.js   (CAPTURES=dossier) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "roi-noel");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-20T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** le classement final (faux) : Kévin roi, puis Clément, Devlin, Théo, Nicolas */
const ROI = [{ nom: "Kévin", pts: 38, or: 5, argent: 1, bronze: 0, quatre: 0, jeux: 9 }, { nom: "Clément", pts: 31, or: 3, argent: 4, bronze: 1, quatre: 0, jeux: 9 },
  { nom: "Devlin", pts: 24, or: 2, argent: 2, bronze: 3, quatre: 1, jeux: 8 }, { nom: "Théo", pts: 17, or: 1, argent: 2, bronze: 2, quatre: 2, jeux: 8 }, { nom: "Nicolas", pts: 9, or: 0, argent: 1, bronze: 2, quatre: 2, jeux: 5 }];
/** l'heure de Paris (aaaammjj) d'une heure UTC */
const paris = iso => { const d = new Date(Date.parse(iso) + 3600e3); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
function fauxAvent(o) {
  const j = paris(o.quand), fige = j > 20261224;
  const r = { ok: true, ouvert: true, aujourdhui: j, maintenant: Date.parse(o.quand), fige, cases: [1, 2, 3], mes: {}, classements: {}, roi: ROI, nouveaux: [], records: [], dores: [], doresFinal: fige };
  if (fige || o.gagnantsTot) r.gagnants = { roi: "Kévin", etoiles: { Kévin: 5, Clément: 3, Devlin: 2, Théo: 1 } };   // gagnantsTot : un serveur qui se tromperait (l'appli doit quand même attendre le 25)
  return r;
}
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 600))); if (!c) ko++; };
async function page(b, o) {
  const ctx = o.ctx || await b.newContext({ viewport: { width: o.l || 390, height: o.h || 844 }, hasTouch: true, isMobile: true, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" });
  const p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    const rep = o.panne && (c.action === "avent" || c.action === "aventCase") ? { ok: false, erreur: "reseau" } : c.action === "avent" && c.op === "historique" ? { ok: true, historique: { courant: null, archives: [] } } : c.action === "avent" || c.action === "aventCase" ? fauxAvent(o)
      : c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false }
      : c.action === "journal" ? { ok: true, version: 170, jauge: null, mouchard: { n: 0, types: {} }, journal: [] } : c.action === "valider" ? { ok: true, valides: {} }
      : c.action === "memoire" ? { ok: true, cles: {} } : c.action === "demarrage" ? { ok: false, erreur: "format", message: "Action inconnue." } : donnees(o.session);
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await p.addInitScript(f => { if (sessionStorage.getItem("versus.dejaLa")) return; sessionStorage.setItem("versus.dejaLa", "1");
    for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "roiNoelTest:1"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    localStorage.setItem("versus.api", "https://script.google.com/macros/s/faux/exec");
    if (f.admin) { sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.admOnglet", "echeancier"); }
    if (f.anim) localStorage.setItem("versus.anim", f.anim);
    if (f.stock) Object.keys(f.stock).forEach(k => localStorage.setItem(k, f.stock[k])); }, { admin: !!o.admin, stock: o.stock || null, anim: o.anim || "" });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 15000 });
  return { ctx, p, err };
}
const lire = p => p.evaluate(() => { const c = document.querySelector(".rn-cer"); if (!c) return null;
  return { t: c.innerText, moi: c.classList.contains("rn-moi"), tout: c.classList.contains("rn-tout"), calme: c.classList.contains("rn-calme"),
    pod: [...c.querySelectorAll(".rn-pod .rn-m")].map(m => m.querySelector(".rn-md").textContent + m.querySelector(".rn-mn").textContent + "·" + ((m.querySelector(".rn-mp") || {}).textContent || "")),
    gains: c.querySelectorAll(".av-rf-l.net .av-rf-o").length, equiper: (c.querySelector("[data-equiper]") || {}).dataset ? c.querySelector("[data-equiper]").dataset.equiper : "",
    vu: localStorage.getItem("versus.roiNoelVu"), ap: !!c.querySelector(".rn-ap"),
    deb: [...c.querySelectorAll(".rn-c *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className).slice(0, 4),
    sup: [...c.querySelectorAll(".rn-c button")].map(x => { const r = x.getBoundingClientRect(); return Math.round(r.height); }) }; });
const attendreCer = (p, ms) => p.waitForSelector(".rn-cer", { timeout: ms || 9000 }).then(() => true, () => false);
const secret = t => /€|%|million|jour d'or|Coupe|badge secret/i.test(t);

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  // 1 · 24/12 à 23 h 59 (Paris) : rien, même si le roi est déjà sur l'appareil et que le serveur le donne trop tôt
  { const { ctx, p, err } = await page(b, { quand: "2026-12-24T22:59:00Z", session: { role: "perso", nom: "Kévin" }, gagnantsTot: true, stock: { "versus.aventRoi": JSON.stringify({ roi: "Kévin", etoiles: { Kévin: 5 } }) } });
    const vu = await attendreCer(p, 6500), et = await p.evaluate(() => ({ n: aventNum(), roi: aventRoiNoel(), aVoir: roiNoelAVoir(), vu: localStorage.getItem("versus.roiNoelVu") }));
    ok(!vu && et.n === 20261224 && !et.roi && !et.aVoir && !et.vu, "24/12 à 23 h 59 (Paris) : pas de cérémonie, pas de roi, rien de noté", et);
    ok(!err.length, "1 · 0 erreur JS", err); await ctx.close(); }
  // 2 · 25/12 à 0 h 01 (Paris), Kévin = le roi : la cérémonie s'ouvre seule, « C'est toi ! », ses objets, Équiper ; une seule fois
  { const { ctx, p, err } = await page(b, { quand: "2026-12-24T23:01:00Z", session: { role: "perso", nom: "Kévin" } });
    const vu = await attendreCer(p, 9000);
    ok(vu, "25/12 à 0 h 01 (Paris) : la cérémonie s'ouvre toute seule à l'ouverture de l'appli");
    await p.waitForTimeout(400); const d0 = await lire(p);
    const op0 = await p.evaluate(() => [".rn-t", ".rn-nom", ".rn-m", ".rn-fin"].map(s => +getComputedStyle(document.querySelector(".rn-cer " + s)).opacity));
    ok(d0 && !d0.tout && /Le Roi de Noël 2026 est/i.test(d0.t) && op0[1] === 0 && op0[2] === 0 && op0[3] === 0, "au début : « Le Roi de Noël 2026 est… » ; le nom, le podium et la fin viennent ensuite", { tout: d0 && d0.tout, op0 });
    await p.waitForTimeout(6000); const d = await lire(p);
    ok(d && d.tout && d.moi && /C'est toi/i.test(d.t) && /Kévin/.test(d.t) && d.gains === 3 && d.equiper === "livree.roinoel", "après ≈ 6 s : tout est là ; le roi lit « C'est toi ! », ses 3 objets nets et « 🏎️ Équiper maintenant »", d);
    ok(d && d.pod.join("|") === "🥈Clément·31 pts|🥇Kévin·38 pts|🥉Devlin·24 pts", "podium : les 3 premiers du serveur (2e · 1er · 3e), avec leurs points", d && d.pod);
    ok(d && d.vu === "2026" && !secret(d.t) && !d.deb.length, "noté « vu » (versus.roiNoelVu, synchronisé) ; aucun montant ni secret ; rien ne déborde à 390 px", d && { vu: d.vu, deb: d.deb });
    ok(d && d.sup.every(h => h >= 40), "boutons assez grands (≥ 40 px)", d && d.sup);
    await p.screenshot({ path: path.join(DOSSIER, "roi-toi-clair.png") });
    await p.click('.rn-cer [data-equiper]'); await p.waitForTimeout(900);
    const eq = await p.evaluate(() => ({ cer: !!document.querySelector(".rn-cer"), vue: vueActive(), slot: typeof ECU_SLOT !== "undefined" ? ECU_SLOT : "" }));
    ok(!eq.cer && eq.vue === "trophees" && eq.slot === "livree", "« Équiper maintenant » : la cérémonie se ferme, l'écurie s'ouvre sur la livrée", eq);
    await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api");
    const re = await attendreCer(p, 6500);
    ok(!re, "rechargement : la cérémonie ne revient pas");
    ok(!err.length, "2 · 0 erreur JS", err); await ctx.close(); }
  // 3 · 25/12 à 11 h, Théo (4e) puis Clément (2e) : « Bravo Kévin ! » et sa place ; ni « C'est toi », ni Équiper ; clair et sombre, 390 et 360 px
  for (const [nom, sombre, l] of [["Théo", false, 390], ["Théo", true, 390], ["Clément", false, 390], ["Théo", true, 360]]) {
    const tag = " (" + nom + ", " + (sombre ? "sombre" : "clair") + ", " + l + " px)";
    const { ctx, p, err } = await page(b, { quand: "2026-12-25T10:00:00Z", session: { role: "perso", nom }, sombre, l, h: l === 360 ? 740 : 844 });
    const vu = await attendreCer(p, 9000);
    if (nom === "Théo" && !sombre) { await p.waitForTimeout(2700); await p.screenshot({ path: path.join(DOSSIER, "autre-pendant-couronne-clair.png") }); await p.waitForTimeout(800); await p.screenshot({ path: path.join(DOSSIER, "autre-pendant-podium-clair.png") }); }
    await p.locator(".rn-cer").click({ position: { x: 20, y: 300 } }).catch(() => {}); await p.waitForTimeout(300);   // un toucher : tout d'un coup
    const d = await lire(p);
    const place = nom === "Théo" ? /Toi : 4e sur 5 · 17 pts/ : /Toi : 🥈 2e, sur le podium !/;
    ok(vu && d && d.tout && !d.moi && /Bravo Kévin/i.test(d.t) && place.test(d.t) && !/C'est toi/i.test(d.t) && !d.equiper && d.gains === 0, "un autre pilote : « Bravo Kévin ! » et sa place, ni « C'est toi », ni objets, ni Équiper ; un toucher montre tout" + tag, d);
    ok(d && d.pod.length === 3 && !secret(d.t) && !d.deb.length, "podium de 3, aucun montant ni secret, rien ne déborde" + tag, d && { pod: d.pod, deb: d.deb });
    await p.screenshot({ path: path.join(DOSSIER, "autre-" + nom.normalize("NFD").replace(/[^\w]/g, "").toLowerCase() + "-" + (sombre ? "sombre" : "clair") + "-" + l + ".png") });
    if (nom === "Clément") { await p.click('.rn-cer [data-rn="ok"]'); await p.waitForTimeout(300); ok(!(await p.$(".rn-cer")), "« Bravo ! » ferme" + tag); }
    else if (sombre && l === 390) { await p.click('.rn-cer [data-rn="x"]'); await p.waitForTimeout(300); ok(!(await p.$(".rn-cer")) && await p.evaluate(() => !document.documentElement.classList.contains("fige")), "« Passer ✕ » ferme (et la page défile de nouveau)" + tag); }
    ok(!err.length, "3 · 0 erreur JS" + tag, err); await ctx.close();
  }
  // 3 bis · le roi en sombre (capture)
  for (const l of [390, 360]) { const { ctx, p, err } = await page(b, { quand: "2026-12-25T10:00:00Z", session: { role: "perso", nom: "Kévin" }, sombre: true, l, h: l === 360 ? 740 : 844 });
    await attendreCer(p, 9000); await p.locator(".rn-cer").click({ position: { x: 20, y: 300 } }).catch(() => {}); await p.waitForTimeout(400);
    const d = await lire(p); ok(d && d.moi && d.gains === 3 && !d.deb.length, "le roi, sombre, " + l + " px : ses 3 objets, rien ne déborde", d && d.deb);
    await p.screenshot({ path: path.join(DOSSIER, "roi-toi-sombre" + (l === 360 ? "-360" : "") + ".png") }); ok(!err.length, "3 bis · 0 erreur JS (roi, sombre, " + l + " px)", err); await ctx.close(); }
  // 4 · animations réduites (système) et réglage « Aucune » : tout s'affiche d'un coup
  for (const [reduit, anim] of [[true, ""], [false, "aucune"]]) {
    const { ctx, p, err } = await page(b, { quand: "2026-12-25T10:00:00Z", session: { role: "perso", nom: "Kévin" }, reduit, anim });
    await attendreCer(p, 9000); await p.waitForTimeout(150); const d = await lire(p);
    const op = await p.evaluate(() => [".rn-nom", ".rn-pod", ".rn-fin"].map(s => getComputedStyle(document.querySelector(".rn-cer " + s)).opacity));
    ok(d && d.calme && d.tout && op.every(x => x === "1") && /C'est toi/i.test(d.t), (reduit ? "animations réduites" : "réglage « Aucune »") + " : tout s'affiche d'un coup, sans mouvement", { op, d: d && d.calme });
    ok(!err.length, "4 · 0 erreur JS", err); await ctx.close();
  }
  // 5 · le 1/1/2027, jamais vue : plus de cérémonie
  { const { ctx, p, err } = await page(b, { quand: "2027-01-01T10:00:00Z", session: { role: "perso", nom: "Théo" }, stock: { "versus.aventRoi": JSON.stringify({ roi: "Kévin", etoiles: { Kévin: 5 } }) } });
    const vu = await attendreCer(p, 6000); ok(!vu, "1/1/2027 : plus de cérémonie, même jamais vue"); ok(!err.length, "5 · 0 erreur JS", err); await ctx.close(); }
  // 6 · admin, 16/12 : l'échéancier, la ligne du roi a 👁️ Aperçu ; plus de ligne « archives » ; l'aperçu ne note rien ; version « C'est toi ! »
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)";
    const { ctx, p, err } = await page(b, { quand: "2026-12-16T10:00:00Z", session: { role: "admin" }, admin: true, sombre });
    await p.waitForTimeout(900); await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov").forEach(x => x.remove()));
    await p.evaluate(() => { try { ouvrirReglages("regl-adm"); } catch (e) { document.getElementById("btn-reglages").click(); } }); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = document.querySelector('[data-adm-onglet="echeancier"]'); if (b) b.click(); });
    await p.waitForFunction(() => document.querySelector("#ech-zone .ech-liste"), null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(500);
    const e = await p.evaluate(() => { const z = document.getElementById("ech-zone"), t = z ? z.innerText : "", L = [...document.querySelectorAll("#ech-zone li.ech-l")].find(li => /Le Roi de Noël 2026 est couronné/.test(li.innerText));
      return { roi: !!L, ap: !!(L && L.querySelector('[data-ech-voir="data-baroinoel"]')), archives: /entrent dans les archives/.test(document.getElementById("regl-adm").innerHTML) }; });
    ok(e.roi && e.ap && !e.archives, "échéancier : « 👑 Le Roi de Noël 2026 est couronné » a 👁️ Aperçu ; la ligne « 📜 … archives » a disparu" + tag, e);
    await p.evaluate(() => { const L = [...document.querySelectorAll("#ech-zone li.ech-l")].find(li => /Le Roi de Noël 2026 est couronné/.test(li.innerText)); L.querySelector('[data-ech-voir="data-baroinoel"]').click(); });
    const vu = await attendreCer(p, 4000); await p.waitForTimeout(6200); const d = await lire(p);
    ok(vu && d && d.ap && !d.moi && d.pod.length === 3 && /Bravo/.test(d.t) && !d.vu, "👁️ Aperçu : la cérémonie avec un roi et un podium inventés, « Aperçu admin », rien de noté" + tag, d);
    await p.screenshot({ path: path.join(DOSSIER, "apercu-admin-autre-" + (sombre ? "sombre" : "clair") + ".png") });
    await p.click('.rn-cer [data-rn="autre"]'); await attendreCer(p, 3000); await p.locator(".rn-cer").click({ position: { x: 20, y: 300 } }).catch(() => {}); await p.waitForTimeout(400);
    const d2 = await lire(p);
    ok(d2 && d2.ap && d2.moi && /C'est toi/i.test(d2.t) && d2.gains === 3 && !d2.vu, "aperçu « C'est toi ! » : tes objets, rien de noté" + tag, d2);
    await p.screenshot({ path: path.join(DOSSIER, "apercu-admin-toi-" + (sombre ? "sombre" : "clair") + ".png") });
    ok(!err.length, "6 · 0 erreur JS" + tag, err); await ctx.close();
  }
  // relecture du 16/12 (M1) : roi déjà sur le téléphone, cérémonie pas vue, l'Avent en panne le 26/12 → les autres fenêtres ne restent pas bloquées
  { const { ctx, p, err } = await page(b, { quand: "2026-12-26T09:00:00Z", session: { role: "perso", nom: "Clément" }, panne: true, stock: { "versus.aventRoi": JSON.stringify({ roi: "Kévin", etoiles: { Kévin: 5 } }) } });
    const t0 = Date.now(), vu = await p.waitForSelector(".ann-ov, .tuto, .revel, .regles", { timeout: 22000 }).then(() => true, () => false);
    ok(vu && !(await p.$(".rn-cer")) && !err.length, "26/12, Avent en panne, roi déjà en mémoire : pas de cérémonie, et l'annonce (ou la fenêtre suivante) s'ouvre quand même en moins de 22 s (" + Math.round((Date.now() - t0) / 1000) + " s)", err); await ctx.close(); }
  await b.close();
  console.log(ko ? "\n" + ko + " NON" : "\nTout est OUI"); console.log("Captures : " + DOSSIER);
  process.exit(ko ? 1 : 0);
})();
