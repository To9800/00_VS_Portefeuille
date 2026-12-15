/* Test (02/12/2026, décision de Théo) · 🎄 Calendrier de l'Avent : les 7 jeux qui étaient chronométrés (cadeaux, renne, boules, flocons, chaussettes,
   livraison, biscuits) se jouent en 3 VIES, sans limite de temps, et ça accélère sans fin. Fausses données uniquement (serveur Google intercepté).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tavent-vies.js   (PORT=… pour un autre port, CAPTURES=… pour les captures,
   SEMIS=… pour le nombre de parties simulées par pilote, 5 par défaut)
   Vérifie, pour chacun des 7 jeux :
   - chaque cause de perte de vie fait bien perdre une vie (et une seule : 1 s d'invincibilité), avec le flash rouge et le son « rate » ;
   - dans la vraie appli, la partie s'arrête à 0 vie (« Plus de vies ! Tu as tenu … »), le record part au serveur AVEC « vies: 1 » (et seulement pour ces 7 jeux) ;
   - pilotes automatiques (le vrai code du jeu, pas à pas de 1/60 s) : le moyen et le débutant finissent toujours par perdre leurs 3 vies, le PARFAIT
     tient au moins autant (pas de durée maximale, 02/12) ; les durées et scores des pilotes parfait, moyen et débutant sont affichés (pour régler les maximums du serveur) ;
   - l'écran d'accueil dit « Nouveau : 3 vies, plus de chrono », l'aide ne parle plus de durée ni de pénalité ; ❤️❤️❤️ en haut ; 0 erreur JS ; capture à 390 px.
   Les autres jeux ne changent pas (pas de vies, pas de « vies » envoyé). « Réduire les animations » : le flash devient un cadre fixe, rien ne bouge en plus. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "avent-vies");
const SEMIS = +(process.env.SEMIS || 5), PARTIES = process.env.PARTIES || "123456";   // PARTIES=3 : seulement les pilotes automatiques
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const JOUEUR = { role: "perso", nom: "Clément" };
const VIES = ["cadeaux", "renne", "boules", "flocons", "chaussettes", "livraison", "biscuits"];
const VIES_TOUS = ["cadeaux", "renne", "boules", "flocons", "chaussettes", "livraison", "rennes", "biscuits"];   // 🔢 + Compte les rennes, sans fin à 3 vies (14/12/2026 ; son propre test : outils-tests/tavent-rennes.js)
const CASE = { cadeaux: 2, renne: 3, boules: 6, flocons: 10, chaussettes: 11, livraison: 15, biscuits: 16 };
const TOUTES = Array.from({ length: 24 }, (_, i) => i + 1);
/** faux serveur des records de Noël : garde chaque envoi ; aucun record déjà enregistré (les records d'avant les vies ne comptent plus) */
function fauxAvent(o, c) {
  const S = o.srv; S.envois.push(c);
  if (c.action === "aventCase") return { ok: true, accepte: true, ouvert: true, mes: {} };
  return { ok: true, repart: 1, ouvert: true, mes: {} };
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  o.srv = { envois: [] };
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify(fauxAvent(o, c)) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees(JOUEUR)) }); });
  await p.addInitScript(f => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.aventRepart", "1"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.lutinVu", "1"); localStorage.setItem("versus.bullePortrait", "1"); localStorage.setItem("versus.chauffe1", "1"); localStorage.setItem("versus.saison1", "1"); localStorage.setItem("versus.ecurieTeaser", "1");
    localStorage.setItem("versus.avent", JSON.stringify(f.ouvertes));
    if (f.anciens) { localStorage.setItem("versus.aventRecords", JSON.stringify(f.anciens.R)); localStorage.setItem("versus.aventFile", JSON.stringify(f.anciens.F)); } }, { ouvertes: TOUTES, anciens: o.anciens || null });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto").forEach(x => x.remove()));
  await p.evaluate(() => { try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(300);
  return { ctx, p, err, srv: o.srv };
}

/* ---------- Les pilotes automatiques (exécutés DANS la page, sur le vrai code des jeux) ----------
   Un pilote voit un objet seulement « lat » secondes après son apparition, touche au plus une fois toutes les « pas » secondes, met « fouille » secondes par
   objet à examiner pour trouver une différence, déplace le doigt à « doigt » px/s, rate son moment de « sigma » s et se trompe avec la probabilité « err ».
   parfait = jamais d'erreur, réflexes de champion ; moyen = un joueur appliqué ; débutant = premier essai. */
function installerPilotes() {
  window.PROFILS_AV = {
    parfait: { lat: .25, pas: .18, err: 0, doigt: 3000, fouille: .03, sigma: .012, bruit: 0 },
    moyen: { lat: .5, pas: .32, err: .05, doigt: 1200, fouille: .05, sigma: .045, bruit: 10 },
    debutant: { lat: .7, pas: .45, err: .1, doigt: 700, fouille: .08, sigma: .08, bruit: 16 } };
  const PIL = {
    cadeaux(G, P, rnd) { const vu = new WeakMap(), br = new WeakMap(); let doigt = 160;
      return dt => { const S = G.s;
        S.l.forEach(o => { if (!vu.has(o)) { vu.set(o, G.t); br.set(o, (rnd() - .5) * 2 * P.bruit + (rnd() < P.err ? (rnd() < .5 ? -1 : 1) * 60 : 0)); } });
        const vis = S.l.filter(o => G.t - vu.get(o) >= P.lat && o.y < 372), arr = o => Math.max(0, (336 - o.y) / o.v);
        const cad = vis.filter(o => !o.ch).sort((a, b) => arr(a) - arr(b)); let cible = doigt;
        if (cad.length) { const g = cad[0]; cible = g.x + br.get(g);
          vis.filter(o => o.ch && Math.abs(arr(o) - arr(g)) < .12 + 40 / o.v).forEach(ch => { if (Math.abs(ch.x - cible) < 42) { const alt = ch.x + (Math.sign(g.x - ch.x) || 1) * 42; if (Math.abs(alt - g.x) < 36) cible = alt; } }); }
        vis.filter(o => o.ch && arr(o) < .12 + 40 / o.v).forEach(ch => {   // un charbon tout proche : la hotte ne passe pas dessous (elle reste de son côté)
          const g = ch.x - 44, d = ch.x + 44, cote = S.hx < ch.x ? -1 : 1;
          if (S.hx > g && S.hx < d) cible = avBorne(cote < 0 ? g - 2 : d + 2, 36, 284), (cible > g && cible < d) && (cible = cote < 0 ? d + 2 : g - 2);
          else if ((cote < 0 && cible > g) || (cote > 0 && cible < d)) cible = cote < 0 ? g - 2 : d + 2; });
        doigt += avBorne(cible - doigt, -P.doigt * dt, P.doigt * dt); JEUX_AVENT.cadeaux.toucher(G, doigt, 300, "move"); }; },
    renne(G, P, rnd) { let cle = null, quand = 0;
      return () => { const S = G.s, n = S.n;
        if (S.v !== cle) { cle = S.v; quand = G.t + P.lat + P.fouille * n * n * (.5 + rnd()); }
        if (G.t < quand) return; let i = S.d; if (rnd() < P.err) i = (S.d + 1 + Math.floor(rnd() * (n * n - 1))) % (n * n);
        const z = 300 / n; JEUX_AVENT.renne.toucher(G, 10 + (i % n + .5) * z, 58 + (Math.floor(i / n) + .5) * z, "down"); quand = G.t + P.pas + P.fouille * n * n * .3; }; },
    boules(G, P, rnd) { const vu = new Map(); let pret = 0;
      return () => { const S = G.s;
        S.tr.forEach((t, i) => { if (t.type && !vu.has(i)) vu.set(i, G.t); if (!t.type) vu.delete(i); });
        if (G.t < pret) return;
        const c = S.tr.map((t, i) => ({ t, i })).filter(o => o.t.type === "lutin" && !o.t.touche && o.t.h > .3 && G.t - vu.get(o.i) >= P.lat).sort((a, b) => a.t.vie - b.t.vie)[0];
        if (!c) return; let t = c.t; if (rnd() < P.err) { const r = S.tr.find(z => z.type === "renne" && !z.touche && z.h > .3); if (r) t = r; }
        JEUX_AVENT.boules.toucher(G, t.x + (rnd() - .5) * 2 * P.bruit, t.y - 30, "down"); pret = G.t + P.pas; }; },
    flocons(G, P, rnd) { const vu = new WeakMap(); let pret = 0;
      return () => { const S = G.s; S.f.forEach(f => { if (!vu.has(f)) vu.set(f, G.t); });
        if (G.t < pret) return;
        const c = S.f.filter(f => G.t - vu.get(f) >= P.lat && f.y > 0).sort((a, b) => (G.H - 26 - a.y) / a.v - (G.H - 26 - b.y) / b.v)[0];
        if (!c) return; const rate = rnd() < P.err; JEUX_AVENT.flocons.toucher(G, c.x + (rate ? 45 : (rnd() - .5) * 2 * P.bruit), c.y, "down"); pret = G.t + P.pas; }; },
    chaussettes(G, P, rnd) { let cle = null, quand = 0;
      return () => { const S = G.s; if (S.nv) return;
        if (S.l !== cle) { cle = S.l; quand = G.t + P.lat; }
        if (G.t < quand) return;
        const reste = S.l.map((z, i) => ({ z, i })).filter(o => !o.z.ok); if (!reste.length) return; let i;
        if (S.sel === null) { i = reste[0].i; quand = G.t + P.pas + P.fouille * reste.length; }
        else { const a = S.l[S.sel], bon = reste.find(o => o.i !== S.sel && o.z.c === a.c && o.z.m === a.m); i = bon.i;
          if (rnd() < P.err) { const mal = reste.find(o => o.i !== S.sel && !(o.z.c === a.c && o.z.m === a.m)); if (mal) i = mal.i; } quand = G.t + P.pas; }
        JEUX_AVENT.chaussettes.toucher(G, 35 + (i % 6) * 50, i < 6 ? 150 : 290, "down"); }; },
    livraison(G, P, rnd) { const vise = new WeakSet(), jit = new WeakMap();
      return () => { const S = G.s, v = window.avLivV ? avLivV(G.t) : 80 + G.t * 2.2;
        S.m.forEach(m => { if (vise.has(m) || m.servie || m.ratee) return;
          if (!jit.has(m)) jit.set(m, (rnd() - .5) * 2 * P.sigma + (rnd() < P.err ? (rnd() < .5 ? -1 : 1) * .25 : 0));
          const top = G.H - 40 - m.h - 26, T = Math.sqrt(2 * (top - 84) / 520) + 1 / 120, cx = m.x + m.cx;
          if ((cx - 80) / v - T <= jit.get(m)) { vise.add(m); JEUX_AVENT.livraison.toucher(G, 160, 200, "down"); } }); }; },
    biscuits(G, P, rnd) { let cle = null, quand = 0, cote = 0;
      return () => { const b = G.s.b; if (!b || b.c !== null) return;
        if (b !== cle) { cle = b; quand = G.t + P.lat * (.85 + rnd() * .3); cote = rnd() < P.err ? 1 - b.k : b.k; }
        if (G.t >= quand) JEUX_AVENT.biscuits.toucher(G, cote ? 250 : 70, 250, "down"); }; }
  };
  /** une partie entière jouée par un pilote, pas à pas (1/60 s), avec le vrai moteur (avPas, avPerdre) ; hasard reproductible (graine) */
  window.simAvent = (id, profil, graine, tmax) => {
    let s = (graine * 2654435761) >>> 0 || 1; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const mr = Math.random; Math.random = rnd;
    try {
      const zone = document.createElement("div"), h = jeuAvent(zone, id); h.stop(); h.demarrer();
      const G = h.etat(), J = JEUX_AVENT[id]; G.son = () => { }; G.finir = () => { G.fin = true; };
      const pil = profil ? PIL[id](G, PROFILS_AV[profil], rnd) : () => { }, pertes = []; let v0 = G.vies;
      while (!G.fin && G.t < tmax) { pil(1 / 60); avPas(J, G, 1 / 60); if (G.vies < v0) { pertes.push(Math.round(G.t * 10) / 10); v0 = G.vies; } }
      return { t: Math.round(G.t * 10) / 10, score: G.score, fin: G.fin, vies: G.vies, pertes };
    } finally { Math.random = mr; }
  };
}
const med = l => { const t = l.slice().sort((a, b) => a - b); return t[Math.floor(t.length / 2)]; };
const fmtS = s => s < 60 ? Math.round(s) + " s" : Math.floor(s / 60) + " min " + String(Math.round(s % 60)).padStart(2, "0");

(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };

  // 1 · textes, migration des anciens records (une fois), jeux inchangés
  if (PARTIES.includes("1"))
  { const anciens = { R: { cadeaux: 41, renne: 18, pile: 33, memory: 21.4 }, F: { flocons: { s: 60, apres: 0, app: "t" }, pile: { s: 33, apres: 0, app: "t" } } };
    const { ctx, p, err, srv } = await page(b, { quand: "2026-12-24T09:00:00", anciens });
    const r = await p.evaluate(ids => ({ vies: Object.keys(JEUX_AVENT).filter(k => JEUX_AVENT[k].vies), duree: Object.keys(JEUX_AVENT).filter(k => JEUX_AVENT[k].duree),
      aides: ids.map(k => JEUX_AVENT[k].aide), R: recordsAvent(), F: fileAvent() }), VIES_TOUS);
    ok(r.vies.join() === VIES_TOUS.join() && !r.duree.length, "les 7 jeux, plus Compte les rennes (14/12), et eux seuls sont « à vies », plus aucun jeu chronométré " + JSON.stringify(r.vies));
    const mauvais = r.aides.filter(a => !/3 vies : /.test(a) || /\d+ ?s\b|coûte \d|−\d|-\d|\(−|secondes?/.test(a));
    ok(!mauvais.length, "chaque aide dit « 3 vies : … » et ne parle plus de durée ni de pénalité " + JSON.stringify(mauvais));
    ok(r.R.cadeaux === undefined && r.R.renne === undefined && r.R.pile === 33 && r.R.memory === 21.4 && !r.F.flocons && !srv.envois.some(c => c.jeu === "flocons"), "à la mise à jour : les anciens records (chronométrés) des 7 jeux sont oubliés sur l'appareil, ceux des autres jeux gardés " + JSON.stringify([r.R, r.F]));
    ok(!err.length, "0 erreur JS " + JSON.stringify(err)); await ctx.close(); }

  // 2 · chaque cause de perte de vie, l'invincibilité, la fin à 0 vie (moteur pas à pas, vrai code)
  if (PARTIES.includes("2"))
  { const { ctx, p, err } = await page(b, { quand: "2026-12-24T09:00:00" });
    await p.evaluate(installerPilotes);
    const r = await p.evaluate(() => {
      const res = {}, partie = id => { const h = jeuAvent(document.createElement("div"), id); h.stop(); h.demarrer(); const G = h.etat(); G.sons = []; G.son = k => G.sons.push(k); G.finir = () => { G.fin = true; }; return G; };
      const pas = (id, G, s) => { for (let i = 0; i < s * 60 && !G.fin; i++) avPas(JEUX_AVENT[id], G, 1 / 60); };
      const J = JEUX_AVENT;
      // l'invincibilité : deux pertes coup sur coup = une seule vie ; le flash et le son ; après 1 s, à nouveau
      { const G = partie("flocons"); const a = G.perdre(), b = G.perdre(); const rouge = G.rouge > 0, son = G.sons.includes("rate"); pas("flocons", G, 1.05); G.s.f = []; const c = G.perdre();
        res.inv = { a, b, rouge, son, c, vies: G.vies }; G.perdre(); }
      // 🎁 un cadeau au sol ; un charbon attrapé (plus de −2 au score)
      { const G = partie("cadeaux"); G.s.p = 99; G.s.l = [{ x: 40, y: 380, v: 200, ch: false, col: "#fff" }]; G.s.hx = G.s.c = 250; G.score = 5; pas("cadeaux", G, .1); const sol = G.vies;
        G.inv = 0; G.s.l = [{ x: 250, y: 330, v: 200, ch: true }]; pas("cadeaux", G, .1); res.cadeaux = { sol, charbon: G.vies, score: G.score }; }
      // 🦌 une erreur ; trop lent (la petite barre : 5 s au début, puis de moins en moins, 1,5 s au moins)
      { const G = partie("renne"), S = G.s, z = 300 / S.n, i = (S.d + 1) % (S.n * S.n); J.renne.toucher(G, 10 + (i % S.n + .5) * z, 58 + (Math.floor(i / S.n) + .5) * z, "down"); const erreur = G.vies;
        G.inv = 0; const lim0 = S.lim; pas("renne", G, lim0 + .05); const lent = G.vies; G.score = 10; avNouvelleGrille(G); const lim10 = S.lim; G.score = 80; avNouvelleGrille(G);
        res.renne = { erreur, lent, lim0, lim10, limMin: S.lim, plus15: !/1,5 s/.test(J.renne.aide) }; }
      // ☃️ un lutin qui redescend sans avoir été touché ; un renne touché ; un lutin touché ne coûte rien
      { const G = partie("boules"), T = G.s.tr; G.s.p = 99; Object.assign(T[0], { type: "lutin", vie: .05, h: 1, touche: false }); pas("boules", G, .1); const echappe = G.vies;
        G.inv = 0; G.t += .2; Object.assign(T[1], { type: "renne", vie: 1, h: 1, touche: false }); J.boules.toucher(G, T[1].x, T[1].y - 30, "down"); const renne = G.vies;
        G.inv = 0; Object.assign(T[2], { type: "lutin", vie: 1, h: 1, touche: false }); J.boules.toucher(G, T[2].x, T[2].y - 30, "down"); pas("boules", G, 1.2);
        res.boules = { echappe, renne, lutinTouche: G.vies, score: G.score }; }
      // ❄️ un flocon normal puis un flocon doré qui fondent
      { const G = partie("flocons"); G.s.p = 99; G.s.f = [{ x: 100, y: G.H - 30, v: 100, w: 0, or: false, r: 14 }]; pas("flocons", G, .1); const normal = G.vies;
        G.inv = 0; G.t += .2; G.s.f = [{ x: 100, y: G.H - 30, v: 100, w: 0, or: true, r: 14 }]; pas("flocons", G, .1);   /* 02/12 : 0,2 s plus tard (deux ratés dans le même instant n'en coûtent qu'une) */ res.flocons = { normal, dore: G.vies }; }
      // 🧦 une erreur ; trop lent (10 s pour la 1re corde, puis de moins en moins, 3,7 s au moins depuis le 02/12 : toujours faisable)
      { const G = partie("chaussettes"), S = G.s, a = 0, bad = S.l.findIndex((z, k) => k > 0 && !(z.c === S.l[0].c && z.m === S.l[0].m)), pos = i => [35 + (i % 6) * 50, i < 6 ? 150 : 290];
        J.chaussettes.toucher(G, ...pos(a), "down"); J.chaussettes.toucher(G, ...pos(bad), "down"); const erreur = G.vies;
        G.inv = 0; const lim0 = S.lim; pas("chaussettes", G, lim0 + .05); const lent = G.vies; S.cordes = 100; avNouvellesChaussettes(G);
        res.chaussettes = { erreur, lent, lim0, lim1: 10 - .4, limMin: S.lim }; }
      // 🏠 une cheminée qui passe sans son cadeau ; un cadeau dans la cheminée ne coûte rien
      { const G = partie("livraison"); const m = G.s.m[0]; let t = 0; while (!m.ratee && t < 20) { avPas(J.livraison, G, 1 / 60); t += 1 / 60; } const passee = G.vies;
        res.livraison = { passee, apres: Math.round(t * 10) / 10 }; }
      // 🍪 un biscuit mal trié ; un biscuit qui brûle
      { const G = partie("biscuits"); pas("biscuits", G, .5); const k = G.s.b.k; J.biscuits.toucher(G, k ? 70 : 250, 250, "down"); pas("biscuits", G, 1); const mal = G.vies;
        G.inv = 0; let t = 0; while (G.vies === mal && t < 10) { avPas(J.biscuits, G, 1 / 60); t += 1 / 60; } res.biscuits = { mal, brule: G.vies, apres: Math.round(t * 10) / 10 }; }
      // sans rien faire, chaque jeu finit (0 vie)
      res.inactif = {}; ["cadeaux", "renne", "boules", "flocons", "chaussettes", "livraison", "biscuits"].forEach(id => { const x = simAvent(id, null, 1, 600); res.inactif[id] = [x.fin, x.vies, x.t]; });
      return res; });
    ok(r.inv.a && !r.inv.b && r.inv.rouge && r.inv.son && r.inv.c && r.inv.vies === 1, "une vie perdue : flash rouge, son « rate », puis 1 s d'invincibilité (deux pertes coup sur coup = une seule vie) " + JSON.stringify(r.inv));
    ok(r.cadeaux.sol === 2 && r.cadeaux.charbon === 1 && r.cadeaux.score === 5, "🎁 un cadeau au sol = −1 vie ; un charbon attrapé = −1 vie (le score ne baisse plus) " + JSON.stringify(r.cadeaux));
    ok(r.renne.erreur === 2 && r.renne.lent === 1 && Math.abs(r.renne.lim0 - 5) < .01 && r.renne.lim10 < r.renne.lim0 && r.renne.limMin === 1.5 && r.renne.plus15, "🦌 une erreur = −1 vie ; trop lent = −1 vie ; temps par grille 5 s → 1,5 s au moins ; plus de « +1,5 s » " + JSON.stringify(r.renne));
    ok(r.boules.echappe === 2 && r.boules.renne === 1 && r.boules.lutinTouche === 1 && r.boules.score === 1, "☃️ un lutin qui redescend sans être touché = −1 vie ; un renne touché = −1 vie ; un lutin touché ne coûte rien " + JSON.stringify(r.boules));
    ok(r.flocons.normal === 2 && r.flocons.dore === 1, "❄️ un flocon (normal ou doré) qui fond au sol = −1 vie " + JSON.stringify(r.flocons));
    ok(r.chaussettes.erreur === 2 && r.chaussettes.lent === 1 && r.chaussettes.lim0 === 10 && r.chaussettes.limMin === 3.7, "🧦 une erreur = −1 vie ; trop lent = −1 vie ; temps par corde 10 s → 3,7 s au moins " + JSON.stringify(r.chaussettes));
    ok(r.livraison.passee === 2, "🏠 une cheminée qui passe sans son cadeau = −1 vie " + JSON.stringify(r.livraison));
    ok(r.biscuits.mal === 2 && r.biscuits.brule === 1, "🍪 un biscuit mal trié = −1 vie ; un biscuit qui brûle = −1 vie " + JSON.stringify(r.biscuits));
    ok(Object.values(r.inactif).every(x => x[0] && x[1] === 0 && x[2] < 60), "sans rien toucher, chaque jeu s'arrête à 0 vie (en moins d'une minute) " + JSON.stringify(r.inactif));
    ok(!err.length, "0 erreur JS " + JSON.stringify(err)); await ctx.close(); }

  // 3 · les pilotes automatiques : jamais de partie infinie ; durées et scores (pour les maximums du serveur)
  if (PARTIES.includes("3"))
  { const { ctx, p, err } = await page(b, { quand: "2026-12-24T09:00:00" });
    await p.evaluate(installerPilotes);
    const tableau = {};
    for (const id of VIES) { tableau[id] = {};
      for (const pr of ["parfait", "moyen", "debutant"]) {
        const l = []; for (let g = 1; g <= SEMIS; g++) l.push(await p.evaluate(([id, pr, g]) => simAvent(id, pr, g, 600), [id, pr, g]));
        tableau[id][pr] = { t: l.map(x => x.t), score: l.map(x => x.score), fin: l.every(x => x.fin) };
      } }
    console.log("\n  Pilotes automatiques (" + SEMIS + " parties chacun) : durée médiane [min-max] · score médian [min-max]");
    for (const id of VIES) { const T = tableau[id];
      console.log("  " + id.padEnd(12) + ["parfait", "moyen", "debutant"].map(pr => pr + " " + fmtS(med(T[pr].t)) + " [" + fmtS(Math.min(...T[pr].t)) + "-" + fmtS(Math.max(...T[pr].t)) + "] · " + med(T[pr].score) + " [" + Math.min(...T[pr].score) + "-" + Math.max(...T[pr].score) + "]").join("  |  ")); }
    console.log("");
    for (const id of VIES) { const T = tableau[id];
      ok(T.moyen.fin && T.debutant.fin && med(T.parfait.t) >= med(T.moyen.t), id + " · le moyen et le débutant finissent toujours par perdre ; le parfait tient au moins aussi longtemps (pas de durée maximale : Théo, 02/12) (" + T.parfait.t.map(fmtS).join(", ") + ")");
      ok(med(T.debutant.score) < med(T.parfait.score) && med(T.moyen.score) < med(T.parfait.score) && med(T.debutant.t) < med(T.parfait.t), id + " · le parfait marque plus que le moyen et le débutant (débutant " + med(T.debutant.score) + " < moyen " + med(T.moyen.score) + " < parfait " + med(T.parfait.score) + ") et le débutant tient moins longtemps que le parfait (" + fmtS(med(T.debutant.t)) + " < " + fmtS(med(T.parfait.t)) + ")");
      const bornes = await p.evaluate(id => AV_BORNES[id], id);
      ok(Math.max(...T.parfait.score) <= bornes[1], id + " · les bornes de l'appli laissent passer le meilleur score du pilote parfait (" + Math.max(...T.parfait.score) + " ≤ " + bornes[1] + ")"); }
    fs.writeFileSync(path.join(DOSSIER, "pilotes.json"), JSON.stringify(tableau, null, 1));
    ok(!err.length, "0 erreur JS " + JSON.stringify(err)); await ctx.close(); }

  // 4 · dans la vraie appli : accueil, ❤️❤️❤️, une vie perdue (capture 390 px), fin à 0 vie, record envoyé avec « vies: 1 »
  if (PARTIES.includes("4"))
  for (const reduit of [false, true]) {
    const { ctx, p, err, srv } = await page(b, { quand: "2026-12-24T09:00:00", reduit }), tag = reduit ? " (réduire les animations)" : "";
    await p.evaluate(() => ouvrirAvent()); await p.waitForTimeout(300);
    for (const id of VIES) {
      await p.evaluate(n => { document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }); ouvrirCaseAvent(n); }, CASE[id]); await p.waitForTimeout(250);
      const acc = await p.evaluate(() => { const v = document.querySelector(".av-case .avj-voile"), n = v.querySelector(".avj-neuf"); const r = n && n.getBoundingClientRect(); return { neuf: n ? n.innerText : "", visible: !!r && r.width > 0 && r.height > 0 && !v.hidden }; });
      ok(/Nouveau : 3 vies, plus de chrono/.test(acc.neuf) && acc.visible, id + " · l'écran d'accueil du jeu dit « Nouveau : 3 vies, plus de chrono »" + tag);
      if (!reduit && id === "cadeaux") await p.locator(".av-case .avj").screenshot({ path: DOSSIER + "/accueil-cadeaux.png" });
      const n0 = srv.envois.filter(c => c.op === "score").length;
      await p.click(".av-case [data-avj='go']");
      // jusqu'à la première vie perdue (sans rien toucher, le jeu fait perdre une vie tout seul)
      await p.waitForFunction(() => { const G = document.querySelector(".av-case").jeu.etat(); return G.vies < 3; }, null, { timeout: 30000 }).catch(() => { });
      const g1 = await p.evaluate(() => { const G = document.querySelector(".av-case").jeu.etat(); const c = document.querySelector(".av-case canvas"), x = c.getContext("2d"), k = c.width / 320; const d = x.getImageData(Math.round(226 * k), Math.round(12 * k), Math.round(80 * k), Math.round(20 * k)).data; let r = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 110 && d[i + 2] < 120) r++; return { vies: G.vies, rouge: G.rouge > 0 || G.inv > 0, fin: G.fin, t: G.t, coeurs: r }; });
      await p.waitForTimeout(60);
      if (!reduit) await p.locator(".av-case .avj").screenshot({ path: DOSSIER + "/vie-perdue-" + id + ".png" });
      ok((g1.vies === 2 || (id === "flocons" && g1.vies === 1)) && g1.rouge && !g1.fin, id + " · en jeu : une vie se perd (❤️❤️ restent ; aux flocons, deux flocons ratés coup sur coup en coûtent deux depuis le 02/12), la partie continue " + JSON.stringify(g1) + tag);
      // les cœurs sont dessinés en haut à droite (pixels rouges dans la zone)
      // v23.53 : lu tout de suite (sans attendre) : un jeu plus fluide avance plus vite, aux flocons la 3e vie pouvait partir avant la lecture
      const coeurs = g1.coeurs !== undefined ? g1.coeurs : await p.evaluate(() => { const c = document.querySelector(".av-case canvas"), x = c.getContext("2d"), k = c.width / 320; const d = x.getImageData(Math.round(226 * k), Math.round(12 * k), Math.round(80 * k), Math.round(20 * k)).data; let r = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 110 && d[i + 2] < 120) r++; return r; });
      ok(coeurs > (id === "flocons" ? 12 : 30), id + " · les cœurs sont dessinés en haut à droite " + coeurs + tag);
      // la fin : on ne garde qu'une vie, la prochaine perte arrête la partie (vrai moteur, vraie fin)
      await p.evaluate(() => { const G = document.querySelector(".av-case").jeu.etat(); G.vies = 1; G.inv = 0; if (G.score < 1) G.score = 1; });
      await p.waitForFunction(() => /Rejouer/.test(document.querySelector(".av-case .avj-voile").textContent), null, { timeout: 30000 }).catch(() => { });
      await p.waitForTimeout(700);
      const fin = await p.evaluate(id => ({ v: document.querySelector(".av-case .avj-voile").innerText, cache: document.querySelector(".av-case .avj-voile").hidden, rec: recordsAvent()[id] }), id);
      if (!reduit && id === "biscuits") await p.locator(".av-case .avj").screenshot({ path: DOSSIER + "/fin-biscuits.png" });
      const env = srv.envois.filter(c => c.op === "score").slice(n0);
      ok(/Plus de vies ! Tu as tenu \d/.test(fin.v) && /Rejouer/.test(fin.v) && !fin.cache && fin.rec !== undefined, id + " · à 0 vie la partie s'arrête : « Plus de vies ! Tu as tenu … », record gardé, Rejouer " + JSON.stringify(fin.v.replace(/\s+/g, " ").slice(0, 110)) + tag);
      ok(env.length === 1 && env[0].jeu === id && env[0].vies === 1 && Object.keys(env[0]).filter(k => !(k === "trace" && id === "cadeaux") && k !== "jeton").sort().join() === "action,app,cle,duree,essais,essaisT,jetons,jeu,op,repart,score,temps,vies" && env[0].essais === 1 && (env[0].duree > 0 && env[0].temps === Math.round(env[0].duree * 10) / 10 && env[0].essaisT === 1), id + " · le record part au serveur avec « vies: 1 » (+ 🔑 durée, jeton et « jetons », v21.71 ; + ⏱️ temps = sa durée au dixième et essaisT: 1, v21.82) " + JSON.stringify(env) + tag);
    }
    await p.evaluate(() => document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }));
    ok(!err.length, "0 erreur JS" + tag + " " + JSON.stringify(err)); await ctx.close(); }

  // 5 · « vies: 1 » part pour ces 7 jeux, et seulement pour eux ; un ancien record en file (sans « vies ») est remplacé
  if (PARTIES.includes("5"))
  { const { ctx, p, err, srv } = await page(b, { quand: "2026-12-24T09:00:00" });
    const r = await p.evaluate(async () => {
      const ids = Object.keys(JEUX_AVENT).filter(k => !JEUX_AVENT[k].libre);
      for (const id of ids) { const b = AV_BORNES[id]; mettreEnFileAvent(id, JEUX_AVENT[id].bas ? b[1] : Math.max(b[0], 1)); }
      await new Promise(z => setTimeout(z, 1500));
      stock.set("versus.aventFile", JSON.stringify({ renne: { s: 99, apres: 0, app: "t" } })); mettreEnFileAvent("renne", 3); const f = fileAvent().renne;
      return { ids, f }; });
    await p.waitForTimeout(800);
    const env = srv.envois.filter(c => c.op === "score"), avec = env.filter(c => c.vies === 1).map(c => c.jeu), sans = env.filter(c => !("vies" in c)).map(c => c.jeu);
    ok(VIES_TOUS.every(id => avec.includes(id)) && avec.every(id => VIES_TOUS.includes(id)) && r.ids.filter(id => !VIES_TOUS.includes(id)).every(id => sans.includes(id)), "« vies: 1 » part pour les 8 jeux à vies (rennes compris), et pour eux seuls " + JSON.stringify({ avec: [...new Set(avec)], sans }));
    ok(r.f && r.f.s === 3 && r.f.vies === 1, "un ancien record en file (version chronométrée, 99) ne bloque pas le nouveau score à vies (3) " + JSON.stringify(r.f));
    ok(!err.length, "0 erreur JS " + JSON.stringify(err)); await ctx.close(); }

  // 6 · 390 px, sombre : le jeu en cours (cœurs, petite barre du renne) sans débordement
  if (PARTIES.includes("6"))
  { const { ctx, p, err } = await page(b, { quand: "2026-12-24T09:00:00", sombre: true });
    await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(3); }); await p.waitForTimeout(300); await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(1500);
    const d = await p.evaluate(() => [...document.querySelectorAll(".av-case *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className).slice(0, 5));
    await p.screenshot({ path: DOSSIER + "/renne-sombre-390.png" });
    ok(!d.length, "390 px sombre : la case du renne en jeu ne déborde pas " + JSON.stringify(d));
    ok(!err.length, "0 erreur JS " + JSON.stringify(err)); await ctx.close(); }

  await b.close(); console.log("\nCaptures : " + DOSSIER); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
