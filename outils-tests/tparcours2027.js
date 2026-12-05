/* V139 (04/12/2026) : ces 3 mécaniques (glissade, tempête, Épice) sont dans la RÉSERVE (js/21-petits-jeux.js, plus chargé par l'appli ; les
   petits jeux de 2027 sont maintenant ceux de la base commune js/23-pj.js, testés par tpj-janvier.js). Ce test charge la réserve à la main et
   vérifie toujours ses parcours, mécanique par mécanique, sur la clé de chaque mois de 2027 (au cas où on en ressort un).
   05/12/2026 (Théo : un seul petit jeu par mois) : les clés sont maintenant « aaaamm-1 » (une par mois) ; les anciennes « aaaamm-2/3/4 »
   n'existent plus au calendrier (le NON connu d'avant, Épice en 202703-2, portait sur une clé qui ne peut plus servir).
   Test (03/12/2026, validé par Théo) · 🧭 LES PARCOURS DES PETITS JEUX DE LA SEMAINE, POUR TOUTE L'ANNÉE 2027. Fausses données uniquement
   (serveur Google intercepté). Chaque petit jeu tire son parcours de avParcours("sem·" + jeu + "·" + semaine) (js/17-semaine.js) ; les jeux de Noël
   de avParcours(jeu) (graine « jeu·2026 »). Le calendrier 2027 (SEM_JEUX) n'a pour l'instant que janvier : pour un mois pas encore défini, le test
   essaie TOUTES les mécaniques (glissade, tempête, Épice) sur chacune de ses semaines 2, 3 et 4 (ainsi, quel que soit le choix futur, le parcours
   est déjà vérifié). Vérifie, OUI/NON :
   1. FAISABLE, parcours par parcours :
      · le robot « humain parfait » de tavent-faisable.js (il voit un objet 0,25 s après son apparition, un geste toutes les 0,18 s au plus, jamais
        d'erreur, mêmes pilotes et même calcul à rebours « viable ») tient N minutes (3 par défaut) sans perdre une seule vie ;
      · aucun événement mathématiquement impossible sur ces N minutes (même règles que tavent-faisable.js) : 🌪️ deux rafales proches toujours
        touchables avec 0,18 s entre deux gestes ; ✨ deux sacs proches toujours rattrapables (récolteur à 1 100 px/s, prévenu 0,25 s après) et jamais
        une mine dans la colonne d'un sac à moins de 0,1 s ; 🏜️ en connaissant tout le parcours d'avance, il existe toujours un chemin sans choc
        (glisseur à 300 px/s au plus, entre 40 et 280 px, choc réel à r + 10 px) ;
      · pour information : la 1re vie perdue du robot « parfait » (le même avec un peu de flou) et sa comparaison avec Noël.
   2. DIFFÉRENT : les 60 premières secondes d'événements (instant d'apparition, x, type : rocher / bouche, rafale de sable / d'Épice, sac / mine)
      de chaque parcours, comparées deux à deux dans la même mécanique, et à celles du jeu de Noël de cette mécanique (luge, flocons, cadeaux).
      Deux événements sont « identiques » s'ils ont le même type, à ±10 px et ±0,1 s (appariement un à un). Ressemblance = événements identiques /
      nombre d'événements du plus court des deux. Seuil : moins de 20 %. Justification : deux parcours tirés au hasard l'un de l'autre ont, par
      construction, une part d'identiques due au seul hasard (x sur ~280 px : ±10 px ≈ 7 %, souvent moins avec le type) ; le test la MESURE aussi
      (« bruit de fond » : 12 graines quelconques) et l'affiche. Au-delà de 20 %, un joueur sur deux objets sur dix revivrait le même instant au même
      endroit : il reconnaîtrait le parcours. NB : l'instant seul n'est pas une différence (les apparitions suivent toutes la même cadence, calculée
      depuis le début de la partie) ; c'est le x et le type qui font le parcours.
   3. 0 erreur JS.
   RAPIDE=1 : version courte (janvier et juillet seulement). N_MIN=… : durée de la partie du robot en minutes (3 par défaut).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tparcours2027.js   (PORT=… pour un autre port) */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const RAPIDE = !!process.env.RAPIDE, N_MIN = +(process.env.N_MIN || 3), TN = N_MIN * 60, SEUIL = .2, T_DIFF = 60;
