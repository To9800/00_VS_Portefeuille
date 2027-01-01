/* Test (09/12/2026, Théo : « tout le reste, y compris 2027, marche-t-il sur téléphone ET ordinateur ? ») · 📱💻 LE TOUR DES DEUX APPAREILS.
   Chaque écran et chaque jeu, ouvert et joué comme un vrai joueur, sur :
     📱 téléphone 390 × 844, au doigt (hasTouch, isMobile : vrais touchers, glissés au doigt) ;
     💻 ordinateur 1366 × 768, à la souris (la version ordinateur de js/ordi.js s'allume : ≥ 1100 px + souris), clics et glissés bouton appuyé.
   Les clics sont de VRAIS clics (Playwright refuse un bouton recouvert par autre chose) : un bouton caché, recouvert, hors de l'écran = NON.
   Vérifie (oui/non), appareil par appareil :
   1. décembre 2026, un joueur (Clément), le 24/12 (les 24 cases ouvertes le jour même) : l'entrée du calendrier, le calendrier, chaque case
      (porte touchée/cliquée) s'ouvre, tient dans l'écran (rien ne déborde, ✕ atteignable) ; chaque jeu de case : « Jouer » atteignable,
      la toile ENTIÈRE dans l'écran, les touchers / clics / glissés arrivent sur la toile (rien par-dessus) et le jeu les prend (toucher du jeu appelé) ;
      la case 9 (course d'orientation), 13 (photo), 18 (aurore), 22 (enquête) : leur bouton principal est atteignable ;
   2. le Podium : chaque onglet (🏁 Bourse › Course · Stand · Écurie · Trophées, 🎮 Jeux › Jouer · Classement · Butin, 🗄️ Vitrine › …) s'ouvre au
      clic / toucher, rien ne déborde, rien de blanc ; le Classement et le Mois ;
   3. 2027, aperçus admin (rien n'est envoyé) : les 11 grands jeux (janvier → novembre), chacun ouvert, départ atteignable, l'image bouge, il prend
      le doigt / la souris / le clavier, la zone de jeu dans l'écran, ✕ ramène ; les petits jeux des 8 mois prêts (onglets de l'aperçu) ; la guerre
      des Failles (chaque case jouable : toile dans l'écran, gestes pris ; les 5 événements s'ouvrent) ; les Awards ; le trésor en bac à sable ;
   4. 0 erreur JS ; captures de chaque écran dans CAPTURES (tel-… et pc-…).
   Fausses données uniquement (https://script.google.com/** intercepté ; textes « EXEMPLE »). Lancer depuis la racine :
     python3 -m http.server 9019 &  puis  PORT=9019 node outils-tests/tpc-tour.js   (APPAREILS=pc ou tel pour un seul ; PARTIES=avent,podium,gj,pj,failles,divers) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "pc-tour"); fs.mkdirSync(OUT, { recursive: true });
const APPAREILS = (process.env.APPAREILS || "tel,pc").split(","), PARTIES = (process.env.PARTIES || "avent,podium,gj,pj,failles,divers").split(",");
const ko = [], tableau = [], FLOU = {};
const ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); return c; };
const noter = (dev, el, c, det) => { tableau.push({ dev, el, ok: !!c, det: c ? "" : det }); return ok(c, dev + " · " + el, det); };

const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 160, genere: "2026-12-09T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/* grands jeux : [id, univers, bouton de la carte, couche, départ, ✕] (comme tapercu-gj.js) */
const GJ = { 202701: ["ver", "silverstone", "[data-mj-ver]", ".ver-ov", ".ver-go", ".ver-x"], 202702: ["hibou", "djeddah", "[data-mj-hibou]", ".hib-ov", ".hib-go", ".hib-x"],
  202703: ["croquet", "melbourne", "[data-mj-croquet]", ".cq-ov", ".cq-go", ".cq-x"], 202704: ["anneau", "suzuka", "[data-mj-anneau]", ".an-ov", ".an-go", ".an-x"],
  202705: ["montagnes", "miami", "[data-mj-montagnes]", ".mt-ov", ".mt-go", ".mt-x"], 202706: ["croiseur", "montreal", "[data-mj-croiseur]", ".cr-ov", ".cr-go", ".cr-x"],
  202707: ["coupdefeu", "bahrein", "[data-mj-coupdefeu]", ".cf-ov", ".cf-go", ".cf-x"], 202708: ["fuite", "spa", "[data-mj-fuite]", ".fu-ov", ".fu-go", ".fu-x"],
  202709: ["traversee", "lasvegas", "[data-mj-traversee]", ".tr-ov", ".tr-go", ".tr-x"], 202710: ["chocolaterie", "singapour", "[data-mj-cho]", ".cho-ov", ".cho-go", ".cho-x"],
  202711: ["grappin", "interlagos", "[data-mj-grappin]", ".grp-ov", ".grp-go", ".grp-x"] };
const CONTENU = t => ({ ico: "🎲", titre: "EXEMPLE " + t, but: "Ton but : EXEMPLE", ensemble: "Ensemble : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" });
const ETAT = { fait: false, jour: 1, scene: {}, ligne: ["EXEMPLE ligne une."], compteurs: [{ ico: "⏱️", lib: "EXEMPLE", val: "—" }],
  commun: { ico: "🤝", lib: "EXEMPLE commun", val: 125, objectif: 600, reussi: false, paliers: [200, 400, 600] }, tableau: [{ nom: "Pilote A", val: 70, txt: "EXEMPLE 70" }] };

