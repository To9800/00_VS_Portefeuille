/* Test (05/12/2026, décision de Théo) · 🧭 La course d'orientation (case 9 du calendrier de l'Avent, carte 3D de Noël).
   Fausses données uniquement : le serveur Google est intercepté, les balises viennent de ORI_EXEMPLE (inventées, jamais les vraies).
   Serveur local : python3 -m http.server 8882 &  puis  node outils-tests/torientation.js   (PORT=…, CAPTURES=… pour le dossier des captures)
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
   8. 0 erreur JS. Captures : la case, une balise de près, l'arrivée. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8882, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "orientation");
const DOSSIER_N = process.env.CAPTURES_NET || DOSSIER;
try { fs.mkdirSync(DOSSIER, { recursive: true }); fs.mkdirSync(DOSSIER_N, { recursive: true }); } catch (e) { /* déjà là */ }
/** 🧹 écran net (08/12) : pendant la course, ni barre du haut ni son ✕, ni pastilles des pilotes, ni ligne d'état ; le bandeau balise + chrono et son ✕ restent */
const net = () => { const P = typeof GP_PLEIN !== "undefined" && GP_PLEIN, o = P && P.o, vu = s => [...(o ? o.querySelectorAll(s) : [])].some(e => e.getClientRects().length > 0);
  const h = o && o.querySelector(".ori-hud"), r = h && h.getBoundingClientRect(), e = document.elementFromPoint(innerWidth * 0.5, innerHeight * 0.4);
  return o ? { net: o.classList.contains("net"), barre: vu(".gpp-bar"), x: vu(".gpp-fermer"), pastilles: vu(".gp-tags3"), etat: vu(".gp-st"), hud: !!(r && r.width && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight), oriX: vu(".ori-x"), carte: !!(e && e.closest(".gp-scene, .ori-b")) } : null; };