const MOIS = process.env.MOIS ? process.env.MOIS.split(/[ ,]+/).map(Number) : RAPIDE ? [202701, 202707] : Array.from({ length: 12 }, (_, i) => 202701 + i);
const BASE = { glissade: "luge", tempete: "flocons", epice: "cadeaux" }, MECAS = Object.keys(BASE);
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 125, genere: "2027-01-09T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 600))); if (!c) ko.push(m); };
const fmtS = s => s < 60 ? Math.round(s) + " s" : Math.floor(s / 60) + " min " + String(Math.round(s % 60)).padStart(2, "0");
const pc = x => Math.round(x * 1000) / 10 + " %";

/* ---------- Dans la page : les pilotes de tavent-faisable.js (ils ne lisent que ce qu'un joueur voit, avec son temps de réaction) ---------- */
function installer() {
  const PROFILS = { humain: { lat: .25, pas: .18, err: 0, sigma: 0, bruit: 0, marge: 0 }, parfait: { lat: .25, pas: .18, err: 0, sigma: .012, bruit: 0, marge: 4, jit: .15 } };
  // 🏜️ le même robot (mêmes réflexes), plus prudent : il garde 1, 3 ou 5 px de plus autour des obstacles (la luge : 3 px de marge de base)
  [4, 6, 8].forEach(m => { PROFILS["humain" + m] = Object.assign({}, PROFILS.humain, { marge: m }); });
  /** à rebours : positions d'où tout reste faisable (écrit à part pour le test, comme dans tavent-faisable.js) */
  const viable = (x0, x1, pas, vmax, t0, t1, dt, bloque) => {
    const n = Math.floor((x1 - x0) / pas) + 1, k = Math.max(1, Math.floor(vmax * dt / pas)); let cur = new Uint8Array(n).fill(1); bloque(t1, cur);
    for (let t = t1 - dt; t >= t0 - 1e-9; t -= dt) { const nx = new Uint8Array(n); for (let i = 0; i < n; i++) { let o = 0; for (let j = Math.max(0, i - k); j <= Math.min(n - 1, i + k) && !o; j++) o = cur[j]; nx[i] = o; } bloque(t, nx); cur = nx; }
    return cur; };
  const proche = (m, x0, pas, x) => { let best = null, d = 1e9; for (let i = 0; i < m.length; i++) if (m[i] && Math.abs(x0 + i * pas - x) < d) { d = Math.abs(x0 + i * pas - x); best = x0 + i * pas; } return best; };
  const PIL = {
    cadeaux(G, J, P, rnd) { const vu = new WeakMap(); let doigt = 160;
      return () => { const S = G.s, now = G.t; S.l.forEach(o => { if (!vu.has(o)) vu.set(o, now); });
        const con = S.l.filter(o => now - vu.get(o) >= P.lat * (1 + (P.jit ? (rnd() - .5) * P.jit : 0)) && o.y < 372);
        const fen = o => [now + (336 - o.y) / o.v, now + (372 - o.y) / o.v];
        if (con.length) { const t1 = Math.max(...con.map(o => fen(o)[1])) + .05;
          const B = viable(36, 284, 4, 1100, now + 1 / 60, t1, .01, (t, m) => con.forEach(o => { const [a, b] = fen(o);
            if (o.ch) { if (t > a - .03 && t < b + .03) for (let i = 0; i < m.length; i++) if (Math.abs(36 + i * 4 - o.x) < 44 + P.marge) m[i] = 0; }
            else if (Math.abs(t - (a + b) / 2) <= .005 + 1e-9 || ((a + b) / 2 < now + 1 / 60 + .005 && t < now + 1 / 60 + .006)) for (let i = 0; i < m.length; i++) if (Math.abs(36 + i * 4 - o.x) > 30 - P.marge) m[i] = 0; }));
          const c = proche(B, 36, 4, S.hx); if (c !== null) doigt = c + (P.bruit ? (rnd() - .5) * 2 * P.bruit : 0);
          else { const g = con.filter(o => !o.ch).sort((a, b) => fen(a)[0] - fen(b)[0])[0]; if (g) doigt = g.x; } }
        J.toucher(G, doigt, 300, "move"); }; },
    flocons(G, J, P, rnd) { const vu = new WeakMap(); let pret = 0;
      return () => { const S = G.s; S.f.forEach(f => { if (!vu.has(f)) vu.set(f, G.t); });
        if (G.t < pret) return;
        const c = S.f.filter(f => G.t - vu.get(f) >= P.lat && f.y > 0).sort((a, b) => (G.H - 26 - a.y) / a.v - (G.H - 26 - b.y) / b.v)[0];
        if (!c) return; J.toucher(G, c.x + (P.bruit ? (rnd() - .5) * 2 * P.bruit : 0), c.y, "down"); pret = G.t + P.pas; }; },
    luge(G, J, P, rnd) { const vu = new WeakMap(); let doigt = 160;
      return () => { const S = G.s, now = G.t; S.o.forEach(o => { if (!vu.has(o) && o.y < G.H) vu.set(o, now); });
        const con = S.o.filter(o => vu.has(o) && now - vu.get(o) >= P.lat && o.y > 104 - o.r - 16);
        const yA = (o, t) => { let y = o.y, s = now; while (s < t - 1e-9) { const h = Math.min(.01, t - s); y -= avLugeV(s) * h; s += h; } return y; };
        if (con.length) { let t1 = now; while (con.some(o => yA(o, t1) > 104 - o.r - 16) && t1 < now + 3) t1 += .02;
          const traj = con.map(o => ({ o, ys: [] })); for (let t = now, i = 0; t <= t1 + 1e-9; t += .02, i++) traj.forEach(z => z.ys.push(yA(z.o, t)));
          const B = viable(40, 280, 3, 300, now + .02, t1, .02, (t, m) => { const i = Math.round((t - now) / .02); traj.forEach(z => { const y = z.ys[Math.min(i, z.ys.length - 1)], dy = y - 104, R = z.o.r + 12 + (P.marge || 3); if (Math.abs(dy) < R) { const h = Math.sqrt(R * R - dy * dy); for (let k = 0; k < m.length; k++) if (Math.abs(40 + k * 3 - z.o.x) < h) m[k] = 0; } }); });
          const c = proche(B, 40, 3, S.x); if (c !== null) doigt = avBorne(S.x + 3 * (c + (P.bruit ? (rnd() - .5) * P.bruit : 0) - S.x), 16, 304); }
        J.toucher(G, doigt, 300, "move"); }; }
  };
  /** les apparitions d'une partie, lues comme un joueur les voit : { t (instant nominal), x, type, + ce qu'il faut pour les règles « faisable » } */
  const LIRE = {
    luge: (S, vu, out) => S.o.forEach(o => { if (!vu.has(o)) { vu.add(o); out.push({ t: o.t0, x: o.x, type: o.roc ? "rocher" : "bouche", r: o.r }); } }),
    flocons: (S, vu, out) => S.f.forEach(f => { if (!vu.has(f)) { vu.add(f); out.push({ t: f.t0, x: f.x0, type: f.or ? "épice" : "sable", v: f.v }); } }),
    cadeaux: (S, vu, out) => S.l.forEach(o => { if (!vu.has(o) && o.ts !== undefined) { vu.add(o); out.push({ t: o.ts, x: o.x, type: o.ch ? "mine" : "sac", v: o.v, ch: o.ch }); } }) };
  /** une partie : petit jeu (id, cle) ou jeu de Noël (noel = luge/flocons/cadeaux), un robot (profil), jusqu'à tmax s ou la 1re vie perdue (si arret) */
  window.partie27 = (id, cle, noel, profil, tmax, arret) => {
    let s = 12345; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    let h, J, base;
    if (noel) { base = noel; h = jeuAvent(document.createElement("div"), noel); h.stop(); h.demarrer(); J = JEUX_AVENT[noel]; }
    else { base = SEM_DEFS[id].base; h = jeuSemaine(document.createElement("div"), id, { cle, apercu: true }); h.stop(); h.demarrer(); J = h.J; }
    const G = h.etat(); G.son = () => { };
    if (noel) G.finir = () => { G.fin = true; };   // la luge de Noël : un choc finit la partie (compté comme une vie perdue)
    if (!profil) { G.perdre = () => false; G.finir = () => { }; }   // sans joueur : la piste seule, rien ne s'arrête
    const pil = profil ? PIL[base](G, J, PROFILS[profil], rnd) : null, vu = new Set(), ev = []; let v0 = G.vies, perte = null;
    while (G.t < tmax && !G.fin) { if (pil) pil(); avPas(J, G, 1 / 60); LIRE[base](G.s, vu, ev);
      if (profil && perte === null && (G.vies < v0 || G.fin)) { perte = G.t; if (arret) break; } }
    return { t: Math.round(G.t * 10) / 10, score: G.score, perte: perte === null ? null : Math.round(perte * 10) / 10, ev: ev.map(e => Object.assign({}, e, { t: Math.round(e.t * 1e4) / 1e4, x: Math.round(e.x * 100) / 100 })) };
  };
  /** 🏜️ en connaissant tout le parcours d'avance : il existe un chemin sans choc (300 px/s, 40 → 280 px, choc à r + 10 px) ; renvoie le 1er instant bloqué ou null */
  window.lugeChemin = (ev, tmax) => {
    const dt = .02, n = Math.floor(240 / 3) + 1, k = Math.max(1, Math.floor(300 * dt / 3)), y = (o, t) => 430 - (avLugeD(t) - avLugeD(o.t));
    let cur = new Uint8Array(n).fill(1), bloque = null;
    for (let i = Math.round(tmax / dt); i >= 0; i--) { const t = i * dt, nx = new Uint8Array(n);
      for (let a = 0; a < n; a++) { let o = 0; for (let b = Math.max(0, a - k); b <= Math.min(n - 1, a + k) && !o; b++) o = cur[b]; nx[a] = o; }
      ev.forEach(o => { if (o.t > t) return; const dy = y(o, t) - 104, R = o.r + 10; if (Math.abs(dy) < R) { const h = Math.sqrt(R * R - dy * dy); for (let a = 0; a < n; a++) if (Math.abs(40 + a * 3 - o.x) < h) nx[a] = 0; } });
      if (!nx.some(Boolean) && bloque === null) bloque = Math.round(t * 100) / 100; cur = nx; }
    return bloque === null && cur[Math.round((160 - 40) / 3)] ? null : bloque === null ? 0 : bloque;
  };
}

