/* Test (10/12/2026) · 🧭 La course d'orientation de 2027, CHAQUE MOIS du 16 (février : 14) au dernier jour, avec la 📸 photo mystère et l'arrivée secrète 🏁 (25/12/2026) (js/36-orientation-2027.js + js/orientation.js ;
   serveur app_scripts/versus/Orientation.js, V186). Fausses données uniquement : le serveur Google est intercepté, les balises sont celles
   d'EXEMPLE de l'appli (ORI27_EXEMPLE, inventées) ; les vraies ne quittent jamais le serveur (et ne sont ni affichées ni capturées ici).
   Serveur local : python3 -m http.server 8903 &  puis  PORT=8903 node outils-tests/torientation-2027.js   (CAPTURES=… pour les captures)
   Vérifie, à 390 px :
   1. 13/02 : la carte verrouillée « 🔒 ouvre le 14 », sans bouton, rien demandé au serveur ;
   2. le 16 de chaque mois (février : le 14) : la carte « 🧭 La course d'orientation » ; sa fenêtre (⚠️ une seule tentative,
      « Voici une balise », Partir) ; la confirmation ; la carte 3D DU MOIS en plein écran ; un robot court la course jusqu'au bout (chaque balise :
      invisible de loin, visible de près avec son numéro, touchable) ; l'arrivée part au serveur (action « orientation », op « arrivee », jeton,
      6 passages) ; le panneau d'arrivée a le classement et « 🎮 Les jeux » ; la fenêtre rouverte : « Course courue » + classement 5 · 3 · 2 · 1 ;
   3. le 28/02 au soir : encore là ; le 1er mars : plus rien ; le 25 mars : la course de mars ; 15/04 verrouillée, 16/04 de nouveau ;
   4. le classement des jeux du mois (🎮 Classement) a la ligne 🧭 en février ;
   5. l'aperçu admin (vue joueur au 22/02) : balises d'exemple, RIEN n'est envoyé ;
   6. clair et sombre, 0 erreur JS, rien ne déborde. */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8903, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "orientation-2027");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const R = path.join(__dirname, "..");
/** les balises d'EXEMPLE de l'appli (les seules que ce test connaît) */
const EX = (() => { const t = fs.readFileSync(path.join(R, "js/36-orientation-2027.js"), "utf8"), i = t.indexOf("const ORI27_EXEMPLE = "), j = t.indexOf("};", i); return vm.runInNewContext("(" + t.slice(t.indexOf("{", i), j + 1) + ")"); })();
const ARR = (() => { const t = fs.readFileSync(path.join(R, "js/36-orientation-2027.js"), "utf8"), i = t.indexOf("const ORI27_ARR_EX = "), j = t.indexOf("\n};", i); return vm.runInNewContext("(" + t.slice(t.indexOf("{", i), j + 2) + ")"); })();
const CAL = { 202701: "silverstone", 202702: "djeddah", 202703: "melbourne", 202704: "suzuka", 202705: "miami", 202706: "montreal", 202707: "bahrein", 202708: "spa", 202709: "lasvegas", 202710: "singapour", 202711: "interlagos", 202712: "monza" };
/** VRAIES=1 : la course avec les VRAIES positions du serveur (dépôt privé à côté), pour prouver qu'elle se finit ; 🔒 aucune capture, aucune position affichée */
const VRAIES = !!process.env.VRAIES; if (VRAIES) { const c = vm.createContext({}), P = vm.runInContext(fs.readFileSync(path.join(R, "../app_scripts/versus/Orientation.js"), "utf8") + "\n;VS_ORI_PARCOURS", c);
  Object.keys(CAL).forEach(m => { EX[CAL[m]] = P["ori" + m].balises; ARR[CAL[m]] = P["ori" + m].arrivee; }); }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin"];