const NOMS = ["Théo", "Kévin", "Clément", "Devlin"];
const donnees = session => ({ ok: true, version: 84, genere: "2026-12-13T10:00:00", majTexte: "", enveloppes: ["PEA"], personnes: NOMS.map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
let nOk = 0, nKo = 0;
const ok = (c, m, d) => { if (c) { nOk++; console.log("OUI " + m); } else { nKo++; console.log("NON " + m + (d !== undefined ? " → " + JSON.stringify(d).slice(0, 300) : "")); } };

async function course(b, sombre, nouveaux, role, vp) {
  const th = (sombre ? "sombre" : "clair") + (role === "admin" ? " · admin" : "") + (nouveaux.length ? "" : " · bascule fermée") + (vp ? " · paysage " + vp.w + "×" + vp.h : "");
  const ctx = await b.newContext({ viewport: { width: vp ? vp.w : 390, height: vp ? vp.h : 844 }, deviceScaleFactor: vp ? 2 : 1, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], envois = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  const srv = { t0: 0, mes: {} };   // faux serveur : UNE course par pilote (2e départ = reprise, même jeton, temps écoulé), mon temps après l'arrivée
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); envois.push(c);
    if (c.action === "avent" && c.op === "debut") { const ess = !nouveaux.length, rp = !ess && srv.t0 > 0, maint = Date.now();
      if (!ess && srv.mes.orientation !== undefined) return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false, erreur: "saisie", message: "Une seule tentative : ta course d'orientation est terminée." }) });
      if (!ess && !srv.t0) srv.t0 = maint;
      return p.evaluate(() => ORI_EXEMPLE.abudhabi).then(bal => r.fulfill({ contentType: "application/json", body: JSON.stringify(Object.assign({ ok: true, jeton: "JETON-TEST", balises: bal, circuit: "abudhabi" }, ess ? { essai: true } : {}, rp ? { reprise: true, depuis: (maint - srv.t0) / 1000 } : {})) })); }
    if (c.action === "avent" && c.op === "score") srv.mes.orientation = c.score;
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, repart: 1, ouvert: true, accepte: true, mes: srv.mes, nouveaux }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees(role === "admin" ? { role: "admin" } : { role: "perso", nom: "Kévin" })) }); });
  // le 9/12 à 10 h, mais l'heure avance vraiment (le chrono doit tourner)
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
  const c = await p.evaluate(() => { ouvrirCaseAvent(9); const o = document.querySelector(".av-case");
    return { o: !!o, t: o ? o.innerText : "", bt: !!(o && o.querySelector("[data-ori-partir]")), case9: caseAvent(9).type, fant: !!(o && o.querySelector("[class*=fantome], [data-fantome]")) }; });
  ok(c.o && c.case9 === "orientation", th + " · la case 9 s'ouvre sur la course d'orientation", c.case9);
  ok(c.bt && /dans l'ordre/i.test(c.t) && /⚠️ Une seule tentative/.test(c.t) && (role === "admin" && !nouveaux.length ? /Partir \(essai\)/ : /Partir \(une seule fois\)/).test(c.t), th + " · règles (« ⚠️ Une seule tentative », « dans l'ordre ») et bouton « Partir (une seule fois) »", c.t.slice(0, 260));
  ok(!/Rejoue autant/i.test(c.t), th + " · plus de « rejoue autant que tu veux » dans la case");
  ok(!c.fant && !/fantôme/i.test(c.t), th + " · aucun fantôme");
  if (role === "admin" && !nouveaux.length) ok(/Essai admin/.test(c.t), th + " · l'admin voit la course avec la mention « Essai admin : rien n'est envoyé »", c.t.slice(0, 300));
  await p.waitForTimeout(500); await p.screenshot({ path: path.join(DOSSIER, "1-case-" + th.replace(/ · /g, "-").replace(/ /g, "") + ".png") });

  // 2. départ (⚠️ v22.27 : la vraie course demande d'abord confirmation « Une seule tentative » ; l'essai admin part directement)
  await p.click("[data-ori-partir]"); await p.waitForTimeout(400);
  const vraie = !(role === "admin" && !nouveaux.length), conf = await p.evaluate(() => { const c = document.querySelector(".une-conf"); return c ? c.innerText : ""; });
  if (vraie) {
    ok(/Une seule tentative/i.test(conf) && /pas entre deux réunions/.test(conf) && /Plus tard/i.test(conf) && /Je suis prêt/i.test(conf), th + " · « Partir » ouvre d'abord la confirmation « ⚠️ Une seule tentative » (au calme, pas entre deux réunions)", conf.slice(0, 200));
    await p.screenshot({ path: path.join(DOSSIER, "1b-confirmation-" + th.replace(/ · /g, "-").replace(/ /g, "") + ".png") });
    await p.click('.une-conf [data-uc="non"]'); await p.waitForTimeout(300);
    const rien = await p.evaluate(() => ({ c: !!document.querySelector(".une-conf"), ori: !!ORI }));
    ok(!rien.c && !rien.ori && !envois.some(e => e.op === "debut"), th + " · « Plus tard » ferme la fenêtre, la course n'est pas lancée", rien);
    await p.click("[data-ori-partir]"); await p.waitForTimeout(400); await p.click('.une-conf [data-uc="oui"]');
  } else ok(!conf, th + " · essai admin : pas de confirmation", conf);
  await p.waitForTimeout(5000);
  const d = await p.evaluate(() => ({ ori: !!ORI, k: ORI && ORI.k, n: ORI && ORI.b.length, hud: !!document.querySelector("#gp-piste .ori-hud"), plein: !!GP_PLEIN, mode: GP_INST.api.mode(), circ: document.getElementById("gp-piste").dataset.circuit,
    hudT: (document.querySelector(".ori-hud") || {}).innerText || "" }));
  ok(envois.some(e => e.action === "avent" && e.op === "debut" && e.jeu === "orientation"), th + " · « Partir » demande le départ au serveur (jeton)");
  ok(d.ori && d.hud && d.n === 6 && d.k === 0 && d.mode === "helico" && d.circ === "abudhabi", th + " · Visite 3D de l'Atelier du Père Noël, bandeau « Balise 1/6 » + chrono", d);
  ok(/Balise\s*1\s*\/6/.test(d.hudT.replace(/\n/g, " ")), th + " · le bandeau dit Balise 1/6", d.hudT);
  { const n = await p.evaluate(net); ok(n && n.net && !n.barre && !n.x && !n.pastilles && !n.etat && n.hud && n.oriX && n.carte, th + " · 🧹 écran net pendant la course : ni barre du haut ni ✕ du plein écran, ni pastilles, ni ligne d'état ; le bandeau balise + chrono et son ✕ restent, la carte reçoit les gestes", n); }

  if (role === "admin" && !nouveaux.length) {
    const e = await p.evaluate(() => ({ essai: ORI && ORI.essai, ap: !!document.querySelector(".ori-ap") }));
    ok(e.essai && e.ap, th + " · l'essai de l'admin est marqué « aperçu » : son temps ne sera pas envoyé", e);
    await p.evaluate(() => { ORI.passes = [3, 6, 9, 12, 15, 18]; ORI.k = 6; finirOrientation(); }); await p.waitForTimeout(800);
    ok(!envois.some(x => x.action === "avent" && x.op === "score"), th + " · arrivée de l'essai admin : aucun score envoyé au serveur");
    ok(err.length === 0, th + " · 0 erreur JS", err.slice(0, 3)); await ctx.close(); return; }
  // 3. vue d'ensemble : rien de visible
  const vis0 = await p.evaluate(() => [...document.querySelectorAll(".ori-b")].filter(b => +b.style.opacity > 0).length);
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
    if (i === 2) { await p.screenshot({ path: path.join(DOSSIER, "2-balise-" + th.split(" ")[0] + ".png") }); await p.screenshot({ path: path.join(DOSSIER_N, "orientation-course-" + (vp ? "paysage-" : "portrait-") + th.split(" ")[0] + ".png") }); }
    const k = await touche(i); if (i < 5) ok(k === i + 1, th + " · balise n°" + (i + 1) + " validée", k);
    if (i === 1) {   // ⚠️ on quitte en route : le chrono continue, et on reprend à la balise n°3
      const avant = await p.evaluate(() => ORI.passes[1]);
      await p.click(".ori-x"); await p.waitForTimeout(400);
      const q = await p.evaluate(() => ({ ori: ORI, t: (document.getElementById("toast") || {}).innerText || "" }));
      ok(q.ori === null && /chrono continue/.test(q.t), th + " · ✕ en route : on quitte la carte, « le chrono continue »", q.t);
      { const n = await p.evaluate(net); ok(!n || (!n.net && n.barre && n.x), th + " · 🧹 course quittée : la barre du haut et son ✕ reviennent", n); }
      await p.evaluate(() => { try { if (GP_PLEIN) fermerPleinGP(); } catch (e) { } ouvrirCaseAvent(9); }); await p.waitForTimeout(3500);
      const cs = await p.evaluate(() => { const o = document.querySelector(".av-case"); return o ? o.innerText : ""; });
      ok(/Reprendre ma course/.test(cs) && /chrono tourne/.test(cs), th + " · la case propose « Reprendre ma course (le chrono tourne) »", cs.slice(0, 200));
      await p.click("[data-ori-partir]"); await p.waitForTimeout(5000);
      ok(!(await p.evaluate(() => !!document.querySelector(".une-conf"))), th + " · reprise : pas de nouvelle confirmation");
      { const n = await p.evaluate(net); ok(n && n.net && !n.barre && n.hud, th + " · 🧹 reprise : de nouveau l'écran net", n); }
      const rp = await p.evaluate(() => ({ k: ORI && ORI.k, n: ORI && ORI.passes.length, t: oriEcoule(), j: ORI && ORI.jeton }));
      ok(rp.k === 2 && rp.n === 2 && rp.t > avant + 3 && rp.j === "JETON-TEST", th + " · reprise : même course (même jeton), balises 1 et 2 gardées, le chrono a continué (" + (rp.t || 0).toFixed(1) + " s)", rp);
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
  ok(f.n > 50 && f.moy < 1.5 && f.p95 < 4, th + " · fluidité : calcul des balises léger à chaque image (moyenne " + (f.moy || 0).toFixed(2) + " ms, 95 % sous " + (f.p95 || 0).toFixed(2) + " ms, " + f.n + " images)", f);
  await p.screenshot({ path: path.join(DOSSIER, "3-arrivee-" + th.split(" ")[0] + ".png") }); await p.screenshot({ path: path.join(DOSSIER_N, "orientation-arrivee-" + (vp ? "paysage-" : "portrait-") + th.split(" ")[0] + ".png") });

  // 7 bis. cadence de la Visite avec la course (rejouer, puis mesurer les images pendant un déplacement)
  const ips = await p.evaluate(async () => { const a = GP_INST.api; a.camera("helico"); await new Promise(r => setTimeout(r, 800));
    let n = 0, t0 = performance.now(); const tick = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    a.viser([350, 300], .2, .55); a.reveiller && a.reveiller(); await new Promise(r => setTimeout(r, 3100)); return Math.round(n / 3); });
  ok(ips >= 10, th + " · la Visite reste animée pendant la course (" + ips + " images/s sous le moteur de rendu logiciel du test)", ips);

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
  await course(b, false, [9], "perso"); await course(b, true, [9], "perso"); // bascule ouverte : la vraie course
  await course(b, false, [9], "perso", { w: 844, h: 390 }); await course(b, true, [9], "perso", { w: 844, h: 390 });   // 🧹 08/12 : en paysage, écran net
  await b.close();
  console.log(nKo ? "\n✗ " + nKo + " contrôle(s) en échec" : "\n✓ Tout est OUI (" + nOk + " contrôles). Captures : " + DOSSIER);
  process.exit(nKo ? 1 : 0);
})();