/* ---------- Côté test : règles « faisable » et ressemblance (calculs purs, sur les apparitions) ---------- */
/** 🌪️ deux rafales proches : touchables toutes les deux (0,25 s pour voir, 0,18 s entre deux gestes) */
function rafalesImpossibles(ev) {
  const W = ev.map(f => [f.t + .25, f.t + (400 - 26 - 58) / f.v - .02]).sort((a, b) => a[0] - b[0]), mauvais = []; let paires = 0;
  const ok1 = (P, Q) => P[0] <= P[1] && Math.max(Q[0], P[0] + .18) <= Q[1];
  for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length && W[j][0] - W[i][0] < 1; j++) { paires++; if (!ok1(W[i], W[j]) && !ok1(W[j], W[i])) mauvais.push([W[i], W[j]].map(w => w.map(x => +x.toFixed(2)))); }
  return { paires, mauvais };
}
/** ✨ deux sacs proches rattrapables (1 100 px/s, prévenu 0,25 s après) ; une mine jamais dans la colonne d'un sac à moins de 0,1 s */
function epiceImpossible(ev) {
  const E = ev.map(o => ({ x: o.x, ch: o.ch, ts: o.t, a: o.t + (336 - 70) / o.v, b: o.t + (372 - 70) / o.v })), mauvais = []; let paires = 0;
  for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) { const A = E[i], B = E[j]; if (Math.abs(A.a - B.a) > 1.5) continue; paires++;
    const dx = Math.abs(A.x - B.x);
    if (!A.ch && !B.ch) { const [P1, P2] = A.a <= B.a ? [A, B] : [B, A], dispo = P2.b - Math.max(P1.a, P2.ts + .25);
      if ((dx - 76) / 1100 > dispo + 1e-9 || P2.b - P2.ts < .25) mauvais.push(["sac+sac", +A.ts.toFixed(2), dx | 0, +dispo.toFixed(3)]); }
    else if (A.ch !== B.ch && dx < 76) { const gap = Math.max(A.a - B.b, B.a - A.b); if (gap < .1) mauvais.push(["sac+mine", +A.ts.toFixed(2), dx | 0, +gap.toFixed(3)]); } }
  return { paires, mauvais };
}
/** ressemblance de deux parcours : événements identiques (même type, ±10 px, ±0,1 s, un à un) / événements du plus court */
function ressemblance(A, B) {
  const a = A.filter(e => e.t <= T_DIFF), b = B.filter(e => e.t <= T_DIFF), pris = new Uint8Array(b.length); let n = 0, j0 = 0;
  for (const e of a) { while (j0 < b.length && b[j0].t < e.t - .1) j0++;
    for (let j = j0; j < b.length && b[j].t <= e.t + .1; j++) if (!pris[j] && b[j].type === e.type && Math.abs(b[j].x - e.x) <= 10) { pris[j] = 1; n++; break; } }
  return n / Math.max(1, Math.min(a.length, b.length));
}
/** la même, sur une tranche de temps [t0, t1] seulement */
const ressemblanceEntre = (A, B, t0, t1) => ressemblance(A.filter(e => e.t >= t0 && e.t < t1), B.filter(e => e.t >= t0 && e.t < t1));
const tri = l => l.slice().sort((a, b) => a.t - b.t);