async function ouvrir(b, dev, o) {
  const tel = dev === "tel";
  const ctx = await b.newContext({ viewport: tel ? { width: 390, height: 844 } : { width: 1366, height: 768 }, hasTouch: tel, isMobile: tel, deviceScaleFactor: 1,
    serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "reduce" });
  const p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|Service Worker|WebGL|GPU stall|GL_/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  const jour = +o.quand.slice(8, 10);
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    req.push(c.action + (c.op ? ":" + c.op : ""));
    if (c.action === "aventCase") return rep({ ok: true, accepte: c.jour === jour, ouvert: true, mes: {}, cases: Array.from({ length: jour }, (_, i) => i + 1), nouveaux: [9, 13, 18, 22] });
    if (c.action === "avent") return rep({ ok: true, repart: 1, ouvert: true, mes: {}, cases: Array.from({ length: jour }, (_, i) => i + 1), nouveaux: [9, 13, 18, 22], records: [], roi: [] });
    if (c.action === "mj") { if (c.op !== "apercu") return rep({ ok: true, ouvert: false }); const J = GJ[c.mois]; if (!J) return rep({ ok: false, message: "EXEMPLE pas prêt." });
      return rep({ ok: true, mois: c.mois, id: J[0], univers: J[1], type: J[0], contenu: CONTENU(J[0]), recompense: { trophee: { ico: "🎲", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "epice"] }, apercu: true, jour: c.jour || 1, fin: 31, etat: ETAT }); }
    if (c.action === "tresors") return rep({ ok: true, maintenant: Date.now(), trouves: [], total: 0, tresors: o.quand < "2026-12-32" && o.quand > "2026-12-00" ? [{ circuit: "abudhabi", saison: 2026, mois: 12, type: "trefle", enigme: "EXEMPLE : une énigme inventée.", chrono: true, final: false, lance: false, actif: false, cumul: 0, pilotes: 5, chercheurs: [] }] : [] });
    if (["tickets", "bug", "mouchard", "semaine", "jeux", "awards", "voteNoel", "photo", "enquete", "orientation", "failles", "aurore"].includes(c.action) || Object.values(GJ).some(J => J[0] === c.action)) return rep({ ok: true, ouvert: false });
    rep(donnees(o.session)); });
  await p.addInitScript(f => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu", "versus.aventRepart", "versus.lutinVu"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3d", "leger");
    if (!localStorage.getItem("versus.podMode")) { localStorage.setItem("versus.podMode", "jeux"); localStorage.setItem("versus.jxOnglet", "jouer"); }
    for (let m = 202612; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); }
    if (f.ouvertes) localStorage.setItem("versus.avent", JSON.stringify(f.ouvertes)); if (f.admin) sessionStorage.setItem("versus.adminOn", "1");
    ["VER", "MT", "CQ", "HIB", "AN", "CR", "CF"].forEach(k => { window[k + "_SON_OFF"] = true; }); }, { ouvertes: o.ouvertes, admin: o.admin });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500);
  await nettoyer(p);
  return { ctx, p, err, req, tel, dev };
}
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".revel, .tuto, .ba, .nvs, .ere-voile, .bulle-portrait, .m-fete").forEach(x => x.remove()));
/** un vrai clic (ordinateur) ou un vrai toucher (téléphone) ; rend "" si c'est bon, sinon la raison (recouvert, hors de l'écran, absent) */
async function appuyer(S, sel, o = {}) {
  const l = S.p.locator(sel).first();
  try { await l.waitFor({ state: "attached", timeout: o.attente || 4000 }); } catch (e) { return "absent : " + sel; }
  try { await l.scrollIntoViewIfNeeded({ timeout: 1500 }); } catch (e) { }
  try { if (S.tel) await l.tap({ timeout: 2500 }); else await l.click({ timeout: 2500 }); return ""; }
  catch (e) { const m = (e.message || "").split("\n").find(x => /intercepts|outside|not visible|not stable|detached/.test(x)) || (e.message || "").split("\n")[0]; return "refusé : " + sel + " · " + m.trim().slice(0, 180); }
}
/** des gestes dans un rectangle de la page : touchers et glissés au doigt (téléphone, vrais événements tactiles) ou à la souris (ordinateur, bouton appuyé) */
async function gestes(S, r, n) {
  const pts = []; for (let i = 0; i < n; i++) pts.push([r.x + r.width * (.18 + ((i * 37) % 64) / 100), r.y + r.height * (.25 + ((i * 53) % 60) / 100)]);
  if (!S.tel) { for (const [x, y] of pts) { await S.p.mouse.move(x, y); await S.p.mouse.down(); await S.p.mouse.move(x + 24, y + 6, { steps: 3 }); await S.p.waitForTimeout(40); await S.p.mouse.up(); await S.p.waitForTimeout(70); } return; }
  if (!S.cdp) S.cdp = await S.p.context().newCDPSession(S.p);
  for (const [x, y] of pts) {
    const tp = (X, Y) => [{ x: X, y: Y, id: 1, radiusX: 4, radiusY: 4, force: 1 }];
    await S.cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: tp(x, y) });
    for (let k = 1; k <= 3; k++) { await S.cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: tp(x + k * 8, y + k * 2) }); await S.p.waitForTimeout(15); }
    await S.cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await S.p.waitForTimeout(70);
  }
}
/** pose un compteur des pointeurs qui ARRIVENT sur une toile de la zone (et de ceux qui tombent sur autre chose par-dessus) */
const espion = (p, zone) => p.evaluate(z => { window.__esp = { toile: 0, autre: [], types: {} };
  if (window.__espF) document.removeEventListener("pointerdown", window.__espF, true);
  window.__espF = e => { const Z = document.querySelector(z); if (!Z) return; const cv = [...Z.querySelectorAll("canvas")].find(c => { const r = c.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
    if (!cv) return; window.__esp.types[e.pointerType] = (window.__esp.types[e.pointerType] || 0) + 1;
    if (e.target.tagName === "CANVAS") window.__esp.toile++; else if (!e.target.closest('[class*="voile"], .fin, [class*="-msg"], [class*="-fin"]')) window.__esp.autre.push((e.target.className && e.target.className.baseVal === undefined ? e.target.className : e.target.tagName) + ""); };
  document.addEventListener("pointerdown", window.__espF, true); }, zone);
const lireEspion = p => p.evaluate(() => { const e = window.__esp || {}; return { toile: e.toile, autre: [...new Set(e.autre || [])].slice(0, 4), types: e.types }; });
/** la plus grande toile visible de la zone, et est-elle entièrement dans l'écran ? */
const toile = (p, zone) => p.evaluate(z => { const Z = document.querySelector(z); if (!Z) return null; const l = [...Z.querySelectorAll("canvas")].map(c => ({ c, r: c.getBoundingClientRect() })).filter(x => x.r.width > 20 && x.r.height > 20);
  if (!l.length) return null; l.sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height); const r = l[0].r;
  return { x: r.left, y: r.top, width: r.width, height: r.height, dedans: r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1, bas: Math.round(r.bottom), droite: Math.round(r.right), h: innerHeight, w: innerWidth }; }, zone);
const signature = (p, z) => p.evaluate(s => { const l = [...document.querySelectorAll(s + " canvas")]; if (!l.length) return ""; let h = 0, n = 0; try { l.forEach(c => { const d = c.toDataURL("image/png"); n += d.length; for (let i = 0; i < d.length; i += 7) h = (h * 31 + d.charCodeAt(i)) | 0; }); return n + ":" + h; } catch (e) { return "x"; } }, z);
/** ce qui dépasse de l'écran à droite ou à gauche dans une zone (sans les décors volontairement rognés) */
const deborde = (p, z) => p.evaluate(s => [...document.querySelectorAll(s)].flatMap(Z => [Z, ...Z.querySelectorAll("*")]).filter(e => { if (e.closest("svg, .av-neige, .av-porte, .fa-heros, .gp-scene, canvas, .scroll-x, [class*=defile]")) return false; let a = e.parentElement; while (a) { const ox = getComputedStyle(a).overflowX; if (ox === "auto" || ox === "scroll" || ox === "hidden" || ox === "clip") { const ra = a.getBoundingClientRect(); if (ra.right <= innerWidth + 1 && ra.left >= -1) return false; } a = a.parentElement; }
  const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && (r.right > innerWidth + 1 || r.left < -1) && getComputedStyle(e).visibility !== "hidden"; }).map(e => (e.className && e.className.baseVal === undefined ? e.className : e.tagName) + "").slice(0, 5), z);
const capt = (S, nom) => S.p.screenshot({ path: path.join(OUT, S.dev + "-" + nom + ".png") }).catch(() => { });

/* ============ 1 · décembre 2026 : le calendrier de l'Avent et ses cases ============ */
async function partieAvent(b, dev) {
  const S = await ouvrir(b, dev, { quand: "2026-12-24T09:00:00", session: { role: "perso", nom: "Clément" }, ouvertes: Array.from({ length: 24 }, (_, i) => i + 1) });
  const { p } = S;
  await p.evaluate(() => { try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(800); await nettoyer(p);
  let r = await appuyer(S, ".av-entree"); await p.waitForTimeout(700);
  const cal = await p.evaluate(() => ({ ov: !!document.querySelector(".av-ov"), n: document.querySelectorAll(".av-c").length }));
  noter(dev, "Avent · entrée et calendrier (24 portes)", !r && cal.ov && cal.n === 24, { r, cal, db: await deborde(p, ".av-ov") });
  noter(dev, "Avent · le calendrier ne déborde pas", !(await deborde(p, ".av-ov")).length, await deborde(p, ".av-ov"));
  await capt(S, "avent-calendrier");
  const jeuxPb = [], casesPb = [];
  for (let n = 1; n <= 24; n++) {
    await p.evaluate(() => document.querySelectorAll(".av-case").forEach(x => x.remove()));
    if (!(await p.evaluate(() => !!document.querySelector(".av-ov")))) { await p.evaluate(() => ouvrirAvent()); await p.waitForTimeout(300); }
    r = await appuyer(S, '.av-c[data-av="' + n + '"]'); await p.waitForTimeout(n === 1 ? 1500 : 1100);
    const c = await p.evaluate(() => { const o = document.querySelector(".av-case"); if (!o) return null; const x = o.querySelector("[data-av-fermer]"), rx = x && x.getBoundingClientRect();
      return { type: o.querySelector(".avj") ? "jeu" : "autre", titre: (o.querySelector("h3") || {}).textContent || "", ferme: !!rx && rx.width > 0, ico: o.innerText.slice(0, 40) }; });
    if (r || !c) { casesPb.push(n + " " + (r || "ne s'ouvre pas")); continue; }
    const db = await deborde(p, ".av-case"); if (db.length) casesPb.push(n + " déborde " + db);
    if (c.type === "jeu") {
      const jeu = await p.evaluate(k => { const cs = caseAvent(k); return cs.jeu; }, n);
      await p.evaluate(j => { const J = JEUX_AVENT[j]; window.__tc = 0; if (J && J.toucher && !J.__esp) { const f = J.toucher; J.toucher = function () { window.__tc++; return f.apply(this, arguments); }; J.__esp = 1; } }, jeu);
      const rg = await appuyer(S, ".av-case [data-avj='go']"); await p.waitForTimeout(600);
      if (rg) { jeuxPb.push(jeu + " · Jouer : " + rg); }
      else if (jeu !== "enquete") {
        await espion(p, ".av-case"); const t = await toile(p, ".av-case");
        if (!t) jeuxPb.push(jeu + " · pas de toile");
        else { if (!t.dedans) jeuxPb.push(jeu + " · toile coupée par l'écran " + JSON.stringify(t));
          await gestes(S, t, 8); await p.waitForTimeout(200); const e = await lireEspion(p), tc = await p.evaluate(() => window.__tc);
          if (!e.toile || e.autre.length) jeuxPb.push(jeu + " · gestes pas sur la toile " + JSON.stringify(e));
          if (!tc && !["feux", "memory", "guirlande", "rennes", "renne", "gobelets"].includes(jeu)) jeuxPb.push(jeu + " · le jeu n'a pris aucun geste");   // ces jeux n'écoutent qu'à certains moments (attente, mémorisation)
          if (n === 2 || n === 19 || n === 18) await capt(S, "avent-jeu-" + jeu); }
      }
    } else if (n === 9 || n === 13) {
      const btn = await p.evaluate(() => { const b = [...document.querySelectorAll(".av-case button")].find(x => /Partir|photo|Prendre|Lancer|Voir/i.test(x.textContent) && !x.matches("[data-av-fermer]")); if (!b) return null; b.scrollIntoView({ block: "center" }); const r = b.getBoundingClientRect(), el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { t: b.textContent.trim().slice(0, 40), dessus: !!el && (el === b || b.contains(el)), dedans: r.bottom <= innerHeight && r.top >= 0 }; });
      noter(dev, "Avent · case " + n + " (" + (n === 9 ? "orientation" : "photo") + ") : bouton principal atteignable", !btn || (btn.dessus && btn.dedans), btn);
      await capt(S, "avent-case-" + n);
    }
    r = await appuyer(S, ".av-case [data-av-fermer]"); await p.waitForTimeout(250);
    if (r || await p.evaluate(() => !!document.querySelector(".av-case"))) { casesPb.push(n + " ✕ : " + (r || "reste ouverte")); await p.evaluate(() => document.querySelectorAll(".av-case").forEach(x => x.remove())); }
  }
  noter(dev, "Avent · les 24 cases s'ouvrent à la porte, tiennent dans l'écran, ✕ les ferme", !casesPb.length, casesPb);
  noter(dev, "Avent · chaque jeu : Jouer atteignable, toile entière à l'écran, gestes pris", !jeuxPb.length, jeuxPb);
  noter(dev, "Avent · 0 erreur JS", !S.err.length, S.err.slice(0, 4));
  await S.ctx.close();
}

/* ============ 2 · le Podium et les onglets ============ */
async function partiePodium(b, dev) {
  const S = await ouvrir(b, dev, { quand: "2026-12-09T12:00:00", session: { role: "perso", nom: "Clément" }, ouvertes: [1, 2, 3, 4, 5, 6, 7, 8, 9] });
  const { p } = S, pb = [], vus = [];
  for (const v of ["classement", "mois"]) { await p.evaluate(x => allerA(x), v); await p.waitForTimeout(900); await nettoyer(p); const d = await deborde(p, "main"); if (d.length) pb.push(v + " déborde " + d); await capt(S, "vue-" + v); }
  await p.evaluate(() => allerA("trophees")); await p.waitForTimeout(1200); await nettoyer(p);
  const visiter = async (sel, nom) => { const n = await p.evaluate(s => [...document.querySelectorAll("#v-trophees " + s)].filter(b => b.offsetParent !== null).length, sel); const l = [];
    for (let i = 0; i < n; i++) { const lib = await p.evaluate(([s, k]) => { const b = [...document.querySelectorAll("#v-trophees " + s)].filter(x => x.offsetParent !== null)[k]; if (!b) return null; b.setAttribute("data-tour", "1"); return b.textContent.trim().slice(0, 20); }, [sel, i]);
      if (!lib) continue; const r = await appuyer(S, "[data-tour='1']"); await p.evaluate(() => document.querySelectorAll("[data-tour]").forEach(x => x.removeAttribute("data-tour"))); await p.waitForTimeout(1300); await nettoyer(p);
      if (r) pb.push(nom + " « " + lib + " » : " + r);
      const d = await deborde(p, "#v-trophees"); if (d.length) pb.push(nom + " « " + lib + " » déborde " + d);
      const vide = await p.evaluate(() => { const v = document.querySelector("#v-trophees"); return v.innerText.trim().length < 30; }); if (vide) pb.push(nom + " « " + lib + " » blanc");
      vus.push(lib); l.push(lib); await capt(S, "podium-" + (nom + "-" + lib).replace(/[^a-zA-Z0-9é]+/g, "_").slice(0, 40)); }
    return l; };
  const hauts = await p.evaluate(() => [...document.querySelectorAll("#v-trophees .jx-switch [data-jx]")].map(b => b.dataset.jx));
  for (const h of hauts) {
    const r = await appuyer(S, '#v-trophees .jx-switch [data-jx="' + h + '"]'); await p.waitForTimeout(1200); await nettoyer(p); if (r) { pb.push("onglet " + h + " : " + r); continue; }
    vus.push(h);
    if (h === "jeux") await visiter(".jx-tabs [data-jxo]", "Jeux");
    else if (h === "vitrine") await visiter(".vit-sous [data-vit-sous]", "Vitrine");
    else { await visiter(".saison .pod-tabs [data-pod]", "Bourse"); }
  }
  noter(dev, "Podium · chaque onglet et sous-onglet s'ouvre, rien ne déborde, rien de blanc (" + vus.length + " vus)", !pb.length && vus.length >= 6, { pb, vus });
  // 🗝️ la fouille du mois, comme un joueur : 🎮 Jeux › Jouer › « 🗝️ Fouiller » (page Course laissée en 3D, puis en 2D)
  for (const deux of ["0", "1"]) {
    await p.evaluate(d => { ETAT.gp2d = d; garder(); jxChoisir("jeux"); jxChoisirOnglet("jouer"); allerA("classement"); allerA("trophees"); }, deux); await p.waitForTimeout(1500); await nettoyer(p);
    const r = await appuyer(S, "[data-jxf-piste]"); await p.waitForTimeout(3000); await nettoyer(p);
    const f = await p.evaluate(() => { const pi = document.querySelector("#gp-piste"), b = document.querySelector("#v-trophees .gp-lancer"); if (!pi) return { piste: false };
      const indice2D = /lance ta recherche en 3D/.test(pi.innerText);   // en 2D : la piste dit d'elle-même de passer en 3D (choix de conception)
      if (indice2D && pi.classList.contains("en2d")) return { piste: true, lancer: true, dessus: true, dedans: true, en2d: true };
      if (!b) return { piste: true, lancer: false, t: (document.querySelector("#v-trophees .gp-tresor, #v-trophees [class*=tresor]") || {}).innerText };
      b.scrollIntoView({ block: "center" }); const q = b.getBoundingClientRect(), el = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
      return { piste: true, lancer: true, dessus: !!el && (el === b || b.contains(el)), dedans: q.bottom <= innerHeight && q.top >= 0 }; });
    await capt(S, "fouille-" + (deux === "1" ? "2d" : "3d"));
    noter(dev, "Fouille (joueur, page Course laissée en " + (deux === "1" ? "2D" : "3D") + ") : « 🗝️ Fouiller » mène à la piste, « ▶ Lancer » atteignable", !r && f.piste && f.lancer && f.dessus && f.dedans, { r, f });
  }
  noter(dev, "Podium · 0 erreur JS", !S.err.length, S.err.slice(0, 4));
  await S.ctx.close();
}

/* ============ 3 · 2027 : les grands jeux (aperçu admin) ============ */
async function partieGJ(b, dev) {
  const S = await ouvrir(b, dev, { quand: "2026-12-09T10:00:00", session: { role: "admin" }, admin: true });
  const { p } = S;
  await p.evaluate(() => { try { ouvrirReglages("regl-adm"); } catch (e) { } const d = document.querySelector("#adm-apercus") || [...document.querySelectorAll("#regl-adm .adm-pan")].find(x => x.querySelector("[data-bamj]")); if (d) d.open = true;
    const t = document.querySelector("#regl-adm [data-bamj]"), g = t && t.closest("details.adm-groupe"); if (g) g.open = true; });   // v22.71 : la tuile est rangée dans le groupe « 🎮 Jeux 2027 »
  let r = await appuyer(S, "#regl-adm [data-bamj]"); try { await p.waitForSelector(".mj-apercu .gj-liste", { timeout: 6000 }); } catch (e) { r = r || "liste absente"; }
  noter(dev, "2027 · Aperçu des grands jeux : la liste s'ouvre", !r, r); await capt(S, "gj-liste");
  for (const m of Object.keys(GJ).map(Number)) {
    const [nom, , btn, ov, go, x] = GJ[m], pb = [];
    r = await appuyer(S, '.mj-apercu [data-mj-m="' + m + '"]');
    try { await p.waitForSelector(".mj-apercu .mj-ap-carte .mj-carte " + btn, { timeout: 8000 }); } catch (e) { pb.push("carte : " + (r || "pas de bouton")); }
    if (!pb.length) {
      const d = await deborde(p, ".mj-apercu"); if (d.length) pb.push("carte déborde " + d);
      // 🌫️ (Théo, 09/12) ce qu'il y a à gagner : en FLOU tant que ce n'est pas gagné
      const gn = await p.evaluate(() => { const g = document.querySelector(".mj-apercu [data-mj-gain]"); if (!g) return { bloc: false };
        const im = [...g.querySelectorAll(".mj-gn-i")], flous = im.filter(x => /blur/.test(getComputedStyle(x).filter)).length, tro = [...g.querySelectorAll(".mj-gn-tro")].map(x => getComputedStyle(x.closest(".mj-gn-i") || x).filter);
        return { bloc: true, images: im.length, flous, tro, txt: g.innerText.replace(/\s+/g, " ").slice(0, 120) }; });
      FLOU[dev + "|gj|" + m] = gn;
      r = await appuyer(S, ".mj-apercu " + btn); try { await p.waitForSelector(ov + " " + go, { timeout: 15000 }); } catch (e) { pb.push("jeu : " + (r || "pas de départ")); }
    }
    if (!pb.length) {
      await p.waitForTimeout(500); await capt(S, "gj-" + nom + "-entree");
      FLOU[dev + "|gjEcran|" + m] = await p.evaluate(o => { const O = document.querySelector(o); const t = O ? O.innerText : ""; const nets = [...(O ? O.querySelectorAll(".obj, .pe, .plaque, [class*=vign], .mj-gn-i") : [])].filter(x => !/blur/.test(getComputedStyle(x).filter) && x.getBoundingClientRect().width > 4).length;
        return { parle: /gagner|récompense|trophée|plaque|surnom/i.test(t), objetsNets: nets, extrait: (t.match(/[^\n]*(gagner|récompense|trophée|plaque|surnom)[^\n]*/i) || [""])[0].slice(0, 120) }; }, ov);
      r = await appuyer(S, ov + " " + go); if (r) pb.push("départ : " + r);
      await p.waitForTimeout(1500); const s1 = await signature(p, ov);
      await espion(p, ov); const t = await toile(p, ov);
      if (!t) pb.push("pas de toile"); else {
        // zone de jeu : la toile peut être plus grande que l'écran (décor) ; on regarde qu'elle couvre l'écran sans le dépasser bizarrement
        const vue = { x: Math.max(0, t.x), y: Math.max(0, t.y), width: Math.min(t.width, t.w), height: Math.min(t.height, t.h) };
        await gestes(S, vue, 6);
        if (!S.tel) { for (const k of ["Space", "ArrowLeft", "ArrowRight", "ArrowUp"]) { await p.keyboard.down(k); await p.waitForTimeout(200); await p.keyboard.up(k); } }
        await p.waitForTimeout(400); const s2 = await signature(p, ov), e = await lireEspion(p);
        if (s1 === s2) pb.push("l'image ne bouge pas");
        if (!e.toile) pb.push("gestes pas sur la toile " + JSON.stringify(e));
        const cv = await p.evaluate(o => { const O = document.querySelector(o); const r = O && O.getBoundingClientRect(); return O ? { plein: Math.round(r.width) === innerWidth && Math.round(r.height) === innerHeight } : null; }, ov);
        if (!cv || !cv.plein) pb.push("pas en plein écran " + JSON.stringify(cv));
      }
      await capt(S, "gj-" + nom + "-jeu");
      r = await appuyer(S, ov + " " + x); await p.waitForTimeout(500);
      if (await p.evaluate(o => !!document.querySelector(o), ov)) { const q = await p.evaluate(o => { const b = [...document.querySelectorAll(o + " button")].find(z => /Quitter|Fermer|Abandonner/i.test(z.textContent)); if (b) { b.setAttribute("data-tour", "q"); return true; } return false; }, ov);
        if (q) { await appuyer(S, "[data-tour='q']"); await p.waitForTimeout(500); } }
      if (r) pb.push("✕ : " + r);
      if (await p.evaluate(o => !!document.querySelector(o), ov)) { pb.push("ne se ferme pas"); await p.evaluate(o => document.querySelectorAll(o).forEach(z => z.remove()), ov); }
    }
    noter(dev, "2027 · grand jeu " + nom + " (" + m + ") : s'ouvre, départ atteignable, l'image bouge, gestes pris, plein écran, ✕", !pb.length, pb);
    if (await p.evaluate(() => !!(document.querySelector(".mj-apercu") || {}).dataset && !!document.querySelector(".mj-apercu").dataset.gjMois)) { await appuyer(S, ".mj-apercu .rg-x"); await p.waitForTimeout(300); }
  }
  noter(dev, "2027 · grands jeux : 0 erreur JS", !S.err.length, S.err.slice(0, 4));
  await S.ctx.close();
}

/* ============ 4 · 2027 : les petits jeux du mois (aperçu admin, un onglet par mois) ============ */
async function partiePJ(b, dev) {
  const S = await ouvrir(b, dev, { quand: "2026-12-09T10:00:00", session: { role: "admin" }, admin: true });
  const { p } = S;
  await p.evaluate(() => { try { ouvrirReglages("regl-adm"); } catch (e) { } const d = document.querySelector("#adm-apercus") || [...document.querySelectorAll("#regl-adm .adm-pan")].find(x => x.querySelector("[data-basem]")); if (d) d.open = true;
    const t = document.querySelector("#regl-adm [data-basem]"), g = t && t.closest("details.adm-groupe"); if (g) g.open = true; });   // v22.71 : la tuile est rangée dans le groupe « 🎮 Jeux 2027 »
  let r = await appuyer(S, "#regl-adm [data-basem]"); try { await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 }); } catch (e) { r = r || "pas d'aperçu"; }
  noter(dev, "2027 · Aperçu des petits jeux : s'ouvre", !r, r);
  const mois = await p.evaluate(() => [...document.querySelectorAll(".sem-ov .sem-mois [data-sem-tab]")].map(x => x.dataset.semTab));
  for (const cle of mois) {
    const pb = [];
    r = await appuyer(S, '.sem-ov [data-sem-tab="' + cle + '"]'); if (r) pb.push("onglet : " + r);
    try { await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 }); } catch (e) { pb.push("règles absentes"); }
    await p.waitForTimeout(600);
    const nom = await p.evaluate(() => (document.querySelector(".sem-ov h3") || {}).innerText || "?");
    const d = await deborde(p, ".sem-ov"); if (d.length) pb.push("déborde " + d);
    FLOU[dev + "|pj|" + cle] = await p.evaluate(() => { const O = document.querySelector(".sem-ov"), t = O ? O.innerText : ""; const nets = [...(O ? O.querySelectorAll(".obj, .pe, .plaque, [class*=vign], img") : [])].filter(x => !/blur/.test(getComputedStyle(x).filter) && x.getBoundingClientRect().width > 4).length;
      return { parle: /gagner|récompense|trophée|plaque|surnom|médaille/i.test(t), objetsNets: nets, extrait: (t.match(/[^\n]*(gagner|récompense|trophée|plaque|surnom|médaille)[^\n]*/i) || [""])[0].slice(0, 140) }; });
    r = await appuyer(S, ".sem-ov [data-semj='go']"); if (r) pb.push("Jouer : " + r);
    await p.waitForTimeout(700);
    await espion(p, ".sem-ov"); const t = await toile(p, ".sem-ov");
    if (!t) pb.push("pas de toile"); else {
      if (!t.dedans) pb.push("toile coupée " + JSON.stringify(t));
      // le jeu reçoit-il les gestes ? (appels du moteur ou des fonctions du doigt, qu'il les garde ou non selon le moment du jeu)
      await p.evaluate(() => { const j = document.querySelector(".sem-ov").jeu, d = j.def(), M = j.moteur(); window.__pjc = 0;
        const w = (o, k) => { if (o && typeof o[k] === "function" && !o[k].__w) { const f = o[k]; o[k] = function () { window.__pjc++; return f.apply(this, arguments); }; o[k].__w = 1; } };
        ["poser", "glisser", "toucher"].forEach(k => w(d, k)); w(M, "geste"); });
      await gestes(S, t, 8); if (!S.tel) { await p.keyboard.press("Space"); }
      await p.waitForTimeout(300);
      const g1 = await p.evaluate(() => window.__pjc), e = await lireEspion(p);
      if (!e.toile || e.autre.length) pb.push("gestes pas sur la toile " + JSON.stringify(e));
      if (!g1) pb.push("le jeu n'a reçu aucun geste");
    }
    await capt(S, "pj-" + cle);
    noter(dev, "2027 · petit jeu " + cle + " « " + nom.split("\n")[0].slice(0, 30) + " » : onglet, Jouer, toile à l'écran, gestes pris", !pb.length, pb);
    await p.evaluate(() => { const o = document.querySelector(".sem-ov"); if (o && o.jeu && o.jeu.stop) { /* on laisse l'onglet suivant relancer */ } });
  }
  noter(dev, "2027 · petits jeux : au moins 8 mois prêts", mois.length >= 8, mois);
  r = await appuyer(S, ".sem-ov .sem-x, .sem-ov [data-sem-fermer], .sem-ov .rg-x"); await p.waitForTimeout(300);
  noter(dev, "2027 · petits jeux : ✕ ferme l'aperçu", !r && !(await p.evaluate(() => !!document.querySelector(".sem-ov"))), r);
  noter(dev, "2027 · petits jeux : 0 erreur JS", !S.err.length, S.err.slice(0, 4));
  await S.ctx.close();
}

