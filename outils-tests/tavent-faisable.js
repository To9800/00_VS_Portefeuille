/* Test (02/12/2026, décision de Théo sur retours de Kévin et Nicolas) · ✅ Calendrier de l'Avent : plus AUCUNE situation impossible ou traîtresse
   dans les jeux d'adresse et à 3 vies (cadeaux, renne, boules, flocons, chaussettes, livraison, biscuits, cheminées, luge). Fausses données uniquement.
   Modèle « humain parfait » : il voit un objet 0,25 s après son apparition, fait au plus un geste toutes les 0,18 s, jamais d'erreur ; la hotte est
   limitée à 1 100 px/s (le vrai jeu). Les pilotes jouent avec le vrai code du jeu, pas à pas de 1/60 s.
   Vérifie :
   1. l'humain parfait ne perd JAMAIS une vie (ni la partie, pour cheminées et luge) avant 45 s, sur PARTIES parties de chaque jeu (20 par défaut ;
      pour les jeux à parcours fixe, le test change aussi la graine pour essayer beaucoup de parcours) ;
   2. aucun événement n'est mathématiquement impossible : cadeaux (aucune paire cadeau + cadeau ou cadeau + charbon infaisable), boules et flocons
      (deux cibles toujours touchables avec 0,18 s entre deux gestes), cheminées (écart de hauteur toujours montable), biscuits (chute ≥ 0,25 s + geste),
      renne (temps par grille ≥ voir + chercher + toucher), chaussettes (temps par corde ≥ 12 gestes), livraison (au plus 2 cadeaux en l'air) ;
   3. la difficulté monte encore après 3 min (densité, pièges, vitesse) : pas de plafond avant la limite du jouable (pas de durée maximale, Théo 02/12) ;
   4. jamais une piste vide ni un objet caché : de nouveaux objets vers 3, 5, 8 et 15 min dans chaque jeu, tous visibles ; livraison : aucune cheminée cachée.
   MESURE=1 : n'affiche que le tableau durée / score des pilotes humain, parfait et moyen (pour comparer avant / après, sur n'importe quelle version ;
   TMAX=… durée maximale d'une partie en s, 600 par défaut ; JEUX=cadeaux,luge pour quelques jeux seulement).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tavent-faisable.js   (PORT=…, PARTIES=…, MESURE=1, SEMIS=… pour la mesure) */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const PARTIES = +(process.env.PARTIES || 20), SEMIS = +(process.env.SEMIS || 5), MESURE = !!process.env.MESURE, TMAX = +(process.env.TMAX || 600), SEULS = process.env.JEUX ? process.env.JEUX.split(",") : null;
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const PRS = (process.env.PRS || "humain,parfait,moyen").split(",");   // MESURE : les pilotes mesurés (aussi tresbon, quasi : tavent-luge.js)
const JEUX = ["cadeaux", "renne", "boules", "flocons", "chaussettes", "livraison", "biscuits", "cheminees", "luge"];
async function page(b) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date("2026-12-24T09:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, accepte: true, ouvert: true, mes: {} }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees({ role: "perso", nom: "Clément" })) }); });
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.bullePortrait", "1"); localStorage.setItem("versus.chauffe1", "1"); localStorage.setItem("versus.saison1", "1"); localStorage.setItem("versus.ecurieTeaser", "1");
    localStorage.setItem("versus.avent", JSON.stringify(Array.from({ length: 24 }, (_, i) => i + 1))); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(800);
  return { ctx, p, err };
}

