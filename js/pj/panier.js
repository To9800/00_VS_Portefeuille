/* Versus · 🥕 LE PANIER DU CHEF (petit jeu EN RÉSERVE depuis le 25/12/2026 : Théo a préféré garder la pièce montée en juillet · univers « Petit Chef ») · base commune : js/23-pj.js
   Né du vote de Noël 2026 (Théo, 25/12/2026 : « Oui, remplace les 5 jeux ») : attraper des cadeaux a été adoré, taper au bon moment non.
   Pour le remettre : SEM_JEUX (js/17-semaine.js) et VS_SEM_JEUX (serveur) ; tests outils-tests/tpj-panier.js, outils/tester-pj-panier.js.
   Le geste : GLISSER. Le petit chef rat court sur le plan de travail, son panier sur la tête, sous les ingrédients qui tombent des étagères.
   · Ingrédient attrapé = 1 point ; 👨‍🍳 l'ingrédient du chef (doré, un sur dix) = 3 points. Ingrédient tombé à côté = −1 ❤️.
   · Dès le 9e : de vieilles bottes tombent aussi : une botte dans le panier = −1 ❤️.
   · Dès le 31e : la hotte souffle les ingrédients (flèche en haut) : il faut viser là où ils finissent leur chute.
   · Montée sans fin : de plus en plus serré, de plus en plus vite.
   · Équité : l'écart entre deux ingrédients tient toujours dans la course du panier (REACH < VM, jusqu'au 350e, vers 2 min 40 ; après, le coup de feu : tout se resserre), une botte ne tombe jamais dans la colonne de
     l'ingrédient qu'elle accompagne, et il reste toujours le temps de rejoindre le suivant après elle : tout peut être attrapé.
   · Chaque partie est différente (le tirage dépend de la milliseconde du dernier geste) ; le rythme est le même pour tous.
   Trace : [t, x visé] au plus 20 fois par seconde ; le serveur (app_scripts/versus/PJ_Panier.js) rejoue la partie avec le même moteur. */
"use strict";

