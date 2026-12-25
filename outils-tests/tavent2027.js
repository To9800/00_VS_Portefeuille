/* Test (08/12/2026) · 🌀 LA GUERRE DES FAILLES, l'Avent de décembre 2027 (js/29-failles.js ; serveur app_scripts/versus/Failles.js).
   Étapes 1 et 2 du plan : 8 jeux rejouables, habillages des jeux de Noël 2026 (portails, marteau, fragments, poing, écussons, gemme, séquence, toile).
   Étape 3 (09/12/2026) : 8 de plus (décollage, sbire, mondes, lessive, compte, réacteurs, surf, soucoupe), mêmes contrôles, et pour les jeux d'adresse
   l'« humain parfait » ne perd rien avant 45 s (ni vie, ni la partie pour surf et soucoupe).
   Retouches (09/12/2026, Théo « je valide tout ») : réacteurs qui accélèrent après 1 min (bon joueur ~1 min 30 - 2 min), soucoupe aux trous plus
   larges les 20 premières secondes (débutant ≥ 25 s), et la case 22 « Suis la faille » (variante plus dure de « Suis l'aurore », trace rejouée).
   Case 23 (09/12/2026) : 🧱 « La pluie de blocs » (robots, aucun débutant ne perd de vie avant 20 s, bon joueur 1 à 3 min, fluidité en pleine averse).
   FAUX serveur, fausses données. Vérifie :
   0. rien d'interdit dans le dépôt public (le nom de code privé du projet, des noms de héros connus) ; appli et serveur d'accord (jeux, cases, bornes) ;
   1. robots : l'« humain parfait » (0,25 s pour voir, un geste par 0,18 s) ne perd aucune vie avant 45 s (portails, fragments, toile, sbire, mondes,
      lessive, réacteurs, surf, soucoupe) ; durées et scores des robots débutant / moyen / bon pour les 17 jeux (tableau) ; « Suis la faille » plus dure que « Suis l'aurore » (mêmes robots) et sa trace redonne le même % ;
   2. un joueur ne voit rien (ni carte, ni requête « failles », ni fichier chargé ; l'aperçu lui est refusé), même en décembre 2027 tant que
      FA_JOUEURS = false ;
   3. aperçu admin à 390 px, clair et sombre : le calendrier (Fléau, 24 failles, le 24 scellé, Roi des Failles), les 8 jeux s'ouvrent, se jouent,
      finissent sur un écran qui résume ; une faille pas construite ne s'ouvre pas ; rien n'est envoyé ; rien ne déborde ; 0 erreur JS ;
   4. le vrai chemin (décembre 2027, FA_JOUEURS forcé à true, faux serveur) : faille du jour notée au serveur, jeton de départ demandé au toucher
      de « Jouer », record envoyé avec jeton + durée, classement à jour ; sans réseau au départ, la partie ne compte pas et le dit ;
   5. fluidité, processeur ralenti ×4 : aucune image de plus de 50 ms dans les jeux d'action ;
   6. « réduire les animations » : rien ne tourne dans le calendrier, les jeux se jouent ;
   CAPTURES=dossier : début, en plein jeu, fin de chaque jeu + le calendrier, 390 px clair et sombre.
   Lancer depuis la racine : python3 -m http.server 9001 &  PORT=9001 node outils-tests/tavent2027.js   (APP_SCRIPTS=… pour comparer au serveur) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), vm = require("vm");
const SECTIONS = process.env.SECTIONS ? process.env.SECTIONS.split(",").map(Number) : null, faire = n => !SECTIONS || SECTIONS.includes(n);
const SEULS = process.env.JEUXR ? process.env.JEUXR.split(",") : null;   // JEUXR=portails : les robots (et les captures) d'un seul jeu
const PORT = process.env.PORT || 9001, CAP = process.env.CAPTURES || "", PARTIES = +(process.env.PARTIES || 8);
const FA_CHRONO = ["poing"], FA_FINIS = ["poing", "suisfaille", "recoud", "dechiree"];   // ces jeux finissent seuls (jamais forcés) ; 🔢 compte n’y est plus depuis le 14/12/2026 : sans fin à 3 vies (le bon robot tient ~1 min), sa dernière vie est forcée comme les autres jeux à vies
const JEUX = { toile: 1, portails: 2, sbire: 3, mondes: 5, lessive: 6, detail: 7, compte: 9, reacteurs: 10, surf: 11, fragments: 13, poing: 14, dechiree: 15, etoiles: 17, gemme: 18, sequence: 19, recoud: 21, suisfaille: 22, pluie: 23 };   // 25/12/2026 : 4 jeux remplacés après le vote de Noël (js/45-failles-preferes.js)
const ADRESSE = ["portails", "fragments", "toile", "sbire", "mondes", "lessive", "reacteurs", "surf", "etoiles", "pluie"];   // l'humain parfait ne perd rien avant 45 s
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const FA_TOL_ETINCELLE = 22;   // pendant la préparation (2 s), l'étincelle ne bouge pas : le doigt posé dessus est à moins de son rayon
const fausses = (session, genere) => ({ ok: true, version: 157, genere, majTexte: "", enveloppes: ["PEA"], personnes: NOMS.map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" });
  const p = await ctx.newPage(), err = [], req = [], fichiers = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/(29|44|45)-failles/.test(r.url())) fichiers.push(r.url()); });
  await p.clock.install({ time: new Date(o.quand) });
  // 12/12/2026 (Théo) : FA_JOUEURS est ouvert à tous dans le fichier ; o.faFerme : le test le referme (fichier servi réécrit)
  if (o.faFerme) await p.route(/\/js\/34-failles-entree\.js/, async r => { const t = await (await r.fetch()).text(), a = "let FA_JOUEURS = true;"; if (!t.includes(a)) throw new Error("verrou introuvable"); r.fulfill({ contentType: "application/javascript", body: t.replace(a, "let FA_JOUEURS = false;") }); });
  await p.route("https://script.google.com/**", async r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } req.push(c);
    const json = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "failles") { if (o.serveur) { const x = await o.serveur(c); if (x === null) return r.abort(); return json(x); } return json({ ok: true, ouvert: false }); }
    if (["tickets", "mj", "avent", "jeux", "semaine", "demarrage", "tresors", "coffre"].includes(c.action)) return json({ ok: true });
    json(fausses(o.session, o.quand)); });
  await p.addInitScript(a => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.tresorAide", "1"); localStorage.setItem("versus.saison1", "1");
    if (a) sessionStorage.setItem("versus.adminOn", "1"); }, !!o.admin);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .nvs, .ba, .bulle-portrait, .av-ov, .mj-rev").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); });
  return { ctx, p, err, req, fichiers };
}
const charger = p => p.evaluate(() => new Promise((ok, ko) => { chargerFailles(ok); setTimeout(() => ko(new Error("29-failles.js pas chargé")), 8000); }));
const capt = async (p, nom) => { if (!CAP) return; fs.mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: path.join(CAP, nom + ".png") }); };
/** ce qui dépasse à droite (390 px) dans les fenêtres des Failles */
const deborde = p => p.evaluate(() => [...document.querySelectorAll(".fa-ov *, .fa-case *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest("svg") && !e.closest(".fa-heros"); }).map(e => e.className || e.tagName).slice(0, 5));

/* ---------- Dans la page : les robots (ils ne lisent que ce qu'un joueur voit, avec son temps de réaction), sur le VRAI moteur du jeu ---------- */
function installer() {
  window.PROF = {
    parfait: { parfait: true, lat: .25, pas: .18, err: 0, bruit: 0, marge: 0, tape: 12, vise: 1, mem: 1, fouille: .03, sigma: 0 },
    bon: { lat: .35, pas: .24, err: .01, bruit: 5, marge: 6, jit: .2, tape: 8.5, vise: 5, mem: .9, fouille: .04, sigma: .03 },
    moyen: { lat: .5, pas: .32, err: .05, bruit: 10, marge: 10, jit: .3, tape: 7, vise: 9, mem: .75, fouille: .05, sigma: .045 },
    debutant: { lat: .75, pas: .5, err: .1, bruit: 14, marge: 14, jit: .45, tape: 5.5, vise: 14, mem: .55, fouille: .07, sigma: .07 } };
  const viable = (x0, x1, pas, vmax, t0, t1, dt, bloque) => {
    const n = Math.floor((x1 - x0) / pas) + 1, k = Math.max(1, Math.floor(vmax * dt / pas)); let cur = new Uint8Array(n).fill(1); bloque(t1, cur);
    for (let t = t1 - dt; t >= t0 - 1e-9; t -= dt) { const nx = new Uint8Array(n); for (let i = 0; i < n; i++) { let o = 0; for (let j = Math.max(0, i - k); j <= Math.min(n - 1, i + k) && !o; j++) o = cur[j]; nx[i] = o; } bloque(t, nx); cur = nx; }
    return cur; };
  /** 🌀 les variantes (16/12/2026) : ce qu'elles coûtent à un joueur qui n'est pas parfait (temps pour voir en plus, geste moins précis, erreurs ×) ;
   *  le reste (brouillard, fantômes, mémoire brouillée, vent, saut, à rebours) est dans les pilotes eux-mêmes, qui ne voient que ce qui est dessiné */
  window.FA_VAR_PEN = { surf: { lat: .04, bruit: 1.15 }, toile: { lat: .06, bruit: 1.3 }, mondes: { err: 2 }, compte: { err: 1.6 }, gemme: { err: 1.6 } };
  const proche = (m, x0, pas, x) => { let best = null, d = 1e9; for (let i = 0; i < m.length; i++) if (m[i] && Math.abs(x0 + i * pas - x) < d) { d = Math.abs(x0 + i * pas - x); best = x0 + i * pas; } return best; };
  const PIL = {
    // 🕸️ la toile : le pilote des cadeaux de Noël (même moteur) ; le doigt est donné EN MIROIR, comme le vrai joueur (le jeu le remet à l'endroit)
    toile(G, P, rnd, M) { const vu = new WeakMap(); let doigt = 160;
      return () => { const S = G.s, now = G.t; S.l.forEach(o => { if (!vu.has(o)) vu.set(o, now); });
        const con = S.l.filter(o => now - vu.get(o) >= P.lat * (1 + (P.jit ? (rnd() - .5) * P.jit : 0)) && o.y < 372);
        const fen = o => [now + (336 - o.y) / o.v, now + (372 - o.y) / o.v];
        if (con.length) { const t1 = Math.max(...con.map(o => fen(o)[1])) + .05;
          const B = viable(36, 284, 4, 1100, now + 1 / 60, t1, .01, (t, m) => con.forEach(o => { const [a, b] = fen(o);
            if (o.ch) { if (t > a - .03 && t < b + .03) for (let i = 0; i < m.length; i++) if (Math.abs(36 + i * 4 - o.x) < 44 + P.marge) m[i] = 0; }
            else if (Math.abs(t - (a + b) / 2) <= .005 + 1e-9 || ((a + b) / 2 < now + 1 / 60 + .005 && t < now + 1 / 60 + .006)) for (let i = 0; i < m.length; i++) if (Math.abs(36 + i * 4 - o.x) > 30 - P.marge) m[i] = 0; }));
          const c = proche(B, 36, 4, S.hx); if (c !== null) doigt = c + (P.bruit ? (rnd() - .5) * 2 * P.bruit : 0);
          else { const g = con.filter(o => !o.ch).sort((a, b) => fen(a)[0] - fen(b)[0])[0]; if (g) doigt = g.x; } }
        M.toucher(G, 320 - doigt, 300, "move"); }; },
    // 🧱 la pluie de blocs : se met là où l'on peut tout esquiver (blocs vus depuis P.lat), au plus près ; décide à chaque image ;
    // les joueurs moins bons prennent une marge plus grande, se placent avec un écart (P.bruit) et ont un héros « moins rapide dans la tête » (prévision à 70 %)
    pluie(G, P, rnd, M) { const vu = new WeakMap(); let doigt = 160, pret = 0; const Q = FA_PLUIE;
      return () => { const S = G.s, now = G.t; S.b.forEach(o => { if (!vu.has(o)) vu.set(o, now + P.lat * (1 + (P.jit ? (rnd() - .5) * P.jit : 0))); });
        if (now >= pret) { pret = now + 1 / 61;
          const con = S.b.filter(o => now >= vu.get(o) && faPluieFen(o)[1] > now);
          if (con.length) { const t1 = Math.min(now + 2, Math.max(...con.map(o => faPluieFen(o)[1])) + .02);
            const B = avViable(Q.x0, Q.x1, 4, P.parfait ? Q.vmax : Q.vmax * .7, now + 1 / 60, t1, .02, (t, m) => con.forEach(o => { const [a, b] = faPluieFen(o);
              if (t > a - .03 && t < b + .03) avEfface(m, Q.x0, 4, o.x - o.w - Q.demi - 2 - P.marge, o.x + o.w + Q.demi + 2 + P.marge); }));
            const c = proche(B, Q.x0, 4, S.hx); if (c !== null && (Math.abs(c - doigt) > 3 || !B[Math.round((doigt - Q.x0) / 4)])) doigt = c + (P.bruit ? (rnd() - .5) * 2 * P.bruit : 0); } }
        M.toucher(G, doigt, 300, "move"); }; },
    portails(G, P, rnd, M) { const vu = new Map(); let pret = 0;
      return () => { const S = G.s;
        S.tr.forEach((t, i) => { const cle = i + ":" + t.t0; if (t.type && !vu.has(cle)) vu.set(cle, G.t); if (!t.type) vu.delete(cle); });
        if (G.t < pret) return;
        if (faVarOn(G) && G.var.mir.length && rnd() < P.err * 1.5) { const t = S.tr[G.var.mir[0].j]; M.toucher(G, t.x, t.y - 30, "down"); pret = G.t + P.pas; return; }   // 👻 un mirage touché pour rien
        const c = S.tr.map((t, i) => ({ t, i })).filter(o => o.t.type === "lutin" && !o.t.touche && o.t.h > .3 && G.t - vu.get(o.i + ":" + o.t.t0) >= P.lat).sort((a, b) => a.t.vie - b.t.vie)[0];
        if (!c) return; let t = c.t; if (rnd() < P.err) { const r = S.tr.find(z => z.type === "renne" && !z.touche && z.h > .3); if (r) t = r; }
        M.toucher(G, t.x + (rnd() - .5) * 2 * P.bruit, t.y - 30, "down"); pret = G.t + P.pas; }; },
    fragments(G, P, rnd, M) { const vu = new WeakMap(); let pret = 0;
      return () => { const S = G.s; S.f.forEach(f => { if (!vu.has(f)) vu.set(f, G.t); });
        if (G.t < pret) return;
        const c = S.f.filter(f => G.t - vu.get(f) >= P.lat && f.y > 0 && (P.parfait || !faVarCache(G, f)))   /* 👻 un fragment effacé n'est pas visé (sauf par l'humain parfait, qui sait où il est) */.sort((a, b) => (G.H - 26 - a.y) / a.v - (G.H - 26 - b.y) / b.v)[0];
        if (!c) return; const rate = rnd() < P.err; M.toucher(G, c.x + (rate ? 45 : (rnd() - .5) * 2 * P.bruit), c.y, "down"); pret = G.t + P.pas; }; },
    // 👊 tapoter à P.tape touchers par seconde (un doigt)
    poing(G, P, rnd, M) { let pret = 0; return () => { if (G.t < pret) return; M.toucher(G, 160, 300, "down"); pret = G.t + 1 / P.tape * (.85 + rnd() * .3); }; },
    // 🃏 retourner : une carte déjà vue est retrouvée avec la probabilité P.mem
    ecussons(G, P, rnd, M) { const vus = new Map(); let pret = 0, nsw = 0; const xy = n => [10 + (n % 4) * 76 + 35, 58 + Math.floor(n / 4) * 86 + 39];
      return () => { const S = G.s;
        if (faVarOn(G) && G.var.n !== nsw) { nsw = G.var.n; const [a, b] = G.var.sw, ia = vus.get(a), ib = vus.get(b);   // 🔀 deux écussons échangés : vu et retenu (P.mem), ou oublié
          if (rnd() < P.mem) { vus.delete(a); vus.delete(b); if (ib !== undefined) vus.set(a, ib); if (ia !== undefined) vus.set(b, ia); } else { vus.delete(a); vus.delete(b); } }
        S.k.forEach((k, n) => { if (k.vu) vus.set(n, k.id); }); if (G.t < pret || S.att > 0) return;
        const caches = S.k.map((k, n) => n).filter(n => !S.k[n].ok && !S.k[n].vu);
        let n;
        if (S.sel.length === 1) { const id = S.k[S.sel[0]].id, connu = [...vus].find(([m, i]) => i === id && m !== S.sel[0] && !S.k[m].ok);
          n = connu && rnd() < P.mem ? connu[0] : caches.filter(m => !vus.has(m))[0] ?? caches[0]; }
        else { const paire = [...vus].find(([a, i]) => !S.k[a].ok && [...vus].some(([b, j]) => b !== a && j === i && !S.k[b].ok));
          n = paire && rnd() < P.mem ? paire[0] : caches.filter(m => !vus.has(m))[0] ?? caches[0]; }
        if (n === undefined) return; const [x, y] = xy(n); M.toucher(G, x, y, "down"); pret = G.t + P.pas + P.lat * .5; }; },
    // 💎 suivre la gemme : le parfait ne se trompe jamais ; les autres se trompent de plus en plus (manche, casques, échanges doubles)
    gemme(G, P, rnd, M) { let quand = -1, cle = null;
      return () => { const S = G.s; if (S.ph !== "choix") { cle = null; return; } if (cle !== S.r) { cle = S.r; quand = G.t + P.lat; } if (G.t < quand) return;
        const pE = P.parfait ? 0 : Math.min(.9, P.err * 3 + (S.r * .012 + (S.N - 3) * .05) * (P.vise / 5));
        let slot = S.pos[S.cad]; if (rnd() < pE) slot = (slot + 1 + Math.floor(rnd() * (S.N - 1))) % S.N;
        const Pl = avGobPlaces(S.N); M.toucher(G, Pl.x[slot], 240, "down"); quand = 1e9; }; },
    // 💡 refaire la séquence : le parfait ne se trompe jamais ; les autres oublient une lumière de plus en plus souvent (longueur au-delà de leur mémoire)
    sequence(G, P, rnd, M) { let pret = 0, decide = null; const Pt = [[56, 220], [128, 250], [192, 250], [264, 220]];
      return () => { const S = G.s; if (S.ph !== "joue" || G.t < pret) return;
        const L = S.seq.length, cap = P.parfait ? 1e9 : (3 + P.mem * 10) * (G.var && G.var.rev ? .85 : 1);   // ⏪ à rebours : plus dur à retenir
        if (decide !== L + ":" + S.i) { decide = L + ":" + S.i; }
        let k = S.seq[S.i]; if (S.i === 0 && L > cap * (.7 + rnd() * .6)) k = (k + 1) % 4;
        M.toucher(G, Pt[k][0], Pt[k][1], "down"); pret = G.t + P.pas + (S.i === 0 ? P.lat : 0); }; },
    // ---- étape 3 : les pilotes des jeux de Noël (outils-tests/tavent-faisable.js), branchés sur le moteur de la faille (M) ----
    // 🚀 décollage : réagit P.lat après l'extinction ; de temps en temps (P.err × 2) touche trop tôt, pendant l'attente
    decollage(G, P, rnd, M) { let cle = null, faux = -1, go = null, quand = 0, fant = false;
      return () => { const S = G.s;
        if (S.ph === "feux") { if (cle !== S.lum) { cle = S.lum; fant = false; faux = rnd() < P.err * 2 ? S.lum[4] + rnd() * S.att : -1; } if (faux >= 0 && S.tm >= faux) { faux = -1; M.toucher(G, 160, 200, "down"); }
          if (!fant && faVarEteint(G)) { fant = true; if (rnd() < P.err * 3) M.toucher(G, 160, 200, "down"); } return; }   // 👻 la rune fantôme : piégé de temps en temps
        if (S.ph === "go") { if (go !== S.t0) { go = S.t0; quand = G.t + P.lat * (1 + (P.jit ? (rnd() - .5) * P.jit : 0)); } if (G.t >= quand) M.toucher(G, 160, 200, "down"); } }; },
    sbire(G, P, rnd, M) { let cle = null, quand = 0;
      return () => { const S = G.s, n = S.n;
        if (S.v !== cle || S.dd !== S.d) { cle = S.v; S.dd = S.d; quand = G.t + P.lat + P.fouille * n * n * (P.sigma ? .5 + rnd() : 1); }
        if (G.t < quand) return; let i = S.d; if (rnd() < P.err) i = (S.d + 1 + Math.floor(rnd() * (n * n - 1))) % (n * n);
        const z = 300 / n; M.toucher(G, 10 + (i % n + .5) * z, 58 + (Math.floor(i / n) + .5) * z, "down"); quand = G.t + P.pas; }; },
    mondes(G, P, rnd, M) { let cle = null, quand = 0, cote = 0;
      return () => { const b = G.s.b; if (!b || b.c !== null) return;
        if (b !== cle) { cle = b; quand = G.t + P.lat * (P.jit ? 1 + (rnd() - .5) * P.jit : 1); cote = rnd() < P.err ? 1 - b.k : b.k; }
        if (G.t >= quand) M.toucher(G, cote ? 250 : 70, 250, "down"); }; },
    lessive(G, P, rnd, M) { let cle = null, quand = 0, evt = -9;
      return () => { const S = G.s; if (S.nv) return;
        if (faVarOn(G) && G.var.evt > evt) { evt = G.var.evt; quand = Math.max(quand, G.t + P.lat * .6); }   // 💨 deux capes aspirées : on regarde à nouveau
        if (S.l !== cle) { cle = S.l; quand = G.t + P.lat; }
        if (G.t < quand) return;
        const reste = S.l.map((z, i) => ({ z, i })).filter(o => !o.z.ok); if (!reste.length) return; let i;
        if (S.sel === null) { i = reste[0].i; quand = G.t + P.pas + P.fouille * reste.length; }
        else { const a = S.l[S.sel], bon = reste.find(o => o.i !== S.sel && o.z.c === a.c && o.z.m === a.m); i = bon.i;
          if (rnd() < P.err) { const mal = reste.find(o => o.i !== S.sel && !(o.z.c === a.c && o.z.m === a.m)); if (mal) i = mal.i; } quand = G.t + P.pas; }
        M.toucher(G, 35 + (i % 6) * 50, i < 6 ? 150 : 290, "down"); }; },
    // 🔢 compter : le parfait ne se trompe jamais ; les autres se trompent d'un, plus souvent quand la troupe est grande et rapide
    compte(G, P, rnd, M) { let cle = null, quand = 0;
      return () => { const S = G.s; if (S.ph !== "choix") { cle = null; return; } if (cle !== S.l) { cle = S.l; quand = G.t + P.lat * 2; } if (G.t < quand) return;
        const pE = P.parfait ? 0 : Math.min(.85, P.err * 2 + (S.n * .025 + S.m * .03) * (P.vise / 5));
        let v = S.n; if (rnd() < pE) v = S.n + (rnd() < .5 ? -1 : 1); let i = S.ch.indexOf(v); if (i < 0) i = S.ch.indexOf(S.n) === 0 ? 1 : 0;
        M.toucher(G, avRenPos(S.ch.length).x[i], 230, "down"); quand = 1e9; }; },   // 🔢 sans fin (14/12/2026) : 3 ou 4 cercles
    reacteurs(G, P, rnd, M) { const vise = new WeakSet(), jit = new WeakMap(), vu = new WeakMap(); let pret = 0;
      return () => { const S = G.s, v = faReacV(G.t), w = faVarOn(G) ? G.var.w * (P.parfait ? 1 : .8) : 0;   // 🌬️ le vent : compensé (80 % s'il n'est pas parfait)
        S.m.forEach(m => { if (!vu.has(m) && m.x + m.cx < G.W) vu.set(m, G.t); if (vise.has(m) || m.servie || m.ratee || G.t < pret || !vu.has(m) || G.t - vu.get(m) < P.lat) return;
          if (!jit.has(m)) jit.set(m, (rnd() - .5) * 2 * P.sigma + (rnd() < P.err ? (rnd() < .5 ? -1 : 1) * .25 : 0));
          const top = G.H - 40 - m.h - 26, T = Math.sqrt(2 * (top - 84) / 520) + 1 / 120, cx = m.x + m.cx;
          if ((cx - 80 - w * T) / v - T <= jit.get(m) && S.c.length < 2) { vise.add(m); M.toucher(G, 160, 200, "down"); pret = G.t + P.pas; } }); }; },
    surf(G, P, rnd, M) { const vu = new WeakMap(); let doigt = 160;
      return () => { const S = G.s, now = G.t; S.o.forEach(o => { if (!vu.has(o) && o.y < G.H) vu.set(o, now); });
        const con = S.o.filter(o => vu.has(o) && now - vu.get(o) >= P.lat && o.y > 104 - o.r - 16);
        const yA = (o, t) => { let y = o.y, s = now; while (s < t - 1e-9) { const h = Math.min(.01, t - s); y -= avLugeV(s) * h; s += h; } return y; };
        if (con.length) { let t1 = now; while (con.some(o => yA(o, t1) > 104 - o.r - 16) && t1 < now + 3) t1 += .02;
          const traj = con.map(o => ({ o, ys: [] })); for (let t = now, i = 0; t <= t1 + 1e-9; t += .02, i++) traj.forEach(z => z.ys.push(yA(z.o, t)));
          const B = viable(40, 280, 3, 300, now + .02, t1, .02, (t, m) => { const i = Math.round((t - now) / .02); traj.forEach(z => { const y = z.ys[Math.min(i, z.ys.length - 1)], dy = y - 104, R = z.o.r + 12 + (P.marge || 3); if (Math.abs(dy) < R) { const h = Math.sqrt(R * R - dy * dy); for (let k = 0; k < m.length; k++) if (Math.abs(40 + k * 3 - z.o.x) < h) m[k] = 0; } }); });
          const c = proche(B, 40, 3, S.x); if (c !== null) doigt = avBorne(S.x + 3 * (c + (P.bruit ? (rnd() - .5) * P.bruit : 0) - S.x), 16, 304); }
        M.toucher(G, doigt - (faVarOn(G) && G.var.off && !(window.ROBOT_SURPRIS > G.t - G.var.t) ? G.var.off * (P.parfait ? 1 : .8) : 0), 300, "move"); }; },   // 🌊 la houle : compensée (80 % s'il n'est pas parfait)
    soucoupe(G, P, rnd, M) { const vu = new WeakMap(); let pret = 0, decal = 0;
      return () => { const S = G.s; S.o.forEach(o => { if (!vu.has(o) && o.x < G.W && (!faVarOn(G) || o.x - 28 < G.var.brume)) vu.set(o, G.t); });   // 🌫️ le brouillard : une colonne n'est vue qu'en sortant de la brume
        if (rnd() < .02) decal = rnd() * P.bruit;
        if (G.t < pret) return;
        const v = avChemV(G.t), vus = S.o.filter(z => vu.has(z) && G.t - vu.get(z) >= P.lat), h = 1 / 60, H = 1.2, marge = 2 + decal;
        const borne = dt => { let lo = -10 + 11, hi = G.H - 30 - 11, dur = false, n = null;
          vus.forEach(z => { const x = z.x - v * dt; if (x - 28 < 98 && x + 28 > 62) { dur = true; lo = Math.max(lo, z.cy - z.gap / 2 + 11); hi = Math.min(hi, z.cy + z.gap / 2 - 11); } else if (x + 28 > 62 && (!n || x < n[1])) n = [z, x]; });
          const mou = dur ? [lo, hi] : n ? [n[0].cy - n[0].gap / 2 + 11, n[0].cy + n[0].gap / 2 - 11] : [150, 240];
          return [lo + marge, hi - marge, mou[0], mou[1]]; };
        const B = []; for (let i = 0; i <= H / h + 1; i++) B.push(borne(i * h));
        const memo = new Map();
        const meilleur = (i, y, vy, libre) => {
          if (i * h >= H) return [H, -1e9];
          const cle = i + ":" + Math.round(y / 3) + ":" + Math.round(vy / 25) + ":" + (libre > 0 ? Math.ceil(libre / .05) : 0); if (memo.has(cle)) return memo.get(cle);
          const essai = tape => { let yy = y, v2 = tape ? faSoucTape(G.t + i * h) : vy, l2 = tape ? P.pas : libre, m = 1e9;
            for (let k = 0; k < 3; k++) { const j = i + k + 1; v2 += 720 * h; yy += v2 * h; l2 -= h; if (yy < B[j][0] || yy > B[j][1]) return [j * h, 999]; m = Math.min(m, yy - B[j][2], B[j][3] - yy); }
            const r = meilleur(i + 3, yy, v2, l2); return [r[0], Math.max(-m, r[1])]; };
          const a = essai(false), b = libre <= 1e-9 ? essai(true) : [-1, 0], r = (b[0] > a[0] || (b[0] === a[0] && b[1] < a[1])) ? b : a;
          memo.set(cle, r); return r; };
        const debut = tape => { memo.clear(); let yy = S.y, v2 = tape ? faSoucTape(G.t) : S.vy, m = 1e9; for (let k = 0; k < 3; k++) { v2 += 720 * h; yy += v2 * h; if (yy < B[k + 1][0] || yy > B[k + 1][1]) return [(k + 1) * h, 999]; m = Math.min(m, yy - B[k + 1][2], B[k + 1][3] - yy); }
          const r = meilleur(3, yy, v2, tape ? P.pas - 3 * h : 0); return [r[0], Math.max(-m, r[1])]; };
        const sans = debut(false), avec = debut(true);
        if (avec[0] > sans[0] || (avec[0] === sans[0] && avec[1] < sans[1] - 4)) { M.toucher(G, 160, 200, "down"); pret = G.t + P.pas + (P.sigma ? rnd() * P.sigma * 4 : 0); } }; },
    // ⚡ suivre l'étincelle : le doigt prolonge le mouvement vu il y a P.lat s (anticipation P.mem), avec un petit écart qui dérive (P.bruit) ;
    // pendant une plongée, il prolonge le dernier mouvement vu le long de la fissure (toujours visible). E = le moteur (aussi celui de l'aurore, pour comparer)
    suisfaille(G, P, rnd, M, E) { E = E || FAILLE_MOTEUR; let f = null, bx = 0, by = 0, pose = false;
      return () => { const tj = G.t - E.PREP; let s = Math.max(0, tj - P.lat); if (E.cachee) while (s > 0 && E.cachee(s)) s = Math.max(0, s - .05);
        const a = E.tete(Math.max(0, s - .02)), c = E.tete(s + .02), L = E.tete(s), vx = s > 0 ? (c[0] - a[0]) / .04 : 0, vy = s > 0 ? (c[1] - a[1]) / .04 : 0, d = Math.max(0, tj - s) * P.mem;
        let x = avBorne(L[0] + vx * d, 0, 320), y = L[1] + vy * d; if (E.cachee && E.cachee(Math.max(0, tj))) y = E.faille(x, tj);
        if (rnd() < .04) { bx = (rnd() - .5) * 2 * P.bruit; by = (rnd() - .5) * 2 * P.bruit; } x += bx; y += by;
        if (!f) f = [x, y]; else { const dx = x - f[0], dy = y - f[1], n = Math.hypot(dx, dy), m = 1200 / 60; if (n > m) { f[0] += dx / n * m; f[1] += dy / n * m; } else f = [x, y]; }
        M.toucher(G, f[0], f[1], pose ? "move" : "down"); pose = true; }; },
    // 🔎 / 🧩 / 🌠 / 🧵 les 4 jeux nés du vote de Noël (25/12/2026)
    // le temps pour trouver : plus long quand le changement est petit ; deux fois plus variable qu'une moyenne ; parfois un toucher à côté
    detail(G, P, rnd, M) { let q = null, quand = 0; const T = P.parfait ? .9 : 1.1 + P.lat * 6.5;
      return () => { const S = G.s; if (S.ph !== "cherche") { q = null; return; } if (q !== S.q) { q = S.q; quand = G.t + T * Math.pow(12 / Math.max(4, q.m[5]), .35) * (.45 + 1.4 * rnd() * rnd()) * (S.miroir ? 1.15 : 1); }
        if (G.t < quand) return; if (rnd() < P.err * 2) { M.toucher(G, 20 + rnd() * 270, 70 + rnd() * 120, "down"); quand = G.t + T * .4; return; }
        const k = 304 / 600; M.toucher(G, 8 + (q.m[0] + q.m[2] / 2) * k, 58 + (q.m[1] + q.m[3] / 2) * k, "down"); }; },
    // reconnaître un lieu : après quelques morceaux (P.lat), plus long quand ils sont mélangés
    dechiree(G, P, rnd, M) { let q = null, quand = 0; return () => { const S = G.s; if (S.ph !== "devine") return; if (q !== S.q) { q = S.q; quand = (P.parfait ? .35 : .4 + P.lat * 4 * (.4 + 1.2 * rnd())) * (S.mele ? 1.25 : 1); } if (S.tq < quand) return;
        const bon = S.q.choix.indexOf(S.q.c), i = rnd() < P.err * 2.5 ? (bon + 1) % 4 : bon, c = faDecCadre(i); M.toucher(G, c[0] + 20, c[1] + 20, "down"); }; },
    // les étoiles : le pilote de la toile, à l'endroit ; le vent lui fait mal lire la colonne d'arrivée quand l'étoile est encore haute
    etoiles(G, P, rnd, M) { const t = PIL.toile(G, Object.assign({}, P, { bruit: P.bruit * 1.25, lat: P.lat + (P.parfait ? 0 : .06) }), rnd, { toucher: (g, x, y, k) => M.toucher(g, 320 - x, y, k) }); return t; },
    // recoudre : poser la pointe sur un bout, suivre le trait à sa vitesse, avec une main qui tremble (P.bruit) ; de mémoire quand le trait s'est effacé
    recoud(G, P, rnd, M) { let r = -1, i = 0, s = 0, pret = 0, bx = 0, by = 0, der = 0; const V = P.parfait ? 260 : 330 - P.lat * 260, B = P.parfait ? 1.5 : P.bruit * .75, X = RECOUD_MOTEUR;
      return () => { const S = G.s, E = S.E, dt = G.t - der; der = G.t; if (G.t < X.PREP || E.fini) return; if (E.repos) { S.doigt = null; r = -1; return; } if (r !== E.r) { r = E.r; i = 0; s = 0; pret = G.t + P.lat * 1.3; }
        if (G.t < pret) return; if (E.fait[i]) { S.doigt = null; if (i) return; i = 1; s = 0; pret = G.t + P.lat * .7 + .1; return; }
        const l = X.MOD[r][i].l, efface = faVarOn(G) && E.k / X.HZ > 1.6; s += V * dt; const k = Math.min(l.length - 1, Math.floor(s / 4)); if (rnd() < .07) { bx = (rnd() - .5) * 2; by = (rnd() - .5) * 2; } const b = B * (efface ? 1.6 : 1);
        S.doigt = [l[k][0] + (S.dx = (S.dx || 0) + (bx * b - (S.dx || 0)) * .15), l[k][1] + (S.dy = (S.dy || 0) + (by * b - (S.dy || 0)) * .15)]; if (s > l.length * 4 + 60) S.doigt = null; }; },
    // 🔨 frapper quand la plaque passe au-dessus de la tour : erreur de visée P.vise px (au hasard), plus le temps de réaction
    marteau(G, P, rnd, M) { let cible = null;
      return () => { const S = G.s, h = S.p[S.p.length - 1], c = S.c; if (!c) return;
        if (!cible || cible.c !== c) cible = { c, e: (rnd() - .5) * 2 * P.vise * (P.parfait ? .2 : 1) };
        if (Math.abs(c.x - (h.x + cible.e)) <= c.v / 60) M.toucher(G, 160, 200, "down"); }; }
  };
  /** une partie complète sur le vrai moteur (aperçu : rien n'est gardé) ; jusquaPerte : on s'arrête à la 1re vie perdue */
  window.PILF = PIL;
  /** ⚡ / 🌌 la même main sur deux moteurs (la faille et l'aurore de Noël) : le % obtenu, hors du jeu (60 images par seconde) */
  window.simSuivi = (E, profil, graine) => { let s = (graine * 2654435761) >>> 0 || 1; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const G = { t: 0, s: {} }, M = { toucher: (g, x, y, t) => { G.s.doigt = t === "up" ? null : [avBorne(x, 0, 320), avBorne(y, 0, 400)]; } }, pil = PIL.suisfaille(G, PROF[profil], rnd, M, E), pts = [];
    while (pts.length < E.N) { pil(); G.t += 1 / 60; const tj = G.t - E.PREP; while (tj >= 0 && pts.length < E.N && tj >= pts.length / E.HZ) pts.push(G.s.doigt ? [Math.round(G.s.doigt[0]), Math.round(G.s.doigt[1])] : null); }
    return E.noter(pts); };
  window.simFa = (id, profil, graine, tmax, jusquaPerte) => {
    let s = (graine * 2654435761) >>> 0 || 1; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    let s2 = (graine * 40503 + 17) >>> 0 || 1; const rndJeu = () => { s2 = (s2 * 1664525 + 1013904223) >>> 0; return s2 / 4294967296; };
    const mr = Math.random, pn = performance.now; Math.random = rndJeu;
    try {
      const h = jeuFailles(document.createElement("div"), id, { apercu: true }); h.stop(); h.demarrer();
      const G = h.etat(), M = h.M, J = FA_DEFS[id]; G.son = () => { }; G.finir = () => { G.fin = true; };
      if (J.parcours) { G.rp = avParcours("failles·" + id + "·2027#" + graine); G.s = {}; M.init(G); }
      G.t0 = 0; performance.now = () => G.t * 1000;   // le chrono suit le temps du jeu (le robot joue plus vite que le temps réel)
      const P0 = PROF[profil], Pc = Object.assign({}, P0), pen = (window.FA_VAR_PEN || {})[id]; let penal = false;
      const Mr = { toucher: (g, x, y, t) => M.toucher(g, g.var && g.var.miroirX ? 320 - x : x, y, t) };   // 🪞 le robot sait que c'est inversé (ce que ça lui coûte : FA_VAR_PEN)
      const pil = PIL[id](G, Pc, rnd, Mr); let v0 = G.vies, perte = null;
      while (!G.fin && G.t < tmax) { if (!penal && pen && faVarOn(G) && !P0.parfait) { penal = true; if (pen.lat) Pc.lat += pen.lat; if (pen.bruit) Pc.bruit *= pen.bruit; if (pen.err) Pc.err *= pen.err; }
        if (!(G.var && G.var.pause > 0)) pil(); avPas(M, G, 1 / 60); if (J.vies && G.vies < v0 && perte === null) { perte = G.t; if (jusquaPerte) break; } }
      if (!J.vies && G.fin && perte === null && !FA_DEFS[id].bas && id !== "compte") perte = G.t;   // surf : la partie perdue compte comme une perte
      return { t: Math.round(G.t * 10) / 10, score: Math.round((J.chrono ? avChrono(G) : G.score) * 10) / 10, fin: G.fin, perte: perte === null ? null : Math.round(perte * 10) / 10,
        trace: J.preuveTrace && G.fin ? J.preuveTrace(G) : null, brut: G.score };
    } finally { Math.random = mr; performance.now = pn; }
  };
}
const med = l => { const t = l.slice().sort((a, b) => a - b); return t[Math.floor(t.length / 2)]; };

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };

  /* ---------- 0. le dépôt public ---------- */
  if (faire(0)) { const interdit = [Buffer.from("c2VjcmV0IHdhcnM=", "base64").toString()];   // le nom de code privé (écrit codé : il ne doit apparaître nulle part ici)
    const heros = Buffer.from("bWFydmVsLGF2ZW5nZXIsY2FwdGFpbiBhbWVyaWNhLHRob3IsaHVsayxzcGlkZXIsaXJvbiBtYW4sZG9vbSx3b2x2ZXJpbmUsdGhhbm9zLHgtbWVuLHZlbm9t", "base64").toString().split(",");
    const tous = []; const parc = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const q = path.join(d, e.name); if (e.isDirectory()) { if (!/^(node_modules|\.git|\.claude)$/.test(e.name)) parc(q); } else if (/\.(js|html|css|md|json|txt|webmanifest)$/.test(e.name)) tous.push(q); });
    parc(".");
    const a = f => interdit.some(m => fs.readFileSync(f, "utf8").toLowerCase().includes(m));
    const f1 = tous.filter(a);
    ok(!f1.length, "le nom de code privé du projet n'apparaît dans aucun fichier du dépôt public (" + tous.length + " fichiers lus)", f1);
    const src = (fs.readFileSync("js/29-failles.js", "utf8") + fs.readFileSync("js/45-failles-preferes.js", "utf8")).toLowerCase(), f2 = heros.filter(h => new RegExp("\\b" + h + "\\b").test(src));
    ok(!f2.length, "js/29-failles.js : aucun nom de héros ou de saga connus (héros originaux)", f2.length + " nom(s)");
    const idx = fs.readFileSync("index.html", "utf8"), sw = fs.readFileSync("sw.js", "utf8");
    ok(!/(29|44|45)-failles/.test(idx) && !/(29|44|45)-failles/.test(sw), "js/29-failles.js n'est ni dans index.html ni gardé d'avance (chargé à la demande seulement)");
    const AS = process.env.APP_SCRIPTS || "/home/user/app_scripts", fsrv = path.join(AS, "versus", "Failles.js");
    if (fs.existsSync(fsrv)) { const ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(fsrv, "utf8") + "\nthis.J = VS_FA_JEUX;", ctx);
      const app = {}; vm.createContext(app); const a = fs.readFileSync("js/29-failles.js", "utf8");
      vm.runInContext(a.match(/const FA_JEUX_CASES = [^;]*;/)[0] + a.match(/const FA_BORNES = [^;]*;/)[0] + "this.C = FA_JEUX_CASES; this.B = FA_BORNES;", app);
      // V192 (12/12/2026, Théo : « plus de score minimum ») : le serveur n'a plus de « min » ; il arrondit à « dec » décimales puis refuse un score < 0, ou ≤ 0 pour un temps (« bas »).
      // Son plus petit score accepté est donc 0, ou 10^-dec pour un temps (0,1 s ; 1 ms au décollage) : c'est ce que l'appli doit avoir comme borne basse.
      const srvSrc = fs.readFileSync(fsrv, "utf8"), regleSrv = /s < 0 \|\| \(J\.bas && s <= 0\)/.test(srvSrc);
      ok(regleSrv, "serveur (Failles.js) : la règle « plus de minimum, un temps > 0 » est bien celle comparée ici");
      const minSrv = J => J.min !== undefined ? J.min : J.bas ? Math.pow(10, -(J.dec || 0)) : 0;
      const diff = Object.keys(Object.assign({}, ctx.J, app.C)).filter(k => !ctx.J[k] || !app.C[k] || ctx.J[k].jour !== app.C[k] || minSrv(ctx.J[k]) !== app.B[k][0] || ctx.J[k].max !== app.B[k][1]);
      ok(!diff.length && Object.keys(app.C).length === 18, "appli et serveur d'accord : 18 jeux, mêmes cases, mêmes bornes", diff); }
    else console.log("(dépôt du serveur absent : comparaison sautée ; APP_SCRIPTS=…)"); }

  /* ---------- 1. les robots ---------- */
  if (faire(1)) { const { ctx, p, err } = await page(b, { quand: "2026-12-08T20:00:00", session: { role: "perso", nom: "Kévin" } });
    await charger(p); await p.evaluate(installer);
    if (!SEULS || SEULS.includes("detail") || SEULS.includes("dechiree")) { const n = await p.evaluate(async () => { const f = FA_PHOTOS.flatMap(P => [P.c + "-" + P.n, P.c + "-" + P.n + "-m"]); f.forEach(faImage); for (let i = 0; i < 100 && f.some(x => !faImage(x).ok); i++) await new Promise(r => setTimeout(r, 100)); return [f.length, f.filter(x => !faImage(x).ok)]; });
      ok(n[0] >= 80 && !n[1].length, "📷 les " + n[0] + " images des photos des cartes sont là et se chargent", n[1]); }   // les robots jouent d'un trait : les photos d'abord
    for (const id of ADRESSE.filter(j => !SEULS || SEULS.includes(j))) {
      const r = []; for (let g = 1; g <= PARTIES * 2; g++) r.push(await p.evaluate(([id, g]) => simFa(id, "parfait", g, 60, true), [id, g]));
      const pertes = r.filter(x => x.perte !== null && x.perte < 45);
      ok(!pertes.length, "🤖 " + id + " : l'humain parfait (0,25 s pour voir, un geste par 0,18 s) ne perd " + (["surf", "soucoupe"].includes(id) ? "pas la partie" : "aucune vie") + " avant 45 s (" + r.length + " parties, parcours variés)", pertes.slice(0, 3)); }
    const tab = [], DUR = {}; let fini = true; const pasFini = [];
    for (const id of Object.keys(JEUX).filter(j => !SEULS || SEULS.includes(j))) { const lig = [id];
      for (const pr of ["debutant", "moyen", "bon", "parfait"]) { const r = []; for (let g = 1; g <= PARTIES; g++) r.push(await p.evaluate(([id, pr, g]) => simFa(id, pr, g, 900, false), [id, pr, g]));
        if (pr !== "parfait" && r.some(x => !x.fin)) { fini = false; pasFini.push(id + "/" + pr + " : " + r.filter(x => !x.fin).map(x => x.t + " s, " + x.score).join(" ; ")); }
        (DUR[id] = DUR[id] || {})[pr] = med(r.map(x => x.t));
        if (id === "recoud" && pr === "bon") { const v = await p.evaluate(r => r.map(x => { const q = RECOUD_MOTEUR.rejouer(RECOUD_MOTEUR.decoder(x.trace)); return q.fini && q.score === x.brut; }), r); ok(v.every(Boolean), "🧵 recoud : la trace de chaque partie, relue comme au serveur, redonne exactement le % affiché", v); }
        if (id === "suisfaille" && pr === "bon") { const v = await p.evaluate(r => r.map(x => x.trace && FAILLE_MOTEUR.noter(FAILLE_MOTEUR.decoder(x.trace)) === Math.round(x.brut * 10) / 10), r);
          ok(v.every(Boolean), "⚡ suisfaille : la trace de chaque partie, relue comme au serveur (FAILLE_MOTEUR.decoder + noter), redonne exactement le % affiché", v); }
        lig.push(med(r.map(x => x.t)) + " s → " + med(r.map(x => x.score)) + (pr === "parfait" ? "" : " (max " + Math.max(...r.map(x => x.t)) + " s)")); }
      tab.push(lig); }
    console.log("\n  jeu        | débutant (durée → score) | moyen | bon | parfait   (médianes de " + PARTIES + " parties)");
    tab.forEach(l => console.log("  " + l[0].padEnd(10) + " | " + l.slice(1).join(" | ")));
    ok(fini, "🤖 jamais infini : débutant, moyen et bon finissent toujours leur partie (900 s au plus)", pasFini);
    // retouches de Théo (09/12/2026)
    if (DUR.reacteurs) ok(DUR.reacteurs.bon >= 85 && DUR.reacteurs.bon <= 130 && DUR.reacteurs.debutant >= 30 && DUR.reacteurs.moyen >= 45, "🔋 réacteurs : le bon joueur tient ~1 min 30 - 2 min (" + DUR.reacteurs.bon + " s), débutant et moyen comme avant (" + DUR.reacteurs.debutant + " s, " + DUR.reacteurs.moyen + " s)", DUR.reacteurs);
    // 🧱 pluie de blocs (case 23, 09/12/2026) : facile au début (aucun débutant ne perd de vie avant 20 s), un bon joueur tient 1 à 3 min
    if (DUR.pluie) { const pertes = []; for (let g = 1; g <= PARTIES * 2; g++) pertes.push((await p.evaluate(g => simFa("pluie", "debutant", g, 300, true), g)).perte);
      ok(pertes.every(x => x === null || x >= 20) && DUR.pluie.bon >= 60 && DUR.pluie.bon <= 180 && DUR.pluie.debutant >= 25,
        "🧱 pluie : aucun débutant ne perd de vie avant 20 s (1re vie perdue au plus tôt à " + Math.min(...pertes.filter(x => x !== null)) + " s), le bon joueur tient 1 à 3 min (" + DUR.pluie.bon + " s), le débutant " + DUR.pluie.debutant + " s", { pertes, d: DUR.pluie }); }
    // 25/12/2026 : les 4 jeux nés du vote de Noël : un débutant ne perd pas tout de suite, un bon joueur tient plus longtemps ou fait nettement mieux
    if (DUR.detail) ok(DUR.detail.debutant >= 40 && DUR.detail.bon >= 90 && DUR.detail.bon <= 300, "🔎 détail : débutant " + DUR.detail.debutant + " s, moyen " + DUR.detail.moyen + " s, bon " + DUR.detail.bon + " s (entre 1 min 30 et 5 min)", DUR.detail);
    if (DUR.etoiles) ok(DUR.etoiles.debutant >= 15 && DUR.etoiles.bon >= 45 && DUR.etoiles.bon <= 240, "🌠 étoiles : débutant " + DUR.etoiles.debutant + " s, moyen " + DUR.etoiles.moyen + " s, bon " + DUR.etoiles.bon + " s", DUR.etoiles);
    if (!SEULS || SEULS.includes("suisfaille")) { const cmp = {};
      for (const pr of ["debutant", "moyen", "bon", "parfait"]) { const f = [], a = []; for (let g = 1; g <= PARTIES; g++) { f.push(await p.evaluate(([pr, g]) => simSuivi(FAILLE_MOTEUR, pr, g), [pr, g])); a.push(await p.evaluate(([pr, g]) => simSuivi(AURORE_MOTEUR, pr, g), [pr, g])); }
        cmp[pr] = [med(f), med(a)]; }
      console.log("  ⚡ / 🌌 même main, médianes : " + Object.entries(cmp).map(([k, v]) => k + " " + v[0] + " % (faille) / " + v[1] + " % (aurore)").join(" · "));
      ok(Object.values(cmp).every(([f, a]) => f < a - 5) && cmp.parfait[0] < 95 && cmp.debutant[0] > 2, "⚡ « Suis la faille » est plus dure que « Suis l'aurore » pour chaque robot (même main), sans être impossible ni gagnée d'avance", cmp); }
    ok(!err.length, "robots : 0 erreur JS", err); await ctx.close(); }

  /* ---------- 2. un joueur ne voit rien ---------- */
  // 12/12/2026 (Théo) : FA_JOUEURS ouvert à tous ; rien avant le 1/12/2027 (le fichier tel quel), et rien en décembre 2027 si le test referme le verrou
  if (faire(2)) for (const [quand, faFerme] of [["2026-12-08T20:00:00", false], ["2026-12-12T10:00:00", false], ["2027-11-30T22:30:00", false], ["2027-12-02T12:00:00", true]]) {
    const { ctx, p, err, req, fichiers } = await page(b, { quand, faFerme, session: { role: "perso", nom: "Kévin" } });
    await p.waitForTimeout(800);
    const r = await p.evaluate(() => ({ ov: !!document.querySelector(".fa-ov"), def: typeof faOuvrir, tuile: !!document.querySelector("[data-bafailles]") }));
    ok(!r.ov && r.def === "undefined" && !r.tuile && !req.some(c => c.action === "failles") && !fichiers.length, quand.slice(0, 10) + " · joueur : ni calendrier des Failles, ni tuile, ni fichier chargé, ni requête « failles »", { r, fichiers });
    await charger(p);
    const r2 = await p.evaluate(() => { apercuFailles(); ouvrirFailles(); return !!document.querySelector(".fa-ov"); });
    ok(!r2 && !req.some(c => c.action === "failles"), quand.slice(0, 10) + " · même en forçant (fichier chargé, aperçu et ouverture appelés) : rien ne s'ouvre " + (faFerme ? "quand FA_JOUEURS = false (refermé par le test)" : "avant le 1/12/2027 (verrou ouvert à tous)"));
    ok(!err.length, "0 erreur JS", err); await ctx.close(); }

  /* ---------- 3. l'aperçu admin, 390 px clair et sombre ---------- */
  if (faire(3)) for (const sombre of [false, true]) { const th = sombre ? "sombre" : "clair";
    const { ctx, p, err, req } = await page(b, { quand: "2026-12-08T21:00:00", session: { role: "admin", nom: "Théo" }, admin: true, sombre });
    await p.evaluate(() => { ouvrirReglages("regl-adm"); const d = document.getElementById("adm-apercus"); if (d) d.open = true; }); await p.waitForTimeout(300);
    // l'admin est rangé en sous-onglets ; depuis le rangement par calendrier, la tuile vit dans « 👁️ Aperçus › 🌀 Décembre 2027 » (ouvert comme le ferait Théo ; il n'y a plus d'onglet « Décembre »)
    await p.evaluate(() => { try { admOnglet("apercus", true); } catch (e) { } const t = document.querySelector("#regl-adm [data-bafailles]"), d = t && t.closest("details"); if (d) d.open = true; if (t) t.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300);
    const tuile = await p.evaluate(() => { const t = document.querySelector("[data-bafailles]"); return t ? t.innerText.replace(/\s+/g, " ") : ""; });
    ok(/guerre des Failles/.test(tuile), th + " · Réglages › Admin › Aperçus : la tuile « La guerre des Failles »", tuile);
    await p.click("#regl-adm [data-bafailles]"); await p.waitForSelector(".fa-ov .fa-grille", { timeout: 10000 }); await p.waitForTimeout(400);
    const cal = await p.evaluate(() => ({ titre: document.querySelector(".fa-titre").innerText.replace(/\s+/g, " "), cases: document.querySelectorAll(".fa-c").length, ouv: [...document.querySelectorAll(".fa-c.ouv")].map(c => +c.dataset.fa).sort((a, b) => a - b),
      reveil: !!document.querySelector(".fa-reveil"), roi: /Roi des Failles/i.test(document.querySelector(".fa-roi").innerText), cache: document.body.classList.contains("fa-ouvert") }));
    ok(/LA GUERRE DES FAILLES/i.test(cal.titre) && cal.cases === 23 && cal.ouv.filter(n => ![4, 8, 12, 16, 20].includes(n)).join() === "1,2,3,5,6,7,9,10,11,13,14,15,17,18,19,21,22,23" && cal.reveil && cal.roi && cal.cache,
      th + " · le calendrier : titre, 23 portails + le 24 scellé, les 18 jeux prêts ouverts (+ les 5 événements ⚡, tfailles-evts.js), le Roi des Failles ; la page derrière est retirée de l'affichage", cal);
    const db = await deborde(p); ok(!db.length, th + " · calendrier : rien ne déborde à 390 px", db);
    await capt(p, "calendrier-haut-" + th);
    await p.evaluate(() => document.querySelector(".fa-ov").scrollTo(0, 400)); await p.waitForTimeout(200); await capt(p, "calendrier-grille-" + th);
    await p.evaluate(() => document.querySelector(".fa-ov").scrollTo(0, 99999)); await p.waitForTimeout(200); await capt(p, "calendrier-bas-" + th);
    const libre = [...Array(23)].map((_, i) => i + 1).find(n => !Object.values(JEUX).includes(n) && ![4, 8, 12, 16, 20].includes(n));   // (09/12 : tout est construit sauf le 24 → plus rien à tester ici)   // la 1re faille sans jeu (un jour d'événement, tant qu'il n'est pas construit)
    if (libre) { await p.evaluate(n => document.querySelector('.fa-c[data-fa="' + n + '"]').click(), libre); await p.waitForTimeout(200);
    const tst = await p.evaluate(() => { const t = document.getElementById("toast"); return t ? t.innerText : ""; }); await p.evaluate(() => { const t = document.getElementById("toast"); if (t) t.classList.remove("on", "vu", "show"); });
    ok(!(await p.$(".fa-case")) && /pas encore construite/.test(tst), th + " · une faille pas encore construite (le " + libre + ") ne s'ouvre pas, et le dit", tst); }
    for (const [id, n] of Object.entries(JEUX).filter(x => !SEULS || SEULS.includes(x[0]))) {
      await p.evaluate(n => { document.querySelector(".fa-ov").scrollTo(0, 400); document.querySelector('.fa-c[data-fa="' + n + '"]').click(); }, n); await p.waitForSelector(".fa-case canvas", { timeout: 5000 }); await p.waitForTimeout(400);
      const intro = await p.evaluate(() => ({ h: document.querySelector(".fa-h").innerText, r: document.querySelector(".fa-r1").innerText, apercu: /Aperçu admin/.test(document.querySelector(".fa-case .avj-voile").innerText), clas: document.querySelectorAll(".fa-case .fa-liste li").length }));
      const db2 = await deborde(p);
      ok(intro.h && intro.r.length > 20 && intro.r.length < 110 && intro.apercu && intro.clas === 3 && !db2.length, th + " · " + id + " : titre, règle en une phrase, « Aperçu admin », classement d'exemple, rien ne déborde", { intro, db2 });
      await capt(p, id + "-1-debut-" + th);
      await p.evaluate(() => document.querySelector('.fa-case [data-faj="go"]').click());
      // d'abord de VRAIS touchers à la souris, là où l'objet est dessiné (le toucher correspond au dessin) ; puis le robot « bon » joue sur le vrai moteur
      const bx = await p.locator(".fa-case canvas").boundingBox(); let vise = 0;
      const TOUCHE = ["portails", "fragments", "toile", "etoiles", "detail", "dechiree", "sbire", "mondes", "lessive", "reacteurs", "surf", "pluie"];
      if (TOUCHE.includes(id)) for (let i = 0; i < 10 && !vise; i++) {
        const z = await p.evaluate(id => { const G = document.querySelector(".fa-case").jeu.etat(), S = G.s; if (!G || G.fin) return null;
          if (id === "portails") { const t = S.tr.find(q => q.type === "lutin" && q.h > .6 && q.vie > .3); return t ? [t.x, t.y - 30, G.score] : null; }
          if (id === "fragments") { const f = S.f.filter(f => f.y > 40).sort((a, b) => b.y - a.y)[0]; return f ? [f.x + f.v * .03, f.y + f.v * .05, G.score] : null; }
          if (id === "etoiles") return [260, 300, S.hx];
          if (id === "detail") { const m = S.q.m, k = 304 / 600; return S.ph === "cherche" ? [8 + (m[0] + m[2] / 2) * k, 224 + (m[1] + m[3] / 2) * k, G.score] : null; }
          if (id === "dechiree") { if (S.ph !== "devine") return null; const c = faDecCadre(S.q.choix.indexOf(S.q.c)); return [c[0] + c[2] / 2, c[1] + c[3] / 2, G.score]; }
          if (id === "toile") return [60, 300, S.hx];
          if (id === "sbire") { const n = S.n, z = 300 / n; return [10 + (S.d % n + .5) * z, 58 + (Math.floor(S.d / n) + .5) * z, G.score]; }
          if (id === "mondes") return S.b && S.b.c === null && S.b.y > 100 ? [S.b.k ? 250 : 70, 250, G.score] : null;
          if (id === "lessive") return [35, 150, 0];
          if (id === "reacteurs") return G.t > .5 ? [160, 200, 0] : null;
          if (id === "surf") return [260, 300, S.c];
          if (id === "pluie") return [270, 300, S.hx]; }, id);
        if (!z) { await p.waitForTimeout(120); continue; }
        await p.mouse.click(bx.x + z[0] * bx.width / 320, bx.y + z[1] * bx.height / 400); await p.waitForTimeout(80);
        vise = await p.evaluate(([id, av]) => { const G = document.querySelector(".fa-case").jeu.etat(), S = G.s;
          return id === "etoiles" ? +(S.hx > av + 20) : id === "toile" ? +(S.hx > av + 20) : id === "lessive" ? +(S.sel === 0) : id === "reacteurs" ? +(S.c.length > 0 || G.score > 0) : id === "surf" ? +(S.c > 250) : id === "pluie" ? +(S.c > 250 && S.hx > av + 10) : id === "mondes" ? +(G.score > av || (S.b && S.b.c !== null)) : +(G.score > av); }, [id, z[2]]); }
      if (id === "suisfaille") { await p.waitForTimeout(300);   // ⚡ un vrai doigt posé SUR l'étincelle dessinée : il est suivi, et le rond devient vert
        const L = await p.evaluate(() => { const G = document.querySelector(".fa-case").jeu.etat(); return FAILLE_MOTEUR.tete(Math.max(0, G.t - FAILLE_MOTEUR.PREP)); });
        await p.mouse.move(bx.x + L[0] * bx.width / 320, bx.y + L[1] * bx.height / 400); await p.mouse.down(); await p.waitForTimeout(150);
        const d = await p.evaluate(() => { const G = document.querySelector(".fa-case").jeu.etat(), L = FAILLE_MOTEUR.tete(Math.max(0, G.t - FAILLE_MOTEUR.PREP)); return G.s.doigt ? Math.round(Math.hypot(G.s.doigt[0] - L[0], G.s.doigt[1] - L[1])) : -1; });
        await p.mouse.up(); ok(d >= 0 && d < FA_TOL_ETINCELLE, th + " · suisfaille : un vrai doigt posé sur l'étincelle dessinée est pris (écart " + d + " px, le rond de l'étincelle fait 22 px)", d); }
      if (id === "recoud") { await p.waitForFunction(() => document.querySelector(".fa-case").jeu.etat().t > RECOUD_MOTEUR.PREP + .1);   // 🧵 un vrai doigt : posé sur le rond 1, il suit le trait dessiné jusqu'à l'autre rond
        const l = await p.evaluate(() => RECOUD_MOTEUR.MOD[0][0].l), P = q => [bx.x + q[0] * bx.width / 320, bx.y + q[1] * bx.height / 400]; await p.mouse.move(...P(l[0])); await p.mouse.down(); await p.waitForTimeout(80);
        for (let k = 0; k < l.length; k += 3) { await p.mouse.move(...P(l[k])); await p.waitForTimeout(45); } await p.mouse.move(...P(l[l.length - 1])); await p.waitForTimeout(150); await p.mouse.up();
        const n = await p.evaluate(() => { const E = document.querySelector(".fa-case").jeu.etat().s.E; return E.fait[0] ? Math.round(100 * E.fait[0].n) : -1; }); ok(n >= 75, th + " · recoud : un vrai doigt qui suit le trait dessiné le recoud (" + n + " %)", n); }
      if (TOUCHE.includes(id)) ok(vise, th + " · " + id + " : un vrai toucher là où c'est dessiné agit" + (id === "toile" ? " (doigt à gauche → toile à droite : le miroir)" : ""));
      await p.evaluate(installer);
      await p.evaluate(id => { const o = document.querySelector(".fa-case"), G = o.jeu.etat(), M = o.jeu.M; let s = 7; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
        const pil = PILF[id](G, PROF.bon, rnd, M); window.__stopPil = false; const f = () => { if (!o.isConnected || G.fin || window.__stopPil) return; try { pil(); } catch (e) { console.error(e); } requestAnimationFrame(f); }; requestAnimationFrame(f); }, id);
      await p.waitForTimeout(id === "poing" ? 1800 : id === "gemme" ? 4200 : id === "compte" ? 2600 : 5000); await capt(p, id + "-2-jeu-" + th);
      const enJeu = await p.evaluate(() => { const G = document.querySelector(".fa-case").jeu.etat(); return { t: G.t, fin: G.fin, score: G.score }; });
      // les jeux au chrono finissent seuls (le robot gagne) ; les autres : encore quelques secondes, puis la dernière vie (ou la fin) est forcée
      for (let k = 0; k < (FA_FINIS.includes(id) ? 120 : 40) && !(await p.evaluate(() => document.querySelector(".fa-case").jeu.etat().fin)); k++) {
        await p.waitForTimeout(250); if (k === 24 && !FA_FINIS.includes(id)) await p.evaluate(() => { window.__stopPil = true; const G = document.querySelector(".fa-case").jeu.etat(); if (!G.fin) { if (G.vies) { G.vies = 1; G.inv = 0; G.perdre(true); } else G.finir(); } }); }
      await p.waitForTimeout(400);
      const fin = await p.evaluate(() => document.querySelector(".fa-case .avj-voile").innerText.replace(/\s+/g, " "));
      ok(enJeu.t > 1 && /🎯|⏱️|Non classée/.test(fin) && /Rejouer/.test(fin) && /Aperçu admin/.test(fin), th + " · " + id + " : la partie avance (" + Math.round(enJeu.t) + " s), l'écran de fin résume (🎯 / ⏱️, Rejouer), rien n'est envoyé" + (FA_CHRONO.includes(id) ? " ; le robot finit seul en " + (fin.match(/[\d,]+ s/i) || [""])[0].toLowerCase() : ""), fin);
      await capt(p, id + "-3-fin-" + th);
      await p.evaluate(() => document.querySelector(".fa-case .fa-retour").click()); await p.waitForTimeout(200);
    }
    ok(!req.some(c => c.action === "failles"), th + " · aperçu : aucune requête « failles » envoyée");
    await p.evaluate(() => document.querySelector(".fa-ov .fa-x").click()); await p.waitForTimeout(200);
    ok(!(await p.$(".fa-ov")) && !(await p.evaluate(() => document.body.classList.contains("fa-ouvert"))), th + " · ✕ ferme le calendrier, la page revient");
    ok(!err.length, th + " · 0 erreur JS", err); await ctx.close(); }

  /* ---------- 4. le vrai chemin (décembre 2027, FA_JOUEURS forcé, faux serveur) ---------- */
  if (faire(4)) { const E = { cases: [], mes: {}, jetons: {}, classements: {}, coupe: false };
    const etat = () => ({ ok: true, ouvert: true, aujourdhui: 20271202, maintenant: Date.now(), fige: false, cases: E.cases, mes: E.mes, classements: E.classements, roi: [{ nom: "Kévin", pts: 5, or: 1, argent: 0, bronze: 0, quatre: 0, jeux: 1 }] });
    const serveur = c => { if (E.coupe && c.op === "debut") return null;
      if (c.op === "case") { if (c.jour === 2 && !E.cases.includes(2)) E.cases.push(2); return Object.assign({ accepte: c.jour === 2 }, etat()); }
      if (c.op === "debut") { const j = "J" + Object.keys(E.jetons).length; E.jetons[j] = c.jeu; return { ok: true, debut: true, jeton: j, retard: 0 }; }
      if (c.op === "score") { E.dernier = c; if (!E.jetons[c.jeu === undefined ? "" : c.jeton]) return { ok: false, erreur: "jeton", message: "Pas de départ connu." };
        E.mes[c.jeu] = c.score; E.classements[c.jeu] = [{ nom: "Kévin", score: c.score }]; return Object.assign({ message: "Record des Failles enregistré.", garde: c.score }, etat()); }
      return etat(); };
    const { ctx, p, err, req } = await page(b, { quand: "2027-12-02T12:00:00", session: { role: "perso", nom: "Kévin" }, serveur });
    await charger(p); await p.evaluate(() => { FA_JOUEURS = true; ouvrirFailles(); }); await p.waitForSelector(".fa-ov .fa-grille"); await p.waitForTimeout(600);
    const j = await p.evaluate(() => ({ jour: document.querySelector(".fa-c.jour") ? +document.querySelector(".fa-c.jour").dataset.fa : 0, puce: (document.querySelector("[data-fa-jour]") || {}).innerText || "", ferme: document.querySelectorAll(".fa-c.ferme").length }));
    ok(j.jour === 2 && /Faille du 2/.test(j.puce) && j.ferme === 21 && req.some(c => c.action === "failles" && c.op === "etat"), "2/12/2027 : la faille du 2 brille (« Ouvre-moi »), « Faille du 2 à ouvrir », le 1er est manqué, les autres fermées ; état demandé au serveur", j);
    await capt(p, "vrai-calendrier-2dec");
    await p.click(".fa-c.jour"); await p.waitForSelector(".fa-case canvas"); await p.waitForTimeout(300);
    ok(req.some(c => c.action === "failles" && c.op === "case" && c.jour === 2), "ouvrir la faille du jour la note au serveur (op « case », jour 2)");
    await p.evaluate(() => document.querySelector('.fa-case [data-faj="go"]').click()); await p.waitForTimeout(700);
    const dep = await p.evaluate(() => document.querySelector(".fa-case").jeu.etat().jeton);
    ok(dep === "J0" && req.some(c => c.op === "debut" && c.jeu === "portails"), "« Jouer » demande le jeton de départ et la partie le garde", dep);
    await p.evaluate(() => { const G = document.querySelector(".fa-case").jeu.etat(); G.score = 12; G.t = 31.5; G.vies = 1; G.inv = 0; G.perdre(true); }); await p.waitForTimeout(1200);
    const fin = await p.evaluate(() => ({ v: document.querySelector(".fa-case .avj-voile").innerText.replace(/\s+/g, " "), clas: document.querySelector(".fa-case .fa-clas").innerText.replace(/\s+/g, " ") }));
    ok(E.dernier && E.dernier.jeton === "J0" && E.dernier.score === 12 && E.dernier.duree >= 31 && /Record envoyé/.test(fin.v) && /Kévin/.test(fin.clas) && /12 intrus/.test(fin.clas),
      "record envoyé avec jeton, score et durée ; « ✅ Record envoyé », le classement sous le jeu se met à jour", { d: E.dernier, fin });
    await capt(p, "vrai-record-envoye");
    // ⚡ « Suis la faille » : le record part AVEC la trace du doigt (le serveur la rejoue) ; elle est gardée dans la file si le réseau manque
    { const tr = await p.evaluate(async () => { const G = { s: { pts: [[160, 200], null, [161, 201]] } }, t = FA_DEFS.suisfaille.preuveTrace(G); E0 = null; await faPoster("suisfaille", { score: 12.3, jeton: "J0", duree: 22.1, trace: t }); return t; }).catch(() => null);
      ok(tr === "CgDI____ChDJ" && E.dernier && E.dernier.jeu === "suisfaille" && E.dernier.trace === tr && E.dernier.score === 12.3, "⚡ le record de « Suis la faille » part avec la trace du doigt (4 caractères par 0,05 s, levé = « ____ »)", { tr, d: E.dernier && { jeu: E.dernier.jeu, trace: E.dernier.trace } }); }
    E.coupe = true; await p.evaluate(() => document.querySelector('.fa-case [data-faj="go"]').click()); await p.waitForTimeout(3600);
    await p.evaluate(() => { const G = document.querySelector(".fa-case").jeu.etat(); G.score = 20; G.vies = 1; G.inv = 0; G.perdre(true); }); await p.waitForTimeout(500);
    const sans = await p.evaluate(() => document.querySelector(".fa-case .avj-voile").innerText.replace(/\s+/g, " "));
    ok(/Pas de réseau au départ/.test(sans) && E.mes.portails === 12, "sans réseau au départ : la partie se joue mais ne compte pas, et le dit", sans);
    ok(!err.length, "vrai chemin : 0 erreur JS", err); await ctx.close(); }

  /* ---------- 5. fluidité, processeur ralenti ×4 ---------- */
  if (faire(5)) { const { ctx, p, err } = await page(b, { quand: "2026-12-08T21:00:00", session: { role: "admin", nom: "Théo" }, admin: true, sombre: true });
    await charger(p); await p.evaluate(() => apercuFailles()); await p.waitForSelector(".fa-ov .fa-grille");
    const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    for (const id of (process.env.FLU ? process.env.FLU.split(",") : ["portails", "fragments", "toile", "poing", "detail", "gemme", "sbire", "mondes", "lessive", "reacteurs", "surf", "dechiree", "etoiles", "recoud", "suisfaille", "pluie"])) {
      await p.evaluate(n => document.querySelector('.fa-c[data-fa="' + n + '"]').click(), JEUX[id]); await p.waitForSelector(".fa-case canvas");
      await p.evaluate(() => document.querySelector('.fa-case [data-faj="go"]').click());
      await p.evaluate(id => { const G = document.querySelector(".fa-case").jeu.etat(); G.vies = 99; G.finir = () => { }; if (id === "pluie") G.t = 90; }, id);   // pluie : mesurée en pleine averse (90 s : blocs rapides, doubles, rangées)   // la partie dure toute la mesure (surf, soucoupe : un choc ne l'arrête pas)
      await p.waitForTimeout(1500);
      await p.evaluate(() => { window.__IMG = []; window.__LENT = window.__LENT || []; let d = 0, n = 0;   /* les 3 premières images (le temps que la mesure s'installe) ne comptent pas */ const f = t => { const oc = document.querySelector(".fa-case"); if (!oc) return; if (d && ++n > 3) { __IMG.push(t - d); if (t - d > 50) { const G = oc.jeu.etat(); __LENT.push({ ms: Math.round(t - d), t: Math.round(G.t * 10) / 10, quoi: G.s.tr ? G.s.tr.map(q => q.type[0] || "-").join("") : "" }); } } d = t; if (__IMG.length < 600 && document.querySelector(".fa-case")) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      await p.waitForTimeout(6000);
      const m = await p.evaluate(() => { const v = __IMG.slice().sort((a, b) => a - b); return { n: v.length, med: Math.round(v[v.length >> 1] * 10) / 10, p99: Math.round(v[Math.floor(v.length * .99)]), max: Math.round(v[v.length - 1]), lentes: v.filter(x => x > 50).length, ou: __LENT.splice(0) }; });
      // mesuré : le 1er jeu ouvert après le calendrier a parfois UNE image de 55-75 ms vers 2-4 s (ménage de la mémoire du navigateur, quel que soit le jeu) ;
      // on l'accepte une fois (moins de 100 ms), jamais deux
      ok(m.n > 100 && m.p99 <= 34 && m.lentes <= 1 && m.max < 100, "⚡ " + id + " (processeur ×4) : " + m.med + " ms par image en médiane, 99 % sous " + m.p99 + " ms, la plus lente " + m.max + " ms" + (m.lentes ? " (une seule au-delà de 50 ms)" : " : aucune au-delà de 50 ms"), m);
      await p.evaluate(() => document.querySelector(".fa-case .fa-retour").click()); await p.waitForTimeout(200); }
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    ok(!err.length, "fluidité : 0 erreur JS", err); await ctx.close(); }

  /* ---------- 6. réduire les animations ---------- */
  if (faire(6)) { const { ctx, p, err } = await page(b, { quand: "2026-12-08T21:00:00", session: { role: "admin", nom: "Théo" }, admin: true, reduit: true });
    await charger(p); await p.evaluate(() => { apercuFailles(); }); await p.waitForSelector(".fa-ov .fa-grille");
    const anim = await p.evaluate(() => [...document.querySelectorAll(".fa-ov *")].filter(e => getComputedStyle(e).animationName !== "none").length);
    await p.evaluate(() => document.querySelector('.fa-c[data-fa="13"]').click()); await p.waitForSelector(".fa-case canvas");
    await p.evaluate(() => document.querySelector('.fa-case [data-faj="go"]').click()); await p.waitForTimeout(2500);
    const G = await p.evaluate(() => { const G = document.querySelector(".fa-case").jeu.etat(); return { t: G.t, reduit }; });
    ok(anim === 0 && G.reduit && G.t > 1.5, "« réduire les animations » : rien ne tourne ni ne clignote dans le calendrier, le jeu se joue (" + G.t.toFixed(1) + " s)", { anim, G });
    ok(!err.length, "animations réduites : 0 erreur JS", err); await ctx.close(); }

  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON :\n- " + ko.join("\n- ") : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
