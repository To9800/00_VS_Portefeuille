/* Versus · 🪱 « Chevaucher le ver » (v21.64, 02/12/2026), le mini-jeu de JANVIER 2027 : en 2D, vu du dessus (validé par Théo sur le prototype v2).
   Chargé à la demande (js/10-avent.js, chargerJeuVer) : pour tout le monde le mois où le serveur en fait le mini-jeu, et pour l'administrateur
   dans l'aperçu des mini-jeux (rien n'est envoyé : window.__VER_SANS_ENVOI). Remplace l'épreuve en 3D (v21.31 → v21.62, retirée).
   Le doigt guide la tête du ver (avec un peu d'inertie), course au chrono jusqu'au sietch (≈ 1 min) ; un rocher ou une crevasse = +1,5 s ;
   les proies Harkonnen avalées et l'Épice donnent de l'élan ; plusieurs proies d'affilée sans choc = combo ; le ver s'allonge et s'épaissit
   (seule la tête cogne) ; à mi-course un ver géant surgit au loin. Le meilleur chrono du mois de chaque pilote frappe le Baron Harkonnen.
   Le jeu lui-même (le « moteur », sans dessin) est la copie EXACTE de celui du serveur (versus/Ver.js) : le serveur rejoue chaque course
   à partir des seuls gestes et trouve le même chrono (contrôlé par les tests). Le fantôme du record est gardé au serveur (un autre téléphone le retrouve).
   Fluidité : sable, rochers, Épice et ver géant dessinés une fois puis recopiés ; rien ne tourne hors d'une course ; définition qui baisse toute seule si l'appareil peine.
   Aucun texte de règle du serveur ici (il arrive par MJ.courant.contenu). Aucun montant, aucun point au championnat. */