/** une ligne de mois du faux Sheet (comme tenquete.js) : les mois finis avant la date, pour que la page Course ait sa manche du mois */
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const moisAvant = j => { const l = []; for (let k = 202611; k < Math.floor(j / 100); k = k % 100 === 12 ? k + 89 : k + 1) l.push(k); return l; };
const donnees = (session, j) => ({ ok: true, version: 84, genere: "2027-02-22T10:00:00", majTexte: "", enveloppes: ["PEA"], personnes: NOMS.map((nom, i) => ({ nom, rows: moisAvant(j || 20270222).map((k, n) => ligne(k, 1000 + n * 10, 0.004 + i / 1000)) })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
let nOk = 0, nKo = 0;
const ok = (c, m, d) => { if (c) { nOk++; console.log("OUI " + m); } else { nKo++; console.log("NON " + m + (d !== undefined ? " → " + JSON.stringify(d).slice(0, 300) : "")); } };
const attendreGo = p => p.waitForFunction(() => !!document.querySelector("[data-ori-go]:not([disabled]), .ori-err"), null, { timeout: 30000 }).then(() => true, () => false);
const dernier = m => new Date(Math.floor(m / 100), m % 100, 0).getDate();

/** une page à une date (l'heure avance vraiment : le chrono doit tourner) ; faux serveur de l'action « orientation » (comme Orientation.js : une course par pilote) */
async function page(b, o) {
  if (!/[Z+]/.test(o.quand.slice(19))) o.quand += "+01:00";   // l'heure de Paris (hiver), même instant pour le faux serveur et la page
  const ctx = await b.newContext({ viewport: o.couche ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: "Europe/Paris", serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], envois = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  const OFF = Date.parse(o.quand) - Date.now(), maint = () => Date.now() + OFF, jourDe = () => { const d = new Date(maint()); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  const srv = o.srv = { c: {}, b: 0, pc: 0 };
  const vue = () => { const j = jourDe(), m = Math.floor(j / 100); if (!CAL[m] || j % 100 < (m % 100 === 2 ? 14 : 16)) return [];
    const c = srv.c[m], moi = c ? (c.f ? { parti: true, fini: true, k: 7, s: c.s } : { parti: true, fini: false, k: c.k || 0, depuis: (maint() - c.t0) / 1000 - srv.pc }) : undefined;
    const clas = [{ nom: "Clément", s: 260.4, app: "t" }, { nom: "Devlin", s: 431 }].concat(c && c.f ? [{ nom: "Kévin", s: c.s }] : []).sort((a, b) => a.s - b.s);
    return [Object.assign({ id: "ori" + m, mois: m, circuit: CAL[m], ouvre: m * 100 + (m % 100 === 2 ? 14 : 16), ferme: m * 100 + dernier(m), n: 6, ouverte: true, finie: false, classement: clas }, moi ? { moi } : {})]; };
  const js = (r, x) => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); envois.push(c);
    if (c.action === "orientation") { const m = +String(c.id || "").slice(3), j = jourDe();
      if (c.op === "debut") { if (!CAL[m] || j < m * 100 + (m % 100 === 2 ? 14 : 16)) return js(r, { ok: false, erreur: "pasEncore", message: "pas encore" });
        const x = srv.c[m]; if (x && x.f) return js(r, { ok: false, erreur: "saisie", message: "Une seule tentative : ta course d'orientation est terminée." });
        if (x) return js(r, { ok: true, jeton: "JETON-" + m, balises: EX[CAL[m]], arrivee: ARR[CAL[m]], circuit: CAL[m], id: c.id, reprise: true, depuis: (maint() - x.t0) / 1000 - srv.pc, pauses: { n: 0, s: srv.pc } });
        srv.c[m] = { t0: maint(), k: 0 }; return js(r, { ok: true, jeton: "JETON-" + m, balises: EX[CAL[m]], arrivee: ARR[CAL[m]], circuit: CAL[m], id: c.id }); }
      if (c.op === "balise") { const x = srv.c[m]; if (x) { x.k = c.k; srv.b = maint(); } return js(r, { ok: true, balise: c.k }); }
      if (c.op === "pause") return js(r, { ok: true, pause: true, n: 1, s: 0 });
      if (c.op === "reprise") return js(r, { ok: true, pause: false, credit: 0, n: 1, s: 0 });
      if (c.op === "arrivee") { const x = srv.c[m]; if (!x || c.jeton !== "JETON-" + m) return js(r, { ok: false, erreur: "jeton", message: "Pas de départ." }); x.f = 1; x.s = c.score;
        const v = vue(); return js(r, { ok: true, message: "Temps enregistré.", course: v[0], maintenant: maint(), aujourdhui: j, courses: v }); }
      return js(r, { ok: true, maintenant: maint(), aujourdhui: j, courses: vue() }); }
    if (c.action === "jeuxSaison" && o.saison) return js(r, o.saison(jourDe()));
    if (c.action === "avent" || c.action === "aventCase") return js(r, { ok: true, repart: 1, ouvert: true, accepte: true, mes: {}, nouveaux: [] });
    js(r, c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees(o.admin ? { role: "admin" } : { role: "perso", nom: "Kévin" }, jourDe())); });
  await p.addInitScript(a => { if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); const OFF = Date.parse(a.quand) - Date.now(), _D = Date;
    class D2 extends _D { constructor(...x) { if (x.length) super(...x); else super(_D.now() + OFF); } static now() { return _D.now() + OFF; } } window.Date = D2;
    window.VERSUS_LEGER = true; localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.podMode", "jeux"); localStorage.setItem("versus.jxOnglet", "jouer");
    ["q3dAffichette", "tuto1", "aventRepart", "lutinVu", "bullePortrait", "chauffe1", "saison1", "ecurieTeaser"].forEach(k => localStorage.setItem("versus." + k, "1"));
    for (let k = 202612; k <= 202712; k = k % 100 === 12 ? k + 89 : k + 1) localStorage.setItem("versus.piegeMois." + k, "1"); }, { quand: o.quand, admin: !!o.admin });   // pas la fenêtre « Ce mois-ci »
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel").forEach(x => x.remove()));
  return { ctx, p, err, envois };
}
/** ouvre 🎮 Jeux › Jouer et rend { carte, texte de la zone } */
const jouer = async p => { await p.evaluate(() => { try { document.querySelectorAll(".revel, .tuto, .aw-ov").forEach(x => x.remove()); jxChoisir("jeux"); jxChoisirOnglet("jouer"); if (vueActive() !== "trophees") allerA("trophees"); else rendreTrophees(); } catch (e) { } });
  await p.waitForTimeout(1800);
  return p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .aw-ov").forEach(x => x.remove()); const z = document.querySelector("#v-trophees .jxf-zone"), c = document.querySelector(".ori27-c"); return { carte: c ? c.innerText : "", bt: !!(c && c.querySelector("[data-jxori]")), zone: z ? z.innerText : "" }; }); };
const deborde = () => [...document.querySelectorAll(".ori27-ov *, .ori27-c *, .ori-fin *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className).slice(0, 5);
const cap = async (p, nom) => { if (VRAIES) return; await p.evaluate(() => document.querySelectorAll(".nv-bulle").forEach(x => x.remove())); await p.screenshot({ path: path.join(DOSSIER, nom + ".png") }); };   // sans la bulle « nouveaux objets » (sans rapport)

/** le robot : va voir la balise i de près (4 angles au plus) */
const voir = (p, i) => p.evaluate(async i => { const a = GP_INST.api, q = ORI.b[i]; let best = null;
  for (const [orb, zo, inc] of [undefined, 1.6, 3.2, 4.8, .8, 2.4, 4, 5.6].map(o => [o, .06, .55]).concat([0, 1.6, 3.2, 4.8].map(o => [o, .065, 1.1]))) { a.viser([q[0], q[2]], zo, inc, orb);   // puis de plus haut (téléphone couché)
    a.reveiller && a.reveiller(); await new Promise(r => setTimeout(r, 1300));
    const b = document.querySelector('.ori-b[data-ori="' + i + '"]'), r = b && b.getBoundingClientRect();
    best = { vu: b && b.dataset.vu === "1", num: b && b.classList.contains("num"), pe: b && b.style.pointerEvents, dans: !!r && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, n: b && b.querySelector(".ori-n").textContent };
    if (best.vu && best.num && best.pe === "auto" && best.dans) break; }
  return best; }, i);
const deLoin = (p, i) => p.evaluate(async i => { const a = GP_INST.api, q = ORI.b[i]; a.viser([q[0], q[2]], .25, .55, 0); a.reveiller && a.reveiller(); await new Promise(r => setTimeout(r, 1300));
  const b = document.querySelector('.ori-b[data-ori="' + i + '"]'); return { vu: b && b.dataset.vu === "1", op: b && +b.style.opacity }; }, i);
const touche = (p, i) => p.evaluate(i => { document.querySelector('.ori-b[data-ori="' + i + '"]').click(); return ORI ? ORI.k : "fin"; }, i);

/** la course complète d'un mois, le jour d'ouverture (captures : carte, fenêtre, départ, balise de près, arrivée, classement) */
async function moisCourse(b, m, sombre) {
  const th = (sombre ? "sombre" : "clair"), M = String(m), tag = M + " · " + th, nom = M + "-" + th;
  const { ctx, p, err, envois } = await page(b, { quand: M.slice(0, 4) + "-" + M.slice(4) + (m % 100 === 2 ? "-14" : "-16") + "T10:00:00", sombre });
  const j = await jouer(p);
  ok(/La course d'orientation/i.test(j.carte) && j.bt && /Courir/.test(j.carte) && /une seule tentative/.test(j.carte) && /6 balises/.test(j.carte) && /🎮 5·3·2·1/.test(j.carte), tag + " · le jour d'ouverture : la carte « 🧭 La course d'orientation » dans 🎮 Jouer (6 balises, une seule tentative, bouton « Courir »)", j.carte.slice(0, 260));
  ok(!/(Dune|Pandora|Multivers)/i.test(j.zone), tag + " · aucun nom d'univers d'un autre mois dans la zone");
  await p.evaluate(() => { const c = document.querySelector(".ori27-c"); if (c) c.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300); await cap(p, nom + "-1-carte");
  await p.click("[data-jxori]"); await p.waitForFunction(() => !!document.querySelector(".ori27-ov [data-ori27-partir]:not([disabled])"), null, { timeout: 15000 }).catch(() => null); await p.waitForTimeout(400);
  const f = await p.evaluate(() => { const o = document.querySelector(".ori27-ov"); return o ? { t: o.innerText, voici: !!o.querySelector(".ori-voici, [class*=voici]"), bt: !!o.querySelector("[data-ori27-partir]:not([disabled])") } : null; });
  ok(f && /Une seule tentative/.test(f.t) && /dans l'ordre/i.test(f.t) && f.voici && f.bt && /Partir \(une seule fois\)/.test(f.t) && /Classement en direct/i.test(f.t) && /Clément/.test(f.t), tag + " · la fenêtre : ⚠️ une seule tentative, la règle, « Voici une balise », « Partir », le classement en direct", f && f.t.slice(0, 400));
  ok(!(await p.evaluate(deborde)).length, tag + " · rien ne déborde de la fenêtre", await p.evaluate(deborde));
  await cap(p, nom + "-2-fenetre");
  await p.click("[data-ori27-partir]"); await p.waitForTimeout(500);
  const conf = await p.evaluate(() => (document.querySelector(".une-conf") || {}).innerText || "");
  ok(/Une seule tentative/i.test(conf) && /Oui, je pars/.test(conf), tag + " · la confirmation « une seule tentative »", conf.slice(0, 200));
  await p.click('.une-conf [data-uc="oui"]'); await p.waitForTimeout(400);
  const pret = await attendreGo(p);
  const av = await p.evaluate(() => ({ plein: !!GP_PLEIN, go: !!document.querySelector("[data-ori-go]:not([disabled])"), circ: (document.getElementById("gp-piste") || { dataset: {} }).dataset.circuit, err: (document.querySelector(".ori-err") || {}).innerText || "", dep: (document.querySelector(".ori-dep") || {}).innerText || "" }));
  if (process.env.DBG) console.log(await p.evaluate(() => { const y = saisonCourante(); return { y, yc: yCourseGP(y), ch: GP_CHAUFFE, et: etapesGP(yCourseGP(y)).map(e => e.k + (e.avenir ? "a" : "")), gpE: GP_ETAPE, toast: (document.getElementById("toast") || {}).innerText }; }));
  ok(pret && av.plein && av.go && av.circ === CAL[m] && !av.err, tag + " · la carte 3D du mois (" + CAL[m] + ") en plein écran, gros ▶ prêt", av);
  ok(!envois.some(e => e.action === "orientation" && e.op === "debut"), tag + " · rien ne part avant ▶");
  { const c = await p.evaluate(() => { const g = document.querySelector("[data-ori-go]").getBoundingClientRect(), t = document.querySelector(".ori-dep-t").getBoundingClientRect(); return { go: Math.round(g.bottom), titre: Math.round(t.top) }; }); ok(c.go <= c.titre + 2, tag + " · le gros ▶ ne recouvre pas le titre", c); }
  await p.waitForTimeout(800); await cap(p, nom + "-3-depart");
  await p.click("[data-ori-go]"); await p.waitForTimeout(2500);
  const d = await p.evaluate(() => ({ n: ORI && ORI.b && ORI.b.length, jeton: ORI && ORI.jeton, hud: (document.querySelector(".ori-hud") || {}).innerText || "", t: oriEcoule() }));
  ok(envois.some(e => e.action === "orientation" && e.op === "debut" && e.id === "ori" + m) && d.n === 7 && d.jeton === "JETON-" + m && /Balise\s*1\s*\/6/.test(d.hud.replace(/\n/g, " ")) && d.t > 1, tag + " · ▶ : départ demandé au serveur (action « orientation », id du mois), 6 balises + l'arrivée, bandeau « Balise 1/6 », le chrono tourne", d);
  { const c = await p.evaluate(() => { const z = document.querySelector(".ori-ind"), h = document.querySelector(".ori-ph"), b = x => x && x.getBoundingClientRect(), i = b(z), q = b(h); return { t: (z || {}).innerText || "", ph: (h || {}).innerText || "", v: GP_INST.api.voitures(), dans: !!i && i.left >= 0 && i.right <= innerWidth && i.top >= 0 && i.bottom <= innerHeight, chev: !!i && !!q && !(i.right <= q.left || i.left >= q.right || i.bottom <= q.top || i.top >= q.bottom) }; });
    ok(/Balise n°1 : «\s[^»]+\s»/.test(c.t) && /Cercle dans 1 min \d\d/.test(c.t) && /Photo de l'arrivée/.test(c.ph) && c.dans && !c.chev, tag + " · 🔎 balise 1 : l'énigme dès le départ, le compte à rebours du cercle, et « 🏁 Photo de l'arrivée » se voient, sans se recouvrir", c); ok(c.v === false, tag + " · 🏎️ les voitures sont cachées pendant la course", c.v); }
  const cercle = () => p.evaluate(() => { const Z = oriZones(ORI.k), q = ORI.b[ORI.k]; return { niv: oriNiveau(), vis: GP_INST.api.cercles().length > 0, dans: Math.hypot(q[0] - Z.c[0][0], q[2] - Z.c[0][1]) < ORI_IND[0].r, ind: document.querySelector(".ori-ind").innerText, att: [oriAttente(0), oriAttente(1)] }; });   // 26/12 (Théo) : un indice écrit dès le départ, le cercle après 1 minute
  { const z = await cercle(); ok(z.niv === 0 && !z.vis, tag + " · pas de cercle avant 2 minutes", z); await cap(p, nom + "-3b-indice"); }
  const vis0 = await p.evaluate(() => [...document.querySelectorAll(".ori-b")].filter(b => +b.style.opacity > 0).length);
  ok(vis0 === 0, tag + " · vue d'ensemble : aucune balise visible", vis0);
  for (let i = 0; i < 6; i++) {
    const l = await deLoin(p, i); ok(!l.vu && !(l.op > 0), tag + " · balise n°" + (i + 1) + " invisible de loin", l);
    const v = await voir(p, i); ok(v.vu && v.num && v.pe === "auto" && v.dans && v.n === String(i + 1), tag + " · balise n°" + (i + 1) + " trouvée par le robot : visible de près, numérotée, touchable", v);
    if (i === 1) { const jf = await p.evaluate(() => { const dans = e => { if (!e || !e.getClientRects().length || getComputedStyle(e).visibility === "hidden") return false; const r = e.getBoundingClientRect(); return r.width >= 44 && r.height >= 44 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && !!document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2).closest(".p3-joy"); };
      return { ordi: document.documentElement.classList.contains("ordi"), joy: dans(document.querySelector(".p3-joy")), fleches: [...document.querySelectorAll(".p3-incl button")].map(dans) }; });   // 🕹️ 15/12 (Théo) : les flèches ▲▼ aussi dans la course de 2027
      if (jf.ordi) ok(!jf.joy, tag + " · 🕹️ ordinateur (souris) : pas de joystick, rien ne change", jf); else ok(jf.joy && jf.fleches.length === 4 && jf.fleches.every(Boolean), tag + " · 🕹️ de près : le joystick et les quatre flèches sont là, dans l'écran, touchables (44 px)", jf); }
    if (i === 3) await cap(p, nom + "-4-balise");
    if (i === 3) { const n = await p.evaluate(() => [document.querySelectorAll(".ori-ph i.vu").length, document.querySelector(".ori-ph small").innerText]); ok(n[0] === 3 && /3\/6/.test(n[1]), tag + " · 📸 3 balises prises : 3 morceaux de la photo", n); }
    if (i === 0) { const a = await p.evaluate(() => { const b = document.querySelector('.ori-b[data-ori="6"]'), k = ORI.k; b.click(); return ORI.k === k && b.dataset.vu !== "1"; }); ok(a, tag + " · 🏁 l'arrivée secrète n'existe pas avant les 6 balises"); }
    { const z = await cercle(), l = await p.evaluate(() => oriLieuK()); ok(new RegExp("^🔎 Balise n°" + (i + 1) + " : ").test(z.ind) && l && z.ind.includes(l) && z.niv === 0, tag + " · 🔎 balise n°" + (i + 1) + " : son indice écrit (" + (VRAIES ? "🔒" : l) + ")", VRAIES ? "🔒" : z); }
    if (i === 2) { await p.evaluate(() => { ORI.t0 -= 121000; }); await p.waitForTimeout(700); const z = await cercle(), c = await p.evaluate(() => { const a = document.querySelector(".ori-ind").getBoundingClientRect(), q = document.querySelector(".ori-ph").getBoundingClientRect(); return a.right <= q.left || a.top >= q.bottom; });
      ok(z.niv === 1 && z.dans && /Balise n°3 : /.test(z.ind) && /cercle jaune/.test(z.ind) && c, tag + " · 💡 2 minutes plus tard : le cercle s'ajoute à l'indice écrit, sans recouvrir la photo", z); await cap(p, nom + "-3c-cercle"); }
    const k = await touche(p, i); ok(k === i + 1, tag + " · balise n°" + (i + 1) + " validée", k);
  }
  { const h = await p.evaluate(() => { const b = document.querySelector(".ori-ph"), r = b && b.getBoundingClientRect(); return { hud: document.querySelector(".ori-k").innerText, vus: b && b.querySelectorAll("i.vu").length, grand: b && b.classList.contains("grand"), t: b && b.innerText, dans: r && r.left >= 0 && r.right <= innerWidth && r.top >= 0, url: ORI.photo && ORI.photo.url.length }; });
    ok(/Arrivée secrète/.test(h.hud) && h.vus === 6 && h.grand && h.dans && h.url > 6000 && /au milieu/.test(h.t), tag + " · 📸 la photo mystère complète (6 morceaux), agrandie, « L'arrivée est au milieu »", h);
    await p.waitForTimeout(900); await cap(p, nom + "-4b-photo");
    const l = await deLoin(p, 6); ok(!l.vu && !(l.op > 0), tag + " · 🏁 arrivée secrète invisible de loin", l);
    await p.evaluate(() => { const b = document.querySelector(".ori-ph"); b.click(); }); ok(await p.evaluate(() => !document.querySelector(".ori-ph").classList.contains("grand")), tag + " · 📸 un toucher réduit la photo");
    const v = await voir(p, 6); ok(v.vu && v.num && v.pe === "auto" && v.dans, tag + " · 🏁 arrivée secrète trouvée de près, touchable", v); await cap(p, nom + "-4c-arrivee-secrete"); await touche(p, 6); }
  await p.waitForTimeout(2000);
  const fin = await p.evaluate(() => { const o = document.querySelector(".ori-fin"); return o ? { t: o.innerText, b: !!o.querySelector("[data-ori-cal]") } : null; });
  const sc = envois.find(e => e.action === "orientation" && e.op === "arrivee");
  ok(sc && sc.id === "ori" + m && sc.jeton === "JETON-" + m && Array.isArray(sc.passes) && sc.passes.length === 7 && sc.score === sc.passes[6] && !envois.some(e => e.action === "avent" && /debut|score|balise/.test(e.op)), tag + " · arrivée envoyée (action « orientation », op « arrivee », jeton, 7 passages, temps = dernier passage), rien vers l'Avent", sc && { id: sc.id, n: sc.passes && sc.passes.length });
  ok(envois.filter(e => e.action === "orientation" && e.op === "balise").length === 7, tag + " · chaque balise touchée est notée par le serveur (7)");
  ok(fin && /Arrivée/.test(fin.t) && /Les jeux/.test(fin.t) && !/Calendrier/.test(fin.t) && /Temps enregistré/.test(fin.t) && /du classement/.test(fin.t) && !/case du 9/.test(fin.t), tag + " · panneau « Arrivée » : temps enregistré, ma place au classement et « 🎮 Les jeux » (pas « Calendrier »)", fin && fin.t.slice(0, 300));
  await cap(p, nom + "-5-arrivee");
  await p.click("[data-ori-cal]"); await p.waitForTimeout(2200);
  const ap = await p.evaluate(() => { const o = document.querySelector(".ori27-ov"); return o ? { t: o.innerText, bt: !!o.querySelector("[data-ori27-partir]") } : null; });
  ok(ap && /Course courue/.test(ap.t) && !ap.bt && /5 pts|3 pts/.test(ap.t) && !/Ton rang/.test(ap.t), tag + " · « 🎮 Les jeux » : retour à Jouer, la fenêtre montre « Course courue », le classement (5 · 3 · 2 · 1) et ton rang, plus de départ", ap && ap.t.slice(0, 300));
  await cap(p, nom + "-6-classement");
  const re = await p.evaluate(m => posterAdmin({ action: "orientation", op: "debut", id: "ori" + m }, 8000).catch(e => ({ erreur: String(e) })), m);
  ok(re && re.ok === false && /seule tentative/.test(re.message || ""), tag + " · un 2e départ est refusé (une seule tentative)", re);
  { await p.evaluate(() => document.querySelectorAll(".ori27-ov").forEach(x => x.remove())); const j2 = await jouer(p); ok(/Course courue/.test(j2.carte) && /Voir/.test(j2.carte) && /\d sur \d (a|ont) couru/.test(j2.carte), tag + " · la carte de Jouer dit « Course courue » + mon temps + « N sur 5 ont couru » (sans nom)", j2.carte.slice(0, 200)); }
  ok(err.length === 0, tag + " · 0 erreur JS", err.slice(0, 3));
  await ctx.close();
}
/** une date : la carte est-elle là ? */
async function date(b, quand, attendu, plus) {
  const { ctx, p, err, envois } = await page(b, { quand, sombre: plus && plus.sombre });
  const j = await jouer(p);
  if (attendu) ok(/La course d'orientation/i.test(j.carte) && j.bt, quand.slice(0, 10) + " · la course est là", j.carte.slice(0, 120));
  else { const jo = +quand.slice(5, 7) === 2 ? 14 : 16, an27 = quand.startsWith("2027");
    if (an27) ok(new RegExp("ouvre le " + jo).test(j.zone) && /La course d'orientation/i.test(j.zone) && !j.bt && !/balise n|zoome/i.test(j.zone) && !envois.some(e => e.action === "orientation" && e.op !== "etat"), quand.slice(0, 10) + " · carte verrouillée « 🔒 ouvre le " + jo + " », sans bouton, rien demandé", j.zone.slice(0, 500));
    else ok(!j.carte && !/orientation/i.test(j.zone), quand.slice(0, 10) + " · rien", j.zone.slice(0, 80)); }
  if (plus && plus.cap) await cap(p, plus.cap);
  if (plus && plus.verifie) await plus.verifie(p);
  ok(err.length === 0, quand.slice(0, 10) + " · 0 erreur JS", err.slice(0, 3));
  await ctx.close();
}

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const seul = process.env.SEUL || "";
  if (!seul || seul === "dates") {
    await date(b, "2027-02-13T20:00:00", false, { cap: "202702-avant" });
    await date(b, "2027-02-28T23:30:00", true);
    await date(b, "2027-03-01T08:00:00", false);
    await date(b, "2027-03-25T10:00:00", true);
    await date(b, "2027-04-15T10:00:00", false);
    await date(b, "2027-04-16T08:00:00", true);
    await date(b, "2027-06-16T08:00:00", true, { sombre: true });
    await date(b, "2027-12-16T10:00:00", true);
    await date(b, "2028-01-22T10:00:00", false);
    await date(b, "2027-01-16T10:00:00", true);
  }
  for (const couche of [false, true]) if (!seul || seul === (couche ? "essai-couche" : "essai")) {   // 27/12/2026 (Théo : « que je teste entièrement sur quelque chose d'inventé ») : l'admin court janvier du départ à l'arrivée, depuis décembre
    const { ctx, p, err, envois } = await page(b, { quand: "2026-12-27T20:00:00", admin: true, couche });
    await p.evaluate(() => allerDateSim("2027-01-16")); await p.waitForTimeout(800); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1500); envois.length = 0;
    await jouer(p); await p.click("[data-jxori]"); await p.waitForTimeout(600); await p.click("[data-ori27-partir]"); await p.waitForTimeout(400); await p.click('.une-conf [data-uc="oui"]'); const pret = await attendreGo(p);
    ok(pret, "essai de janvier : la carte s'ouvre"); await p.click("[data-ori-go]"); await p.waitForTimeout(1500); const en = [];
    ok(await p.evaluate(() => ORI.essai && ORI.b.length === 7 && ORI.photo && ORI.photo.url.length > 6000), "essai de janvier : 6 balises, l'arrivée et sa photo");
    for (let i = 0; i < 7; i++) { if (i < 6) en.push(await p.evaluate(() => oriLieuK()));
      if (i === 5 || i === 2) { const dv = await deLoin(p, i); ok(!dv.vu, "essai de janvier : balise n°" + (i + 1) + " invisible de loin", dv); }
      if (i === 5) { await p.evaluate(() => { ORI.t0 -= 121000; }); await p.waitForTimeout(600); const n1 = await p.evaluate(() => oriNiveau()); await cap(p, (couche ? "couche-" : "") + "essai-cercle"); await p.evaluate(() => { ORI.t0 -= 120000; }); await p.waitForTimeout(600); const n2 = await p.evaluate(() => oriNiveau()); const c2 = await p.evaluate(() => GP_INST.api.cercles().length); ok(n1 === 1 && n2 === 2 && c2 === 2, "essai de janvier : grand cercle à 2 min, petit à 4 min, posés dans la carte 3D", [n1, n2, c2]);
        ok(await p.evaluate(() => !document.querySelector(".ori-zone") && !document.querySelector(".gp-fx") && GP_INST.api.particules() === 0), "essai de janvier : rien ne passe devant la carte (ni vent, ni dessin par-dessus)");
        await p.evaluate(() => cameraAuDepart()); await p.waitForTimeout(900); await cap(p, (couche ? "couche-" : "") + "essai-cercles-loin"); }
      const v = await voir(p, i); ok(v.vu && v.num && v.pe === "auto" && v.dans, "essai de janvier : " + (i < 6 ? "balise n°" + (i + 1) : "arrivée secrète") + " trouvable de près", v); if (i === 2 || i === 5) await cap(p, (couche ? "couche-" : "") + "essai-balise-" + (i + 1)); await touche(p, i); await p.waitForTimeout(300); }
    ok(new Set(en).size === 6 && en.every(Boolean), "essai de janvier : 6 énigmes différentes"); await p.waitForTimeout(1500);
    const t = await p.evaluate(() => (document.querySelector(".ori-fin") || {}).innerText || ""); ok(t.length > 20 && /Balise 1\s/.test(t) && /Balise 6\s/.test(t) && /🏁 Arrivée\s*\d/.test(t) && /plus longue à trouver : la n°6/.test(t), "essai de janvier : l'écran d'arrivée, avec le temps de chaque balise", t.slice(0, 300)); ok(await p.evaluate(() => { const f = document.querySelector(".ori-fin"), q = f.getBoundingClientRect(), z = document.getElementById("gp-piste").getBoundingClientRect(); return q.top >= z.top && q.bottom <= z.bottom + 1 && f.scrollWidth <= f.clientWidth; }), "essai de janvier : l'encadré tient dans l'écran"); ok(await p.evaluate(() => !GP_INST || GP_INST.api.cercles().length === 0), "essai de janvier : plus de cercle à l'arrivée"); await cap(p, (couche ? "couche-" : "") + "essai-arrivee"); await p.waitForTimeout(800);
    { const c = await p.evaluate(() => { const f = document.querySelector(".ori-fin"), b = f && f.querySelector("[data-ori-cal]").getBoundingClientRect(); return b && { bas: b.bottom, h: innerHeight, haut: f.getBoundingClientRect().top, barre: Math.max(0, ...[...document.querySelectorAll('.gp-plein .gp-vues, .gp-plein .gp-pl-x')].map(e => e.getBoundingClientRect().bottom)), large: f.scrollWidth <= f.clientWidth, plein: f.scrollHeight - f.clientHeight }; }); ok(c && c.bas <= c.h && c.large && c.plein <= 1 && c.haut >= c.barre, "essai de janvier : l'arrivée tient sans défiler, et reste là si la carte est redessinée", c); }
    ok(!envois.some(x => x.action === "orientation") && !err.length, "essai de janvier : rien n'est envoyé, 0 erreur JS", err); await ctx.close();
  }
  if (!seul || seul === "apercu") {   // 🛠️ l'aperçu admin : vue joueur au 22/02/2027 (balises d'exemple), rien n'est envoyé
    const { ctx, p, err, envois } = await page(b, { quand: "2026-12-10T10:00:00", admin: true });
    await p.evaluate(() => allerDateSim("2027-02-22")); await p.waitForTimeout(800); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1500);
    envois.length = 0;
    const j = await jouer(p);
    ok(/La course d'orientation/i.test(j.carte) && /Aperçu admin/.test(j.carte), "aperçu admin (vue joueur au 22/02/2027) : la carte, marquée « Aperçu admin »", j.carte.slice(0, 200));
    if (j.bt) { await p.click("[data-jxori]"); await p.waitForTimeout(800);
      const t = await p.evaluate(() => (document.querySelector(".ori27-ov") || {}).innerText || "");
      ok(/Aperçu/.test(t) && /Partir \(aperçu\)/.test(t), "aperçu admin : la fenêtre dit « Aperçu » et « Partir (aperçu) »", t.slice(0, 200));
      await cap(p, "apercu-fenetre");
      await p.click("[data-ori27-partir]"); await p.waitForTimeout(400); await p.click('.une-conf [data-uc="oui"]'); await p.waitForTimeout(400);
      const pret = await attendreGo(p), e = await p.evaluate(() => ({ essai: ORI && ORI.essai, ci: (document.getElementById("gp-piste") || { dataset: {} }).dataset.circuit, toast: (document.getElementById("toast") || {}).innerText || "" }));
      // la vue joueur à une date ne change pas la manche de la page Course (elle suit la vraie date) : la carte de février n'y est qu'en février ;
      // alors l'aperçu le dit (« pas affichée sur la page Course ») et ne lance rien ; sinon, c'est un essai sur les balises d'EXEMPLE
      ok(e.ci === "djeddah" ? pret && e.essai : !e.essai && /carte de février/.test(e.toast), "aperçu admin : « Partir (aperçu) » = essai sur la carte de février (balises d'exemple) si elle est affichée, sinon le message « la course se court sur la carte de février »", e);
      if (e.essai) { await p.evaluate(() => { ORI.passes = [3, 6, 9, 12, 15, 18, 21]; ORI.k = 7; finirOrientation(); }); await p.waitForTimeout(800); }
      ok(!envois.some(x => x.action === "orientation"), "aperçu admin : RIEN n'est envoyé (ni état, ni départ, ni balise, ni arrivée)", envois.map(x => x.action + ":" + x.op).slice(0, 6)); }
    ok(err.length === 0, "aperçu admin · 0 erreur JS", err.slice(0, 3)); await ctx.close();
  }
  for (const [m, sombre] of Object.keys(CAL).map(m => [+m, false]).concat([[202702, true]]))
    if (!seul || seul.split(",").includes(String(m) + (sombre ? "s" : ""))) await moisCourse(b, m, sombre);
  await b.close();
  console.log(nKo ? "\n✗ " + nKo + " contrôle(s) en échec" : "\n✓ Tout est OUI (" + nOk + " contrôles). Captures : " + DOSSIER);
  process.exit(nKo ? 1 : 0);
})();