(async () => {
  const t0 = Date.now(), b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date("2027-01-10T12:00:00+01:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "semaine" ? { ok: true, ouvert: false } : c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 }
      : c.action === "mj" ? { ok: true, ouvert: false } : c.action === "avent" ? { ok: true, ouvert: false, repart: 1 } : donnees({ role: "perso", nom: "Clément" })) }); });
  await p.addInitScript(() => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); } });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(800);
  await p.addScriptTag({ url: "js/21-petits-jeux.js" }); await p.waitForFunction(() => typeof jeuSemaine === "function", null, { timeout: 5000 });   // V139 : la réserve, chargée à la main
  await p.evaluate(installer);

  // le calendrier 2027 (Théo, 05/12/2026) : UN petit jeu par mois, clé « aaaamm-1 » (celle qui entre dans la graine) ; ces mécaniques n'y sont
  // plus (V139) : si l'une ressortait, ce serait sous la clé aaaamm-1 d'un mois → toutes essayées sur la clé de chaque mois
  const cal = {};
  const parcours = []; MOIS.forEach(m => [1].forEach(s => { const cle = m + "-" + s, def = cal[m] && cal[m][s];
    (def ? [def] : MECAS).forEach(id => parcours.push({ id, cle, officiel: !!def })); }));
  const defini = MOIS.filter(m => cal[m]).map(String), libre = MOIS.filter(m => !cal[m]).map(String);
  console.log("🗓️ " + parcours.length + " parcours de 2027 : " + (defini.length ? "calendrier défini pour " + defini.join(", ") : "aucun mois défini") + (libre.length ? " ; toutes les mécaniques essayées pour " + libre.length + " mois pas encore définis (" + libre[0] + " → " + libre[libre.length - 1] + ")" : "") + (RAPIDE ? " · RAPIDE=1" : ""));

  // ---------------- 1 · FAISABLE ----------------
  const res = [];
  // la glissade : le pilote de la luge est un pilote « à vue » (il suit la meilleure place libre) ; à 750 px/s, il lui arrive d'accrocher un obstacle
  // qu'il pouvait éviter (place libre trouvée, mais rejointe trop juste). Le parcours est faisable si UN robot aux mêmes réflexes s'en sort :
  // le robot de base, ou le même, plus prudent (le nombre de parcours qui en ont eu besoin est affiché)
  const SECOURS = { glissade: ["humain4", "humain6", "humain8"] };
  for (const P of parcours) { let r = await p.evaluate(([id, cle, T]) => partie27(id, cle, null, "humain", T, true), [P.id, P.cle, TN]); const base = r.perte, essais = [];
    for (const pr of SECOURS[P.id] || []) { if (r.perte === null) break; essais.push(pr); const r2 = await p.evaluate(([id, cle, T, pr]) => partie27(id, cle, null, pr, T, true), [P.id, P.cle, TN, pr]); if (r2.perte === null || r2.perte > r.perte) r = r2; }
    res.push(Object.assign({}, P, r, { base, secours: r.perte === null && base !== null ? essais[essais.length - 1] : null })); }
  for (const id of MECAS) { const l = res.filter(x => x.id === id); if (!l.length) continue;
    const perdus = l.filter(x => x.perte !== null).map(x => [x.cle, x.perte]), sec = l.filter(x => x.secours), vivants = l.filter(x => x.perte === null);
    ok(!perdus.length, SEM_NOMS(id) + " · un robot « humain parfait » (0,25 s pour voir, un geste par 0,18 s, jamais d'erreur) tient " + N_MIN + " min sans perdre une vie, sur chacun des " + l.length + " parcours de 2027" +
      (vivants.length ? " (score au bout de " + N_MIN + " min : " + Math.min(...vivants.map(x => x.score)) + " à " + Math.max(...vivants.map(x => x.score)) + ")" : "") +
      (sec.length ? " ; le robot de base accroche " + sec.length + " parcours (" + sec.map(x => x.cle + " à " + fmtS(x.base)).join(", ") + "), réussi(s) par le même robot plus prudent" : ""), perdus); }
  // aucun événement impossible (sur les N minutes de la partie du robot : ce qui est réellement apparu)
  { const mauvais = []; let paires = 0; res.filter(x => x.id === "tempete").forEach(x => { const q = rafalesImpossibles(x.ev); paires += q.paires; q.mauvais.forEach(m => mauvais.push([x.cle].concat(m))); });
    if (res.some(x => x.id === "tempete")) ok(!mauvais.length && paires > 100, "🌪️ tempête · aucune paire de rafales infaisable (0,25 s pour voir, 0,18 s entre deux gestes) : " + paires + " paires proches sur " + N_MIN + " min de chaque parcours", mauvais.slice(0, 5)); }
  { const mauvais = []; let paires = 0; res.filter(x => x.id === "epice").forEach(x => { const q = epiceImpossible(x.ev); paires += q.paires; q.mauvais.forEach(m => mauvais.push([x.cle].concat(m))); });
    if (res.some(x => x.id === "epice")) ok(!mauvais.length && paires > 100, "✨ Épice · aucune paire infaisable (sac + sac : le récolteur à 1 100 px/s y arrive en voyant le 2e 0,25 s après ; sac + mine dans la même colonne : au moins 0,1 s d'écart) : " + paires + " paires proches", mauvais.slice(0, 5)); }
  { const bloques = []; for (const x of res.filter(z => z.id === "glissade")) { const t = await p.evaluate(([ev, T]) => lugeChemin(ev, T), [x.ev, TN]); if (t !== null) bloques.push([x.cle, t]); }
    if (res.some(x => x.id === "glissade")) ok(!bloques.length, "🏜️ glissade · sur chaque parcours, il existe un chemin sans aucun choc pendant " + N_MIN + " min (en connaissant la piste d'avance, 300 px/s au plus)", bloques); }
  // pour information : le robot « parfait » (un peu de flou), comparé à Noël
  { const info = [];
    for (const id of MECAS) { const l = parcours.filter(x => x.id === id); if (!l.length) continue; const pv = [];
      for (const P of l) { const r = await p.evaluate(([id, cle, T]) => partie27(id, cle, null, "parfait", T, true), [P.id, P.cle, TN]); pv.push(r.perte === null ? TN : r.perte); }
      const n = await p.evaluate(([b, T]) => partie27(null, null, b, "parfait", T, true), [BASE[id], TN]);
      const perdus = pv.filter(x => x < TN);
      info.push(SEM_NOMS(id) + " : " + (perdus.length ? "1re vie perdue sur " + perdus.length + " parcours sur " + pv.length + ", entre " + fmtS(Math.min(...perdus)) + " et " + fmtS(Math.max(...perdus)) : "aucune vie perdue en " + N_MIN + " min") + " (Noël : " + (n.perte === null ? "aucune" : fmtS(n.perte)) + ")"); }
    console.log("ℹ️  robot « parfait » (avec un peu de flou) : " + info.join("  |  ")); }

  // ---------------- 2 · DIFFÉRENT ----------------
  const noel = {}, hasard = {};
  for (const id of MECAS) { noel[id] = tri((await p.evaluate(([b]) => partie27(null, null, b, "humain", 61, false), [BASE[id]])).ev);
    // le bruit de fond : 12 graines quelconques (pas des semaines), pour montrer la ressemblance « due au hasard »
    hasard[id] = []; for (let g = 1; g <= 12; g++) hasard[id].push(tri((await p.evaluate(([id, g]) => partie27(id, "hasard-" + g, null, "humain", 61, false), [id, g])).ev)); }
  for (const id of MECAS) { const l = res.filter(x => x.id === id).map(x => ({ cle: x.cle, ev: tri(x.ev) })); if (!l.length) continue;
    const bruit = []; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) bruit.push(ressemblance(hasard[id][i], hasard[id][j]));
    const paires = []; for (let i = 0; i < l.length; i++) { for (let j = i + 1; j < l.length; j++) paires.push([l[i].cle, l[j].cle, ressemblance(l[i].ev, l[j].ev)]); paires.push([l[i].cle, "Noël (" + BASE[id] + ")", ressemblance(l[i].ev, noel[id])]); }
    paires.sort((a, b) => b[2] - a[2]); const trop = paires.filter(x => x[2] >= SEUIL), moy = paires.reduce((s, x) => s + x[2], 0) / paires.length, n60 = l.map(x => x.ev.filter(e => e.t <= T_DIFF).length);
    ok(!trop.length, SEM_NOMS(id) + " · aucun parcours ne ressemble trop à un autre ni à Noël : " + paires.length + " comparaisons des 60 premières secondes (" + Math.min(...n60) + " à " + Math.max(...n60) + " événements), au plus " + pc(paires[0][2]) + " d'identiques (" + paires[0][0] + " / " + paires[0][1] + "), en moyenne " + pc(moy) + " ; bruit de fond du hasard " + pc(bruit.reduce((s, x) => s + x, 0) / bruit.length) + " (au plus " + pc(Math.max(...bruit)) + ") ; seuil " + pc(SEUIL),
      { nb: trop.length, pires: trop.slice(0, 6).map(x => [x[0], x[1], pc(x[2])]) });
    if (trop.length) { const ev = c => c.startsWith("Noël") ? noel[id] : l.find(x => x.cle === c).ev, [a, b2] = [ev(paires[0][0]), ev(paires[0][1])];
      console.log("    ↳ où ça se ressemble (" + paires[0][0] + " / " + paires[0][1] + ") : " + [[0, 20], [20, 40], [40, 60]].map(([u, v]) => u + "-" + v + " s " + pc(ressemblanceEntre(a, b2, u, v))).join(" · ") + " ; bruit de fond 0-20 s " + pc(ressemblanceEntre(hasard[id][0], hasard[id][1], 0, 20)) + ", 40-60 s " + pc(ressemblanceEntre(hasard[id][0], hasard[id][1], 40, 60))); } }

  ok(!err.length, "0 erreur JS " + JSON.stringify(err));
  await ctx.close(); await b.close();
  console.log("\n⏱️ " + fmtS((Date.now() - t0) / 1000) + " · " + (ko.length ? ko.length + " NON" : "Tout est OUI")); process.exit(ko.length ? 1 : 0);
})();
function SEM_NOMS(id) { return { glissade: "🏜️ glissade", tempete: "🌪️ tempête", epice: "✨ Épice" }[id]; }