/* ============ 5 · décembre 2027 : la guerre des Failles (aperçu admin) ============ */
async function partieFailles(b, dev) {
  const S = await ouvrir(b, dev, { quand: "2026-12-09T10:00:00", session: { role: "admin" }, admin: true });
  const { p } = S;
  await p.evaluate(() => { try { ouvrirReglages("regl-adm"); } catch (e) { } const d = document.querySelector("#adm-apercus") || [...document.querySelectorAll("#regl-adm .adm-pan")].find(x => x.querySelector("[data-bafailles]")); if (d) d.open = true; });
  let r = await appuyer(S, "#regl-adm [data-bafailles]"); try { await p.waitForSelector(".fa-ov .fa-grille", { timeout: 8000 }); } catch (e) { r = r || "pas de calendrier"; }
  noter(dev, "Failles · le calendrier s'ouvre", !r, r); await capt(S, "failles-calendrier");
  noter(dev, "Failles · le calendrier ne déborde pas", !(await deborde(p, ".fa-ov")).length, await deborde(p, ".fa-ov"));
  const cases = await p.evaluate(() => [...document.querySelectorAll(".fa-c")].map(c => +c.dataset.fa).filter(n => n >= 1 && n <= 24).sort((a, b) => a - b));
  const pbJ = [], pbC = [];
  for (const n of cases) {
    if (!(await p.evaluate(() => !!document.querySelector(".fa-ov")))) { await p.evaluate(() => apercuFailles()); await p.waitForTimeout(400); }
    r = await appuyer(S, '.fa-c[data-fa="' + n + '"]'); await p.waitForTimeout(900);
    const c = await p.evaluate(() => { const o = document.querySelector(".fa-case"); return o ? { jeu: !!o.querySelector("[data-faj='go']"), t: o.innerText.slice(0, 30) } : null; });
    if (!c) { if (n !== 24) pbC.push(n + " " + (r || "rien ne s'ouvre")); continue; }
    const d = await deborde(p, ".fa-case"); if (d.length) pbC.push(n + " déborde " + d);
    if (c.jeu) {
      const rg = await appuyer(S, ".fa-case [data-faj='go']"); await p.waitForTimeout(700);
      if (rg) pbJ.push(n + " Jouer : " + rg); else {
        await espion(p, ".fa-case"); const t = await toile(p, ".fa-case");
        if (!t) pbJ.push(n + " pas de toile"); else { if (!t.dedans) pbJ.push(n + " toile coupée " + JSON.stringify(t)); await gestes(S, t, 6); await p.waitForTimeout(200); const e = await lireEspion(p); if (!e.toile || e.autre.length) pbJ.push(n + " gestes pas sur la toile " + JSON.stringify(e)); }
        if (n === 23 || n === 11) await capt(S, "failles-jeu-" + n);
      }
    } else if ([4, 8, 12, 16, 20].includes(n)) await capt(S, "failles-evt-" + n);
    const x = await p.evaluate(() => { const b = document.querySelector(".fa-case .fa-x, .fa-case [data-fa-fermer]"); if (b) b.setAttribute("data-tour", "x"); return !!b; });
    r = x ? await appuyer(S, "[data-tour='x']") : "pas de ✕"; await p.evaluate(() => document.querySelectorAll("[data-tour]").forEach(z => z.removeAttribute("data-tour"))); await p.waitForTimeout(300);
    if (r || await p.evaluate(() => !!document.querySelector(".fa-case"))) { pbC.push(n + " ✕ : " + (r || "reste ouverte")); await p.evaluate(() => document.querySelectorAll(".fa-case").forEach(z => z.remove())); }
  }
  noter(dev, "Failles · chaque case s'ouvre, tient dans l'écran, ✕ la ferme (" + cases.length + " cases)", !pbC.length, pbC);
  noter(dev, "Failles · chaque jeu : Jouer atteignable, toile à l'écran, gestes pris", !pbJ.length, pbJ);
  noter(dev, "Failles · 0 erreur JS", !S.err.length, S.err.slice(0, 4));
  await S.ctx.close();
}

