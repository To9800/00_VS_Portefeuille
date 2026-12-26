/* Test (05/12/2026, décision de Théo) · 🧭 La course d'orientation (case 9 du calendrier de l'Avent, carte 3D de Noël).
   Fausses données uniquement : le serveur Google est intercepté, les balises viennent de ORI_EXEMPLE (inventées, jamais les vraies).
   Serveur local : python3 -m http.server 8898 &  puis  node outils-tests/torientation.js   (PORT=…, CAPTURES=… pour le dossier des captures)
   08/12/2026 (retour de Théo, iPhone : « écran vide ») : « Partir » ouvre DIRECTEMENT la carte en plein écran (écran net) ; rien ne part avant ▶ ;
   la confirmation « une seule tentative » vient au ▶ ; ⏸ pause (carte couverte, balises éteintes, chrono arrêté, comptée par le serveur, 3 fois / 15 min) ;
   carte 3D coupée par le téléphone → message + « ↻ Réessayer », jamais un écran vide ; l'aperçu admin n'envoie rien.
   Vérifie, en clair puis en sombre, à 390 px, en mode léger (comme Noël) :
   0. bascule fermée (le serveur n'a pas VS_AVENT_NOUVEAU_9 = « oui ») : un joueur voit toujours « Les potins de l'Atelier », pas la course ;
      l'admin voit la course, en essai (vraies balises du serveur, rien n'est envoyé) ;
   1. bascule ouverte, le 9/12 : la case 9 s'ouvre sur la course : règles, bouton « Partir sur la carte », pas de fantôme ;
   2. « Partir » demande le départ au serveur (op « debut ») et ouvre la Visite 3D en grand avec le bandeau balise 1/6 + chrono ;
   3. vue d'ensemble : aucune balise visible (on ne la voit que de près) ;
   4. un robot va voir chaque balise : visible, numéro affiché, touchable (toutes les balises sont accessibles) ;
   5. une balise touchée dans le désordre ne compte pas ;
   6. les 6 balises dans l'ordre → panneau « Arrivée », le score envoyé porte le jeton, 6 passages croissants, temps = dernier passage ;
   7. fluidité : le calcul des balises à chaque image reste léger, et la Visite garde sa cadence avec la course ;
   8. 0 erreur JS. Captures : la case, une balise de près, l'arrivée.
   9. 💡 indices (Théo, 08/12/2026), dans l'aperçu (balises d'exemple) : rien avant 60 s de recherche ; à 60 s, grand cercle jaune qui contient la balise
      (sans être centré dessus) + bandeau ; à 120 s, petit cercle orange dedans qui la contient aussi ; rien en pause ; tout s'efface à la balise touchée ;
      mêmes cercles en reprise (tirés du jeton) ; le temps de recherche repart du dernier passage. Le temps est avancé en reculant ORI.t0 (pas d'attente). */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8898, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "orientation");
const DOSSIER_N = process.env.CAPTURES_NET || DOSSIER;
try { fs.mkdirSync(DOSSIER, { recursive: true }); fs.mkdirSync(DOSSIER_N, { recursive: true }); } catch (e) { /* déjà là */ }
/** 🧹 écran net (08/12) : pendant la course, ni barre du haut ni son ✕, ni pastilles des pilotes, ni ligne d'état ; le bandeau balise + chrono et son ✕ restent */
const net = () => { const P = typeof GP_PLEIN !== "undefined" && GP_PLEIN, o = P && P.o, vu = s => [...(o ? o.querySelectorAll(s) : [])].some(e => e.getClientRects().length > 0);
  const h = o && o.querySelector(".ori-hud"), r = h && h.getBoundingClientRect(), e = document.elementFromPoint(innerWidth * 0.5, innerHeight * 0.4);
  return o ? { net: o.classList.contains("net"), barre: vu(".gpp-bar"), x: vu(".gpp-fermer"), pastilles: vu(".gp-tags3"), etat: vu(".gp-st"), hud: !!(r && r.width && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight), oriX: vu(".ori-x"), carte: !!(e && e.closest(".gp-scene, .ori-b")) } : null; };
/** la carte n'est pas vide : capture du haut de l'écran, décodée dans la page, couleurs différentes (une page blanche ou noire en a 1 ou 2) */
const pixels = async p => { const v = p.viewportSize(), buf = await p.screenshot({ clip: { x: 0, y: 30, width: v.width, height: Math.round(v.height * .5) } });
  return p.evaluate(async b64 => { const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
    const x = c.getContext("2d"); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, s = new Set(); let m = 0, m2 = 0, n = 0;
    for (let i = 0; i < d.length; i += 4 * 29) { const l = d[i] + d[i + 1] + d[i + 2]; s.add((d[i] >> 4) + "," + (d[i + 1] >> 4) + "," + (d[i + 2] >> 4)); m += l; m2 += l * l; n++; }
    const moy = m / n; return { couleurs: s.size, ecart: Math.round(Math.sqrt(Math.max(0, m2 / n - moy * moy))) }; }, buf.toString("base64")); };