/* <<MOTEUR-PANIER · copie EXACTE dans app_scripts/versus/PJ_Panier.js (contrôlée par outils-tests/tpj-juillet.js et outils/tester-pj-juillet.js) */
function pjMoteurPanier_() {
  const DEBUT = 1200, VM = .9, REACH = .38, DMAX = 220, DEMI = 36, DEMIB = 24, GRACE = 90, X0 = 26, X1 = 294, Y0 = 62, Y1 = 338, BOTTES = 8, VENT = 30, FEU = 350, VIES = 3;
  /** l'écart (ms) avant l'arrivée suivante, et la durée d'une chute, au n-ième ingrédient (à partir de 0) */
  function ecart(n) { return Math.max(90, Math.round(230 + 870 * 40 / (40 + n) - .6 * Math.max(0, n - FEU))); }   // le coup de feu (dès le 351e, vers 2 min 40) : même un joueur parfait finit par céder
  function chute(n) { return Math.round(900 + 1500 * 40 / (40 + n)); }
  function chef(n) { return n % 10 === 9; }
  function nouvelle(graine) { return { graine: graine, t: 0, score: 0, vies: VIES, fini: false, fin: 0, ev: [], n: 0, Ta: DEBUT + chute(0), xa: 160, dernier: 0, h: 160, th: 0, but: 160, l: [], pris: 0, chefs: 0, bottes: 0, serie: 0, best: 0 }; }
  /** où est le panier à t ms (il file vers le doigt, à vitesse bornée) */
  function panier(E, t) { const d = E.but - E.h, m = VM * Math.max(0, t - E.th); return Math.abs(d) <= m ? E.but : E.h + (d > 0 ? m : -m); }
  function borne(v, a, b) { return Math.max(a, Math.min(b, v)); }
  /** le n-ième ingrédient (et sa botte) : tiré quand il commence à tomber */
  function lacher(E, T) {
    const n = E.n, r = pjAlea_(E.graine + '·' + n + '·' + E.dernier), e = ecart(n), D = n ? Math.min(DMAX, (REACH + .004 * Math.max(0, n - FEU)) * ecart(n - 1)) : 60;
    let d = (.25 + .75 * r()) * D * (r() < .5 ? -1 : 1); if (chef(n)) d = (d < 0 ? -1 : 1) * D; if (E.xa + d < X0 || E.xa + d > X1) d = -d;
    const x = Math.round(borne(E.xa + d, X0, X1)), dir = r() < .5 ? -1 : 1, force = n < VENT ? 0 : Math.min(110, 40 + (n - VENT)) * (.5 + .5 * r());
    E.l.push({ n: n, x: x, dx: Math.round(borne(x + dir * force, 14, 306)) - x, T0: T, T1: E.Ta, sorte: Math.floor(r() * 6), chef: chef(n), botte: false });
    if (n >= BOTTES && r() < Math.min(.6, .3 + n / 400)) { let xb = Math.round(X0 + r() * (X1 - X0)); if (Math.abs(xb - x) < 74) xb = x > 160 ? x - 74 - Math.floor(r() * 60) : x + 74 + Math.floor(r() * 60);
      E.l.push({ n: n, x: xb, dx: Math.round(borne(xb + dir * force, 14, 306)) - xb, T0: T, T1: E.Ta + Math.round(.3 * e), sorte: 0, chef: false, botte: true }); }
    if (E.ev) E.ev.push({ k: 'lache', t: T, n: n });
    E.xa = x; E.n++; E.Ta += e;
  }
  function perdre(E, T, k, o) { E.vies--; E.serie = 0; if (E.ev) E.ev.push({ k: k, t: T, o: o, vies: E.vies }); if (E.vies <= 0) { E.fini = true; E.fin = T; } }
  function avancer(E, t) {
    while (!E.fini) {
      let T = E.Ta - chute(E.n), i = -1;                                                  // le prochain lâcher…
      for (let k = 0; k < E.l.length; k++) { const o = E.l[k], q = o.passe ? o.T1 + GRACE : o.T1; if (q < T) { T = q; i = k; } }   // … ou la prochaine arrivée
      if (T > t) break;
      if (i < 0) { lacher(E, T); continue; }
      const o = E.l[i], d = Math.abs(panier(E, T) - o.x);
      if (o.botte) { E.l.splice(i, 1); if (d <= DEMIB) { E.bottes++; perdre(E, T, 'botte', o); } else if (E.ev) E.ev.push({ k: 'sol', t: T, o: o }); }
      else if (d <= DEMI) { E.l.splice(i, 1); E.pris++; E.serie++; if (E.serie > E.best) E.best = E.serie; if (o.chef) E.chefs++; E.score += o.chef ? 3 : 1; if (E.ev) E.ev.push({ k: 'pris', t: T, o: o }); }
      else if (!o.passe) o.passe = true;                                                  // un instant de grâce : le panier qui arrive juste compte
      else { E.l.splice(i, 1); perdre(E, T, 'perdu', o); }
    }
    if (E.fini) E.t = Math.max(E.t, E.fin); else if (t > E.t) E.t = t;
  }
  /** un geste : g = [t, x visé] */
  function geste(E, g) {
    if (E.fini) return false; avancer(E, g[0]); if (E.fini) return false;
    const x = borne(g[1], X0, X1); if (x === E.but) return false;
    E.h = panier(E, g[0]); E.th = g[0]; E.but = x; E.dernier = g[0]; return true;
  }
  /** où est dessiné un objet à t ms : [x, y] */
  function ou(o, t) { const u = (o.T1 - t) / (o.T1 - o.T0), v = Math.max(0, u); return [o.x + o.dx * v * v, Y1 - (Y1 - Y0) * u]; }
  /** le meilleur score possible à t ms : tout attrapé */
  function max(graine, t) { let T = DEBUT + chute(0), s = 0; for (let n = 0; T <= t; n++) { s += chef(n) ? 3 : 1; T += ecart(n); } return s; }
  return { nouvelle: nouvelle, avancer: avancer, geste: geste, max: max, panier: panier, ou: ou, ecart: ecart, chute: chute, DEMI: DEMI, DEMIB: DEMIB, VM: VM, REACH: REACH, DMAX: DMAX, X0: X0, X1: X1, Y0: Y0, Y1: Y1, BOTTES: BOTTES, VENT: VENT, FEU: FEU };
}
/* MOTEUR-PANIER>> */