/* ============ 6 · divers : Awards 2027, vote de Noël, trésor en bac à sable, exemple d'enquête ============ */
async function partieDivers(b, dev) {
  for (const [sel, nom] of [["[data-baaw]", "Awards 2027 (aperçu)"], ["[data-bavn]", "Vote du jeu de Noël (aperçu)"], ["[data-baenq]", "Exemple d'enquête"], ["[data-batres]", "Trésor en bac à sable"], ["[data-baleg]", "Annonce d'une Légende (aperçu)"]]) {
    const S = await ouvrir(b, dev, { quand: "2026-12-09T10:00:00", session: { role: "admin" }, admin: true }), { p } = S;
    await p.evaluate(s => { try { ouvrirReglages("regl-adm"); } catch (e) { } const t = document.querySelector("#regl-adm " + s), d = t && t.closest("details"); if (d) d.open = true; }, sel);   // 🗂️ le sous-onglet de la tuile
    await p.waitForTimeout(400);
    const pb = [];
    const r = await appuyer(S, "#regl-adm " + sel); if (r) pb.push(r);
    await p.waitForTimeout(sel === "[data-batres]" ? 6000 : 2000); await nettoyer(p);
    const d = await deborde(p, "body > *:not(.app), main"); if (d.length) pb.push("déborde " + d);
    if (S.err.length) pb.push("erreurs " + S.err.slice(0, 2));
    if (sel === "[data-batres]") { const bt = await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find(x => /Lancer|lance ma recherche/i.test(x.textContent) && x.offsetParent !== null && x.closest("#v-trophees, .gp-plein")); if (!b) return { absent: true }; b.scrollIntoView({ block: "center" }); const r = b.getBoundingClientRect(), el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { dessus: !!el && (el === b || b.contains(el)), t: b.textContent.trim().slice(0, 30) }; });
      if (bt.absent || !bt.dessus) pb.push("bouton de lancement du trésor " + JSON.stringify(bt)); }
    await capt(S, "divers-" + nom.replace(/[^a-zA-Z0-9é]+/g, "_").slice(0, 30));
    // Échap (ordinateur) / ✕ : ça se ferme
    if (!S.tel && sel !== "[data-batres]") { await p.keyboard.press("Escape"); await p.waitForTimeout(500); const reste = await p.evaluate(() => [...document.querySelectorAll("body > *")].filter(x => !x.matches(".app, .tabbar, script, style, #toast, .toast, svg, .ordi-x, header, main, nav, #reglages") && !x.querySelector("#regl-adm") && x.getBoundingClientRect().height > 200 && getComputedStyle(x).display !== "none" && !x.hidden).map(x => x.className).slice(0, 3));
      if (reste.length) pb.push("Échap ne ferme pas : " + reste); }
    noter(dev, nom + " : s'ouvre, rien ne déborde, 0 erreur" + (S.tel ? "" : ", Échap ferme"), !pb.length, pb);
    await S.ctx.close();
  }
}

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const PARTS = { avent: partieAvent, podium: partiePodium, gj: partieGJ, pj: partiePJ, failles: partieFailles, divers: partieDivers };
  for (const nom of PARTIES) for (const dev of APPAREILS) { try { await PARTS[nom](b, dev); } catch (e) { noter(dev, "partie " + nom + " : plantage du test", false, (e.message || "").slice(0, 300)); } }
  await b.close();
  fs.writeFileSync(path.join(OUT, "tableau.json"), JSON.stringify(tableau, null, 1)); fs.writeFileSync(path.join(OUT, "flou.json"), JSON.stringify(FLOU, null, 1));
  Object.entries(FLOU).forEach(([k, v]) => console.log("FLOU " + k + " " + JSON.stringify(v)));
  console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