(function () {
  "use strict";
/* 🪱 <<MOTEUR-VER · copie EXACTE dans js/12-ver.js (appli) et versus/Ver.js (serveur), contrôlée par les tests des deux côtés.
   Le jeu lui-même, sans aucun dessin : le téléphone joue avec, le serveur REJOUE la course avec (mêmes gestes → même chrono, au dixième près).
   Aucun Math.sin, Math.cos, Math.exp, Math.pow ni Math.hypot : seulement + − × ÷, racine carrée et arrondis (calculs identiques sur Chrome, Firefox,
   Safari et le serveur). Pas de temps fixe de 1/120 s. Le désert est le même pour tous (graines fixes). Un passage sûr serpente d'un bout à l'autre :
   aucun rocher, aucune crevasse ne le touche jamais (jamais d'impossible) ; la tête reste dans le bas de l'écran (on voit ≥ 0,6 s devant). */
function vsVerMoteur_() {
  const W = 390, H = 640, L = 26000, PAS = 1 / 120, HAUT = 384, BAS = 524, R_TETE = 18, PENALITE = 1.5, DEPART = 288, ECH = 24;   // monde 390 × 640 ; DEPART : 2,4 s ; ECH : un point du fantôme toutes les 0,2 s
  const KT = 0.07225651367144714, KV = 0.024690087971667385;   // 1 − e^(−9/120) (la tête suit le doigt) et 1 − e^(−3/120) (la vitesse suit sa cible) : écrits en dur, le même nombre partout
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const borne = (x, a, b) => x < a ? a : x > b ? b : x;
  const dist2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
  /** hasard reproductible (entiers exacts : le même tirage partout) */
  function alea(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function passageA(pass, s) {   // le passage sûr à la hauteur s (interpolé)
    let a = 0, b = pass.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (pass[m].s <= s) a = m; else b = m; }
    const p = pass[a], q = pass[b], t = borne((s - p.s) / ((q.s - p.s) || 1), 0, 1);
    return { c: p.c + (q.c - p.c) * t, w: p.w + (q.w - p.w) * t };
  }
  const toucheRoc = o => o.R * .78 + R_TETE * .7;   // distance tête-rocher en dessous de laquelle on se cogne
  /** le parcours : un passage sûr (couloir invisible qui serpente) que rien ne bouche jamais ; rochers, crevasses, l'Épice, les proies Harkonnen */
  function parcours() {
    const r = alea(2027), rocs = [], crev = [], epice = [], proies = [], pass = [{ s: 0, c: W / 2, w: 220 }];
    let s = 650, c = W / 2;
    while (s < L - 450) {
      const f = s / L, d = 200 / (1 + 1.4 * f) * (.85 + .3 * r());   // les rangées se rapprochent avec la distance
      s += d;
      const w = Math.max(115, 215 - 100 * f);                          // le passage se resserre (jamais sous 115 : la tête fait 36)
      c = borne(c + (r() * 2 - 1) * Math.min(.6 * d, 110), w / 2 + 12, W - w / 2 - 12);
      pass.push({ s, c, w });
      const g = c - w / 2, dr = c + w / 2;
      if (s > 1500 && r() < .1 + .2 * f && Math.max(g, W - dr) > 60) {   // une crevasse d'un bord jusqu'au passage
        if (g > W - dr) crev.push({ s, x0: 0, x1: g - 6, h: 22 + r() * 8, gr: Math.floor(r() * 1e4) });
        else crev.push({ s, x0: dr + 6, x1: W, h: 22 + r() * 8, gr: Math.floor(r() * 1e4) });
      } else {
        const n = 1 + Math.floor(r() * (1.3 + 2.8 * f));
        for (let k = 0; k < n; k++) for (let e = 0; e < 6; e++) {
          const R = 13 + r() * 12, x = R + r() * (W - 2 * R), ss = s + (r() - .5) * 50;
          const libre = [ss - R, ss, ss + R].every(z => { const p = passageA(pass, z); return Math.abs(x - p.c) > p.w / 2 + R; });
          if (libre && rocs.every(o => dist2(o.x, o.s, x, ss) > (o.R + R + 4) * (o.R + R + 4))) {
            const forme = []; for (let i = 0; i < 16; i++) forme.push(r());   // la forme du rocher (seulement pour le dessin)
            rocs.push({ x, s: ss, R, forme }); break;
          }
        }
      }
    }
    pass.push({ s: L + 1000, c, w: 200 });
    rocs.sort((a, b) => a.s - b.s); rocs.forEach((o, i) => { o.i = i; });
    // l'Épice (environ trois fois moins que la v1) ; une traînée sur trois frôle un rocher, juste hors de portée du choc, et donne plus d'élan
    const r2 = alea(1965); let n = 0;
    for (let z = 1000; z < L - 300; z += 1100 + r2() * 900, n++) {
      if (n % 3 === 2) {
        const o = rocs.find(o => o.s > z && o.s < z + 700);
        if (o) {
          const p = passageA(pass, o.s), cote = p.c > o.x ? 1 : -1;            // du côté du passage : on peut toujours y revenir
          for (let k = -1; k <= 1; k++) {
            const ex = o.x + cote * (o.R + 22), es = o.s + k * 30;
            const sur = ex > 12 && ex < W - 12 && rocs.every(q => dist2(q.x, q.s, ex, es) > (toucheRoc(q) + 8) * (toucheRoc(q) + 8)) && crev.every(cv => Math.abs(cv.s - es) > cv.h / 2 + 24);
            if (sur) epice.push({ x: ex, s: es, ph: r2() * 6, risque: true });
          }
          continue;
        }
      }
      const of = (r2() * 2 - 1) * .3;
      for (let k = 0; k < 4; k++) { const zz = z + k * 36, p = passageA(pass, zz); epice.push({ x: p.c + of * p.w, s: zz, ph: r2() * 6, risque: false }); }
    }
    epice.sort((a, b) => a.s - b.s);
    // les proies Harkonnen : elles traversent le désert (leur position ne dépend que de l'avancée : la même pour tout le monde)
    const r3 = alea(10191);
    for (let z = 1400; z < L - 500; z += 900 + r3() * 900) {
      const grosse = r3() < .35;
      proies.push({ s: z, x0: 30 + r3() * (W - 60), k: (grosse ? .12 : .4) * (r3() < .5 ? -1 : 1), type: grosse ? 'moissonneuse' : 'eclaireur', ph: r3() * 6 });
    }
    return { rocs, crev, epice, proies, pass };
  }
  const P = parcours();
  /** où est une proie quand le ver a avancé de dist : elle va et vient d'un bord à l'autre, au rythme de l'avancée */
  function proieX(p, dist) {
    const m = p.type === 'moissonneuse' ? 26 : 14, span = W - 2 * m;
    let u = ((p.x0 - m) + p.k * (dist - p.s + H)) % (2 * span); if (u < 0) u += 2 * span;
    return m + (u < span ? u : 2 * span - u);
  }
  function nouvelle() {
    return { n: 0, nc: 0, etat: 'depart', fin: false, dist: 0, v: 0, elan: 0, chocs: 0, epice: 0, manges: 0, combo: 0, comboMax: 0, lent: 0, inv: 0,
      hx: W / 2, hy: BAS, tx: W / 2, ty: BAS - 40, vx: 0, chrono: 0, ir: 0, ie: 0, ic: 0, ip: 0,
      rt: new Uint8Array(P.rocs.length), ep: new Uint8Array(P.epice.length), ct: new Uint8Array(P.crev.length), pm: new Uint8Array(P.proies.length),
      fant: [], bou: [], ev: [] };
  }
  const teteS = S => S.dist + (H - S.hy);
  /** un pas de temps (1/120 s) ; tx, ty : où est le doigt (entiers, x de 0 à W, y de HAUT à BAS) */
  function pas(S, tx, ty) {
    if (S.fin) return;
    S.n++; S.tx = borne(tx, R_TETE, W - R_TETE); S.ty = borne(ty, HAUT, BAS);
    const ax = S.hx; S.hx += (S.tx - S.hx) * KT; S.hy += (S.ty - S.hy) * KT; S.vx = (S.hx - ax) * 120;
    if (S.etat === 'depart') {   // le ver émerge, 3… 2… 1…
      const e = S.n >= 216 ? 1 : S.n / 216; S.v = 120 * e; S.dist += S.v * PAS * .3;
      if (S.n >= DEPART) { S.etat = 'course'; S.ev.push({ k: 'go' }); echantillon(S); }
      return;
    }
    S.nc++; if (S.lent > 0) S.lent--; if (S.inv > 0) S.inv--; S.elan = Math.max(0, S.elan - .07 * PAS);
    const hs0 = teteS(S), f = borne(hs0 / L, 0, 1);
    const vise = (330 + 45 * f) * (1 + .4 * S.elan) * (S.lent > 0 ? .55 : 1);   // au plus 525 u/s
    S.v += (vise - S.v) * KV; S.dist += S.v * PAS;
    const hs = teteS(S); collisions(S, hs);
    if (S.nc % ECH === 0) echantillon(S);
    if (S.dist + (H - BAS) >= L) { S.fin = true; S.etat = 'fin'; S.chrono = Math.round((S.nc / 120 + S.chocs * PENALITE) * 10) / 10; echantillon(S); S.ev.push({ k: 'fin' }); }   // l'arrivée : l'avancée du ver (tête tout en bas), lever la tête ne fait rien gagner
  }
  function echantillon(S) { S.fant.push(Math.round(S.hx), Math.round(teteS(S))); }
  function collisions(S, hs) {
    const R = P.rocs, E = P.epice, C = P.crev, Q = P.proies, bas = S.dist + 60;   // la tête est toujours à plus de H − BAS = 116 devant dist : tout ce qui est derrière bas est passé
    while (S.ir < R.length && R[S.ir].s < bas) S.ir++;
    while (S.ie < E.length && E[S.ie].s < bas) S.ie++;
    while (S.ic < C.length && C[S.ic].s < bas) S.ic++;
    while (S.ip < Q.length && Q[S.ip].s < bas) S.ip++;
    if (S.inv <= 0) {   // seule la tête cogne (rayon fixe) : un gros ver passe partout où passe un petit
      for (let i = S.ir; i < R.length; i++) { const o = R[i]; if (o.s < hs - 40) continue; if (o.s > hs + 40) break;
        const t = toucheRoc(o); if (!S.rt[i] && dist2(o.x, o.s, S.hx, hs) < t * t) { S.rt[i] = 1; choc(S, 'roc', hs); break; } }
      for (let i = S.ic; i < C.length; i++) { const c = C[i]; if (c.s > hs + 40) break;
        if (!S.ct[i] && S.inv <= 0 && Math.abs(c.s - hs) < c.h / 2 + 6 && S.hx > c.x0 - 6 && S.hx < c.x1 + 6) { S.ct[i] = 1; choc(S, 'crev', hs); } }
    }
    for (let i = S.ie; i < E.length; i++) { const c = E[i]; if (c.s < hs - 30) continue; if (c.s > hs + 30) break;
      if (!S.ep[i] && dist2(c.x, c.s, S.hx, hs) < 26 * 26) { S.ep[i] = 1; S.epice++; S.elan = Math.min(1, S.elan + (c.risque ? .3 : .2)); S.ev.push({ k: 'epice', i, risque: c.risque }); } }
    for (let i = S.ip; i < Q.length; i++) { const p = Q[i]; if (p.s > hs + 40) break; if (S.pm[i] || Math.abs(p.s - hs) > 40) continue;
      const px = proieX(p, S.dist), rp = p.type === 'moissonneuse' ? 22 : 12;
      if (dist2(px, p.s, S.hx, hs) < (R_TETE + rp) * (R_TETE + rp)) avaler(S, i, px); }
  }
  function avaler(S, i, px) {
    const p = P.proies[i]; S.pm[i] = 1; S.manges++; S.combo++; if (S.combo > S.comboMax) S.comboMax = S.combo;
    // combo de bouchées : plusieurs proies d'affilée sans choc donnent un élan bonus (+0,1 par proie de plus, jusqu'à +0,3)
    S.elan = Math.min(1, S.elan + (p.type === 'moissonneuse' ? .5 : .3) + (S.combo >= 2 ? Math.min(.3, .1 * (S.combo - 1)) : 0));
    S.bou.push(S.fant.length / 2); S.ev.push({ k: 'avale', i, x: px, s: p.s, combo: S.combo });
  }
  function choc(S, quoi, hs) {
    S.chocs++; S.lent = 144; S.inv = 120; S.elan *= .5; S.v *= .5; S.combo = 0;
    S.ev.push({ k: 'choc', quoi, x: S.hx, s: hs });
  }
  /* codage compact : des nombres entiers, 5 bits par caractère (le 6e dit « la suite continue ») */
  function coder(L) { let s = ''; for (let j = 0; j < L.length; j++) { let n = Math.max(0, Math.floor(L[j])); do { let q = n % 32; n = Math.floor(n / 32); if (n > 0) q += 32; s += B64[q]; } while (n > 0); } return s; }
  function lire(s) { s = String(s || ''); const L = []; let n = 0, m = 1; for (let j = 0; j < s.length; j++) { const v = B64.indexOf(s[j]); if (v < 0 || m > 1e9) return null; n += (v % 32) * m; if (v >= 32) m *= 32; else { L.push(n); n = 0; m = 1; } } return m === 1 ? L : null; }
  const zig = n => n >= 0 ? 2 * n : -2 * n - 1, dezig = n => n % 2 ? -(n + 1) / 2 : n / 2;
  /** les gestes : [n, x, y − HAUT, n, x, y − HAUT, …] (le doigt reste n pas de temps au même endroit) */
  function coderGestes(G) { return coder(G); }
  /** le fantôme : un point (x, avancée) toutes les 0,2 s de course, et les instants des bouchées (le fantôme grossit aussi) */
  function coderFantome(S) {
    const F = S.fant, L = [F[0], F[1]]; for (let j = 2; j < F.length; j += 2) L.push(zig(F[j] - F[j - 2]), zig(F[j + 1] - F[j - 1]));
    const B = []; let b0 = 0; for (let j = 0; j < S.bou.length; j++) { B.push(S.bou[j] - b0); b0 = S.bou[j]; }
    return { f: coder(L), b: coder(B) };
  }
  function lireFantome(f, b) {
    const L = lire(f), B = b ? lire(b) : []; if (!L || L.length < 4 || L.length % 2 || !B) return null;
    const p = [L[0], L[1]]; for (let j = 2; j < L.length; j += 2) p.push(p[j - 2] + dezig(L[j]), p[j - 1] + dezig(L[j + 1]));
    const bo = []; let t = 0; for (let j = 0; j < B.length; j++) { t += B[j]; bo.push(t); }
    return { p, b: bo };
  }
  /** une course rejouée à partir des gestes → { fini, chrono, pas, chocs, manges, epice, comboMax, f, b } ou null si illisible, impossible ou pas finie */
  function rejouer(code, maxPas) {
    const G = lire(code); if (!G || !G.length || G.length % 3 || G.length > 300000) return null;
    let tot = 0; for (let j = 0; j < G.length; j += 3) { tot += G[j]; if (G[j + 1] > W || G[j + 2] > BAS - HAUT) return null; }
    if (tot < 1 || tot > maxPas) return null;
    const S = nouvelle();
    for (let j = 0; j < G.length && !S.fin; j += 3) for (let q = 0; q < G[j] && !S.fin; q++) { pas(S, G[j + 1], HAUT + G[j + 2]); S.ev.length = 0; }
    if (!S.fin) return null;
    const F = coderFantome(S);
    return { fini: true, chrono: S.chrono, pas: S.n, duree: S.n * PAS, chocs: S.chocs, manges: S.manges, epice: S.epice, comboMax: S.comboMax, f: F.f, b: F.b };
  }
  return { W, H, L, PAS, HAUT, BAS, R_TETE, PENALITE, DEPART, ECH, P, alea, passageA, toucheRoc, proieX, nouvelle, pas, teteS, coder, lire, coderGestes, coderFantome, lireFantome, rejouer };
}
/* MOTEUR-VER>> */

  const IMG_MAX = .25, PAS_IMG = 32, LENT_MSG = "📵 Appareil trop lent : ferme d'autres applis puis reprends.";   // rattrapage : 0,25 s de jeu au plus par image (au-delà : pause)
  const M = vsVerMoteur_(), W = M.W, H = M.H, L = M.L, PAS = M.PAS, P = M.P, R_TETE = M.R_TETE, NSEG0 = 26, NSEG_MAX = 80, PAS_SEG = 10, ECH_T = M.ECH * M.PAS;
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* privé */ } };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const fmt = t => { const m = Math.floor(t / 60), s = Math.round((t - m * 60) * 10) / 10; return (m ? m + ":" + (s < 10 ? "0" : "") : "") + s.toFixed(1).replace(".", ",") + (m ? "" : " s"); };
  /** le coup d'un chrono : 5 par seconde sous 100 s, de 20 à 200 (la même formule que le serveur : Ver.js, MJ_Ver.js) */
  const degats = t => t > 0 ? Math.round(clamp((100 - t) * 5, 20, 200)) : 0;
  const esc2 = t => typeof esc === "function" ? esc(t) : String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const apercu = () => !!window.__VER_SANS_ENVOI;
  /** le record et le fantôme de l'appareil valent pour UN mois (comme le serveur) ; l'aperçu admin a les siens, à part */
  const cleRecord = () => "versus.verMeilleur." + moisCourant() + (apercu() ? ".apercu" : "");   // le mois de MAINTENANT (l'appli peut rester ouverte d'un mois à l'autre)
  const cleFantome = () => "versus.verFantome2d." + moisCourant() + (apercu() ? ".apercu" : "");
  /** mon meilleur chrono du mois connu : le plus petit entre ce téléphone, mon fantôme gardé au serveur et mon coup au Baron (un nouveau téléphone retrouve le record) */
  function meilleurConnu() {
    const v = [+lire(cleRecord()) || 0];
    if (!apercu()) { if (MON_SRV && +MON_SRV.t > 0) v.push(+MON_SRV.t);
      if (SRV && SRV.mois === moisCourant() && Array.isArray(SRV.coups)) { const c = SRV.coups.find(x => x.nom === moiNom()); if (c && +c.t > 0) v.push(+c.t); } }
    const w = v.filter(x => x > 0); return w.length ? Math.min.apply(null, w) : 0;
  }
  const moiNom = () => { try { return typeof moiVrai === "function" ? moiVrai() : (ETAT && ETAT.moi); } catch (e) { return ""; } };
  function verTous() { try { return typeof verPourTous === "function" && verPourTous(); } catch (e) { return false; } }

  /* ---------- les pilotes automatiques (aperçu admin : fantômes inventés ; tests : « jamais d'impossible », fluidité) ----------
     Un pilote suit le passage sûr en regardant « look » secondes devant, avec un temps de réaction « reac » (0,25 s pour le « parfait ») ;
     gourmand : il va chercher l'Épice et les proies quand elles sont bien dans le passage ; decale : il roule à côté du centre (moins bon). */
  const NIVEAUX = { parfait: [.25, .45, 0, 0], gourmand: [.25, .45, 1, 0], bon: [.32, .4, 1, .15], moyen: [.45, .3, 1, .35], debutant: [.6, .22, 0, .55] };
  function pilote(niv) {
    const N = NIVEAUX[niv] || NIVEAUX.bon, q = [], d = Math.round(N[0] * 120);
    return S => {
      const hs = M.teteS(S), p = M.passageA(P.pass, hs + S.v * N[1]); let x = p.c + N[3] * p.w / 2;
      if (N[2]) {
        for (let i = S.ie; i < P.epice.length; i++) { const e = P.epice[i]; if (e.s < hs + 20) continue; if (e.s > hs + 300) break; if (S.ep[i]) continue; const pe = M.passageA(P.pass, e.s); if (Math.abs(e.x - pe.c) < pe.w / 2 - 20) { x = e.x; break; } }
        for (let i = S.ip; i < P.proies.length; i++) { const pr = P.proies[i]; if (pr.s < hs + 20) continue; if (pr.s > hs + 300) break; if (S.pm[i]) continue; const px = M.proieX(pr, S.dist + (pr.s - hs)), pp = M.passageA(P.pass, pr.s); if (Math.abs(px - pp.c) < pp.w / 2 - 20) { x = px; break; } }
      }
      q.push([Math.round(x), M.BAS]); if (q.length > d + 2) q.shift();
      return q.length > d ? q[q.length - 1 - d] : [W / 2, M.BAS - 40];
    };
  }
  /** une course complète simulée (sans dessin) : { chrono, gestes (ce que l'appli enverrait), chocs, manges, f, b (le fantôme) } */
  function simuler(niv, maxS) {
    const S = M.nouvelle(), pil = pilote(niv), G = []; let cur = null, n = 0;
    while (!S.fin && S.n < (maxS || 300) * 120) { const [tx, ty] = pil(S);
      if (cur && cur[0] === tx && cur[1] === ty) n++; else { if (cur) G.push(n, cur[0], cur[1] - M.HAUT); cur = [tx, ty]; n = 1; }
      M.pas(S, tx, ty); S.ev.length = 0; }
    G.push(n, cur[0], cur[1] - M.HAUT);
    const F = M.coderFantome(S);
    return { fin: S.fin, chrono: S.chrono, gestes: M.coder(G), chocs: S.chocs, manges: S.manges, epice: S.epice, comboMax: S.comboMax, duree: S.n * PAS, f: F.f, b: F.b };
  }

  /* ---------- les fantômes : mon record (gardé au serveur, et sur l'appareil) et ceux des amis, en vers argentés avec leur prénom ---------- */
  let FANT_SRV = [], MON_SRV = null, FANT_T = 0, FANT_APERCU = null;
  async function chargerFantomes(force) {
    if (apercu() || (!force && Date.now() - FANT_T < 30000)) return; FANT_T = Date.now();
    try { const r = typeof posterAdmin === "function" ? await (typeof depuisDemarrage === "function" ? depuisDemarrage : (n, f) => f())("verF", () => posterAdmin({ action: "ver", op: "etat", fantomes: 1 }, 15000)) : null;   // v21.70 : la partie de la grande question d'ouverture
      if (r && r.ok) { if (Array.isArray(r.coups)) { SRV = r; SRV_T = Date.now(); } FANT_SRV = Array.isArray(r.fantomes) ? r.fantomes : []; MON_SRV = r.monFantome && r.monFantome.f ? r.monFantome : null;
        if (JEU && JEU.etat === "intro") { JEU.G = fantomes(); introTexte(); dessiner(JEU); } } } catch (e) { /* sans fantômes */ }
  }
  function fantomesApercu() {   // aperçu admin : deux pilotes INVENTÉS, joués par les pilotes automatiques (aucune vraie donnée)
    if (!FANT_APERCU) FANT_APERCU = [["Pilote A", "bon"], ["Pilote B", "moyen"]].map(([nom, niv]) => { const s = simuler(niv); return { nom, t: s.chrono, f: s.f, b: s.b }; });
    return FANT_APERCU;
  }
  function monRecordLocal() { try { const f = JSON.parse(lire(cleFantome()) || "null"); return f && f.f && f.t > 0 ? f : null; } catch (e) { return null; } }
  const modeFant = () => { try { return typeof avFantMode === "function" ? avFantMode() : "2"; } catch (e) { return "2"; } };
  /** les fantômes qui existent, quel que soit le choix (pour savoir s'il faut proposer le choix) */
  /** la liste des fantômes de la course : [{ nom, lab, t, p, b, moi }] (le mien d'abord : le meilleur entre l'appareil et le serveur) */
  function fantomes(tous) {
    const out = [], loc = monRecordLocal(), srv = apercu() ? null : MON_SRV, mien = loc && (!srv || loc.t <= srv.t) ? loc : srv;
    const prep = (f, nom, lab, moi) => { const F = M.lireFantome(f.f, f.b || ""); if (F && F.p.length >= 4) out.push({ nom, lab, t: +f.t || 0, p: F.p, b: F.b, moi }); };
    if (mien) prep(mien, moiNom() || "moi", "ton record", true);
    // 👻 03/12 (Théo) : plus que 2 fantômes au plus, comme les petits jeux de Noël : mon record et le 1er du mois (s'il n'est pas moi) ;
    // et le même choix, gardé sur l'appareil (versus.fantMode) : les 2 · le 1er · mon record · aucun
    const moi = moiNom(), src = apercu() ? fantomesApercu() : FANT_SRV;
    const autres = src.filter(f => f && f.nom && f.nom !== moi && typeof f.f === "string" && +f.t > 0).sort((a, b) => a.t - b.t), un = autres[0];
    if (un && !(mien && +mien.t <= +un.t)) prep(un, un.nom, "👑 " + un.nom + " (1er)", false);
    const m = tous ? "2" : modeFant(); return m === "off" ? [] : m === "or" ? out.filter(f => !f.moi) : m === "moi" ? out.filter(f => f.moi) : out;
  }

  /* ---------- le son : un grondement grave à élan plein (coupé si « moins d'animations »), un choc sourd, une bouchée ---------- */
  function sonVer(reduit) {
    let ac = null, gain = null;
    try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); } catch (e) { return null; }
    if (!reduit) try { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); let x = 0;
      for (let i = 0; i < d.length; i++) { x = x * .98 + (Math.random() * 2 - 1) * .02; d[i] = x * 5; }   // bruit brun : le désert qui gronde
      const src = ac.createBufferSource(); src.buffer = b; src.loop = true; const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 140;
      gain = ac.createGain(); gain.gain.value = 0; src.connect(f); f.connect(gain); gain.connect(ac.destination); src.start(); } catch (e) { gain = null; }
    const bip = (f0, f1, d, v, type) => { try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type || "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d + .05); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .08); } catch (e) { /* sans son */ } };
    return {
      fort(q) { if (gain) try { gain.gain.setTargetAtTime(q * .35, ac.currentTime, .2); } catch (e) { /* */ } },
      choc() { bip(90, 35, .35, .5); }, croque() { bip(220, 70, .16, .3, "square"); }, epice() { bip(660, 1320, .12, .07, "triangle"); },
      pause() { try { if (gain) gain.gain.value = 0; ac.suspend(); } catch (e) { /* */ } }, reprise() { try { ac.resume(); } catch (e) { /* */ } }, fin() { try { ac.close(); } catch (e) { /* */ } }
    };
  }

  /* ---------- les dessins faits une seule fois (puis recopiés) ---------- */
  function toile(w, h, k, f) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); f(x); return c; }
  const TH = 640;
  /** le sable : rides et grandes dunes, une tuile qui défile */
  function tuileSable(k) {
    return toile(W, TH, k, g => { const r = M.alea(77);
      g.fillStyle = "#DDAE6E"; g.fillRect(0, 0, W, TH);
      for (let i = 0; i < 5; i++) { const y = i * TH / 5 + r() * 40, gr = g.createLinearGradient(0, y - 70, 0, y + 70);
        gr.addColorStop(0, "rgba(255,226,170,0)"); gr.addColorStop(.45, "rgba(255,226,170,.35)"); gr.addColorStop(.55, "rgba(170,110,60,.22)"); gr.addColorStop(1, "rgba(170,110,60,0)");
        g.fillStyle = gr; g.beginPath(); g.moveTo(0, y - 70); for (let x = 0; x <= W; x += 15) g.lineTo(x, y - 70 + Math.sin(x / 70 + i) * 26);
        g.lineTo(W, y + 70); for (let x = W; x >= 0; x -= 15) g.lineTo(x, y + 70 + Math.sin(x / 70 + i) * 26); g.fill(); }
      g.lineWidth = 1.3;
      for (let i = 0; i < 70; i++) { const y0 = r() * TH, x0 = r() * W - 60, len = 60 + r() * 140, ph = r() * 6, clair = r() < .5;
        g.strokeStyle = clair ? "rgba(255,236,196,.55)" : "rgba(150,95,50,.28)";
        for (const dy of [0, -TH, TH]) { g.beginPath(); for (let x = 0; x <= len; x += 6) { const y = y0 + dy + Math.sin(x / 18 + ph) * 3 + x * .05; x ? g.lineTo(x0 + x, y) : g.moveTo(x0 + x, y); } g.stroke(); } }
    });
  }
  /** un rocher (sa forme vient du moteur : 16 nombres tirés avec le parcours) ; « touche » : grisé après un choc */
  function spriteRocher(o, k, touche) {
    const T = o.R * 1.25 + 12, pts = [];
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; pts.push([Math.cos(a) * (.78 + o.forme[2 * i] * .3), Math.sin(a) * (.7 + o.forme[2 * i + 1] * .3)]); }
    return toile(2 * T, 2 * T, k, g => {
      const poly = (x, y, q) => { g.beginPath(); pts.forEach((p, i) => { const px = x + p[0] * o.R * q, py = y + p[1] * o.R * q; i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath(); };
      g.fillStyle = "rgba(110,65,35,.28)"; poly(T + 6, T + 7, 1.05); g.fill();
      const l = g.createLinearGradient(T - o.R, T - o.R, T + o.R, T + o.R); l.addColorStop(0, touche ? "#9E8A80" : "#A9806A"); l.addColorStop(1, touche ? "#5B4C47" : "#5A3A2E");
      g.fillStyle = l; poly(T, T, 1); g.fill();
      g.fillStyle = "rgba(255,230,200,.22)"; poly(T - o.R * .22, T - o.R * .25, .45); g.fill();
    });
  }
  /** l'Épice : un petit nuage de grains roux et dorés (orange-cannelle), contour plus sombre, halo doré */
  const GRAINS = (() => { const r = M.alea(4242), t = []; for (let i = 0; i < 11; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 11; t.push([Math.cos(a) * d * 1.3, Math.sin(a) * d * .8, 2 + r() * 2.2, r() < .5 ? "#D9661E" : r() < .5 ? "#B8481A" : "#F0A040"]); } return t; })();
  function spriteEpice(k, risque) {
    return toile(44, 44, k, g => { const x = 22, y = 22, R = risque ? 21 : 18;
      const l = g.createRadialGradient(x, y, 2, x, y, R); l.addColorStop(0, risque ? "rgba(255,170,60,.75)" : "rgba(255,200,90,.55)"); l.addColorStop(1, "rgba(255,190,80,0)");
      g.fillStyle = l; g.beginPath(); g.arc(x, y, R, 0, 6.283); g.fill();
      g.fillStyle = "#6B2A10"; g.beginPath(); for (const q of GRAINS) { g.moveTo(x + q[0] + q[2] + 1, y + q[1]); g.arc(x + q[0], y + q[1], q[2] + 1, 0, 6.283); } g.fill();
      for (const q of GRAINS) { g.fillStyle = q[3]; g.beginPath(); g.arc(x + q[0], y + q[1], q[2], 0, 6.283); g.fill(); } });
  }
  /** le ver géant qui surgit au loin à mi-course : une silhouette dans la brume, dessinée une seule fois */
  function spriteGeant(k) {
    return toile(300, 190, k, g => {
      const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, a = Math.PI * (1.05 - 1.1 * u); pts.push([150 + Math.cos(a) * 120, 178 - Math.sin(a) * 150, 30 * (1 - .45 * u) + 6]); }
      g.fillStyle = "rgba(120,70,60,.55)"; for (let i = pts.length - 1; i >= 0; i--) { const [x, y, r] = pts[i]; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
      g.strokeStyle = "rgba(70,35,35,.35)"; g.lineWidth = 3; for (let i = 2; i < pts.length; i += 3) { const [x, y, r] = pts[i]; g.beginPath(); g.arc(x, y, r * .92, Math.PI * .9, Math.PI * 1.9); g.stroke(); }
      const [hx, hy, hr] = pts[pts.length - 1]; g.fillStyle = "rgba(45,18,20,.8)"; g.beginPath(); g.arc(hx, hy + 6, hr * .85, 0, 6.283); g.fill();
      g.fillStyle = "rgba(255,235,205,.7)"; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.moveTo(hx + Math.cos(a) * hr * .85, hy + 6 + Math.sin(a) * hr * .85); g.lineTo(hx + Math.cos(a + .2) * hr * .5, hy + 6 + Math.sin(a + .2) * hr * .5); g.lineTo(hx + Math.cos(a + .35) * hr * .85, hy + 6 + Math.sin(a + .35) * hr * .85); g.fill(); }
      for (let i = 0; i < 26; i++) { const x = 20 + i * 10.5, y = 180 - (i % 3) * 4; g.fillStyle = "rgba(240,205,150," + (.25 + (i % 4) * .08) + ")"; g.beginPath(); g.arc(x, y, 9 + (i % 5) * 2, 0, 6.283); g.fill(); }   // le sable qui gicle
    });
  }

  /* ---------- le jeu ---------- */
  let JEU = null;
  function ouvrirVer() {
    if (JEU) return;
    if (!apercu() && !verTous()) return;   // un joueur, hors du mois du ver : rien ne s'ouvre, même en forçant
    const y0 = window.scrollY || 0; styleVer(); chargerFantomes(); window.__BARON_AVANT = degats(meilleurConnu());
    const o = document.createElement("div"); o.className = "ver-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Chevaucher le ver");
    o.innerHTML = '<div class="ver-hud"><span class="ver-chr">⏱️ 0,0 s</span><span class="ver-m" aria-label="Proies avalées">🍽️ 0</span><span class="ver-e" aria-label="Épice">✨ 0</span><span class="ver-c" aria-label="Chocs">🪨 0</span><button type="button" class="ver-x" aria-label="Fermer">✕</button></div>' +
      '<div class="ver-barres" aria-hidden="true"><span class="ver-prog"><i></i></span><b class="ver-drapeau">🏁</b><span class="ver-elan">élan <b><i></i></b></span></div>' +
      '<div class="ver-cadre"><canvas class="ver-cv" aria-label="Le désert vu du dessus : glisse le doigt pour guider la tête du ver"></canvas></div>' +
      '<div class="ver-carte" hidden></div><div class="ver-tourne" role="status">📱 Tourne ton téléphone en hauteur</div>';
    document.body.appendChild(o); document.body.classList.add("ver-ouvert");
    const cv = o.querySelector("canvas");
    const J = JEU = { o, cv, g: cv.getContext("2d", { alpha: false }), cadre: o.querySelector(".ver-cadre"), carte: o.querySelector(".ver-carte"), S: null, raf: 0, dernier: 0, acc: 0, t: 0,
      W0: 1, H0: 1, sc: 1, dpr: 1, k: 0, qual: 1, qn: 0, qs: 0, cx: 0, cy: 0, etat: "intro", tx: W / 2, ty: M.BAS - 40, appui: false, auto: null,
      trace: [], parts: [], np: 0, textes: [], secousse: 0, bouchee: 0, fougue: 0, combo: null, hudT: 0, G: [], runs: [], cur: null, nRun: 0, rocs: new Map(), sp: {}, envoye: false, test: false,
      son: null, cout: 0, attente: false, scrollY: y0 };
    for (let i = 0; i < 140; i++) J.parts.push({ x: 0, s: 0, vx: 0, vs: 0, v: 0, r: 1, c: "#fff" });
    try { J.reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduit"); } catch (e) { J.reduit = false; }
    J.tourneQ = (() => { try { return matchMedia("(orientation: landscape) and (pointer: coarse) and (max-height: 560px)"); } catch (e) { return { matches: false }; } })();
    J.taille = () => taille(J); addEventListener("resize", J.taille);
    J.bas = e => { if (e.target.closest("button, .ver-carte")) return; if (J.etat !== "jeu") return; e.preventDefault(); J.appui = true; try { o.setPointerCapture(e.pointerId); } catch (x) { /* */ } cible(J, e); };
    J.bouge = e => { if (J.etat === "jeu" && (J.appui || e.pointerType === "mouse")) cible(J, e); };
    J.haut = () => { J.appui = false; };
    o.addEventListener("pointerdown", J.bas); o.addEventListener("pointermove", J.bouge); addEventListener("pointerup", J.haut); addEventListener("pointercancel", J.haut);
    J.clavier = e => { if (e.key === "Escape") fermerVer(); };   // pas de flèches pour diriger (équité téléphone / ordinateur)
    document.addEventListener("keydown", J.clavier);
    J.visib = () => { if (document.visibilityState === "hidden" && J.etat === "jeu" && !J.pause) pause(J); }; document.addEventListener("visibilitychange", J.visib);
    o.querySelector(".ver-x").addEventListener("click", () => fermerVer());
    veille(J);
    intro();
  }
  /** la place du désert : un cadre fixe de 390 × 640 « unités » (la même vue pour tous : le chrono se compare), le plus grand possible sous la barre du haut */
  function taille(J) {
    const r = J.o.getBoundingClientRect(), hb = J.o.querySelector(".ver-barres").getBoundingClientRect();
    J.W0 = r.width; J.H0 = r.height; const haut = Math.max(0, hb.bottom - r.top) + 6, dispo = Math.max(200, J.H0 - haut - 10);
    J.sc = Math.min(J.W0 / W, dispo / H); const w = W * J.sc, h = H * J.sc;
    J.cx = (J.W0 - w) / 2; J.cy = haut + Math.max(0, (dispo - h) / 2);
    Object.assign(J.cadre.style, { left: J.cx + "px", top: J.cy + "px", width: w + "px", height: h + "px" });
    J.dpr = Math.min(2, window.devicePixelRatio || 1) * J.qual;
    J.cv.width = Math.max(1, Math.round(w * J.dpr)); J.cv.height = Math.max(1, Math.round(h * J.dpr));
    const k = J.sc * J.dpr; if (Math.abs(k - J.k) > .01) { J.k = k; J.sp = {}; J.rocs.clear(); }
    if (J.S && !J.raf) dessiner(J);
    if (J.attente && !J.tourneQ.matches && J.etat === "jeu" && !J.pause) { J.attente = false; lancer(J); }
  }
  /** l'appli en veille pendant le jeu : retirée de l'affichage (styleVer) et la course du Grand Prix en pause, même si elle part après l'ouverture (reprise à la fermeture) */
  function veille(J) {
    try { if (typeof basculerPauseGP === "function" && typeof enPauseGP === "function" && typeof GP_INST !== "undefined" && GP_INST && GP_INST.api.enCours() && !enPauseGP()) { basculerPauseGP(true); J.gpPause = true; } } catch (e) { /* jamais bloquant */ }
  }
  function sprite(J, cle, f) { return J.sp[cle] || (J.sp[cle] = f(J.k)); }
  function cible(J, e) {
    const r = J.cadre.getBoundingClientRect(), ux = (e.clientX - r.left) / J.sc, uy = (e.clientY - r.top) / J.sc - (e.pointerType === "mouse" ? 0 : 60);   // au doigt : la tête un peu au-dessus, pour la voir
    J.tx = clamp(Math.round(ux), 0, W); J.ty = clamp(Math.round(uy), M.HAUT, M.BAS);
  }
  function lancer(J) { if (J.raf) return; J.dernier = 0; J.gR = J.gJ = 0; J.raf = requestAnimationFrame(boucle); }
  function arreter(J) { if (J.raf) cancelAnimationFrame(J.raf); J.raf = 0; }
  function montrer(J, html) { J.carte.innerHTML = html; J.carte.hidden = false; }
  function cacher(J) { J.carte.hidden = true; J.carte.innerHTML = ""; }
  /** l'écran d'accueil : une image fixe du désert (aucune boucle ne tourne), le geste, la règle du serveur */
  function intro() {
    const J = JEU; J.etat = "intro"; J.S = M.nouvelle(); J.accueil = true; J.t = 0; J.trace = []; for (let i = 60; i >= 0; i--) J.trace.push({ x: W / 2, s: (H - M.BAS) - i * 6 - 120 });
    J.G = fantomes(); taille(J); hud(J, true); introTexte(); dessiner(J);
  }
  function introTexte() {
    const J = JEU; if (!J || J.etat !== "intro") return;
    const C = (window.MJ && MJ.courant && MJ.courant.type === "ver" && MJ.courant) || window.__VER_C || null, K = (C && C.contenu) || {}, rec = meilleurConnu();
    const moi = J.G.find(f => f.moi), amis = J.G.filter(f => !f.moi);
    montrer(J, '<div class="ver-k">🪱 ' + esc2(K.titre || "Chevaucher le ver") + "</div>" + (K.accroche ? "<p>" + esc2(K.accroche) + "</p>" : "") +
      '<ul class="ver-ul"><li>👆 <b>Glisse le doigt</b> sur le désert : la tête du ver le suit.</li>' +
      "<li>🪨 Rochers et crevasses : seule la <b>tête</b> cogne, chaque choc ajoute <b>1,5 s</b>.</li>" +
      "<li>🪱 Les éclaireurs et les moissonneuses Harkonnen : <b>avale-les</b> pour l'élan. Sans choc entre deux, c'est un <b>combo</b>.</li>" +
      "<li>✨ L'<b>Épice</b> donne de l'élan ; celle qui frôle un rocher en donne plus.</li>" +
      "<li>👹 Ton meilleur chrono du mois frappe le Baron Harkonnen : plus tu es rapide, plus tu frappes fort. Ensemble, faites-le tomber pour le trophée.</li>" +
      (moi ? "<li>👻 Le ver argenté « ton record » refait ta meilleure course (" + fmt(moi.t) + ").</li>" : "") +
      (amis.length ? "<li>👑 Le ver argenté de " + amis.map(a => esc2(a.nom)).join(", ") + ", le 1er du mois, court avec toi.</li>" : "") + "</ul>" + choixFant() +
      (K.regle && K.regle.length ? '<details class="ver-plus"><summary>La règle complète</summary><ul>' + K.regle.map(l => "<li>" + esc2(l) + "</li>").join("") + "</ul></details>" : "") +
      "<small>" + (rec ? "🏁 Ton record du mois : " + fmt(rec) : "Première course du mois") + (apercu() ? " · aperçu : rien n'est envoyé" : "") + "</small>" +
      '<button type="button" class="ver-go">🪱 Chevaucher le ver</button>');
    J.carte.querySelector(".ver-go").addEventListener("click", () => demarrer());
    J.carte.querySelectorAll("[data-fant]").forEach(b => b.addEventListener("click", ev => { ev.stopPropagation(); try { stock.set("versus.fantMode", b.dataset.fant); } catch (e) { } J.G = fantomes(); introTexte(); dessiner(J); }));
  }
  /** 👻 le choix des fantômes (comme sur les petits jeux de Noël), seulement s'il y a au moins un fantôme à montrer */
  function choixFant() {
    if (!fantomes(true).length || typeof AV_FANT_MODES === "undefined") return ""; const m = modeFant();
    return '<div class="ver-fant"><b>👻 Fantômes</b><span role="radiogroup" aria-label="Fantômes à afficher">' + AV_FANT_MODES.map(x => '<button type="button" role="radio" aria-checked="' + (x[0] === m) + '" data-fant="' + x[0] + '">' + x[1] + "</button>").join("") + "</span></div>";
  }
  function moisCourant() { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; }
  function demarrer() {
    const J = JEU; cacher(J);
    J.S = M.nouvelle(); J.accueil = false; J.etat = "jeu"; J.pause = false; J.t = 0; J.acc = 0; J.runs = []; J.cur = null; J.nRun = 0; J.envoye = false; J.test = false; J.textes = []; J.combo = null;
    J.secousse = 0; J.bouchee = 0; J.fougue = 0; J.tx = W / 2; J.ty = M.BAS - 40; J.appui = false; J.moisDepart = moisCourant(); J.G = fantomes(); J.rocs.clear(); J.geantVu = false;
    J.trace = []; for (let i = 60; i >= 0; i--) J.trace.push({ x: W / 2, s: (H - M.BAS) - i * 6 - 120 });
    for (const p of J.parts) p.v = 0;
    if (!J.son && !window.VER_SON_OFF && lire("versus.son") !== "0") J.son = sonVer(J.reduit); else if (J.son) J.son.reprise();
    hud(J, true);
    if (!apercu()) { const S = J.S;   // le départ identifié : le serveur note SON heure maintenant (une course sans départ noté ne compte pas)
      S.depart = (async () => { try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "ver", op: "debut" }, 15000) : null; return r && r.ok && r.id ? { ok: true, id: r.id } : { ok: false, message: r && r.erreur !== "reseau" && r.message || "" }; } catch (e) { return { ok: false, message: "" }; } })();
      S.depart.then(d => { if (!d.ok && JEU === J && J.S === S && J.etat === "jeu") texte(J, "⚠️ Départ pas noté : course pour du beurre", W / 2, M.teteS(S) + 160, "#FFD9B0", 15, 3); }); }
    lancer(J);
  }
  function pause(J, pourquoi) {
    J.pause = true; J.appui = false; arreter(J); if (J.son) J.son.pause(); J.o.classList.add("en-pause");   // le désert est caché pendant la pause (pas d'avance gratuite)
    montrer(J, '<div class="ver-k">⏸️ Pause</div><p>' + (pourquoi || "Shai-Hulud attend sous le sable. Le chrono est arrêté.") + '</p><p><small>Plus d\'une minute de pause en tout : la course ne comptera pas.</small></p><button type="button" class="ver-go">▶ Reprendre</button>');
    J.carte.querySelector(".ver-go").addEventListener("click", () => { cacher(J); J.o.classList.remove("en-pause"); J.pause = false; if (J.son) J.son.reprise(); lancer(J); });
  }
  /** les gestes, tels que le serveur les rejouera : [n, x, y − HAUT] (le doigt reste n pas de temps au même endroit) */
  function noter(J, tx, ty) { const y = ty - M.HAUT; if (J.cur && J.cur[0] === tx && J.cur[1] === y) J.nRun++; else { if (J.cur) J.runs.push(J.nRun, J.cur[0], J.cur[1]); J.cur = [tx, y]; J.nRun = 1; } }
  function codeGestes(J) { return M.coder(J.cur ? J.runs.concat([J.nRun, J.cur[0], J.cur[1]]) : J.runs); }

  function boucle(now) {
    const J = JEU; if (!J) return; J.raf = 0; const t0 = performance.now();
    if (!J.dernier) J.grace = 6; else if (J.grace > 0) J.grace--;   // 6 images de grâce après un départ ou une reprise (la 1re image prépare les dessins)
    const brut = J.dernier ? (now - J.dernier) / 1000 : 1 / 60, dt = Math.min(IMG_MAX, brut); J.dernier = now; J.t += dt;
    if (J.etat === "jeu") {
      if (J.tourneQ.matches) { J.attente = true; return; }   // paysage sur un téléphone : le jeu attend (rien ne tourne) ; il repart en hauteur (taille)
      if (brut > IMG_MAX && !(J.grace > 0)) { pause(J); return; }   // l'appareil a figé plus de 0,25 s : pause, désert caché (jamais de jeu au ralenti)
      const S = J.S; J.acc += dt; let n = 0;
      // le temps n'est jamais jeté : jusqu'à 0,25 s de pas fixes rattrapés par image, chacun avec le geste du moment (le serveur rejoue les mêmes pas)
      while (J.acc >= PAS && n < PAS_IMG && !S.fin) {
        let tx = J.tx, ty = J.ty; if (J.auto) { const a = J.auto(S); tx = a[0]; ty = a[1]; J.tx = tx; J.ty = ty; }
        noter(J, tx, ty); M.pas(S, tx, ty); J.acc -= PAS; n++; lireEv(J, S);
      }
      if (J.etat === "jeu" && tropLent(J, brut, n * PAS)) { pause(J, LENT_MSG); return; }
      J.qn++; J.qs += dt; if (J.qn >= 60) { if (J.qs / J.qn > 1 / 40 && J.qual > .56) { J.qual = Math.max(.55, J.qual - .15); taille(J); } J.qn = 0; J.qs = 0; }   // définition adaptative
    }
    visuel(J, dt); dessiner(J);
    J.cout = J.cout ? J.cout * .95 + (performance.now() - t0) * .05 : performance.now() - t0;
    if (J.etat === "arrivee" && J.t - J.tFin > 1.3) { ecranFin(J); return; }
    if (J.etat === "jeu" || J.etat === "arrivee") J.raf = requestAnimationFrame(boucle);
  }
  /** la garde : si le jeu avance de moins de 85 % du temps réel pendant 3 s, l'appareil est trop lent (le jeu passerait au ralenti) : pause */
  function tropLent(J, reel, jeu) { J.gR = (J.gR || 0) + reel; J.gJ = (J.gJ || 0) + jeu; if (J.gR < 3) return false; const lent = J.gJ < .85 * J.gR; J.gR = J.gJ = 0; return lent; }
  function lireEv(J, S) {
    for (const e of S.ev) {
      if (e.k === "go") texte(J, "Fonce !", W / 2, M.teteS(S) + 110, "#FFF3D6", 28, 1);
      else if (e.k === "choc") { J.combo = null; texte(J, (e.quoi === "roc" ? "🪨 Rocher" : "Crevasse") + " ! +1,5 s", e.x, e.s + 40, "#FF6B5E", 18);
        if (!J.reduit) { J.secousse = 1; for (let i = 0; i < 22; i++) part(J, e.x, e.s, (Math.random() - .5) * 260, (Math.random() - .5) * 260, 2 + Math.random() * 3, i % 2 ? "#8A5A3A" : "#F0C68A"); }
        if (J.son) J.son.choc(); vibrer([60, 40, 60]); }
      else if (e.k === "epice") { const c = P.epice[e.i]; if (e.risque) texte(J, "Épice risquée !", c.x, c.s + 30, "#FFB45C", 15);
        for (let i = 0; i < 8; i++) part(J, c.x, c.s, (Math.random() - .5) * 160, (Math.random() - .5) * 160, 2, "#FFB04A", .7); if (J.son) J.son.epice(); }
      else if (e.k === "avale") { const p = P.proies[e.i]; J.bouchee = .45; texte(J, p.type === "moissonneuse" ? "Moissonneuse avalée !" : "Éclaireur avalé !", e.x, e.s + 40, "#FFF3D6", 16);
        if (e.combo >= 2) { J.combo = { n: e.combo, v: 1.3 }; texte(J, "Combo ×" + e.combo + " !", e.x, e.s + 72, "#FFC24A", 22, 1.3); }
        const nb = J.reduit ? 6 : 24; for (let i = 0; i < nb; i++) { const a = Math.random() * 6.283, v = 60 + Math.random() * 160; part(J, e.x, e.s, Math.cos(a) * v, Math.sin(a) * v, 2 + Math.random() * 3, i % 3 ? "#F0C68A" : "#9E6B42"); }
        if (!J.reduit) J.secousse = Math.max(J.secousse, .3); if (J.son) J.son.croque(); vibrer(20); }
      else if (e.k === "fin") finir(J);
    }
    S.ev.length = 0;
  }
  function vibrer(p) { try { if (window.SONS && SONS.vibrer) SONS.vibrer(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* sans vibreur */ } }
  function part(J, x, s, vx, vs, r, c, v) { const p = J.parts[J.np]; J.np = (J.np + 1) % J.parts.length; p.x = x; p.s = s; p.vx = vx; p.vs = vs; p.r = r; p.c = c; p.v = v || 1; }
  function texte(J, t, x, s, c, taille, v) { J.textes.push({ t, x: clamp(x, 90, W - 90), s, c, taille: taille || 18, v: v || 1.2, v0: v || 1.2 }); if (J.textes.length > 8) J.textes.shift(); }
  /** tout ce qui n'est que du dessin : la trace du ver, la poussière, les secousses, le grondement */
  function visuel(J, dt) {
    const S = J.S, hs = M.teteS(S);
    J.bouchee = Math.max(0, J.bouchee - dt); J.secousse = Math.max(0, J.secousse - dt * 2.5); if (J.combo && (J.combo.v -= dt) <= 0) J.combo = null;
    const der = J.trace[J.trace.length - 1];
    if (Math.abs(S.hx - der.x) + Math.abs(hs - der.s) > 4) { J.trace.push({ x: S.hx, s: hs }); if (J.trace.length > 420) J.trace.shift(); }
    J.fougue = J.etat === "jeu" && !J.reduit ? clamp((S.elan - .8) / .2, 0, 1) * clamp((S.v - 380) / 100, 0, 1) : 0;   // élan plein : le désert gronde, l'écran tremble un peu
    if (J.son) J.son.fort(J.fougue);
    if (!J.reduit && S.v > 30 && J.etat === "jeu") for (let i = 0; i < 2; i++) { const cote = Math.random() < .5 ? -1 : 1; part(J, S.hx + cote * 12 * echelle(S.manges), hs - 6, cote * (30 + Math.random() * 60), -20 - Math.random() * 40, 1.5 + Math.random() * 2.5, Math.random() < .5 ? "#F3D29A" : "#B9824A"); }
    for (const p of J.parts) if (p.v > 0) { p.x += p.vx * dt; p.s += p.vs * dt; p.vx *= .96; p.v -= dt * 1.7; }
    for (const t of J.textes) t.v -= dt; if (J.textes.length && J.textes[0].v <= 0) J.textes = J.textes.filter(t => t.v > 0);
    if ((J.hudT -= dt) <= 0) { J.hudT = .1; hud(J); }
    if ((J.veilleT = (J.veilleT || 0) - dt) <= 0) { J.veilleT = 1; veille(J); }
  }
  const echelle = m => 1 + Math.min(.6, m * .04);              // le ver s'épaissit (la tête qui cogne, elle, ne grossit pas)
  const nSeg = m => Math.min(NSEG_MAX, NSEG0 + m * 4);          // et s'allonge
  let HUD_K = "";
  function hud(J, force) {
    const S = J.S, q = s => J.o.querySelector(s), ch = S.etat === "fin" ? S.chrono : S.nc * PAS + S.chocs * M.PENALITE, k = Math.floor(ch * 10) + "|" + S.manges + "|" + S.epice + "|" + S.chocs;
    if (k !== HUD_K || force) { HUD_K = k; q(".ver-chr").textContent = "⏱️ " + fmt(Math.floor(ch * 10) / 10); q(".ver-m").textContent = "🍽️ " + S.manges; q(".ver-e").textContent = "✨ " + S.epice; q(".ver-c").textContent = "🪨 " + S.chocs; }
    q(".ver-prog i").style.width = clamp(M.teteS(S) / L * 100, 0, 100).toFixed(1) + "%";
    q(".ver-elan i").style.width = Math.round(S.elan * 100) + "%"; J.o.classList.toggle("plein", S.elan >= .8);
  }
  function finir(J) {
    const S = J.S; J.etat = "arrivee"; J.tFin = J.t; J.appui = false; if (J.son) J.son.fort(0);
    texte(J, "🏁 " + fmt(S.chrono), W / 2, M.teteS(S) + 90, "#FFF3D6", 30, 1.4); hud(J, true);
    if (J.test) return;
    const ancien = meilleurConnu(); J.ancien = ancien; J.nouveau = !ancien || S.chrono < ancien;   // un chrono moins bon ne remplace jamais le record (même celui d'un autre téléphone)
    if (J.nouveau) { ecrire(cleRecord(), String(S.chrono)); const F = M.coderFantome(S); ecrire(cleFantome(), JSON.stringify({ t: S.chrono, f: F.f, b: F.b })); }
    envoyer(J, S, codeGestes(J));
  }
  function ecranFin(J) {
    const S = J.S, t = S.chrono, rec = J.nouveau ? t : J.ancien, moi = J.G.find(f => f.moi), bat = J.G.filter(f => !f.moi && f.t > t).map(f => f.nom);
    J.etat = "fin";
    const ecart = moi && !J.nouveau && moi.t ? "<span>👻 Ton record gagne de " + String(Math.round((t - moi.t) * 10) / 10).replace(".", ",") + " s.</span>" : "";
    montrer(J, '<div class="ver-k">' + (J.test ? "🏁 Au sietch (essai)" : J.nouveau ? (J.ancien ? "🏆 Nouveau record !" : "🏁 Ton premier chrono") : "🏁 Au sietch !") + '</div><b class="ver-t">' + fmt(t) + "</b>" + ecart +
      (J.nouveau && J.ancien ? "<span>avant : " + fmt(J.ancien) + "</span>" : "") +
      "<span>🍽️ " + S.manges + " proie" + (S.manges > 1 ? "s" : "") + (S.comboMax >= 2 ? " (combo ×" + S.comboMax + ")" : "") + " · ✨ " + S.epice + " · " + (S.chocs ? "🪨 " + S.chocs + " choc" + (S.chocs > 1 ? "s" : "") + " (+" + String(S.chocs * M.PENALITE).replace(".", ",") + " s)" : "aucun choc") + "</span>" +
      (bat.length ? "<small>🏜️ Tu passes devant " + bat.map(esc2).join(", ") + "</small>" : "") +
      '<div class="ver-baron">' + window.VER_APRES(rec, true) + "</div>" +
      '<small class="ver-env">' + (apercu() ? "Aperçu : cette course n'est envoyée nulle part." : J.envoiTxt || "⏳ Envoi de ta course…") + "</small>" +
      '<span class="ver-bts"><button type="button" class="ver-rejouer">↻ Rejouer</button><button type="button" class="ver-fermer">Fermer</button></span>');
    J.carte.classList.add("fin");
    J.carte.querySelector(".ver-rejouer").addEventListener("click", () => { J.carte.classList.remove("fin"); demarrer(); });
    J.carte.querySelector(".ver-fermer").addEventListener("click", () => fermerVer());
  }
  async function envoyer(J, S, gestes) {
    J.envoye = true;
    if (apercu()) return;   // aperçu admin : la course ne part jamais au serveur
    const dire = txt => { if (JEU === J && J.S === S) { J.envoiTxt = txt; const e = J.carte.querySelector(".ver-env"); if (e) e.textContent = txt; } else { try { if (typeof toast === "function") toast("Course précédente : " + txt); } catch (x) { /* hors appli */ } } };
    const d = S.depart ? await S.depart : null;
    if (!d || !d.ok) { dire("⚠️ " + (d && d.message ? d.message + " Elle ne compte pas." : "Le départ de cette course n'a pas été noté (pas de réseau) : elle ne compte pas. Rejoue avec du réseau.")); return; }
    let r = null;
    try { r = typeof posterAdmin === "function" ? await posterAdmin({ action: "ver", op: "coup", temps: S.chrono, gestes, depart: d.id, mois: J.moisDepart }, 20000) : null; } catch (e) { r = null; }
    if (r && r.ok) {
      if (Array.isArray(r.coups)) { SRV = r; SRV_T = Date.now(); }
      dire("✅ " + (r.message || "Course enregistrée."));   // les essais ✋ sont dans le bloc du Baron (une seule fois)
      if (JEU === J && J.S === S) { const b = J.carte.querySelector(".ver-baron"); if (b) b.innerHTML = window.VER_APRES(meilleurConnu() || S.chrono, true); }
      FANT_T = 0; poserEntreeVer(); try { if (typeof chargerMJ === "function") chargerMJ(true); } catch (x) { /* plus tard */ }
    } else dire("⚠️ " + (r && r.erreur === "reseau" ? "Pas de réseau : cette course n'est pas partie. Rejoue quand le réseau revient." : (r && r.message) || "Le serveur n'a pas reçu cette course : rejoue."));
  }
  function fermerVer() {
    const J = JEU; if (!J) { window.__VER_SANS_ENVOI = false; return; }
    if (J.etat === "jeu" && J.S && J.S.etat === "course") { try { if (typeof toast === "function") toast("🪱 Course abandonnée : seul un chrono au sietch compte"); } catch (e) { /* hors appli */ } }
    arreter(J); removeEventListener("resize", J.taille); removeEventListener("pointerup", J.haut); removeEventListener("pointercancel", J.haut);
    document.removeEventListener("keydown", J.clavier); document.removeEventListener("visibilitychange", J.visib);
    if (J.son) J.son.fin(); J.o.remove(); document.body.classList.remove("ver-ouvert"); JEU = null; J.rocs.clear(); J.sp = {};
    if (J.gpPause) { try { if (enPauseGP()) basculerPauseGP(false); } catch (e) { /* */ } }
    try { scrollTo(0, J.scrollY || 0); } catch (e) { /* */ }   // l'appli revient où on l'avait laissée
    window.__VER_SANS_ENVOI = false; poserEntreeVer();
  }

  /* ---------- le dessin d'une image (monde de 390 × 640 unités ; y écran = H − (avancée − dist)) ---------- */
  function dessiner(J) {
    const g = J.g, S = J.S, k = J.k, Y = s => H - (s - S.dist);
    let ox = 0, oy = 0;
    if (!J.reduit && J.etat === "jeu") { const q = J.fougue * 1.6 + J.secousse * 4; if (q > .05) { ox = (Math.random() - .5) * q; oy = (Math.random() - .5) * q; } }
    g.setTransform(k, 0, 0, k, ox * k, oy * k);
    const tu = sprite(J, "sable", tuileSable);
    for (let yb = H + (S.dist % TH) + 8; yb > -8; yb -= TH) g.drawImage(tu, 0, yb - TH, W, TH + 1);
    if (ox || oy) { g.fillStyle = "#DDAE6E"; g.fillRect(-8, -8, W + 16, 8); g.fillRect(-8, H, W + 16, 8); g.fillRect(-8, 0, 8, H); g.fillRect(W, 0, 8, H); }
    const hs = M.teteS(S), f = hs / L;
    // à mi-course, le ver géant surgit au loin (dessiné une fois ; sous tout le reste : il ne cache jamais un obstacle)
    if (f > .42 && f < .6 && !J.accueil) { const u = (f - .42) / .18, gs = sprite(J, "geant", spriteGeant), lev = Math.sin(Math.PI * u);
      g.globalAlpha = .9; g.drawImage(gs, W * .62 - 150 + (u - .5) * 60, 120 - 190 * lev, 300, 190); g.globalAlpha = 1;
      if (!J.geantVu && u > .2) { J.geantVu = true; texte(J, "Un ver géant, au loin !", W / 2, S.dist + H - 130, "#FFE6C0", 17, 2); } }
    // la trace : bourrelets clairs + sillon sombre, plus large quand le ver a grossi
    if (J.trace.length > 2) {
      g.lineCap = g.lineJoin = "round"; const e = echelle(S.manges);
      g.beginPath(); let premier = true;
      for (let i = 0; i < J.trace.length; i++) { const p = J.trace[i], y = Y(p.s); if (y > H + 40 && i < J.trace.length - 1 && Y(J.trace[i + 1].s) > H + 40) continue; if (premier) { g.moveTo(p.x, y); premier = false; } else g.lineTo(p.x, y); }
      g.strokeStyle = "rgba(255,236,200,.42)"; g.lineWidth = 34 * e; g.stroke();
      g.strokeStyle = "rgba(125,78,40,.28)"; g.lineWidth = 18 * e; g.stroke();
    }
    const bas = S.dist - 40, haut = S.dist + H + 40;
    for (const c of P.crev) { if (c.s < bas) continue; if (c.s > haut) break; crevasse(g, c, Y(c.s)); }
    const ya = Y(L); if (ya > -80 && ya < H + 80) arrivee(g, ya);
    for (let i = 0; i < P.epice.length; i++) { const c = P.epice[i]; if (c.s < bas) continue; if (c.s > haut) break; if (S.ep[i]) continue;
      const y = Y(c.s), sp = sprite(J, c.risque ? "epiceR" : "epice", kk => spriteEpice(kk, c.risque)), pu = 1 + Math.sin(J.t * 4 + c.ph) * .08, z = 44 * pu;
      g.drawImage(sp, c.x - z / 2, y - z / 2, z, z);
      if (!J.reduit) { const a = Math.max(0, Math.sin(J.t * 6 + c.ph * 3)); if (a > .3) { const q = GRAINS[(Math.floor(J.t * 2 + c.ph) % GRAINS.length + GRAINS.length) % GRAINS.length], sx = c.x + q[0], sy = y + q[1] - 1, zz = 1.5 + 2.5 * a;
        g.fillStyle = "rgba(255,246,200," + a.toFixed(2) + ")"; g.beginPath(); g.moveTo(sx, sy - zz); g.lineTo(sx + .8, sy - .8); g.lineTo(sx + zz, sy); g.lineTo(sx + .8, sy + .8); g.lineTo(sx, sy + zz); g.lineTo(sx - .8, sy + .8); g.lineTo(sx - zz, sy); g.lineTo(sx - .8, sy - .8); g.closePath(); g.fill(); } } }
    for (let i = 0; i < P.rocs.length; i++) { const o = P.rocs[i]; if (o.s < bas) { if (J.rocs.has(i)) { J.rocs.delete(i); J.rocs.delete(i + "t"); } continue; } if (o.s > haut) break;   // les rochers passés sont oubliés (pas de fuite)
      const cle = S.rt[i] ? i + "t" : i; let sp = J.rocs.get(cle); if (!sp) { sp = spriteRocher(o, k, !!S.rt[i]); J.rocs.set(cle, sp); }
      const T = o.R * 1.25 + 12; g.drawImage(sp, o.x - T, Y(o.s) - T, 2 * T, 2 * T); }
    for (let i = 0; i < P.proies.length; i++) { const p = P.proies[i]; if (p.s < bas) continue; if (p.s > haut) break; if (S.pm[i]) continue; proie(g, J, p, M.proieX(p, S.dist), Y(p.s), S.dist); }
    { const e = echelle(S.manges), r = R_TETE * e * 1.15; J.etiquettes = [{ x0: S.hx - r, x1: S.hx + r, y0: Y(hs) - r, y1: Y(hs) + r, tete: true }]; }   // la tête du joueur : jamais d'étiquette dessus
    if (!J.accueil) for (const F of J.G) dessinerFantome(g, J, F, Y);
    ver(g, J, hs, Y);
    for (const p of J.parts) { if (p.v <= 0) continue; g.globalAlpha = clamp(p.v, 0, 1); g.fillStyle = p.c; g.fillRect(p.x - p.r, Y(p.s) - p.r, p.r * 2, p.r * 2); }
    g.globalAlpha = 1;
    horizon(g, J);
    g.textAlign = "center"; g.textBaseline = "middle";
    for (const t of J.textes) { g.globalAlpha = clamp(t.v * 1.5, 0, 1); g.font = "800 " + t.taille + "px Nunito, system-ui, sans-serif"; const y = Y(t.s) - (t.v0 - t.v) * 30;
      g.lineWidth = 4; g.strokeStyle = "rgba(40,25,30,.75)"; g.strokeText(t.t, t.x, y); g.fillStyle = t.c; g.fillText(t.t, t.x, y); }
    g.globalAlpha = 1;
    if (S.etat === "depart" && !J.accueil) { const n = 3 - Math.floor(S.n * PAS / .8); if (n > 0) { g.font = "900 64px Nunito, system-ui, sans-serif"; g.lineWidth = 6; g.strokeStyle = "rgba(40,25,30,.7)"; g.strokeText(n, W / 2, H * .38); g.fillStyle = "#FFF3D6"; g.fillText(n, W / 2, H * .38);
      g.font = "800 16px Nunito, system-ui, sans-serif"; g.lineWidth = 4; g.strokeText("Glisse le doigt pour guider le ver", W / 2, H * .38 + 52); g.fillText("Glisse le doigt pour guider le ver", W / 2, H * .38 + 52); } }
  }
  /** l'horizon au crépuscule : la brume rose et deux lignes de dunes lointaines (seulement en haut, translucides : on voit toujours à travers) */
  function horizon(g, J) {
    if (!J.hz) { J.hz = g.createLinearGradient(0, 0, 0, 110); J.hz.addColorStop(0, "rgba(214,120,90,.55)"); J.hz.addColorStop(1, "rgba(214,120,90,0)"); }
    g.fillStyle = J.hz; g.fillRect(-8, -8, W + 16, 118);
    const px = (J.S.hx - W / 2) * -.08, d = J.S.dist * .02;
    for (const [y, a, col] of [[22, 30, "rgba(150,80,70,.28)"], [34, 22, "rgba(190,110,80,.22)"]]) {
      g.fillStyle = col; g.beginPath(); g.moveTo(-8, -8);
      for (let x = -8; x <= W + 8; x += 13) g.lineTo(x, y + Math.sin((x + px * (a / 20)) / a + d * (a / 30)) * 8 + Math.sin((x + px) / (a * 2.7)) * 6);
      g.lineTo(W + 8, -8); g.fill();
    }
  }
  function crevasse(g, c, y) {
    const r = M.alea(c.gr + 1);
    g.fillStyle = "rgba(255,235,200,.4)"; g.fillRect(c.x0, y - c.h / 2 - 4, c.x1 - c.x0, 4);
    g.fillStyle = "#3A2220"; g.beginPath(); g.moveTo(c.x0, y - c.h / 2);
    for (let x = c.x0; x <= c.x1; x += 14) g.lineTo(x, y - c.h / 2 + r() * 6);
    g.lineTo(c.x1, y); g.lineTo(c.x1, y + c.h / 2);
    for (let x = c.x1; x >= c.x0; x -= 14) g.lineTo(x, y + c.h / 2 - r() * 6);
    g.closePath(); g.fill();
    g.fillStyle = "#120A0C"; g.fillRect(c.x0, y - 3, c.x1 - c.x0, 6);
  }
  /** les proies Harkonnen vues du dessus : l'éclaireur (petit, rapide) et la moissonneuse (grosse, lente, qui crache sa fumée) */
  function proie(g, J, p, x, y, dist) {
    const dir = M.proieX(p, dist + 2) >= x ? 1 : -1;   // elle regarde là où elle roule
    g.save(); g.translate(x, y); g.scale(dir, 1);
    if (p.type === "moissonneuse") {
      g.fillStyle = "rgba(90,55,30,.3)"; g.fillRect(-22, -12, 50, 32);
      g.fillStyle = "#3B3A40"; g.fillRect(-26, -17, 52, 7); g.fillRect(-26, 10, 52, 7);
      g.fillStyle = "#6C6A73"; g.fillRect(-22, -11, 44, 22);
      g.fillStyle = "#8E1B1B"; g.fillRect(-22, -3, 44, 6);
      g.fillStyle = "#2A292E"; g.fillRect(12, -8, 9, 16);
      const b = Math.sin(J.t * 6 + p.ph); g.fillStyle = "rgba(255,150,60,.35)"; g.beginPath(); g.arc(-30 - b * 3, 0, 8 + b * 2, 0, 6.283); g.arc(-40, 3, 6, 0, 6.283); g.fill();
    } else {
      g.fillStyle = "rgba(90,55,30,.3)"; g.fillRect(-10, -5, 24, 14);
      g.fillStyle = "#4A4950"; g.beginPath(); g.moveTo(14, 0); g.lineTo(-10, -8); g.lineTo(-10, 8); g.closePath(); g.fill();
      g.fillStyle = "#B3261E"; g.fillRect(-6, -2, 12, 4);
      g.fillStyle = "rgba(240,200,140,.6)"; g.beginPath(); g.arc(-15, -4, 4, 0, 6.283); g.arc(-17, 4, 4, 0, 6.283); g.fill();
    }
    g.restore();
  }
  function arrivee(g, y) {
    for (let x = 0; x < W; x += 20) { g.fillStyle = (x / 20) % 2 ? "#3A2626" : "#FFF3D6"; g.fillRect(x, y - 3, 20, 6); }
    for (const x of [18, W - 18]) { g.fillStyle = "rgba(110,65,35,.3)"; g.fillRect(x - 12, y - 6, 30, 30); g.fillStyle = "#8C6A58"; g.fillRect(x - 15, y - 15, 30, 30); g.fillStyle = "#B89482"; g.fillRect(x - 15, y - 15, 30, 8); }
    g.font = "800 14px Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.fillStyle = "#3A2626"; g.fillText("LE SIETCH", W / 2, y - 14);
  }
  /** pose des anneaux tous les PAS_SEG le long d'un chemin (du plus récent au plus ancien) */
  function anneaux(chemin, x0, s0, n) {
    const pts = [{ x: x0, s: s0 }]; let i = chemin.length - 1, prev = pts[0], reste = 0;
    while (pts.length < n && i >= 0) {
      const p = chemin[i], d = Math.hypot(p.x - prev.x, p.s - prev.s);
      if (d > 0 && reste + d >= PAS_SEG) { const t = (PAS_SEG - reste) / d; prev = { x: prev.x + (p.x - prev.x) * t, s: prev.s + (p.s - prev.s) * t }; pts.push(prev); reste = 0; }
      else { reste += d; prev = p; i--; }
    }
    return pts;
  }
  /** le ver : des anneaux le long de la trace ; il s'allonge et s'épaissit à chaque proie ; la gueule s'ouvre pour mordre */
  function ver(g, J, hs, Y) {
    const S = J.S, n = nSeg(S.manges), e = echelle(S.manges), pts = anneaux(J.trace, S.hx, hs, n), N = pts.length, pos = new Array(N);
    for (let j = 0; j < N; j++) { const p = pts[j], q = pts[Math.min(j + 1, N - 1)], a = pts[Math.max(j - 1, 0)], dx = a.x - q.x, ds = a.s - q.s, nn = Math.hypot(dx, ds) || 1, o = Math.sin(J.t * 7 - j * .55) * 3.5 * Math.min(1, j / 4);
      pos[j] = { x: p.x + (ds / nn) * o, y: Y(p.s) + (dx / nn) * o, r: R_TETE * e * (1 - .55 * Math.pow(j / n, 1.3)) * (j === 0 ? 1.12 : 1) }; }
    const cli = S.inv > 0 && Math.floor(J.t * 12) % 2 === 0;
    g.fillStyle = "rgba(100,60,30,.25)"; g.beginPath(); for (const p of pos) { if (p.y > H + 40) continue; g.moveTo(p.x + 5 + p.r, p.y + 6); g.arc(p.x + 5, p.y + 6, p.r, 0, 6.283); } g.fill();
    g.globalAlpha = cli ? .45 : 1;
    for (let j = N - 1; j >= 0; j--) { const p = pos[j]; if (p.y > H + 40) continue;
      g.fillStyle = j % 2 ? "#8F5A40" : "#A86E4E"; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill();
      g.fillStyle = "rgba(255,215,175,.28)"; g.beginPath(); g.arc(p.x - p.r * .25, p.y - p.r * .3, p.r * .55, 0, 6.283); g.fill(); }
    const b = J.bouchee > 0 ? Math.sin((1 - J.bouchee / .45) * Math.PI) : 0;
    tete(g, J, pos[0], 6 + 4 * S.elan + 9 * b, Math.min(e, 1.3), b);
    g.globalAlpha = 1;
  }
  function tete(g, J, h, gueule, k, b) {
    const S = J.S, ang = Math.atan2(-(S.v || 1), S.vx * .8);
    g.save(); g.translate(h.x, h.y); g.rotate(ang + Math.PI / 2); g.scale(k, k);
    g.fillStyle = "#6E3E2E"; g.beginPath(); g.arc(0, -4, gueule + 3, 0, 6.283); g.fill();
    g.fillStyle = "#2A1214"; g.beginPath(); g.arc(0, -4, gueule, 0, 6.283); g.fill();
    g.fillStyle = "#F7E6CC"; const nd = 9 + Math.round(b * 4);
    for (let i = 0; i < nd; i++) { const a = i / nd * 6.283 + J.t; g.beginPath(); g.moveTo(Math.cos(a) * gueule, -4 + Math.sin(a) * gueule); g.lineTo(Math.cos(a + .2) * (gueule - 3 - b * 2), -4 + Math.sin(a + .2) * (gueule - 3 - b * 2)); g.lineTo(Math.cos(a + .35) * gueule, -4 + Math.sin(a + .35) * gueule); g.fill(); }
    g.restore();
  }
  /** un fantôme : un ver argenté qui refait une course (un point toutes les 0,2 s) ; il grossit à chacune de ses bouchées ; son prénom au-dessus */
  function dessinerFantome(g, J, F, Y) {
    const p = F.p, nb = p.length / 2, u = J.S.etat === "depart" ? 0 : J.S.nc * PAS / ECH_T, i = Math.min(nb - 1, Math.floor(u)), fr = Math.min(1, u - i), j = Math.min(nb - 1, i + 1);
    const x = p[2 * i] + (p[2 * j] - p[2 * i]) * fr, s = p[2 * i + 1] + (p[2 * j + 1] - p[2 * i + 1]) * fr, y = Y(s);
    if (y < -60 || y > H + 300) return;
    let m = 0; while (m < F.b.length && F.b[m] <= u) m++;   // ses bouchées jusqu'ici : il grossit aussi
    const e = echelle(m), lg = Math.min(NSEG_MAX, NSEG0 + m * 4) * PAS_SEG * .8;
    g.beginPath(); g.moveTo(x, y); let acc = 0, px = x, ps = s;
    for (let k = i; k >= 0 && acc < lg; k--) { const qx = p[2 * k], qs = p[2 * k + 1]; acc += Math.abs(qx - px) + Math.abs(qs - ps); px = qx; ps = qs; g.lineTo(qx, Y(qs)); }
    g.lineCap = g.lineJoin = "round"; g.globalAlpha = .4;
    g.strokeStyle = "#9FB0C8"; g.lineWidth = R_TETE * 1.6 * e + 3; g.stroke();
    g.strokeStyle = "#E8EEF8"; g.lineWidth = R_TETE * 1.6 * e; g.stroke();
    g.beginPath(); g.arc(x, y, R_TETE * e, 0, 6.283); g.fillStyle = "#F4F7FC"; g.fill(); g.lineWidth = 1.5; g.strokeStyle = "#9FB0C8"; g.stroke();
    g.globalAlpha = .9; g.font = "800 12px Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    const lw = g.measureText(F.lab).width + 6; let ly = y - R_TETE * e - 12;
    const touche = q => J.etiquettes.some(o => x - lw / 2 < o.x1 && x + lw / 2 > o.x0 && ly - 8 < o.y1 && ly + 8 > o.y0);
    for (let k = 0; k < 12 && touche(); k++) ly -= 17;   // elle touche une autre étiquette ou la tête : on la monte d'un cran
    J.etiquettes.push({ x0: x - lw / 2, x1: x + lw / 2, y0: ly - 8, y1: ly + 8, lab: F.lab });
    g.lineWidth = 3; g.strokeStyle = "rgba(40,30,45,.7)"; g.strokeText(F.lab, x, ly); g.fillStyle = "#FFFFFF"; g.fillText(F.lab, x, ly);
    g.globalAlpha = 1;
  }

  function styleVer() {
    if (document.getElementById("ver-style")) return;
    const s = document.createElement("style"); s.id = "ver-style";
    s.textContent = ".ver-ov{position:fixed;inset:0;z-index:9000;background:radial-gradient(ellipse at 50% 30%,#3A2530,#1E1424 70%);touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;color:#FBEFE0;font:500 15px/1.4 Nunito,system-ui,sans-serif}" +
      "body.ver-ouvert>*:not(.ver-ov){display:none!important}" +   // l'appli en veille pendant la course : retirée de l'affichage (cachée seulement, elle coûtait encore ~20 images/s sur un téléphone moyen)
      
      ".ver-hud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:10px;right:10px;display:flex;align-items:center;gap:5px;pointer-events:none;font:800 13.5px/1 Nunito,system-ui,sans-serif;z-index:3}" +
      ".ver-hud span{background:rgba(30,20,36,.78);border:1px solid rgba(255,255,255,.14);padding:7px 8px;border-radius:999px;font-variant-numeric:tabular-nums;white-space:nowrap}.ver-hud .ver-chr{min-width:5.6em;text-align:center}" +
      ".ver-x{pointer-events:auto;margin-left:auto;flex:none;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(20,12,20,.6);color:#fff;font-size:16px;cursor:pointer}" +
      ".ver-barres{position:absolute;top:calc(env(safe-area-inset-top,0px) + 54px);left:12px;right:12px;display:flex;align-items:center;gap:10px;pointer-events:none;z-index:3;font:800 12px/1 Nunito,system-ui,sans-serif}" +
      ".ver-prog{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.16);overflow:hidden}.ver-prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#FFB45A,#FFE6A6)}.ver-drapeau{font-size:14px;margin-left:-6px}" +
      ".ver-ov.en-pause .ver-cadre::after{content:\"\";position:absolute;inset:0;background:#1E1424}" +
      ".ver-elan{display:flex;align-items:center;gap:6px;background:rgba(30,20,36,.78);padding:5px 9px;border-radius:999px}.ver-elan b{display:block;width:74px;height:8px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden}" +
      ".ver-elan b i{display:block;height:100%;width:0;background:linear-gradient(90deg,#B8481A,#E07A2A 60%,#FFC86A)}.ver-ov.plein .ver-elan{box-shadow:0 0 0 2px #FFC86A}" +
      ".ver-cadre{position:absolute;border-radius:16px;overflow:hidden;box-shadow:0 6px 30px rgba(0,0,0,.45);background:#D9A866}.ver-cv{display:block;width:100%;height:100%}" +
      ".ver-carte{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:5;width:min(calc(100% - 28px),380px);max-height:calc(100% - 24px);overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;" +
      "display:flex;flex-direction:column;align-items:center;gap:9px;text-align:center;background:rgba(30,18,28,.9);border:1px solid rgba(255,210,150,.35);border-radius:18px;padding:16px 15px;backdrop-filter:blur(6px);touch-action:auto}" +
      ".ver-carte[hidden]{display:none}.ver-carte p{margin:0}.ver-carte small{color:#D9C2B6;font-size:12.5px}.ver-k{font:900 21px/1.15 Nunito,system-ui,sans-serif;color:#F4C15D}" +
      ".ver-ul{margin:0;padding:0;list-style:none;display:grid;gap:6px;text-align:left;font-size:14px}.ver-plus{align-self:stretch;text-align:left;font-size:13px}.ver-plus summary{cursor:pointer;font-weight:800}.ver-plus ul{margin:6px 0 0;padding-left:18px;display:grid;gap:4px}" +
      ".ver-fant{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:13px}.ver-fant span{display:flex;flex-wrap:wrap;justify-content:center;gap:5px}.ver-fant button{font:700 12.5px system-ui,sans-serif;min-height:32px;padding:4px 10px;border-radius:999px;cursor:pointer;background:rgba(255,255,255,.08);color:#F2EEE4;border:1px solid rgba(255,255,255,.28)}.ver-fant button[aria-checked=true]{background:#F7CF55;color:#2A1E00;border-color:#F7CF55}" +
      ".ver-go,.ver-bts button{font:800 16px/1 Nunito,system-ui,sans-serif;color:#1E1424;background:#F4C15D;border:0;border-radius:14px;padding:13px 20px;cursor:pointer}" +
      ".ver-go:focus-visible,.ver-bts button:focus-visible,.ver-x:focus-visible{outline:3px solid #FBEFE0;outline-offset:3px}" +
      ".ver-t{font:900 44px/1 Nunito,system-ui,sans-serif;font-variant-numeric:tabular-nums}.ver-bts{display:flex;gap:10px;margin-top:2px}.ver-bts .ver-fermer{background:rgba(255,255,255,.1);color:#FBEFE0;border:1px solid rgba(255,230,170,.5)}" +
      ".ver-baron{width:100%}.ver-env{display:block}" +
      ".ver-tourne{position:absolute;inset:0;z-index:9;display:none;align-items:center;justify-content:center;padding:24px;text-align:center;background:rgba(10,7,5,.88);font:800 20px/1.3 Nunito,system-ui,sans-serif}" +
      "@media (orientation:landscape) and (pointer:coarse) and (max-height:560px){.ver-tourne{display:flex}}" +
      "@media (max-width:374px){.ver-hud{gap:3px;font-size:12px}.ver-hud span{padding:6px 6px}}" +
      ".vb-proto{opacity:.7!important;font-size:11px!important}.vb-proto b{opacity:1;color:#FFC67E}.vb{display:flex;gap:10px;align-items:center;text-align:left;width:100%}.vb-img{flex:none;width:54px;height:54px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.4));animation:vb-flotte 3s ease-in-out infinite}.vb-img svg{width:100%;height:100%}" +
      "@keyframes vb-flotte{50%{transform:translateY(-3px)}}@media (prefers-reduced-motion:reduce){.vb-img{animation:none}}" +
      ".vb-c{display:flex;flex-direction:column;gap:4px;flex:1;min-width:0}.vb-c b{font:800 14px system-ui,sans-serif}.vb-c small{font:500 12px system-ui,sans-serif;opacity:.85}.vb-coup{font:700 13px system-ui,sans-serif;font-style:normal;color:#FFC67E}" +
      ".vb-bar{display:block;height:9px;border-radius:9px;background:rgba(0,0,0,.35);overflow:hidden;border:1px solid rgba(255,255,255,.15)}.vb-bar i{display:block;height:100%;background:linear-gradient(90deg,#8B1A1A,#E0402F);border-radius:9px;transition:width .8s}" +
      ".vb-entree{all:unset;box-sizing:border-box;display:block;width:100%;margin-top:8px;padding:10px 12px;border-radius:14px;cursor:pointer;background:linear-gradient(100deg,#15131A,#3A1E24);color:#F4E6E0;box-shadow:0 2px 10px rgba(0,0,0,.18)}.vb-entree:focus-visible{outline:2px solid var(--accent,#4C9AFF);outline-offset:2px}" +
      ".vb-ov{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(10,8,14,.72);padding:16px}.vb-fiche{width:min(100%,400px);background:#1E1820;color:#F4E6E0;border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px}" +
      ".vb-coups{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}.vb-coups .vb-ess{display:block;font:500 11px system-ui,sans-serif;opacity:.7}.vb-coups li{display:grid;grid-template-columns:1fr auto 56px;gap:8px;font:600 14px system-ui,sans-serif;padding:6px 8px;border-radius:8px;background:rgba(255,255,255,.05)}.vb-coups li.moi{background:rgba(232,137,62,.22)}.vb-coups b{text-align:right;color:#FF8A70}" +
      ".vb-note{margin:0;font:500 12px system-ui,sans-serif;opacity:.7}.vb-f{align-self:center;min-width:120px;padding:10px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;font:700 15px system-ui,sans-serif}" +
      ".ver-bloc{margin:0 0 12px}.ver-entree{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;padding:11px 14px;border-radius:14px;cursor:pointer;background:linear-gradient(100deg,#3A1F2E,#7A3F2E 60%,#C9733E);color:#FFF1DC;font:700 14px/1.25 system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.18)}" +
      ".ver-entree small{display:block;font-weight:500;opacity:.85;font-size:12px}.ver-entree .ver-ico{font-size:24px}.ver-entree:focus-visible{outline:2px solid var(--accent,#4C9AFF);outline-offset:2px}";
    document.head.appendChild(s);
  }

  /* ---------- le boss d'équipe : le Baron Harkonnen (600 points de vie) ; chacun frappe avec son meilleur chrono du mois (serveur : Ver.js) ---------- */
  const BARON_PV = 600, FAUX_COUPS = [["Pilote A", 77.0], ["Pilote B", 80.4], ["Pilote C", 79.1], ["Pilote D", null]];
  let SRV = null, SRV_T = 0;
  async function chargerBaron(force) {
    if (apercu() || (!force && Date.now() - SRV_T < 60000)) return; SRV_T = Date.now();
    try { const r = typeof posterAdmin === "function" ? await (typeof depuisDemarrage === "function" ? depuisDemarrage : (n, f) => f())("ver", () => posterAdmin({ action: "ver", op: "etat" }, 15000)) : null; if (r && r.ok && Array.isArray(r.coups)) { SRV = r; poserEntreeVer(); } } catch (e) { /* plus tard */ }
  }
  function etatBaron() {
    const moi = meilleurConnu();
    if (apercu()) {   // aperçu admin : les coups des autres sont inventés (c'est écrit), le mien est celui de l'aperçu
      const coups = FAUX_COUPS.map(([n, t]) => ({ n, t, d: degats(t) })).concat([{ n: "Toi", t: moi || null, d: degats(moi), moi: true }]), total = coups.reduce((a, c) => a + c.d, 0);
      return { coups, total, pvMax: BARON_PV, pv: Math.max(0, BARON_PV - total), battu: total >= BARON_PV, faux: true, mois: 202701 }; }
    if (SRV) { const nm = moiNom(), mm = SRV.mois === moisCourant() ? moi : 0, coups = SRV.coups.map(c => { const mien = c.nom === nm, local = mien && mm && (!c.t || mm < c.t), t = local ? mm : c.t;
        return { n: c.nom, t: t || null, d: !local && typeof c.d === "number" ? c.d : degats(t || 0), moi: mien, e: Math.floor(+c.essais) || 0 }; });   // ✋ essais du mois (serveur)
      const total = coups.reduce((a, c) => a + c.d, 0), pvMax = SRV.pvMax || BARON_PV; return { coups, total, pvMax, pv: Math.max(0, pvMax - total), battu: total >= pvMax, direct: true, mois: SRV.mois }; }
    const nm = moiNom(), noms = (typeof D !== "undefined" && D && D.personnes || []).map(p => p.nom), coups = noms.map(n => ({ n, t: n === nm && moi ? moi : null, d: n === nm ? degats(moi) : 0, moi: n === nm }));   // en attendant le serveur : les vrais pilotes, jamais de coups inventés
    const total = coups.reduce((a, c) => a + c.d, 0); return { coups, total, pvMax: BARON_PV, pv: Math.max(0, BARON_PV - total), battu: false, charge: true, mois: moisCourant() };
  }
  /** le trophée du monde (envoyé par le serveur avec le mini-jeu du mois ; rien d'écrit en dur ici) */
  function trophee() { try { const C = window.__VER_C || (MJ && MJ.courant), t = C && C.recompense && C.recompense.trophee; if (t && t.nom) return "Trophée " + (t.ico || "🏆") + " « " + t.nom + " »"; } catch (e) { /* */ } return "Le trophée du monde"; }
  const MOIS_L = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const finMois = k => { const a = Math.floor(k / 100), m = k % 100; return new Date(a, m, 0).getDate() + " " + MOIS_L[m - 1]; };
  const SVG_BARON = '<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="vb-g" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#5B5560"/><stop offset="1" stop-color="#15131A"/></radialGradient>' +
    '<radialGradient id="vb-s" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#7A6CFF" stop-opacity=".55"/><stop offset="1" stop-color="#7A6CFF" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse cx="60" cy="108" rx="30" ry="9" fill="url(#vb-s)"/>' +
    '<path d="M24 76 Q20 42 60 40 Q100 42 96 76 Q94 100 60 101 Q26 100 24 76Z" fill="url(#vb-g)" stroke="#8B1A1A" stroke-width="2.5"/><path d="M34 62 Q60 54 86 62" stroke="#8B1A1A" stroke-width="3" fill="none"/>' +
    '<circle cx="60" cy="27" r="17" fill="#D9C9BE"/><path d="M50 22 l7 3 M70 22 l-7 3" stroke="#3A2626" stroke-width="2.4" stroke-linecap="round"/><circle cx="54" cy="28" r="2" fill="#C0281C"/><circle cx="66" cy="28" r="2" fill="#C0281C"/>' +
    '<path d="M53 37 Q60 34 67 37" stroke="#5A3030" stroke-width="2" fill="none"/></svg>';
  function htmlBaron(e, coupMoi, voir) {
    const part = clamp(e.pv / (e.pvMax || BARON_PV), 0, 1);
    return '<div class="vb">' + '<span class="vb-img">' + SVG_BARON + "</span><span class=\"vb-c\"><b>" + (e.battu ? "👹 Le Baron est vaincu !" : "👹 Le Baron Harkonnen") + "</b>" +
      '<span class="vb-bar" role="progressbar" aria-label="Vie du Baron" aria-valuemin="0" aria-valuemax="' + (e.pvMax || BARON_PV) + '" aria-valuenow="' + e.pv + '"><i style="width:' + (part * 100).toFixed(1) + '%"></i></span>' +
      "<small>" + (e.battu ? trophee() + " pour tout le groupe 🏆" : e.pv + " / " + (e.pvMax || BARON_PV) + " points de vie · ensemble, faites-le tomber d'ici le " + (e.mois ? finMois(e.mois) : "31 janvier")) + "</small>" +
      '<small class="vb-proto">' + (e.direct ? "En direct · le meilleur chrono du mois de chacun" : e.charge ? "Chargement des coups du groupe…" : "Aperçu : coups des autres inventés") + (voir ? " · <b>› Voir les coups</b>" : "") + "</small>" + (coupMoi || "") + "</span></div>";
  }
  /** ✋ « 23 essais » (texteEssais : js/9-minijeux.js) */
  const essais = n => typeof texteEssais === "function" ? texteEssais(n) : (n > 0 ? n + " essai" + (n > 1 ? "s" : "") : "");
  function htmlCoups(e) { const avecE = e.direct && e.coups.some(c => c.e > 0);
    return '<ul class="vb-coups">' + e.coups.slice().sort((a, b) => b.d - a.d).map(c => "<li" + (c.moi ? ' class="moi"' : "") + "><span>" + esc2(c.n) + (e.direct && c.e > 0 ? '<small class="vb-ess">' + essais(c.e) + "</small>" : "") + "</span><span>" + (c.t ? fmt(c.t) : "pas encore couru") + "</span><b>" + (c.d ? "−" + c.d : "—") + "</b></li>").join("") + "</ul><p class=\"vb-note\">" + (e.direct ? "Chacun frappe avec son meilleur chrono du mois (pas la somme de ses courses)." : "Aperçu : les coups des autres pilotes sont inventés. Chacun frappe avec son meilleur chrono du mois.") + "</p>" +
    (avecE ? '<p class="vb-note">✋ ' + (typeof AIDE_ESSAIS === "string" ? AIDE_ESSAIS : "essais = parties jouées ce mois-ci") + "</p>" : ""); }
  /** le Baron sur l'écran de fin (n'envoie jamais rien : l'envoi passe par « envoyer », avec les gestes) */
  window.VER_APRES = function (t) {
    const avant = window.__BARON_AVANT || 0, e = etatBaron(), mien = e.coups.find(c => c.moi), coup = mien && mien.d ? mien.d : degats(meilleurConnu() || t || 0), gagne = coup - avant;   // les dégâts du serveur quand il les donne
    return htmlBaron(e, '<em class="vb-coup">⚔️ Ton coup : ' + coup + " dégâts" + (gagne > 0 && avant > 0 ? " (+" + gagne + ", record battu)" : "") + "<br><small>ton meilleur chrono du mois, pas la somme des courses" +
      (!apercu() && SRV && SRV.mois === moisCourant() && SRV.mesEssais > 0 ? " · ✋ " + essais(SRV.mesEssais) + " ce mois-ci" : "") + "</small></em>");
  };
  function ouvrirCoups() { styleVer(); chargerBaron(true); const e = etatBaron(), o = document.createElement("div"); o.className = "vb-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Le Baron Harkonnen");
    o.innerHTML = '<div class="vb-fiche">' + htmlBaron(e) + htmlCoups(e) + '<button type="button" class="vb-f">Fermer</button></div>'; document.body.appendChild(o);
    o.addEventListener("click", ev => { if (ev.target === o || ev.target.closest(".vb-f")) o.remove(); }); }

  /* ---------- l'entrée du Podium (le mois du ver, pour tous) : « Chevaucher le ver » et la vie du Baron ---------- */
  function poserEntreeVer() {
    try {
      const v = document.querySelector("#v-trophees"); if (!v) return; let el = v.querySelector(":scope > .ver-bloc");
      if (!verTous()) { if (el) el.remove(); return; }   // jamais avant le 1/1/2027 (l'admin voit l'aperçu dans les mini-jeux)
      styleVer(); chargerBaron(); chargerFantomes();
      if (!el) { el = document.createElement("div"); el.className = "ver-bloc";
        el.addEventListener("click", ev => { if (ev.target.closest(".ver-entree")) { window.__VER_SANS_ENVOI = false; ouvrirVer(); } else if (ev.target.closest(".vb-entree")) ouvrirCoups(); }); }
      const h = '<button type="button" class="ver-entree"><span class="ver-ico" aria-hidden="true">🪱</span><span>Chevaucher le ver<small>🎲 Mini-jeu du mois · rejoue autant que tu veux</small></span></button>' +
        '<button type="button" class="vb-entree" aria-label="Le Baron Harkonnen : voir les coups du groupe">' + htmlBaron(etatBaron(), "", true) + "</button>";
      if (el._h !== h) { el.innerHTML = h; el._h = h; }
      const av = v.querySelector(":scope > .av-bloc"); if (av) { if (av.nextSibling !== el) av.after(el); } else if (v.firstChild !== el) v.prepend(el);
    } catch (e) { /* jamais bloquant */ }
  }
  if (typeof window.rendreTrophees === "function") { const f0 = window.rendreTrophees; window.rendreTrophees = function () { const r = f0.apply(this, arguments); poserEntreeVer(); return r; }; }
  window.ouvrirVer = ouvrirVer; window.fermerVer = fermerVer; window.ouvrirCoupsBaron = ouvrirCoups; window.poserEntreeVer = poserEntreeVer;
  poserEntreeVer();
  // accès de test : seulement sous un navigateur de test (navigator.webdriver) ; jamais chez un joueur (pas de pilote automatique depuis la console)
  if (!(typeof navigator !== "undefined" && navigator.webdriver)) return;
  window.__VER = () => JEU;
  window.__VER_MOTEUR = M;
  window.__BARON = etatBaron;
  window.__VER_SIM = (niv, maxS) => simuler(niv, maxS);
  window.__VER_PILOTE = niv => { if (JEU) JEU.auto = niv ? pilote(niv) : null; };
  window.__VER_FANT = { liste: () => JEU && JEU.G, amis: () => FANT_SRV, moi: () => MON_SRV };
})();