/** attend que le ▶ soit actif (carte prête) ou que le message « carte indisponible » apparaisse */
const attendreGo = p => p.waitForFunction(() => !!document.querySelector("[data-ori-go]:not([disabled]), .ori-err"), null, { timeout: 25000 }).then(() => true, () => false);
const NOMS = ["Théo", "Kévin", "Clément", "Devlin"];
const donnees = session => ({ ok: true, version: 84, genere: "2026-12-13T10:00:00", majTexte: "", enveloppes: ["PEA"], personnes: NOMS.map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
let nOk = 0, nKo = 0;
const ok = (c, m, d) => { if (c) { nOk++; console.log("OUI " + m); } else { nKo++; console.log("NON " + m + (d !== undefined ? " → " + JSON.stringify(d).slice(0, 300) : "")); } };

async function course(b, sombre, nouveaux, role, vp, opt) {
  opt = opt || {};
  const th = (sombre ? "sombre" : "clair") + (role === "admin" ? " · admin" : "") + (opt.apercu ? " · aperçu" : "") + (opt.perdu ? " · carte 3D coupée" : "") + (nouveaux.length ? "" : " · bascule fermée") + (vp ? " · paysage " + vp.w + "×" + vp.h : "");
  if (process.env.SEUL && !process.env.SEUL.split("|").some(x => th === x)) return;   // SEUL="clair|sombre · aperçu" : seulement ces passages
  const ctx = await b.newContext({ viewport: { width: vp ? vp.w : 390, height: vp ? vp.h : 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], envois = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  const srv = { t0: 0, mes: {}, p: 0, np: 0, pc: 0, b: 0, faux: 0 };   // faux : secondes de pause « déjà prises » ajoutées (test de la limite des 15 min)   // faux serveur : UNE course par pilote (2e départ = reprise, même jeton, temps écoulé), mon temps après l'arrivée
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); envois.push(c);
    if (c.action === "avent" && c.op === "debut") { const ess = !nouveaux.length, rp = !ess && srv.t0 > 0, maint = Date.now();
      if (!ess && srv.mes.orientation !== undefined) return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false, erreur: "saisie", message: "Une seule tentative : ta course d'orientation est terminée." }) });
      if (!ess && !srv.t0) srv.t0 = maint;
      if (rp && srv.p) srv.p = 0;   // ⏸ une pause jamais reprise ne compte pas (comme le vrai serveur)
      return p.evaluate(() => ORI_EXEMPLE.abudhabi).then(bal => r.fulfill({ contentType: "application/json", body: JSON.stringify(Object.assign({ ok: true, jeton: "JETON-TEST", balises: bal, circuit: "abudhabi" }, ess ? { essai: true } : {}, rp ? { reprise: true, depuis: (maint - srv.t0) / 1000 - srv.pc, pauses: { n: srv.np, s: srv.pc } } : {})) })); }
    const js = o => r.fulfill({ contentType: "application/json", body: JSON.stringify(o) });   // ⏸ faux serveur de la pause : son heure, 3 pauses, 15 min (comme Orientation.js)
    if (c.action === "avent" && c.op === "pause") { if (c.jeton !== "JETON-TEST") return js({ ok: false, erreur: "saisie", message: "Course introuvable." }); if (srv.p) return js({ ok: true, pause: true, deja: true, n: srv.np, s: srv.pc + srv.faux });
      if (srv.np >= 3) return js({ ok: false, erreur: "saisie", message: "Plus de pause possible (3 au plus).", n: srv.np, s: srv.pc + srv.faux }); srv.p = Date.now(); srv.np++; return js({ ok: true, pause: true, n: srv.np, s: srv.pc + srv.faux }); }
    if (c.action === "avent" && c.op === "reprise") { const cr = srv.p ? Math.max(0, Math.min((Date.now() - srv.p) / 1000, 900 - srv.pc - srv.faux)) : 0; srv.pc += cr; srv.p = 0; return js({ ok: true, pause: false, credit: cr, n: srv.np, s: srv.pc + srv.faux }); }
    if (c.action === "avent" && c.op === "balise") { srv.b = Date.now(); if (srv.p) srv.p = 0; }
    if (c.action === "avent" && c.op === "score") srv.mes.orientation = c.score;
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, repart: 1, ouvert: true, accepte: true, mes: srv.mes, nouveaux }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees(role === "admin" ? { role: "admin" } : { role: "perso", nom: "Kévin" })) }); });
  // le 9/12 à 10 h, mais l'heure avance vraiment (le chrono doit tourner)
  if (opt.perdu) await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext;   // 📱 le téléphone coupe la 3D (contexte WebGL perdu), comme sur l'iPhone de Théo
    HTMLCanvasElement.prototype.getContext = function (t, o) { const c = g.call(this, t, o); if (/webgl/.test(t) && c && !(window.__coupes || (window.__coupes = new WeakSet())).has(c)) { window.__coupes.add(c); setTimeout(() => { try { c.getExtension("WEBGL_lose_context").loseContext(); } catch (e) { } }, 50); } return c; }; });
  await p.addInitScript(adm => { if (adm) sessionStorage.setItem("versus.adminOn", "1"); const OFF = Date.parse("2026-12-09T10:00:00") - Date.now(), _D = Date;
    class D2 extends _D { constructor(...a) { if (a.length) super(...a); else super(_D.now() + OFF); } static now() { return _D.now() + OFF; } } window.Date = D2;
    window.VERSUS_LEGER = true; localStorage.setItem("versus.cle", "x");
    ["q3dAffichette", "tuto1", "aventRepart", "lutinVu", "bullePortrait", "chauffe1", "saison1", "ecurieTeaser"].forEach(k => localStorage.setItem("versus." + k, "1")); }, role === "admin");
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll(".tuto").forEach(x => x.remove()));

  // 0. la bascule
  await p.evaluate(() => { allerA("trophees"); chargerAvent(true); }); await p.waitForTimeout(1500);
  if (role !== "admin" && !nouveaux.length) {
    const v = await p.evaluate(() => { ouvrirCaseAvent(9); const o = document.querySelector(".av-case"); const r = { t: o ? o.innerText : "", bt: !!(o && o.querySelector("[data-ori-partir]")), jdj: jxJeuDuJour(), vus: jxJeuxVus(), roi: avJeuxClasses(), ico: icoCase(9) }; return r; }); await p.waitForTimeout(400);
    ok(/potins de l'Atelier/i.test(v.t) && !v.bt && !/orientation/i.test(v.t) && v.ico === "🔧", th + " · un joueur voit toujours « Les potins de l'Atelier » (pas la course)", v.t.slice(0, 120));
    ok(v.jdj !== "orientation" && !v.vus.includes("orientation") && !v.roi.includes("orientation"), th + " · la course n'apparaît nulle part pour lui (jeu du jour, jeux vus, course au roi)", v);
    await p.screenshot({ path: path.join(DOSSIER, "0-joueur-potins-" + th.split(" ")[0] + ".png") });
    ok(err.length === 0, th + " · 0 erreur JS", err.slice(0, 3)); await ctx.close(); return; }

  // 1. la case 9
  if (opt.ailleurs) await p.evaluate(() => { try { jxChoisir("jeux"); GP_ETAPE = 1; GP_CHAUFFE = false; ETAT.gp2d = "1"; garder(); rendreTrophees(); } catch (e) { } });   // 🩹 09/12 (Kévin) : Podium laissé sur 🎮 Jeux, une autre manche, en 2D
  if (opt.apercu) { await p.evaluate(() => apercuAvent()); await p.waitForTimeout(600); }
  const c = await p.evaluate(() => { ouvrirCaseAvent(9); const o = document.querySelector(".av-case");
    return { o: !!o, t: o ? o.innerText : "", bt: !!(o && o.querySelector("[data-ori-partir]")), case9: caseAvent(9).type, fant: !!(o && o.querySelector("[class*=fantome], [data-fantome]")) }; });
  ok(c.o && c.case9 === "orientation", th + " · la case 9 s'ouvre sur la course d'orientation", c.case9);
  ok(c.bt && /dans l'ordre/i.test(c.t) && /⚠️ Une seule tentative/.test(c.t) && (role === "admin" && (!nouveaux.length || opt.apercu) ? /Partir \(essai\)/ : /Partir \(une seule fois\)/).test(c.t) && /▶ Partir/.test(c.t) && /Pause possible 3 fois, 15 min/.test(c.t) && /chrono continue/.test(c.t), th + " · règles (« ⚠️ Une seule tentative », « dans l'ordre », ▶ pour partir, ⏸ 3 fois / 15 min, « le chrono continue » si on quitte) et bouton « Partir »", c.t.slice(0, 600));
  ok(!/Rejoue autant/i.test(c.t), th + " · plus de « rejoue autant que tu veux » dans la case");
  ok(!c.fant && !/fantôme/i.test(c.t), th + " · aucun fantôme");
  if (role === "admin" && !nouveaux.length) ok(/Essai admin/.test(c.t), th + " · l'admin voit la course avec la mention « Essai admin : rien n'est envoyé »", c.t.slice(0, 300));
  await p.waitForTimeout(500); await p.screenshot({ path: path.join(DOSSIER, "1-case-" + th.replace(/ · /g, "-").replace(/ /g, "") + ".png") });

  // 2. « Partir » (la case) → confirmation « une seule tentative » (avec « 📱 plein écran ») → « Oui, je pars » ouvre TOUT DE SUITE la carte en plein écran → gros ▶
  await p.click("[data-ori-partir]"); await p.waitForTimeout(400);
  const vraie = !(role === "admin" && (!nouveaux.length || opt.apercu)), conf = await p.evaluate(() => { const c = document.querySelector(".une-conf"); return c ? c.innerText : ""; });
  ok(/Une seule tentative/i.test(conf) && /pas entre deux réunions/.test(conf) && /Plus tard/i.test(conf) && /Oui, je pars/.test(conf) && /plein écran/.test(conf) && /gros ▶ Partir/.test(conf) && /Pause possible 3 fois/.test(conf) && (vraie || /Essai/.test(conf)),
    th + " · « Partir » ouvre d'abord la confirmation « ⚠️ Une seule tentative » (📱 plein écran, ▶, ⏸ 3 fois" + (vraie ? "" : ", essai : rien n'est envoyé") + ")", conf.slice(0, 400));
  await p.screenshot({ path: path.join(DOSSIER, "1b-confirmation-" + th.replace(/ · /g, "-").replace(/ /g, "") + ".png") });
  await p.click('.une-conf [data-uc="non"]'); await p.waitForTimeout(300);
  { const rien = await p.evaluate(() => ({ c: !!document.querySelector(".une-conf"), ori: !!ORI, plein: !!GP_PLEIN, cas: !!document.querySelector(".av-case") }));
    ok(!rien.c && !rien.ori && !rien.plein && rien.cas && !envois.some(e => e.op === "debut"), th + " · « Plus tard » : rien ne s'ouvre, rien ne part (la case reste)", rien); }
  await p.click("[data-ori-partir]"); await p.waitForTimeout(400); await p.click('.une-conf [data-uc="oui"]'); await p.waitForTimeout(300);
  { const im = await p.evaluate(() => ({ plein: !!GP_PLEIN, ori: !!ORI, cas: !!document.querySelector(".av-case"), btnPlein: !!document.querySelector("#gp-plein-gros") && document.querySelector("#gp-plein-gros").getClientRects().length > 0 && !document.querySelector("#gp-plein-gros").closest(".gp-plein") }));
    ok(im.plein && im.ori && !im.cas, th + " · « Oui, je pars » ouvre TOUT DE SUITE la carte en plein écran (pas de bouton plein écran à chercher)", im); }
  const pret = await attendreGo(p);
  const av = await p.evaluate(() => ({ plein: !!GP_PLEIN, net: !!(GP_PLEIN && GP_PLEIN.o.classList.contains("net")), dep: (document.querySelector(".ori-dep") || {}).innerText || "", go: !!document.querySelector("[data-ori-go]:not([disabled])"),
    t0: ORI && ORI.t0, hud: !!document.querySelector(".ori-hud"), b: document.querySelectorAll(".ori-b").length, conf: !!document.querySelector(".une-conf"), err: (document.querySelector(".ori-err") || {}).innerText || "", case: !!document.querySelector(".av-case") }));
  if (opt.perdu) {   // 📱 la 3D coupée par le téléphone : un message clair et « Réessayer », jamais un écran vide ; rien n'est parti
    const vis = await p.evaluate(() => { const e = document.querySelector(".ori-err"), r = e && e.getBoundingClientRect(), sc = document.querySelector("#gp-piste .gp-scene");
      return { e: !!(r && r.width > 200 && r.top >= 0 && r.bottom <= innerHeight), scene: sc ? getComputedStyle(sc).visibility : "", dep: !!document.querySelector(".ori-dep") && getComputedStyle(document.querySelector(".ori-dep")).display, go: !!document.querySelector(".ori-go") && getComputedStyle(document.querySelector(".ori-go")).display }; });
    if (process.env.DBG) console.log(await p.evaluate(() => { const cv = GP_INST && GP_INST.boite.querySelector("canvas"); return { api: GP_INST && GP_INST.api.type, n: GP_INST && GP_INST.boite.querySelectorAll("canvas").length, gl: cv && String(cv.oriGl), lost: cv && cv.oriGl && cv.oriGl.isContextLost(), perdu: cv && cv.oriPerdu, rel: GP_RELANCES }; }));
    ok(!envois.some(e => e.action === "avent" && e.op === "debut") && !av.t0, th + " · carte 3D impossible : la tentative n'est pas consommée (aucun départ demandé, pas de chrono)");
    ok(pret && /ne s'affiche pas/.test(av.err) && /Réessayer/.test(av.err) && /Rien n'est parti/.test(av.err) && !av.go && !av.t0 && vis.e && vis.scene === "hidden" && vis.dep === "none" && vis.go === "none", th + " · carte 3D coupée : message « La carte 3D ne s'affiche pas » + « ↻ Réessayer » (fond sombre, pas d'écran blanc), ▶ inactif", { pret, vis, go: av.go, t0: av.t0, err: av.err });
    ok(!envois.some(e => e.action === "avent" && e.op === "debut"), th + " · carte coupée : rien n'est parti (pas de départ demandé)");
    await p.screenshot({ path: path.join(DOSSIER_N, "orientation-carte-indisponible-" + th.split(" ")[0] + ".png") });
    await p.click("[data-ori-re]"); await p.waitForTimeout(500);
    const re = await p.evaluate(() => ({ ori: !!ORI, err: !!document.querySelector(".ori-err"), dep: !!document.querySelector(".ori-dep"), plein: !!GP_PLEIN }));
    ok(re.ori && !re.err && re.dep && re.plein, th + " · « ↻ Réessayer » relance la carte (le message s'efface, l'encadré du départ revient)", re);
    await p.waitForSelector(".ori-err", { timeout: 20000 }).catch(() => null);
    await p.click("[data-ori-errx]"); await p.waitForTimeout(500);
    const fx = await p.evaluate(() => ({ ori: !!ORI, plein: !!GP_PLEIN }));
    ok(!fx.ori && !fx.plein, th + " · « ✕ Fermer » referme la carte sans rien lancer", fx);
    ok(err.length === 0, th + " · 0 erreur JS", err.slice(0, 3)); await ctx.close(); return; }
  { const g = await p.evaluate(() => { const b = document.querySelector(".ori-go"), r = b && b.getBoundingClientRect(); return r ? { cx: (r.left + r.right) / 2 / innerWidth, cy: (r.top + r.bottom) / 2 / innerHeight, w: r.width, t: b.innerText } : null; });
    ok(g && Math.abs(g.cx - .5) < .05 && g.cy > .25 && g.cy < .6 && g.w >= 100 && /▶/.test(g.t) && /Partir/.test(g.t), th + " · un gros ▶ « Partir » au centre de la carte", g); }
  ok(pret && av.plein && av.net && av.go && !av.t0 && !av.hud && !av.b && !av.conf && !av.case && !av.err, th + " · la carte est en plein écran (écran net) avec seulement ▶ et l'encadré du départ, rien de lancé", av);
  ok(/Le chrono part quand tu (touches|cliques sur) le gros ▶ Partir/.test(av.dep) && /Pause : 3 fois, 15 min/.test(av.dep) && /Plus tard/.test(av.dep), th + " · l'encadré dit : le chrono part au ▶, ⏸ 3 fois / 15 min", av.dep);
  { const px = await pixels(p); ok(px.couleurs >= 25 && px.ecart >= 8, th + " · la carte 3D n'est pas vide (" + px.couleurs + " couleurs, écart " + px.ecart + ")", px); }
  { const n = await p.evaluate(net); ok(n && n.net && !n.barre && !n.x && !n.pastilles && !n.etat, th + " · 🧹 écran net dès l'ouverture (ni barre du haut ni ✕ du plein écran, ni pastilles)", n); }
  await p.waitForTimeout(2000);
  { const t = await p.evaluate(() => ({ t0: ORI && ORI.t0, e: oriEcoule(), hud: !!document.querySelector(".ori-hud") }));
    ok(!t.t0 && t.e === 0 && !t.hud && !envois.some(e => e.action === "avent" && ["debut", "pause", "reprise", "balise", "score"].includes(e.op)), th + " · 2 s plus tard, toujours rien : pas de chrono, pas de départ demandé, pas de balise (rien ne part avant ▶)", t); }
  await p.screenshot({ path: path.join(DOSSIER, "1c-avant-depart-" + th.replace(/ · /g, "-").replace(/ /g, "") + ".png") });
  if (!vp) await p.screenshot({ path: path.join(DOSSIER_N, "orientation-1-avant-depart-" + (opt.apercu ? "apercu-" : role === "admin" ? "admin-" : "") + th.split(" ")[0] + ".png") });
  // ▶ : le départ, sans autre question (la confirmation a été donnée dans la case)
  await p.click("[data-ori-go]"); await p.waitForTimeout(300);
  ok(!(await p.evaluate(() => !!document.querySelector(".une-conf"))), th + " · ▶ part tout de suite (pas de 2e confirmation)");
  await p.waitForTimeout(2500);
  const d = await p.evaluate(() => ({ ori: !!ORI, k: ORI && ORI.k, n: ORI && ORI.b && ORI.b.length, hud: !!document.querySelector("#gp-piste .ori-hud"), plein: !!GP_PLEIN, mode: GP_INST.api.mode(), circ: document.getElementById("gp-piste").dataset.circuit,
    hudT: (document.querySelector(".ori-hud") || {}).innerText || "", dep: !!document.querySelector(".ori-dep"), t: oriEcoule(), pause: !!document.querySelector(".ori-hud .ori-p:not([disabled])") }));
  if (!opt.apercu) ok(envois.some(e => e.action === "avent" && e.op === "debut" && e.jeu === "orientation"), th + " · ▶ demande le départ au serveur (jeton, balises)");
  ok(!d.dep && d.t > 1 && d.t < 6 && d.pause, th + " · après ▶ : l'encadré disparaît, le chrono tourne (" + (d.t || 0).toFixed(1) + " s), bouton ⏸ dans le bandeau", d);
  ok(d.ori && d.hud && d.n === 6 && d.k === 0 && d.mode === "helico" && d.circ === "abudhabi", th + " · Visite 3D de l'Atelier du Père Noël, bandeau « Balise 1/6 » + chrono", d);
  ok(/Balise\s*1\s*\/6/.test(d.hudT.replace(/\n/g, " ")), th + " · le bandeau dit Balise 1/6", d.hudT);
  { const n = await p.evaluate(net); ok(n && n.net && !n.barre && !n.x && !n.pastilles && !n.etat && n.hud && n.oriX && n.carte, th + " · 🧹 écran net pendant la course : ni barre du haut ni ✕ du plein écran, ni pastilles, ni ligne d'état ; le bandeau balise + chrono et son ✕ restent, la carte reçoit les gestes", n); }

  if (role === "admin" && (!nouveaux.length || opt.apercu)) {
    const e = await p.evaluate(() => ({ essai: ORI && ORI.essai, ap: !!document.querySelector(".ori-ap") }));
    ok(e.essai && e.ap, th + " · l'essai de l'admin est marqué « aperçu / essai » : son temps ne sera pas envoyé", e);
    if (opt.apercu) {   // 💡 9. les indices
      const etat = () => p.evaluate(() => { const z = document.querySelector(".ori-zone"), ind = document.querySelector(".ori-ind"), a = GP_INST.api, k = ORI.k, q = ORI.b[k], e = a.projeter(q);
        const p1 = z && z.querySelector(".ori-z1"), p2 = z && z.querySelector(".ori-z2"), vis = !!(z && getComputedStyle(z).display !== "none");
        const dans = (pp) => !!(pp && pp.getAttribute("d") && e && e.x !== undefined && pp.isPointInFill(new DOMPoint(e.x, e.y)));
        const Zs = ORI.z && ORI.z[k], dist = c => c ? Math.hypot(q[0] - c[0], q[2] - c[1]) : -1;
        const r = ind && !ind.hidden ? ind.getBoundingClientRect() : null;
        return { k, s: oriRecherche(), vis, ind: ind && !ind.hidden && getComputedStyle(ind).display !== "none" ? ind.innerText : "", indDans: !!(r && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.top >= 0),
          d1: p1 ? (p1.getAttribute("d") || "").length : 0, d2: p2 ? (p2.getAttribute("d") || "").length : 0, dans1: dans(p1), dans2: dans(p2),
          c1: Zs ? dist(Zs.c[0]) : -1, c2: Zs ? dist(Zs.c[1]) : -1, cc: Zs ? Math.hypot(Zs.c[0][0] - Zs.c[1][0], Zs.c[0][1] - Zs.c[1][1]) : -1 }; });
      const avancer = s => p.evaluate(s => { ORI.t0 -= s * 1000; if (typeof cameraAuDepart === "function") cameraAuDepart(); GP_INST.api.reveiller && GP_INST.api.reveiller(); }, s);
      const z0 = await etat();
      ok(z0.s < 60 && !z0.vis && /^💡 Indice dans \d+ s$/.test(z0.ind), th + " · 💡 pas de cercle avant 1 minute, mais le compte à rebours (" + z0.s.toFixed(1) + " s)", z0);
      await avancer(50 - z0.s); await p.waitForTimeout(800); { const z = await etat(); ok(!z.vis && /^💡 Indice dans (9|10) s$/.test(z.ind), th + " · 💡 à 50 s : « Indice dans 10 s », toujours pas de cercle", z); }
      await avancer(11); await p.waitForTimeout(1500);
      const z1 = await etat();
      ok(z1.vis && z1.d1 > 50 && !z1.d2 && /Indice/.test(z1.ind) && /n°1/.test(z1.ind) && /cercle jaune/.test(z1.ind) && z1.indDans, th + " · 💡 à 1 minute : grand cercle jaune au sol + bandeau « Indice : la balise n°1 est dans le cercle jaune »", z1);
      ok(z1.dans1 && z1.c1 >= 20 && z1.c1 <= 60, th + " · 💡 la balise est DANS le grand cercle (à l'écran), sans être au centre (" + z1.c1.toFixed(0) + " m du centre, rayon 90)", z1);
      await p.screenshot({ path: path.join(DOSSIER, "indice-1-grand-cercle-" + th.split(" ")[0] + ".png") });
      await avancer(50); await p.waitForTimeout(800); { const z = await etat(); ok(z.vis && !z.d2, th + " · 💡 à 1 min 50 : toujours le grand cercle seul", z); }
      await avancer(10); await p.waitForTimeout(1500);
      const z2 = await etat();
      ok(z2.vis && z2.d1 > 50 && z2.d2 > 50 && /Plus près/.test(z2.ind) && /n°1 est dans le cercle orange/.test(z2.ind), th + " · 💡 à 2 minutes : petit cercle orange en plus, bandeau « Plus près »", z2);
      ok(z2.dans2 && z2.dans1 && z2.c2 >= 8 && z2.c2 <= 26 && z2.cc + 40 <= 90, th + " · 💡 la balise est DANS le petit cercle (" + z2.c2.toFixed(0) + " m du centre, rayon 40), lui-même dans le grand", z2);
      await p.screenshot({ path: path.join(DOSSIER, "indice-2-petit-cercle-" + th.split(" ")[0] + ".png") });
      { const fl = await p.evaluate(async () => { const f = window.majOrientation, ms = []; window.majOrientation = (a, pi) => { const t = performance.now(); f(a, pi); ms.push(performance.now() - t); };
          const a = GP_INST.api, q = ORI.b[0]; for (const [z, o] of [[.6, .5], [.3, 1.5], [.15, 2.5], [1, 3.5]]) { a.viser([q[0], q[2]], z, .6, o); a.reveiller && a.reveiller(); await new Promise(r => setTimeout(r, 700)); }
          window.majOrientation = f; cameraAuDepart(); ms.sort((x, y) => x - y); return { n: ms.length, moy: ms.reduce((s, x) => s + x, 0) / Math.max(1, ms.length), p95: ms[Math.floor(ms.length * .95)] || 0 }; });
        await p.waitForTimeout(800);
        ok(fl.n > 20 && fl.moy < 1.5 && fl.p95 < 4, th + " · 💡 fluidité avec les deux cercles pendant que la caméra bouge (moyenne " + fl.moy.toFixed(2) + " ms, 95 % sous " + fl.p95.toFixed(2) + " ms, " + fl.n + " images)", fl); }
      { const fixe = await p.evaluate(() => { const a = JSON.stringify(oriZones(0).c); delete ORI.z; return a === JSON.stringify(oriZones(0).c); });
        ok(fixe, th + " · 💡 les cercles d'une balise sont toujours les mêmes (recalculés à l'identique, donc aussi en reprise)"); }
      await p.click(".ori-p"); await p.waitForTimeout(800);
      const zp = await p.evaluate(() => { const z = document.querySelector(".ori-zone"), ind = document.querySelector(".ori-ind"); return { z: !!z && getComputedStyle(z).display !== "none", ind: !!ind && !ind.hidden && getComputedStyle(ind).display !== "none", pause: !!ORI.pause }; });
      ok(zp.pause && !zp.z && !zp.ind, th + " · 💡 en pause : ni cercle ni bandeau d'indice", zp);
      await p.click("[data-ori-reprendre]"); await p.waitForTimeout(800);
      const zr = await etat();
      ok(zr.vis && zr.d2 > 50 && /Plus près/.test(zr.ind), th + " · 💡 après la pause, l'indice revient", zr);
      await p.evaluate(() => { const b = document.querySelector('.ori-b[data-ori="0"]'); toucherBalise(0, b); }); await p.waitForTimeout(500);
      const zt = await etat();
      ok(zt.k === 1 && !zt.vis && /^💡 Indice dans (5\d|60) s$/.test(zt.ind) && zt.s < 3, th + " · 💡 balise touchée : l'indice disparaît, le compte à rebours de la recherche de la n°2 repart de zéro (" + zt.s.toFixed(1) + " s)", zt);
      await avancer(61); await p.waitForTimeout(1200);
      const zk = await etat();
      ok(zk.vis && /n°2/.test(zk.ind) && zk.dans1, th + " · 💡 balise n°2 : 1 minute plus tard, son propre grand cercle (qui la contient)", zk);
      await p.evaluate(() => { const b = document.querySelector('.ori-b[data-ori="1"]'); toucherBalise(1, b); }); await p.waitForTimeout(300);
    }
    await p.click(".ori-p"); await p.waitForTimeout(1500);
    const pz = await p.evaluate(() => ({ v: !!document.querySelector(".ori-voile"), ok: !!(ORI.pause && ORI.pause.ok), t: oriEcoule() }));
    await p.click("[data-ori-reprendre]"); await p.waitForTimeout(400);
    const pz2 = await p.evaluate(() => ({ v: !!document.querySelector(".ori-voile"), pc: ORI.pc }));
    ok(pz.v && pz.ok && !pz2.v && pz2.pc >= 1, th + " · ⏸ pause et ▶ reprise marchent aussi dans l'essai (" + (pz2.pc || 0).toFixed(1) + " s retirées)", { pz, pz2 });
    await p.evaluate(() => { ORI.passes = [3, 6, 9, 12, 15, 18]; ORI.k = 6; finirOrientation(); }); await p.waitForTimeout(800);
    ok(!envois.some(x => x.action === "avent" && ["score", "pause", "reprise", "balise"].includes(x.op)), th + " · arrivée de l'essai admin : aucun score, aucune pause envoyés au serveur");
    if (opt.apercu) ok(!envois.some(x => x.action === "avent" && ["debut", "balise", "pause", "reprise", "score"].includes(x.op)), th + " · aperçu admin : RIEN n'est envoyé (ni départ, ni balise, ni pause, ni score ; seule la lecture de l'état du calendrier)", envois.filter(x => x.action === "avent").map(x => x.op));
    ok(err.length === 0, th + " · 0 erreur JS", err.slice(0, 3)); await ctx.close(); return; }
  // 3. vue d'ensemble : rien de visible
  const vis0 = await p.evaluate(() => [...document.querySelectorAll(".ori-b")].filter(b => +b.style.opacity > 0).length);
  { const ac = await p.evaluate(() => ({ t: oriAide("orientation"), a: JEUX_AVENT.orientation.aide })); ok(/Au bout d'1 minute, une zone s'allume sur la carte, puis une plus petite au bout de 2 minutes/.test(ac.t) && /Au bout d'1 minute/.test(ac.a) && !/Aucun indice/.test(ac.t + ac.a), th + " · 💡 règles : « Bloqué ? Au bout d'1 minute, une zone s'allume… » (plus de « Aucun indice »)", ac); }
  ok(vis0 === 0, th + " · vue d'ensemble : aucune balise visible", vis0);

  // fluidité : coût du calcul des balises à chaque image (mesuré pendant les déplacements du robot)
  await p.evaluate(() => { const f = window.majOrientation; window.__oriMs = []; window.majOrientation = (a, pi) => { const t = performance.now(); f(a, pi); window.__oriMs.push(performance.now() - t); }; });

  // 4-5. robot : va voir chaque balise ; une fois dans le désordre
  const voir = i => p.evaluate(async i => { const a = GP_INST.api, q = ORI.b[i]; let best = null;
    for (const orb of [undefined, 1.6, 3.2, 4.8]) { a.viser([q[0], q[2]], .06, .55, orb); a.reveiller && a.reveiller(); await new Promise(r => setTimeout(r, 1400));
      const b = document.querySelector('.ori-b[data-ori="' + i + '"]'), r = b && b.getBoundingClientRect();
      best = { vu: b && b.dataset.vu === "1", op: b && +b.style.opacity, num: b && b.classList.contains("num"), pe: b && b.style.pointerEvents, dans: !!r && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, n: b && b.querySelector(".ori-n").textContent };
      if (best.vu && best.num && best.pe === "auto" && best.dans) break; }
    return best; }, i);
  /** de loin (zoom moyen, juste au-dessus de la balise) : rien */
  const deLoin = i => p.evaluate(async i => { const a = GP_INST.api, q = ORI.b[i]; a.viser([q[0], q[2]], .25, .55, 0); a.reveiller && a.reveiller(); await new Promise(r => setTimeout(r, 1400));
    const b = document.querySelector('.ori-b[data-ori="' + i + '"]'); return { vu: b && b.dataset.vu === "1", op: b && +b.style.opacity }; }, i);
  const touche = i => p.evaluate(i => { document.querySelector('.ori-b[data-ori="' + i + '"]').click(); return ORI ? ORI.k : "fin"; }, i);
  const v2 = await voir(1);
  ok(v2.vu && v2.num && v2.n === "2", th + " · de près, la balise n°2 se voit avec son numéro", v2);
  const k0 = await touche(1); const toast1 = await p.evaluate(() => (document.querySelector(".toast") || {}).innerText || "");
  ok(k0 === 0, th + " · balise n°2 touchée avant la n°1 : ne compte pas", { k0, toast1 });
  for (let i = 0; i < 6; i++) {
    const l = await deLoin(i);
    ok(!l.vu && !(l.op > 0), th + " · balise n°" + (i + 1) + " invisible de loin (zoom moyen, pile au-dessus d'elle)", l);
    const v = await voir(i);
    ok(v.vu && v.num && v.pe === "auto" && v.dans && v.n === String(i + 1), th + " · balise n°" + (i + 1) + " trouvée par le robot : visible, numérotée, touchable", v);
    if (i === 2) { const jf = await p.evaluate(() => { const dans = e => { if (!e || !e.getClientRects().length || getComputedStyle(e).visibility === "hidden") return false; const r = e.getBoundingClientRect(); return r.width >= 44 && r.height >= 44 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && !!document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2).closest(".p3-joy"); };
      return { ordi: document.documentElement.classList.contains("ordi"), joy: dans(document.querySelector(".p3-joy")), fleches: [...document.querySelectorAll(".p3-incl button")].map(dans) }; });   // 🕹️ 15/12 (Théo) : les flèches ▲▼ manquaient dans la course
      if (jf.ordi) ok(!jf.joy, th + " · 🕹️ ordinateur (souris) : pas de joystick, rien ne change", jf); else ok(jf.joy && jf.fleches.length === 2 && jf.fleches.every(Boolean), th + " · 🕹️ de près : le joystick et les deux flèches ▲▼ sont là, dans l'écran, touchables (44 px)", jf); }
    if (i === 2) { await p.screenshot({ path: path.join(DOSSIER, "2-balise-" + th.split(" ")[0] + ".png") }); await p.screenshot({ path: path.join(DOSSIER_N, "orientation-2-en-course-" + (vp ? "paysage-" : "portrait-") + th.split(" ")[0] + ".png") }); }
    const k = await touche(i); if (i < 5) ok(k === i + 1, th + " · balise n°" + (i + 1) + " validée", k);
    if (i === 2) {   // ⏸ la pause : carte couverte, balises éteintes, chrono arrêté, comptée par le serveur
      await p.click(".ori-p"); await p.waitForTimeout(800);
      const vz = await p.evaluate(() => { const v = document.querySelector(".ori-voile"), r = v && v.getBoundingClientRect(), pts = [[.5, .3], [.2, .6], [.8, .8], [.5, .05]].map(([x, y]) => document.elementFromPoint(innerWidth * x, innerHeight * y));
        return { v: !!v, couvre: !!(r && r.left <= 0 && r.top <= 0 && r.right >= innerWidth - 1 && r.bottom >= innerHeight - 1), dessus: pts.every(e => e && e.closest(".ori-voile")), fond: v && getComputedStyle(v).backgroundColor,
          eteintes: [...document.querySelectorAll(".ori-b")].every(b => getComputedStyle(b).opacity === "0" && getComputedStyle(b).pointerEvents === "none"), ok: !!(ORI.pause && ORI.pause.ok), pts: pts.map(e => e && e.className && String(e.className).slice(0, 20)), t: v ? v.innerText : "" }; });
      ok(vz.v && vz.couvre && vz.dessus && vz.ok && /rgb\(11, 15, 24\)/.test(vz.fond) && /En pause/.test(vz.t) && /Reprendre/.test(vz.t) && /repart tout seul/.test(vz.t), th + " · ⏸ pause : un voile opaque couvre toute la carte (« En pause », « ▶ Reprendre »)", vz);
      ok(vz.eteintes, th + " · ⏸ pause : toutes les balises sont éteintes (invisibles, intouchables)");
      ok(envois.some(e => e.action === "avent" && e.op === "pause" && e.jeton === "JETON-TEST"), th + " · ⏸ la pause est envoyée au serveur (heure du serveur, jeton de la course)");
      const kz = await p.evaluate(() => { const b = document.querySelector('.ori-b[data-ori="' + ORI.k + '"]'); toucherBalise(ORI.k, b); return ORI.k; });
      const t1 = await p.evaluate(() => oriEcoule()); await p.waitForTimeout(3000); const t2 = await p.evaluate(() => oriEcoule());
      ok(kz === 3 && t1 === t2, th + " · ⏸ en pause : une balise touchée ne compte pas, le chrono est arrêté (" + t1.toFixed(1) + " s → " + t2.toFixed(1) + " s)", { kz, t1, t2 });
      if (!vp) await p.screenshot({ path: path.join(DOSSIER_N, "orientation-3-en-pause-" + th.split(" ")[0] + ".png") });
      await p.click("[data-ori-reprendre]"); await p.waitForTimeout(800);
      const rz = await p.evaluate(() => ({ v: !!document.querySelector(".ori-voile"), pc: ORI.pc, np: ORI.np, t: oriEcoule() }));
      ok(!rz.v && rz.pc >= 3 && rz.np === 1 && rz.t >= t2 && rz.t < t2 + 2 && envois.some(e => e.op === "reprise"), th + " · ▶ Reprendre : le voile part, le chrono repart d'où il était (" + (rz.pc || 0).toFixed(1) + " s de pause retirées, comptées par le serveur)", rz);
      // limite : la pause s'arrête toute seule quand les 15 min sont prises (simulé : il n'en reste que 2 s)
      srv.faux = 900 - 2 - srv.pc; await p.click(".ori-p"); await p.waitForTimeout(4000); srv.faux = 0;
      const az = await p.evaluate(() => ({ v: !!document.querySelector(".ori-voile"), np: ORI.np, t: (document.getElementById("toast") || {}).innerText || "" }));
      ok(!az.v && az.np === 2 && /Pause terminée/.test(az.t) && envois.filter(e => e.op === "reprise").length >= 2, th + " · ⏸ limite de temps atteinte : le chrono repart tout seul (« Pause terminée »)", az);
      const dz = await p.evaluate(() => { const b = document.querySelector(".ori-p"); return { dis: b.disabled, lab: b.getAttribute("aria-label") }; });
      ok(dz.dis && /Plus de pause/.test(dz.lab), th + " · ⏸ 15 min de pause prises : plus de pause possible (bouton éteint)", dz);
      await p.evaluate(() => { ORI.ps = 0; poserVoileOri(); });   // on oublie les 15 min (test) pour vérifier la limite du nombre de pauses
      await p.click(".ori-p"); await p.waitForTimeout(700); await p.click("[data-ori-reprendre]"); await p.waitForTimeout(700);
      const lz = await p.evaluate(() => { const b = document.querySelector(".ori-p"); return { np: ORI.np, dis: b && b.disabled, lab: b && b.getAttribute("aria-label") }; });
      await p.evaluate(() => pauseOrientation()); await p.waitForTimeout(300);
      ok(lz.np === 3 && lz.dis && /Plus de pause/.test(lz.lab) && !(await p.evaluate(() => !!ORI.pause)), th + " · ⏸ après 3 pauses, le bouton ⏸ est éteint (« Plus de pause possible »)", lz);
    }
    if (i === 1) {   // ⚠️ on quitte en route : le chrono continue, et on reprend à la balise n°3
      const avant = await p.evaluate(() => ORI.passes[1]);
      await p.click(".ori-x"); await p.waitForTimeout(400);
      const q = await p.evaluate(() => ({ ori: ORI, t: (document.getElementById("toast") || {}).innerText || "" }));
      ok(q.ori === null && /chrono continue/.test(q.t), th + " · ✕ en route : on quitte la carte, « le chrono continue »", q.t);
      { const n = await p.evaluate(net); ok(!n || (!n.net && n.barre && n.x), th + " · 🧹 course quittée : la barre du haut et son ✕ reviennent", n); }
      await p.evaluate(() => { try { if (GP_PLEIN) fermerPleinGP(); } catch (e) { } ouvrirCaseAvent(9); }); await p.waitForTimeout(3500);
      const cs = await p.evaluate(() => { const o = document.querySelector(".av-case"); return o ? o.innerText : ""; });
      ok(/Reprendre ma course/.test(cs) && /chrono tourne/.test(cs), th + " · la case propose « Reprendre ma course (le chrono tourne) »", cs.slice(0, 200));
      await p.click("[data-ori-partir]"); await attendreGo(p);
      const dr = await p.evaluate(() => (document.querySelector(".ori-dep") || {}).innerText || "");
      ok(/déjà lancée/.test(dr) && /Reprendre ma course/.test(dr + (await p.evaluate(() => (document.querySelector(".ori-go") || {}).innerText || ""))), th + " · reprise : la carte s'ouvre, l'encadré dit « Ta course est déjà lancée » et « ▶ Reprendre ma course »", dr);
      await p.click("[data-ori-go]"); await p.waitForTimeout(3000);
      ok(!(await p.evaluate(() => !!document.querySelector(".une-conf"))), th + " · reprise : pas de nouvelle confirmation");
      { const n = await p.evaluate(net); ok(n && n.net && !n.barre && n.hud, th + " · 🧹 reprise : de nouveau l'écran net", n); }
      const rp = await p.evaluate(() => ({ k: ORI && ORI.k, n: ORI && ORI.passes.length, t: oriEcoule(), j: ORI && ORI.jeton }));
      ok(rp.k === 2 && rp.n === 2 && rp.t > avant + 3 && rp.j === "JETON-TEST", th + " · reprise : même course (même jeton), balises 1 et 2 gardées, le chrono a continué (" + (rp.t || 0).toFixed(1) + " s)", rp);
      { const rs = await p.evaluate(() => ({ s: oriRecherche(), t: oriEcoule(), d: ORI.passes[1] }));
        ok(Math.abs(rs.s - (rs.t - rs.d)) < .3 && rs.s > 3, th + " · 💡 reprise : le temps de recherche de la n°3 compte depuis la balise n°2 (" + rs.s.toFixed(1) + " s, l'indice reprend où il en était)", rs); }
    }
  }
  await p.waitForTimeout(1500);
  const f = await p.evaluate(() => { const o = document.querySelector(".ori-fin"); const ms = window.__oriMs.slice().sort((a, b) => a - b);
    return { fin: !!o, t: o ? o.innerText : "", moy: ms.reduce((s, x) => s + x, 0) / ms.length, p95: ms[Math.floor(ms.length * .95)], n: ms.length }; });
  ok(f.fin && /Arrivée/.test(f.t) && !/Rejouer/.test(f.t) && /Calendrier/.test(f.t), th + " · panneau « Arrivée » : seulement « Calendrier », plus de « Rejouer »", f.t.slice(0, 200));
  { const n = await p.evaluate(net); ok(n && !n.net && n.barre && n.x, th + " · 🧹 arrivée : la barre du haut et son ✕ reviennent", n); }
  const tst = await p.evaluate(() => { const t = document.getElementById("toast"); return t ? t.hidden || getComputedStyle(t).display === "none" : true; });
  ok(tst, th + " · à l'arrivée, le message « Balise n°5 ! » ne reste pas affiché derrière");
  const sc = envois.find(e => e.action === "avent" && e.op === "score" && e.jeu === "orientation");
  ok(sc && sc.jeton === "JETON-TEST" && Array.isArray(sc.passes) && sc.passes.length === 6 && sc.passes.every((x, i) => i === 0 || x >= sc.passes[i - 1]) && sc.score === sc.passes[5],
    th + " · score envoyé : jeton, 6 passages croissants, temps = dernier passage", sc && { s: sc.score, n: sc.passes && sc.passes.length });
  { const brut = (srv.b - srv.t0) / 1000, net = brut - srv.pc;
    ok(sc && srv.pc >= 3 && Math.abs(sc.score - net) < 1.5 && sc.score < brut - 2.5, th + " · ⏸ temps final = temps du serveur à la dernière balise (" + brut.toFixed(1) + " s) moins les pauses comptées (" + srv.pc.toFixed(1) + " s) → " + (sc && sc.score) + " s", { brut, pc: srv.pc, s: sc && sc.score }); }
  ok(f.n > 50 && f.moy < 1.5 && f.p95 < 4, th + " · fluidité : calcul des balises léger à chaque image (moyenne " + (f.moy || 0).toFixed(2) + " ms, 95 % sous " + (f.p95 || 0).toFixed(2) + " ms, " + f.n + " images)", f);
  await p.screenshot({ path: path.join(DOSSIER, "3-arrivee-" + th.split(" ")[0] + ".png") }); await p.screenshot({ path: path.join(DOSSIER_N, "orientation-4-arrivee-" + (vp ? "paysage-" : "portrait-") + th.split(" ")[0] + ".png") });

  // 7 bis. cadence de la Visite avec la course (rejouer, puis mesurer les images pendant un déplacement)
  const ips = await p.evaluate(async () => { const a = GP_INST.api; a.camera("helico"); await new Promise(r => setTimeout(r, 800));
    let n = 0, t0 = performance.now(); const tick = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    a.viser([350, 300], .2, .55); a.reveiller && a.reveiller(); await new Promise(r => setTimeout(r, 3100)); return Math.round(n / 3); });
  ok(ips >= (vp && vp.w >= 1100 ? 5 : 10), th + " · la Visite reste animée pendant la course (" + ips + " images/s sous le moteur de rendu logiciel du test)", ips);   // sur grand écran (1366 px), le rendu logiciel du test dessine 4× plus de pixels : 5 images/s suffisent à prouver que ça tourne

  // une seule tentative : la case montre le temps et le classement, plus de bouton ; le serveur refuse un départ
  await p.click("[data-ori-cal]"); await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelectorAll(".av-ov, .av-case").forEach(x => x.remove()); ouvrirCaseAvent(9); }); await p.waitForTimeout(1500);
  const apres = await p.evaluate(() => { const o = document.querySelector(".av-case"); return { t: o ? o.innerText : "", bt: !!(o && o.querySelector("[data-ori-partir]")), clas: !!(o && o.querySelector(".av-clas")) }; });
  ok(/Course courue/.test(apres.t) && !apres.bt && apres.clas && /une seule course chacun/i.test(apres.t), th + " · après l'arrivée : la case montre « Course courue » + le temps + le classement, plus de départ", apres.t.slice(0, 300));
  await p.screenshot({ path: path.join(DOSSIER, "4-case-apres-" + th.split(" ")[0] + ".png") });
  const re = await p.evaluate(() => posterAdmin({ action: "avent", op: "debut", jeu: "orientation" }, 8000).catch(e => ({ erreur: String(e) })));
  ok(re && re.ok === false && /seule tentative/.test(re.message || ""), th + " · un 2e départ est refusé (une seule tentative)", re);
  ok(err.length === 0, th + " · 0 erreur JS", err.slice(0, 3));
  await ctx.close();
}

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  await course(b, false, [], "perso"); await course(b, true, [], "perso");   // bascule fermée : un joueur garde les potins
  await course(b, false, [], "admin");                                     // bascule fermée : l'admin fait un essai
  await course(b, false, [9], "admin", null, { apercu: true }); await course(b, true, [9], "admin", null, { apercu: true });   // 👁️ aperçu admin (balises d'exemple) : rien n'est envoyé
  await course(b, false, [9], "perso", null, { perdu: true });            // 📱 la 3D coupée par le téléphone : message + Réessayer
  await course(b, false, [9], "perso"); await course(b, true, [9], "perso"); // bascule ouverte : la vraie course
  await course(b, false, [9], "perso", { w: 1366, h: 768 }, { ailleurs: true });   // 🩹 09/12 (Kévin, PC) : la page Course laissée ailleurs → la course retrouve quand même la carte de l'Atelier
  await course(b, false, [9], "perso", { w: 844, h: 390 }); await course(b, true, [9], "perso", { w: 844, h: 390 });   // 🧹 08/12 : en paysage, écran net
  await b.close();
  console.log(nKo ? "\n✗ " + nKo + " contrôle(s) en échec" : "\n✓ Tout est OUI (" + nOk + " contrôles). Captures : " + DOSSIER);
  process.exit(nKo ? 1 : 0);
})();