/* ---------- 🎨 le décor : la cuisine du grand restaurant, la nuit (dessinée une fois) ---------- */
function pnFond(G) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), o = document.createElement("canvas"); o.width = G.W * dpr; o.height = G.H * dpr; const c = o.getContext("2d"); c.scale(dpr, dpr);
  const g = c.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, "#20343A"); g.addColorStop(.7, "#2C4A50"); g.addColorStop(1, "#243238"); c.fillStyle = g; c.fillRect(0, 0, 320, 400);
  c.strokeStyle = "rgba(200,235,225,.06)"; c.lineWidth = 1; for (let y = 96; y < 366; y += 15) { c.beginPath(); c.moveTo(0, y); c.lineTo(320, y); c.stroke(); for (let x = Math.round(y / 15) % 2 ? 0 : 15; x < 320; x += 30) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 15); c.stroke(); } }
  const l = c.createRadialGradient(160, 90, 10, 160, 190, 230); l.addColorStop(0, "rgba(255,205,130,.25)"); l.addColorStop(1, "rgba(255,205,130,0)"); c.fillStyle = l; c.fillRect(0, 60, 320, 320);
  // la fenêtre ronde sur Paris, la nuit
  c.fillStyle = "#0B1430"; c.beginPath(); c.arc(262, 158, 36, 0, 7); c.fill(); const r = pjAlea_("étoiles·panier"); c.fillStyle = "#FFF3D6"; for (let i = 0; i < 12; i++) { c.globalAlpha = .3 + r() * .5; c.fillRect(238 + r() * 48, 130 + r() * 26, 1.2, 1.2); } c.globalAlpha = 1;
  c.fillStyle = "#1A2240"; c.fillRect(230, 176, 64, 12); [[236, 170, 11], [276, 168, 13]].forEach(([x, y, w]) => c.fillRect(x, y, w, 18)); c.fillStyle = "#FFC94A"; c.beginPath(); c.moveTo(260, 130); c.lineTo(268, 188); c.lineTo(252, 188); c.fill(); c.fillStyle = "#0B1430"; c.beginPath(); c.moveTo(260, 170); c.lineTo(264, 188); c.lineTo(256, 188); c.fill();
  c.strokeStyle = "#B8732E"; c.lineWidth = 4; c.beginPath(); c.arc(262, 158, 36, 0, 7); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(226, 158); c.lineTo(298, 158); c.moveTo(262, 122); c.lineTo(262, 194); c.stroke();
  // les casseroles de cuivre, à gauche
  c.strokeStyle = "#6A4A2A"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(12, 122); c.lineTo(116, 122); c.stroke(); [[28, 13], [60, 16], [96, 12]].forEach(([x, q]) => { c.strokeStyle = "#8A5A2A"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 122); c.lineTo(x, 136); c.stroke(); c.fillStyle = "#A9672A"; c.beginPath(); c.arc(x, 136 + q, q, 0, 7); c.fill(); c.fillStyle = "#D8924F"; c.beginPath(); c.arc(x - q * .3, 134 + q * .8, q * .32, 0, 7); c.fill(); });
  // la hotte, tout en haut (les ingrédients tombent de dessous)
  c.fillStyle = "#8E969E"; c.beginPath(); c.moveTo(0, 0); c.lineTo(320, 0); c.lineTo(320, 44); c.lineTo(300, 60); c.lineTo(20, 60); c.lineTo(0, 44); c.fill(); c.fillStyle = "#B8C0C8"; c.fillRect(20, 54, 280, 6); c.fillStyle = "#5E666E"; for (let x = 34; x < 290; x += 22) c.fillRect(x, 47, 14, 4);
  // le plan de travail (marbre)
  c.fillStyle = "#D8D4CC"; c.fillRect(0, 374, 320, 26); c.fillStyle = "#F2EFE8"; c.fillRect(0, 372, 320, 3); c.strokeStyle = "rgba(120,115,110,.35)"; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(r() * 320, 377); c.quadraticCurveTo(r() * 320, 386, r() * 320, 399); c.stroke(); }
  return o;
}
/** un ingrédient (six sortes, silhouettes bien différentes) ; chef = doré, une couronne de toque ; botte = la vieille botte */
function pnObjet(c, x, y, o, a) {
  c.save(); c.translate(x, y); c.lineJoin = "round";
  if (o.chef) { c.fillStyle = "rgba(255,214,90,.28)"; c.beginPath(); c.arc(0, 0, 23, 0, 7); c.fill(); c.strokeStyle = "#FFE27A"; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i * .785 + a; c.moveTo(Math.cos(q) * 19, Math.sin(q) * 19); c.lineTo(Math.cos(q) * 24, Math.sin(q) * 24); } c.stroke(); }
  c.rotate(Math.sin(a) * .35); c.lineWidth = 2; c.strokeStyle = "rgba(20,14,10,.75)";
  const P = (col, f) => { c.fillStyle = col; c.beginPath(); f(); c.fill(); c.stroke(); };
  if (o.botte) { c.strokeStyle = "#D9C2FF"; P("#4A3B5C", () => { c.moveTo(-9, -16); c.lineTo(4, -16); c.lineTo(5, 3); c.quadraticCurveTo(16, 4, 16, 13); c.lineTo(-10, 13); c.closePath(); }); c.fillStyle = "#2A2036"; c.fillRect(-11, 12, 28, 4); c.strokeStyle = "#B79AE0"; c.lineWidth = 1.5; c.beginPath(); for (const k of [-10, -5, 0]) { c.moveTo(-4, k); c.lineTo(4, k + 2); } c.stroke();
    c.strokeStyle = "rgba(200,240,120,.9)"; c.lineWidth = 2; c.beginPath(); for (const k of [-7, 0, 7]) { c.moveTo(k - 2, -20); c.quadraticCurveTo(k + 3, -24, k - 1, -28); } c.stroke(); }   // la botte qui sent
  else { const s = o.sorte;
    if (s === 0) { P(o.chef ? "#FFC93C" : "#E8483C", () => c.arc(0, 1, 13, 0, 7)); P("#4FA84A", () => { for (let i = 0; i < 10; i++) { const q = i * .628, d = i % 2 ? 3 : 8; c.lineTo(Math.cos(q) * d, -10 + Math.sin(q) * d * .5); } c.closePath(); }); }          // tomate
    else if (s === 1) { P(o.chef ? "#FFC93C" : "#FF8A2B", () => { c.moveTo(-8, -9); c.quadraticCurveTo(0, -14, 8, -9); c.lineTo(1, 17); c.lineTo(-1, 17); c.closePath(); }); c.strokeStyle = "#6BC04B"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -11); c.lineTo(0, -19); c.moveTo(-1, -11); c.lineTo(-7, -18); c.moveTo(1, -11); c.lineTo(7, -18); c.stroke(); }   // carotte
    else if (s === 2) { P(o.chef ? "#FFC93C" : "#6A3FA0", () => { c.ellipse(0, 3, 10, 14, 0, 0, 7); }); P("#5DB052", () => { c.moveTo(-8, -9); c.lineTo(8, -9); c.lineTo(3, -14); c.lineTo(0, -19); c.lineTo(-3, -14); c.closePath(); }); }                                  // aubergine
    else if (s === 3) { P(o.chef ? "#FFC93C" : "#FFD86B", () => { c.moveTo(-15, 9); c.lineTo(14, 9); c.lineTo(14, 0); c.lineTo(-6, -11); c.lineTo(-15, 0); c.closePath(); }); c.fillStyle = "#C98F1E"; for (const [i, j] of [[-6, 3], [4, 4], [-1, -4]]) { c.beginPath(); c.arc(i, j, 2.2, 0, 7); c.fill(); } }   // fromage
    else if (s === 4) { P("#F4E7D2", () => { c.moveTo(-5, 0); c.lineTo(5, 0); c.lineTo(6, 14); c.lineTo(-6, 14); c.closePath(); }); P(o.chef ? "#FFC93C" : "#C98A5A", () => { c.arc(0, 1, 14, Math.PI, 0); c.closePath(); }); }                                                    // champignon
    else { P(o.chef ? "#FFC93C" : "#8CC84B", () => { c.ellipse(0, 0, 7, 16, .5, 0, 7); }); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2; c.beginPath(); c.moveTo(4, -10); c.lineTo(-4, 9); c.stroke(); } }                                                          // courgette
  c.restore(); if (o.chef) avTexte(c, "+3", x + 21, y - 15, 13, "#FFE27A");
}
/** le petit chef rat, sa toque, et le panier d'osier au-dessus de sa tête (72 px : la zone qui attrape) */
function pnChef(c, x, a, court, n) {
  const p = court ? Math.sin(a * 18) * 4 : 0; c.lineCap = "round"; c.strokeStyle = "#C9A0A8"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 7, 368); c.quadraticCurveTo(x - 24, 370, x - 22, 356); c.stroke();
  c.strokeStyle = "#6E737C"; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 4, 366); c.lineTo(x - 5 + p, 374); c.moveTo(x + 4, 366); c.lineTo(x + 5 - p, 374); c.moveTo(x - 7, 360); c.lineTo(x - 13, 346); c.moveTo(x + 7, 360); c.lineTo(x + 13, 346); c.stroke(); c.lineCap = "butt";
  c.fillStyle = "#8A8E96"; c.beginPath(); c.ellipse(x, 361, 9, 9, 0, 0, 7); c.fill(); c.fillStyle = "#FFFFFF"; c.fillRect(x - 6, 358, 12, 9); c.fillStyle = "#C9A0A8"; c.beginPath(); c.arc(x - 8, 347, 4, 0, 7); c.arc(x + 8, 347, 4, 0, 7); c.fill(); c.fillStyle = "#9A9EA6"; c.beginPath(); c.arc(x, 351, 8, 0, 7); c.fill(); c.fillStyle = "#1A1A1E"; c.beginPath(); c.arc(x - 3, 350, 1.4, 0, 7); c.arc(x + 3, 350, 1.4, 0, 7); c.fill(); c.fillStyle = "#E58A98"; c.beginPath(); c.arc(x, 354, 1.8, 0, 7); c.fill();
  const y = 330; c.fillStyle = "#7A4A1E"; c.beginPath(); c.moveTo(x - 36, y + 2); c.lineTo(x + 36, y + 2); c.lineTo(x + 27, y + 18); c.lineTo(x - 27, y + 18); c.closePath(); c.fill();
  const cols = ["#E8483C", "#FF8A2B", "#8CC84B", "#FFD86B", "#6A3FA0"]; for (let i = 0; i < Math.min(5, n); i++) { c.fillStyle = cols[i]; c.beginPath(); c.arc(x - 20 + i * 10, y + 2, 6, Math.PI, 0); c.fill(); }   // ce qu'il a déjà ramassé
  c.fillStyle = "#D9A05A"; c.beginPath(); c.moveTo(x - 38, y + 2); c.lineTo(x + 38, y + 2); c.lineTo(x + 28, y + 19); c.lineTo(x - 28, y + 19); c.closePath(); c.fill(); c.strokeStyle = "#9A6428"; c.lineWidth = 1.5; c.beginPath(); for (let i = -3; i <= 3; i++) { c.moveTo(x + i * 10, y + 3); c.lineTo(x + i * 8, y + 19); } c.moveTo(x - 33, y + 10); c.lineTo(x + 33, y + 10); c.stroke(); c.fillStyle = "#F2C078"; avRond(c, x - 40, y - 1, 80, 5, 2.5); c.fill();
}