/* ---------- Dans la page : les pilotes (ils ne lisent que ce qu'un joueur voit, avec son temps de réaction) ---------- */
function installer() {
  window.PROFILS_F = {
    humain: { lat: .25, pas: .18, err: 0, fouille: .03, sigma: 0, bruit: 0, marge: 0 },
    parfait: { lat: .25, pas: .18, err: 0, fouille: .03, sigma: .012, bruit: 0, marge: 4, jit: .15 },
    moyen: { lat: .5, pas: .32, err: .05, fouille: .05, sigma: .045, bruit: 10, marge: 10, jit: .3 },
    tresbon: { lat: .32, pas: .22, err: .012, fouille: .035, sigma: .022, bruit: 4, marge: 6, jit: .2 } };   // 15/12/2026 (équilibre) : un très bon et un quasi parfait
  PROFILS_F.quasi = { lat: .27, pas: .2, err: .004, fouille: .03, sigma: .014, bruit: 2, marge: 4, jit: .15 };
  /** à rebours : positions d'où tout reste faisable (même idée que le jeu, écrite à part pour le test) */
  const viable = (x0, x1, pas, vmax, t0, t1, dt, bloque) => {
    const n = Math.floor((x1 - x0) / pas) + 1, k = Math.max(1, Math.floor(vmax * dt / pas)); let cur = new Uint8Array(n).fill(1); bloque(t1, cur);
    for (let t = t1 - dt; t >= t0 - 1e-9; t -= dt) { const nx = new Uint8Array(n); for (let i = 0; i < n; i++) { let o = 0; for (let j = Math.max(0, i - k); j <= Math.min(n - 1, i + k) && !o; j++) o = cur[j]; nx[i] = o; } bloque(t, nx); cur = nx; }
    return cur; };
  const proche = (m, x0, pas, x) => { let best = null, d = 1e9; for (let i = 0; i < m.length; i++) if (m[i] && Math.abs(x0 + i * pas - x) < d) { d = Math.abs(x0 + i * pas - x); best = x0 + i * pas; } return best; };
  const lugeV = t => window.avLugeV ? avLugeV(t) : 150 + 9 * t;
  const PIL = {
    cadeaux(G, P, rnd) { const vu = new WeakMap(); let doigt = 160;
      return () => { const S = G.s, now = G.t; S.l.forEach(o => { if (!vu.has(o)) vu.set(o, now); });
        const con = S.l.filter(o => now - vu.get(o) >= P.lat * (1 + (P.jit ? (rnd() - .5) * P.jit : 0)) && o.y < 372);
        const fen = o => [now + (336 - o.y) / o.v, now + (372 - o.y) / o.v];
        if (con.length) { const t1 = Math.max(...con.map(o => fen(o)[1])) + .05;
          const B = viable(36, 284, 4, 1100, now + 1 / 60, t1, .01, (t, m) => con.forEach(o => { const [a, b] = fen(o);
            if (o.ch) { if (t > a - .03 && t < b + .03) for (let i = 0; i < m.length; i++) if (Math.abs(36 + i * 4 - o.x) < 44 + P.marge) m[i] = 0; }
            else if (Math.abs(t - (a + b) / 2) <= .005 + 1e-9 || ((a + b) / 2 < now + 1 / 60 + .005 && t < now + 1 / 60 + .006))   /* un cadeau dont le moment est déjà là : tout de suite */ for (let i = 0; i < m.length; i++) if (Math.abs(36 + i * 4 - o.x) > 30 - P.marge) m[i] = 0; }));
          const c = proche(B, 36, 4, S.hx); if (c !== null) doigt = c + (P.bruit ? (rnd() - .5) * 2 * P.bruit : 0);
          else { const g = con.filter(o => !o.ch).sort((a, b) => fen(a)[0] - fen(b)[0])[0]; if (g) doigt = g.x; } }
        JEUX_AVENT.cadeaux.toucher(G, doigt, 300, "move"); }; },
    renne(G, P, rnd) { let cle = null, quand = 0;
      return () => { const S = G.s, n = S.n;
        if (S.v !== cle || S.dd !== S.d) { cle = S.v; S.dd = S.d; quand = G.t + P.lat + P.fouille * n * n * (P.sigma ? .5 + rnd() : 1); }
        if (G.t < quand) return; let i = S.d; if (rnd() < P.err) i = (S.d + 1 + Math.floor(rnd() * (n * n - 1))) % (n * n);
        const z = 300 / n; JEUX_AVENT.renne.toucher(G, 10 + (i % n + .5) * z, 58 + (Math.floor(i / n) + .5) * z, "down"); quand = G.t + P.pas; }; },
    boules(G, P, rnd) { const vu = new Map(); let pret = 0;
      return () => { const S = G.s;
        S.tr.forEach((t, i) => { const cle = i + ":" + t.t0; if (t.type && !vu.has(cle)) vu.set(cle, G.t); if (!t.type) vu.delete(cle); });   // chaque apparition compte (même dans un abri qui vient de se vider)
        if (G.t < pret) return;
        const c = S.tr.map((t, i) => ({ t, i })).filter(o => o.t.type === "lutin" && !o.t.touche && o.t.h > .3 && G.t - vu.get(o.i + ":" + o.t.t0) >= P.lat).sort((a, b) => a.t.vie - b.t.vie)[0];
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
    livraison(G, P, rnd) { const vise = new WeakSet(), jit = new WeakMap(), vu = new WeakMap(); let pret = 0;
      return () => { const S = G.s, v = window.avLivV ? avLivV(G.t) : 80 + G.t * 2.2;
        S.m.forEach(m => { if (!vu.has(m) && m.x + m.cx < G.W) vu.set(m, G.t); if (vise.has(m) || m.servie || m.ratee || G.t < pret || !vu.has(m) || G.t - vu.get(m) < P.lat) return;
          if (!jit.has(m)) jit.set(m, (rnd() - .5) * 2 * P.sigma + (rnd() < P.err ? (rnd() < .5 ? -1 : 1) * .25 : 0));
          const top = G.H - 40 - m.h - 26, T = Math.sqrt(2 * (top - 84) / 520) + 1 / 120, cx = m.x + m.cx;
          if ((cx - 80) / v - T <= jit.get(m) && S.c.length < 2) { vise.add(m); JEUX_AVENT.livraison.toucher(G, 160, 200, "down"); pret = G.t + P.pas; } }); }; },
    biscuits(G, P, rnd) { let cle = null, quand = 0, cote = 0;
      return () => { const b = G.s.b; if (!b || b.c !== null) return;
        if (b !== cle) { cle = b; quand = G.t + P.lat * (P.jit ? 1 + (rnd() - .5) * P.jit : 1); cote = rnd() < P.err ? 1 - b.k : b.k; }
        if (G.t >= quand) JEUX_AVENT.biscuits.toucher(G, cote ? 250 : 70, 250, "down"); }; },
    cheminees(G, P, rnd) { const vu = new WeakMap(); let pret = 0, decal = 0;
      return () => { const S = G.s; S.o.forEach(o => { if (!vu.has(o) && o.x < G.W) vu.set(o, G.t); });
        if (rnd() < .02) decal = rnd() * P.bruit;
        if (G.t < pret) return;
        // planificateur : recherche (avec mémoire) de la meilleure suite de touches sur 1,2 s, décisions toutes les 0,05 s, en ne connaissant que les cheminées vues
        const v = window.avChemV ? avChemV(G.t) : 130, vus = S.o.filter(z => vu.has(z) && G.t - vu.get(z) >= P.lat), h = 1 / 60, H = 1.2, marge = 2 + decal;
        const borne = dt => { let lo = -10 + 11, hi = G.H - 30 - 11, dur = false, n = null;
          vus.forEach(z => { const x = z.x - v * dt; if (x - 28 < 98 && x + 28 > 62) { dur = true; lo = Math.max(lo, z.cy - z.gap / 2 + 11); hi = Math.min(hi, z.cy + z.gap / 2 - 11); } else if (x + 28 > 62 && (!n || x < n[1])) n = [z, x]; });
          // hors d'un passage : on se tient prêt pour le suivant (ou, s'il est encore inconnu, vers le milieu de l'écran)
          const mou = dur ? [lo, hi] : n ? [n[0].cy - n[0].gap / 2 + 11, n[0].cy + n[0].gap / 2 - 11] : [150, 240];
          return [lo + marge, hi - marge, mou[0], mou[1]]; };
        const B = []; for (let i = 0; i <= H / h + 1; i++) B.push(borne(i * h));
        const memo = new Map();
        const meilleur = (i, y, vy, libre) => {   // i = image (1/60 s) ; renvoie [temps de survie, −(plus petite marge aux bords en chemin)] : plus petit = mieux
          if (i * h >= H) return [H, -1e9];
          const cle = i + ":" + Math.round(y / 3) + ":" + Math.round(vy / 25) + ":" + (libre > 0 ? Math.ceil(libre / .05) : 0); if (memo.has(cle)) return memo.get(cle);
          const essai = tape => { let yy = y, v2 = tape ? -255 : vy, l2 = tape ? P.pas : libre, m = 1e9;
            for (let k = 0; k < 3; k++) { const j = i + k + 1; v2 += 720 * h; yy += v2 * h; l2 -= h; if (yy < B[j][0] || yy > B[j][1]) return [j * h, 999]; m = Math.min(m, yy - B[j][2], B[j][3] - yy); }
            const r = meilleur(i + 3, yy, v2, l2); return [r[0], Math.max(-m, r[1])]; };
          const a = essai(false), b = libre <= 1e-9 ? essai(true) : [-1, 0], r = (b[0] > a[0] || (b[0] === a[0] && b[1] < a[1])) ? b : a;
          memo.set(cle, r); return r; };
        const debut = tape => { memo.clear(); let yy = S.y, v2 = tape ? -255 : S.vy, m = 1e9; for (let k = 0; k < 3; k++) { v2 += 720 * h; yy += v2 * h; if (yy < B[k + 1][0] || yy > B[k + 1][1]) return [(k + 1) * h, 999]; m = Math.min(m, yy - B[k + 1][2], B[k + 1][3] - yy); }
          const r = meilleur(3, yy, v2, tape ? P.pas - 3 * h : 0); return [r[0], Math.max(-m, r[1])]; };
        const sans = debut(false), avec = debut(true);
        if (avec[0] > sans[0] || (avec[0] === sans[0] && avec[1] < sans[1] - 4)) { JEUX_AVENT.cheminees.toucher(G, 160, 200, "down"); pret = G.t + P.pas + (P.sigma ? rnd() * P.sigma * 4 : 0); } }; },
    luge(G, P, rnd) { const vu = new WeakMap(); let doigt = 160;
      return () => { const S = G.s, now = G.t; S.o.forEach(o => { if (!vu.has(o) && o.y < G.H) vu.set(o, now); });
        const con = S.o.filter(o => vu.has(o) && now - vu.get(o) >= P.lat && o.y > 104 - o.r - 16);
        const yA = (o, t) => { let y = o.y, s = now; while (s < t - 1e-9) { const h = Math.min(.01, t - s); y -= lugeV(s) * h; s += h; } return y; };
        if (con.length) { let t1 = now; while (con.some(o => yA(o, t1) > 104 - o.r - 16) && t1 < now + 3) t1 += .02;
          const traj = con.map(o => ({ o, ys: [] })); for (let t = now, i = 0; t <= t1 + 1e-9; t += .02, i++) traj.forEach(z => z.ys.push(yA(z.o, t)));
          const B = viable(40, 280, 3, 300, now + .02, t1, .02, (t, m) => { const i = Math.round((t - now) / .02); traj.forEach(z => { const y = z.ys[Math.min(i, z.ys.length - 1)], dy = y - 104, R = z.o.r + 12 + (P.marge || 3); if (Math.abs(dy) < R) { const h = Math.sqrt(R * R - dy * dy); for (let k = 0; k < m.length; k++) if (Math.abs(40 + k * 3 - z.o.x) < h) m[k] = 0; } }); });
          const c = proche(B, 40, 3, S.x); if (c !== null) doigt = avBorne(S.x + 3 * (c + (P.bruit ? (rnd() - .5) * P.bruit : 0) - S.x), 16, 304); }
        JEUX_AVENT.luge.toucher(G, doigt, 300, "move"); }; }
  };
  window.__mk = (id, G, rnd, profil) => PIL[id](G, PROFILS_F[profil || "humain"], rnd);   // pour déboguer un pilote
  /** une partie complète (ou jusqu'à la 1re vie perdue si jusquaPerte) ; graine : hasard du jeu (Math.random) et, pour les jeux à parcours fixe, un autre parcours */
  window.simF = (id, profil, graine, tmax, jusquaPerte, autreParcours) => {
    let s = (graine * 2654435761) >>> 0 || 1; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    let s2 = (graine * 40503 + 17) >>> 0 || 1; const rndJeu = () => { s2 = (s2 * 1664525 + 1013904223) >>> 0; return s2 / 4294967296; };
    const mr = Math.random; Math.random = rndJeu;
    try {
      const h = jeuAvent(document.createElement("div"), id); h.stop(); h.demarrer();
      const G = h.etat(), J = JEUX_AVENT[id]; G.son = () => { }; G.finir = () => { G.fin = true; };
      if (autreParcours && J.parcours && window.avParcours) { G.rp = avParcours(id + "#" + graine); G.s = {}; J.init(G); }
      const pil = PIL[id](G, PROFILS_F[profil], rnd); let v0 = G.vies, perte = null;
      const evts = []; const vuE = new WeakSet();
      while (!G.fin && G.t < tmax) { pil(1 / 60); avPas(J, G, 1 / 60);
        if (id === "cadeaux") G.s.l.forEach(o => { if (!vuE.has(o)) { vuE.add(o); evts.push({ x: o.x, ch: o.ch, v: o.v, ts: o.ts !== undefined ? o.ts : G.t - 1 / 60 - (o.y - 70) / o.v, y: o.y }); } });
        if (J.vies && G.vies < v0 && perte === null) { perte = G.t; if (jusquaPerte) break; } }
      if (!J.vies && G.fin && perte === null) perte = G.t;
      return { t: Math.round(G.t * 10) / 10, score: G.score, fin: G.fin, perte: perte === null ? null : Math.round(perte * 10) / 10, evts: id === "cadeaux" ? evts : undefined };
    } finally { Math.random = mr; }
  };
}
const med = l => { const t = l.slice().sort((a, b) => a - b); return t[Math.floor(t.length / 2)]; };
const fmtS = s => s < 60 ? Math.round(s) + " s" : Math.floor(s / 60) + " min " + String(Math.round(s % 60)).padStart(2, "0");

(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
  const { ctx, p, err } = await page(b);
  await p.evaluate(installer);

  if (MESURE) {   // le tableau avant / après
    console.log("Pilotes automatiques (" + SEMIS + " parties chacun, jusqu'à " + (TMAX / 60) + " min) : durée médiane [min-max] · score médian [min-max]");
    for (const id of SEULS || JEUX) { const T = {};
      for (const pr of PRS) { const l = []; for (let g = 1; g <= SEMIS; g++) l.push(await p.evaluate(([id, pr, g, T]) => simF(id, pr, g, T), [id, pr, g, TMAX]));
        T[pr] = l; }
      console.log("  " + id.padEnd(12) + PRS.map(pr => { const l = T[pr], t = l.map(x => x.t), sc = l.map(x => x.score), pv = l.map(x => x.perte === null ? TMAX : x.perte);
        return pr + " " + fmtS(med(t)) + " [" + fmtS(Math.min(...t)) + "-" + fmtS(Math.max(...t)) + "] · " + med(sc) + " [" + Math.min(...sc) + "-" + Math.max(...sc) + "] · 1re perte " + fmtS(Math.min(...pv)); }).join("  |  ")); }
    ok(!err.length, "0 erreur JS " + JSON.stringify(err)); await ctx.close(); await b.close(); process.exit(ko.length ? 1 : 0);
  }

  // 1 · l'humain parfait ne perd jamais avant 45 s
  for (const id of JEUX) { const pertes = [];
    for (let g = 1; g <= PARTIES; g++) { const r = await p.evaluate(([id, g]) => simF(id, "humain", g, 45, true, true), [id, g]); if (r.perte !== null && r.perte < 45) pertes.push([g, r.perte]); }
    ok(!pertes.length, id + " · l'humain parfait (0,25 s pour voir, un geste par 0,18 s) ne perd rien avant 45 s, sur " + PARTIES + " parties", pertes); }

  // 2 · rien d'impossible, jeu par jeu
  // 🎁 cadeaux : toutes les paires lâchées pendant de longues parties (jusqu'au plus rapide)
  { let paires = 0; const mauvais = [];
    for (let g = 1; g <= 6; g++) { const r = await p.evaluate(g => simF("cadeaux", "humain", g, 200, false, true), g);
      const E = r.evts.map(o => ({ x: o.x, ch: o.ch, ts: o.ts, a: o.ts + (336 - 70) / o.v, b: o.ts + (372 - 70) / o.v }));
      for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) { const A = E[i], B = E[j]; if (Math.abs(A.a - B.a) > 1.5) continue; paires++;
        const dx = Math.abs(A.x - B.x);
        if (!A.ch && !B.ch) { const [P1, P2] = A.a <= B.a ? [A, B] : [B, A]; const dispo = P2.b - Math.max(P1.a, P2.ts + .25);
          if ((dx - 76) / 1100 > dispo + 1e-9 || P2.b - P2.ts < .25) mauvais.push(["cadeau+cadeau", dx | 0, +dispo.toFixed(3)]); }
        else if (A.ch !== B.ch && dx < 76) { const gap = Math.max(A.a - B.b, B.a - A.b); if (gap < .1) mauvais.push(["cadeau+charbon", dx | 0, +gap.toFixed(3)]); } } }
    ok(!mauvais.length && paires > 500, "🎁 aucune paire infaisable sur " + paires + " paires proches (cadeau + cadeau : la hotte à 1 100 px/s y arrive en voyant le 2e 0,25 s après ; cadeau + charbon dans la même colonne : au moins 0,1 s d'écart)", mauvais.slice(0, 5)); }
  const reg = await p.evaluate(() => {
    const res = {};
    // 🦌 renne : temps par grille ≥ 0,25 s + chercher (0,03 s par renne) + toucher, quelle que soit la taille, même très tard
    res.renne = [3, 4, 5, 6].map(n => { const G = { s: { n }, score: 500, t: 999 }; avNouvelleGrille(G); return [n, G.s.lim, +(.25 + .03 * n * n + .18).toFixed(2)]; });
    // 🧦 chaussettes : 12 gestes + voir + chercher
    { const G = { s: { cordes: 999 } }; avNouvellesChaussettes(G); res.chaussettes = G.s.lim; }
    // 🍪 biscuits : chute la plus rapide
    { const h = jeuAvent(document.createElement("div"), "biscuits"); h.stop(); h.demarrer(); const G = h.etat(); G.son = () => { }; G.finir = () => { G.fin = true; }; G.perdre = () => { }; G.t = 900;
      let n = 0; while (!G.s.b && n++ < 100) avPas(JEUX_AVENT.biscuits, G, 1 / 60); const t0 = G.t; while (G.s.b && n++ < 2000) avPas(JEUX_AVENT.biscuits, G, 1 / 60); res.biscuits = +(G.t - t0).toFixed(3); }
    // ☃️ boules et ❄️ flocons : toute paire de cibles se touche avec 0,18 s entre deux gestes (on enregistre les apparitions de longues parties, parcours variés)
    const deux = (A, B) => { const ok1 = (P, Q) => { const t1 = P[0]; if (t1 > P[1]) return false; return Math.max(Q[0], t1 + .18) <= Q[1]; }; return ok1(A, B) || ok1(B, A); };
    for (const id of ["boules", "flocons"]) { let paires = 0; const mauvais = [];
      for (let g = 1; g <= 4; g++) { const h = jeuAvent(document.createElement("div"), id); h.stop(); h.demarrer(); const G = h.etat(), J = JEUX_AVENT[id]; G.son = () => { }; G.finir = () => { }; G.perdre = () => { };
        G.rp = avParcours(id + "#" + g); G.s = {}; J.init(G); const W = [], vu = new Set();
        while (G.t < 150) { avPas(J, G, 1 / 60);
          if (id === "boules") G.s.tr.forEach((t, i) => { if (t.type === "lutin" && !vu.has(t.t0)) { vu.add(t.t0); W.push([t.t0 + .25, t.res - .05]); } });
          else G.s.f.forEach(f => { if (!vu.has(f.t0)) { vu.add(f.t0); W.push([f.t0 + .25, f.t0 + (G.H - 26 - 58) / f.v - .02]); } }); }
        for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length && W[j][0] - W[i][0] < 1; j++) { paires++; if (!deux(W[i], W[j])) mauvais.push([W[i], W[j]].map(w => w.map(x => +x.toFixed(2)))); } }
      res[id] = { paires, mauvais: mauvais.slice(0, 3), n: mauvais.length }; }
    // 🛷 cheminées : d'un passage A au suivant B, l'écart de hauteur reste faisable même avec le pire rebond (un saut forcé à la sortie de A), en partant du milieu de A,
    // dans le temps entre la sortie de A (ou le moment où l'on voit B, +0,25 s) et l'entrée dans B : monter au mieux ~190 px/s ; descendre : −255·t + 360·t²
    { const mauvais = []; let n = 0;
      for (let g = 1; g <= 20; g++) { const rp = avParcours("cheminees#" + g), l = []; const G = { W: 320, H: 400, t: 0, rp, s: { o: [], d: 0, i: 0, y: 170, vy: 0 }, son() { }, finir() { } };
        let t = 0; while (t < 200) { t += 1 / 30; G.t = t; G.s.y = 200; G.s.vy = 0; JEUX_AVENT.cheminees.maj(G, 1 / 30); G.s.o.forEach(o => { if (!o.vu) { o.vu = 1; l.push(o); } }); }
        for (let i = 1; i < l.length; i++) { n++; const A = l[i - 1], B = l[i], s = B.p - A.p, V = avChemV(avChemT(B.p - 350)), t = Math.max(0, Math.min((s - 92) / V, 194 / V - .25)), g = Math.min(A.gap, B.gap), d = B.cy - A.cy;
          const besoin = Math.abs(d) - (B.gap / 2 - 11), peut = d > 0 ? Math.max(0, -255 * t + 360 * t * t) : 190 * t;   // depuis le milieu de A
          if (besoin > peut + 1e-6) mauvais.push([g, i, +besoin.toFixed(1), +peut.toFixed(1)]); } }
      res.cheminees = { n, mauvais: mauvais.slice(0, 3), nb: mauvais.length }; }
    // 🏠 livraison : jamais besoin de 3 cadeaux en l'air, jamais deux lâchers à moins de 0,18 s
    { const mauvais = []; let n = 0;
      for (let g = 1; g <= 10; g++) { const G = { W: 320, H: 400, t: 0, rp: avParcours("livraison#" + g), s: {}, son() { }, perdre() { }, finir() { } }; JEUX_AVENT.livraison.init(G); const l = [];
        while (G.t < 200) { G.t += 1 / 30; JEUX_AVENT.livraison.maj(G, 1 / 30); G.s.m.forEach(m => { if (!m.vu) { m.vu = 1; l.push(m); } }); }
        const lache = m => avLivTau(m) - avLivChute(m);
        for (let i = 2; i < l.length; i++) { n++; if (lache(l[i]) - lache(l[i - 1]) < .18 || lache(l[i]) < avLivTau(l[i - 2])) mauvais.push([g, i, +(lache(l[i]) - lache(l[i - 1])).toFixed(3)]); } }
      res.livraison = { n, mauvais: mauvais.slice(0, 3), nb: mauvais.length }; }
    return res; });
  ok(reg.renne.every(([n, lim, besoin]) => lim >= besoin), "🦌 temps par grille toujours ≥ voir (0,25 s) + chercher (0,03 s par renne) + toucher, même très tard " + JSON.stringify(reg.renne));
  ok(reg.chaussettes >= .25 + 12 * .18 + .5, "🧦 temps par corde jamais sous 12 gestes (0,18 s) + voir + chercher : " + reg.chaussettes + " s");
  ok(reg.biscuits >= .27, "🍪 même très tard, un biscuit met au moins 0,27 s du four au fond (" + reg.biscuits + " s) : on a le temps de le voir et de toucher");
  ok(!reg.boules.n && reg.boules.paires > 200, "☃️ toute paire de lutins proches se touche (0,25 s pour voir, 0,18 s entre deux gestes) : " + reg.boules.paires + " paires", reg.boules.mauvais);
  ok(!reg.flocons.n && reg.flocons.paires > 200, "❄️ toute paire de flocons proches se touche : " + reg.flocons.paires + " paires", reg.flocons.mauvais);
  ok(!reg.cheminees.nb && reg.cheminees.n > 500, "🛷 d'un passage au suivant, l'écart de hauteur est toujours montable : " + reg.cheminees.n + " passages", reg.cheminees.mauvais);
  ok(!reg.livraison.nb && reg.livraison.n > 300, "🏠 jamais 3 cadeaux à avoir en l'air ni deux lâchers à moins de 0,18 s : " + reg.livraison.n + " maisons", reg.livraison.mauvais);

  // 3 · la difficulté monte encore après le « plafond » d'une vitesse : entre 3 min et 8 min, chaque jeu est encore plus dur (densité, pièges, vitesse)
  const monte = await p.evaluate(() => {
    const r = {}, compte = (id, t0, t1) => { const h = jeuAvent(document.createElement("div"), id); h.stop(); h.demarrer(); const G = h.etat(), J = JEUX_AVENT[id];
      G.son = () => { }; G.finir = () => { }; G.perdre = () => { }; let n = 0, rennes = 0; const vu = new Set();
      while (G.t < t1) { avPas(J, G, 1 / 30); if (G.t < t0) continue;
        if (id === "flocons") G.s.f.forEach(f => { if (!vu.has(f.t0)) { vu.add(f.t0); n += f.v; rennes++; } });
        if (id === "boules") G.s.tr.forEach(t => { if (t.type && !vu.has(t.t0)) { vu.add(t.t0); n++; if (t.type === "renne") rennes++; } }); }
      return id === "boules" ? rennes / Math.max(1, n) : n / Math.max(1, rennes); };   // boules : part de rennes ; flocons : vitesse moyenne de chute
    r.cadeaux = [avCadP(180), avCadP(480)];   // attente entre deux lâchers (plus petit = plus dur)
    r.flocons = [compte("flocons", 170, 190), compte("flocons", 470, 490)];   // vitesse moyenne des flocons (le nombre, lui, est déjà au maximum jouable)
    r.boules = [compte("boules", 170, 190), compte("boules", 470, 490)];   // part de rennes (pièges)
    r.luge = [avLugeR(180), avLugeR(480)];   // taille en plus des obstacles
    r.cheminees = [avChemV(180), avChemV(480)];   // vitesse
    { const ecart = t => { const u = Math.max(0, t - 600 / 11); return Math.min(140, 110 + .15 * u) - Math.max(30, 50 - .1 * u); }; r.livraison = [ecart(180), ecart(480)]; }   // variété des hauteurs de maisons (rythme irrégulier)
    r.biscuits = [.6 + .01 * (180 - 119.5), .6 + .01 * (480 - 119.5)];   // vitesse de rotation
    { const G = { s: { n: 8 }, score: 60, t: 180 }; avNouvelleGrille(G); const a = G.s.lim; G.score = 150; G.t = 480; avNouvelleGrille(G); r.renne = [a, G.s.lim]; }
    { const G = { s: { cordes: 30 } }; avNouvellesChaussettes(G); const a = [G.s.lim, new Set(G.s.l.map(z => z.c)).size]; G.s.cordes = 60; avNouvellesChaussettes(G); r.chaussettes = [a, [G.s.lim, new Set(G.s.l.map(z => z.c)).size]]; }
    return r; });
  const plusDur = { cadeaux: x => x[1] < x[0], flocons: x => x[1] > x[0], boules: x => x[1] > x[0], luge: x => x[1] > x[0], cheminees: x => x[1] > x[0], livraison: x => x[1] > x[0], biscuits: x => x[1] > x[0], renne: x => x[1] < x[0], chaussettes: x => x[1][0] < x[0][0] && x[1][1] <= x[0][1] };
  for (const id of JEUX) ok(plusDur[id](monte[id]), id + " · encore plus dur à 8 min qu'à 3 min " + JSON.stringify(monte[id]));
  // 4 · jamais une piste vide ni un objet caché : dans chaque jeu (sans joueur, les vies coupées), il y a encore de nouveaux objets vers 3, 5, 8 et 15 min,
  //     tous à l'écran (et pas sous la barre du score) ; 🏠 aucune cheminée cachée par la maison suivante ni bloquée par un toit, sur 15 min
  const vivant = await p.evaluate(ids => {
    const res = {}, fen = [[170, 180], [290, 300], [470, 480], [890, 900]];
    for (const id of ids) { const h = jeuAvent(document.createElement("div"), id); h.stop(); h.demarrer(); const G = h.etat(), J = JEUX_AVENT[id];
      G.son = () => { }; G.finir = () => { }; G.perdre = () => { }; const vu = new WeakSet(), cles = new Set(), n = fen.map(() => 0), caches = []; const maisons = [];
      const neuf = (o, ok) => { const k = fen.findIndex(([a, b]) => G.t >= a && G.t < b); if (k >= 0) n[k]++; if (!ok) caches.push([+G.t.toFixed(1)]); };
      while (G.t < 900) { avPas(J, G, 1 / 30); const S = G.s;
        if (id === "cadeaux") S.l.forEach(o => { if (!vu.has(o)) { vu.add(o); neuf(o, o.x >= 24 && o.x <= 296 && o.y > 36); } });
        if (id === "boules") S.tr.forEach(t => { if (t.type && !cles.has(t.t0)) { cles.add(t.t0); neuf(t, true); } });
        if (id === "flocons") S.f.forEach(f => { if (!vu.has(f)) { vu.add(f); neuf(f, f.x0 >= 20 && f.x0 <= 300 && f.y - f.r >= 36); } });
        if (id === "renne") { if (!vu.has(S.v)) { vu.add(S.v); neuf(S.v, true); } }
        if (id === "chaussettes") { if (!vu.has(S.l)) { vu.add(S.l); neuf(S.l, true); } }
        if (id === "biscuits") { if (S.b && !vu.has(S.b)) { vu.add(S.b); neuf(S.b, S.b.x > 20 && S.b.x < 300); } }
        if (id === "livraison") S.m.forEach(m => { if (!vu.has(m)) { vu.add(m); maisons.push(m); neuf(m, true); } });
        if (id === "cheminees") S.o.forEach(o => { if (!vu.has(o)) { vu.add(o); neuf(o, o.cy - o.gap / 2 > 0 && o.cy + o.gap / 2 < G.H - 30); } });
        if (id === "luge") S.o.forEach(o => { if (!vu.has(o)) { vu.add(o); neuf(o, o.x >= 16 && o.x <= 304); } }); }
      const bloque = [];
      for (let i = 1; i < maisons.length; i++) { const A = maisons[i - 1], B = maisons[i];
        if (B.p - (A.p + 70) < 80 || A.p + A.cx + 11 > B.p - 6) bloque.push([i, Math.round(B.p - A.p)]); }
      res[id] = { n, caches: caches.slice(0, 3), nc: caches.length, bloque: bloque.slice(0, 3), nb: bloque.length, maisons: maisons.length }; }
    return res; }, JEUX);
  for (const id of JEUX) { const r = vivant[id];
    ok(r.n.every(x => x > 0) && !r.nc, id + " · encore de nouveaux objets vers 3, 5, 8 et 15 min (" + r.n.join(", ") + " en 10 s), tous visibles", r); }
  ok(!vivant.livraison.nb && vivant.livraison.maisons > 500, "🏠 aucune cheminée cachée ni bloquée par un toit, sur 15 min (" + vivant.livraison.maisons + " maisons, toujours 80 px de vide entre deux)", vivant.livraison.bloque);
  ok(!err.length, "0 erreur JS " + JSON.stringify(err)); await ctx.close();
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