/* ---------- le jeu ---------- */
function pnViser(G, x, stamp, force) { const V = G.V; V.vise = Math.round(avBorne(x, 26, 294)); const now = performance.now(); if (V.note !== undefined && !force && (now - V.quand < 50 || Math.abs(V.vise - V.note) < 3)) return; if (V.vise === V.note) return; V.note = V.vise; V.quand = now; G.noter([V.vise], stamp); }
pjEnregistrer("panier", {
  moteur: pjMoteurPanier_,
  regles: ["🥕 Glisse le doigt : ton panier suit. Attrape tout ce qui tombe ; un ingrédient raté = −1 ❤️",
    "👨‍🍳 Un sur dix est doré, l'ingrédient du chef : 3 points.",
    "👢 Laisse passer les vieilles bottes : une botte dans le panier = −1 ❤️",
    "💨 Puis la hotte souffle : vise l'endroit où ça va tomber. Ça accélère sans fin."],
  debut(G) { G.V.vise = 160; G.V.quand = 0; },
  poser(G, x, y, s) { pnViser(G, x, s, true); }, glisser(G, x, y, s) { pnViser(G, x, s, false); }, lever(G, x, y, s) { pnViser(G, x, s, true); },
  avant(G) { const V = G.V; if (V.note !== undefined && V.vise !== V.note && performance.now() - V.quand >= 50) pnViser(G, V.vise, undefined, true); },   // la dernière position du doigt est toujours notée
  evenement(G, ev) { const V = G.V, o = ev.o; V.part = V.part || [];
    if (ev.k === "pris") { V.bravo = { x: o.x, h: G.horloge, txt: o.chef ? "👨‍🍳 +3" : "+1", col: o.chef ? "#FFE27A" : "#FFFFFF" }; pjSon(o.chef ? "parfait" : "touche"); }
    else if (ev.k === "sol") V.part.push({ o, h: G.horloge, ok: true });
    else if (ev.k === "perdu") { V.part.push({ o, h: G.horloge }); V.flash = .35; V.msg = { txt: "✗ Tombé à côté : −1 ❤️", h: G.horloge }; pjSon("rate"); pjVibrer(ev.vies ? 40 : [60, 40, 120]); }
    else if (ev.k === "botte") { V.flash = .35; V.msg = { txt: "👢 Une botte dans le panier : −1 ❤️", h: G.horloge }; pjSon("boum"); pjVibrer(ev.vies ? 40 : [60, 40, 120]); } },
  dessin(G, c, dt) { const V = G.V, E = G.E, M = V.M || (V.M = pjMoteurPanier_()), t = G.enJeu ? Math.max(E.t, G.t * 1000) : E.t; if (!pnFond.o) pnFond.o = pnFond(G); c.drawImage(pnFond.o, 0, 0, G.W, G.H);
    const vent = E.l.filter(o => o.dx && !o.botte).slice(-1)[0];
    if (vent) { const g = vent.dx > 0 ? -1 : 1, f = Math.min(3, 1 + Math.floor(Math.abs(vent.dx) / 40)); c.fillStyle = "rgba(0,0,0,.5)"; avRond(c, 108, 68, 104, 24, 12); c.fill(); avTexte(c, "💨 hotte", 142, 80, 12, "#E6F6FF"); for (let i = 0; i < 3; i++) avTexte(c, g > 0 ? "▶" : "◀", g > 0 ? 180 + i * 11 : 202 - i * 11, 80, 11, i < f ? "#9FE0FF" : "rgba(255,255,255,.25)"); }
    E.l.forEach(o => { const p = M.ou(o, t); if (p[1] < 386) pnObjet(c, p[0], Math.max(p[1], 40), o, reduit ? 0 : o.n + t / 300); });
    (V.part || []).forEach(q => { const a = (G.horloge - q.h) / .5, x = q.o.x; if (a < 1) { c.globalAlpha = 1 - a; pnObjet(c, x, 352 + 14 * a, q.o, 0); if (!q.ok) avTexte(c, "✗", x, 330, 20, "#FFB27A"); c.globalAlpha = 1; } }); if (V.part) V.part = V.part.filter(q => G.horloge - q.h < .5);
    const h = M.panier(E, t); pnChef(c, h, G.horloge, Math.abs(E.but - h) > 2, E.pris);
    if (V.bravo && G.horloge - V.bravo.h < .6) { const a = (G.horloge - V.bravo.h) / .6; c.globalAlpha = 1 - a; avTexte(c, V.bravo.txt, V.bravo.x, 316 - 22 * a, 17, V.bravo.col); c.globalAlpha = 1; }
    if (V.flash > 0) { c.fillStyle = "rgba(255,140,60," + (V.flash * .8).toFixed(2) + ")"; c.fillRect(0, 0, G.W, G.H); }
    if (V.msg && G.horloge - V.msg.h < 1.2) { c.fillStyle = "rgba(20,10,6,.75)"; avRond(c, 40, 196, 240, 30, 15); c.fill(); avTexte(c, V.msg.txt, 160, 211, 14, "#FFD2A6"); }
    const aide = !G.enJeu ? null : E.t < 2600 && !E.pris ? [pjOrdi() ? "Garde le bouton appuyé et glisse :" : "Glisse le doigt n'importe où :", "ton panier suit"] : E.n >= M.BOTTES + 1 && E.n <= M.BOTTES + 4 ? ["👢 Laisse passer les vieilles bottes !"] : E.n > M.VENT && E.n <= M.VENT + 4 ? ["💨 La hotte souffle : vise", "l'endroit où ça va tomber"] : null;
    if (aide) { c.fillStyle = "rgba(20,10,6,.72)"; avRond(c, 36, 232, 248, aide.length > 1 ? 44 : 28, 14); c.fill(); aide.forEach((s, i) => avTexte(c, s, 160, 246 + i * 18, 14, "#FFF1D6")); } },
  bilan(G) { const E = G.E, pl = n => n > 1 ? "s" : ""; return "🥕 " + E.pris + " attrapé" + pl(E.pris) + " · 👨‍🍳 " + E.chefs + " du chef · 🔥 " + E.best + " d'affilée"; }
});
