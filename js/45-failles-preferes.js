/* Versus · 🌀 LES 4 FAILLES NÉES DU VOTE DE NOËL 2026 (Théo, 25/12/2026 : « Oui, remplace les 5 jeux ») · chargé avec js/29-failles.js (chargerFailles)
   ------------------------------------------------------------------------------------------------------------
   Le vote de Noël a dit ce qui plaît (suivre un tracé, enquêter, attraper, la photo) et ce qui ne plaît pas (taper au bon moment, le memory). Donc :
   · case 7  🔎 « Le détail qui cloche » (detail) : deux vues d'une carte 3D de 2027, un objet a changé dans l'une ; le toucher vite. Remplace le marteau.
   · case 15 🧩 « La photo déchirée » (dechiree) : 10 photos des cartes de 2027 reviennent morceau par morceau ; dire le lieu au plus vite. Remplace le memory.
   · case 17 🌠 « Les étoiles dans le vent » (etoiles) : attraper, comme les cadeaux de Noël, avec un vent qui pousse. Remplace la soucoupe.
   · case 21 🧵 « Recouds la faille » (recoud) : un tracé au doigt, à deux traits, 6 fois. Prend la case de la toile, partie ouvrir l'Avent le 1er.
   Les 4 jeux remplacés (décollage, marteau, écussons, soucoupe) restent EN RÉSERVE dans js/29-failles.js, sans case.
   Même cadre que les autres failles : jeton, durée, bornes au serveur (app_scripts/versus/Failles.js) ; « Recouds la faille » : trace rejouée (RECOUD-MOTEUR).
   Photos et changements : img/failles/lieux/, FA_PHOTOS (js/44-failles-photos.js), fabriqués par outils-tests/photos-cartes.js.
   Tests : outils-tests/tfailles-preferes.js (et tavent2027, tfailles-variantes) ; serveur : outils/tester-failles.js */
"use strict";

/* ---------- 📷 les photos : chargées à l'avance, une image absente fait passer à une autre ---------- */
const FA_IMG = {};
function faImage(src) { if (FA_IMG[src]) return FA_IMG[src]; const i = new Image(), o = FA_IMG[src] = { i, ok: false, ko: false }; i.onload = () => { o.ok = true; }; i.onerror = () => { o.ko = true; delete FA_IMG[src]; };
  i.src = "img/failles/lieux/" + src + ".webp?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || ""); return o; }
function faLieu(ci) { const g = (typeof GPS !== "undefined" && GPS[ci]) || {}; return { nom: g.ville || ci, ico: g.drap || "🗺️" }; }
function faMelange(l) { const r = l.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }
const faAttente = (c, y) => { c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, 60, y - 18, 200, 36, 12); c.fill(); avTexte(c, "📷 La photo arrive…", 160, y, 15); };

/* ---------- 🔎 case 7 · Le détail qui cloche ----------
   Deux vues (304 × 152) : en haut « avant », en bas « après » la faille : UN objet a disparu, changé de couleur ou grandi. Le toucher (dans l'une ou
   l'autre vue, 12 px de marge) = 1 point. Une barre : 14 s au début, −0,55 s par détail jusqu'à 6 s, puis −0,13 s jusqu'à 2,5 s. À côté : un quart de la
   barre s'en va. Barre vide : une vie. Les gros changements d'abord, les petits ensuite ; jamais deux fois le même dans une partie avant de les avoir tous vus. */
const FA_DET = { x: 8, w: 304, h: 152, y: [58, 224], marge: 12, trouve: .75 };
const faDetLim = n => n < 15 ? 14 - .55 * n : Math.max(2.5, 5.75 - .13 * (n - 15));
function faDetSuivant(G) {
  const S = G.s, seuil = S.n < 4 ? 14 : S.n < 9 ? 8 : 0, libre = S.tout.filter(x => !S.vus.has(x.k)); if (!libre.length) { S.vus.clear(); }
  const pool = (libre.length ? libre : S.tout), l = pool.filter(x => x.m[5] >= seuil && x.c !== S.der), z = l.length ? l : pool, q = z[Math.floor(Math.random() * z.length)];
  S.vus.add(q.k); S.der = q.c; return q;
}
function faDetPoser(G) { const S = G.s; S.q = S.apres || faDetSuivant(G); S.apres = faDetSuivant(G); [S.q, S.apres].forEach(q => { faImage(q.f); faImage(q.f + "-m"); }); S.lim = faDetLim(S.n); S.reste = S.lim; S.ph = "attend"; S.croix = []; }
const FA_DETAIL = { nom: "Le détail qui cloche", ico: "🔎", unite: "détails", vies: true, monde: 7, exemple: [27, 18, 9],
  regle: "Une faille a changé un objet entre les deux photos : touche-le avant la fin de la barre.",
  aide: "Deux photos de la même carte de 2027. Dans l'une, un objet a disparu, changé de couleur ou grandi : touche-le (en haut ou en bas). À côté, la barre fond. Barre vide = une vie. 3 vies, et ça accélère.",
  init(G) { const S = G.s; S.n = 0; S.vus = new Set(); S.der = ""; S.croix = []; S.tout = []; FA_PHOTOS.forEach(P => P.m.forEach((m, i) => S.tout.push({ k: P.c + P.n + "·" + i, f: P.c + "-" + P.n, c: P.c, m }))); faDetPoser(G); },
  maj(G, dt) { const S = G.s, a = faImage(S.q.f), b = faImage(S.q.f + "-m");
    if (S.ph === "attend") { if (a.ok && b.ok) { S.ph = "cherche"; return; } if (a.ko || b.ko) { S.apres = null; S.echecs = (S.echecs || 0) + 1; if (S.echecs > 6) { G.msg = "📶 Les photos ne viennent pas : vérifie ta connexion et rejoue."; G.nonClasse = !G.score; G.finir(); return; } faDetPoser(G); } G.t -= dt; return; }   // le chargement ne compte pas dans le temps
    if (S.ph === "vu" || S.ph === "rate") { S.tv -= dt; if (S.tv <= 0) faDetPoser(G); return; }
    S.reste -= dt; S.croix.forEach(z => z.v -= dt); S.croix = S.croix.filter(z => z.v > 0);
    if (S.reste <= 0) { S.reste = 0; if (!(G.var && G.var.garde > 0)) { S.ph = "rate"; S.tv = 1.1; G.perdre(true); } } },
  toucher(G, x, y, t) { const S = G.s, D = FA_DET; if (t !== "down" || S.ph !== "cherche") return; const v = y >= D.y[0] - 6 && y < D.y[0] + D.h + 7 ? 0 : y >= D.y[1] - 6 && y < D.y[1] + D.h + 7 ? 1 : -1; if (v < 0) return;
    const k = D.w / 600; let px = (x - D.x) / k; const py = (y - D.y[v]) / k, m = S.q.m, M = D.marge / k; if (v === 1 && S.miroir) px = 600 - px;
    if (px > m[0] - M && px < m[0] + m[2] + M && py > m[1] - M && py < m[1] + m[3] + M) { S.n++; G.score++; S.ph = "vu"; S.tv = D.trouve; G.son("ok"); avEclats(G, x, y, "#FFE14A"); }
    else { S.reste = Math.max(.05, S.reste - S.lim / 4); S.croix.push({ x, y, v: .6 }); G.son("rate"); } },
  dessin(G, c, dt) { const S = G.s, D = FA_DET; faFond(G, c, "detail"); const a = faImage(S.q.f), b = faImage(S.q.f + "-m"), m = S.q.m, k = D.w / 600, pret = a.ok && b.ok;
    [0, 1].forEach(v => { const y = D.y[v]; c.fillStyle = "#0B0618"; c.fillRect(D.x, y, D.w, D.h);
      if (pret && (G.enJeu || G.fin)) { c.save(); c.beginPath(); c.rect(D.x, y, D.w, D.h); c.clip(); if (v === 1 && S.miroir) { c.translate(320, 0); c.scale(-1, 1); }
        c.drawImage(a.i, D.x, y, D.w, D.h); if (v === 1) c.drawImage(b.i, m[4], 0, m[2], m[3], D.x + m[0] * k, y + m[1] * k, m[2] * k, m[3] * k);
        if (S.ph === "vu" || S.ph === "rate" || G.fin) { const X = D.x + (m[0] + m[2] / 2) * k, Y = y + (m[1] + m[3] / 2) * k, R = Math.max(14, Math.hypot(m[2], m[3]) * k / 2 + 5); c.lineWidth = 6; c.strokeStyle = "rgba(0,0,0,.55)"; c.beginPath(); c.arc(X, Y, R, 0, 7); c.stroke(); c.lineWidth = 3; c.strokeStyle = S.ph === "vu" ? "#FFE14A" : "#FF8A5C"; c.stroke(); }
        c.restore(); }
      c.strokeStyle = v ? "#FF3DCB" : "#34E6FF"; c.lineWidth = 2; c.strokeRect(D.x, y, D.w, D.h);
      c.fillStyle = "rgba(8,3,26,.72)"; avRond(c, D.x + 5, y + 5, v ? (S.miroir ? 74 : 54) : 54, 18, 9); c.fill(); avTexte(c, v ? (S.miroir ? "après 🪞" : "après") : "avant", D.x + 5 + (v && S.miroir ? 37 : 27), y + 14, 11, v ? "#FFB8EE" : "#B6F7FF"); });
    S.croix.forEach(z => { c.globalAlpha = Math.min(1, z.v * 3); c.strokeStyle = "#FF8A5C"; c.lineWidth = 4; c.beginPath(); c.moveTo(z.x - 9, z.y - 9); c.lineTo(z.x + 9, z.y + 9); c.moveTo(z.x + 9, z.y - 9); c.lineTo(z.x - 9, z.y + 9); c.stroke(); c.globalAlpha = 1; });
    if (G.enJeu) { if (S.ph === "attend") faAttente(c, 217); else avBarreLimite(c, S.reste, S.lim); }
    avTexte(c, S.ph === "vu" ? "🔎 Trouvé !" : S.ph === "rate" ? "⏱️ Il était là" : faLieu(S.q.c).ico + " " + faLieu(S.q.c).nom, 160, 389, 13, S.ph === "vu" ? "#FFE14A" : S.ph === "rate" ? "#FFB27A" : "rgba(255,255,255,.75)");
    avMajEclats(G, c, dt); } };

/* ---------- 🧩 case 15 · La photo déchirée ----------
   10 photos. Chacune revient en 12 morceaux, un toutes les 0,45 s. 4 lieux proposés : toucher le bon. Points : 100, moins 9 par seconde (10 au moins) ;
   mauvais lieu : 0. Score sur 1 000. Dès la 6e photo (variante), les morceaux tombent à la mauvaise place. */
const FA_DEC = { N: 10, c: 4, l: 3, pas: .45, perte: 9, x: 8, y: 62, w: 304, h: 152, by: 232, bh: 66, pause: 1.15 };
const faDecPts = t => Math.max(10, Math.round(100 - FA_DEC.perte * t));
function faDecPhoto(G, r) { const S = G.s; if (S.plan[r]) return S.plan[r]; const L = FA_PHOTOS.filter(P => !S.pris.has(P.c + P.n) && !(r && S.plan[r - 1] && S.plan[r - 1].c === P.c)), P = L[Math.floor(Math.random() * L.length)]; S.pris.add(P.c + P.n);
  const autres = faMelange([...new Set(FA_PHOTOS.map(q => q.c))].filter(c => c !== P.c)).slice(0, 3); return (S.plan[r] = { c: P.c, f: P.c + "-" + P.n, ordre: faMelange([...Array(12).keys()]), place: faMelange([...Array(12).keys()]), choix: faMelange([P.c, ...autres]) }); }
function faDecPoser(G) { const S = G.s; S.q = faDecPhoto(G, S.r); faImage(S.q.f); if (S.r + 1 < FA_DEC.N) faImage(faDecPhoto(G, S.r + 1).f); S.ph = "attend"; S.tq = 0; S.rep = -1; }
const FA_DECHIREE = { nom: "La photo déchirée", ico: "🧩", unite: "points", monde: 15, exemple: [812, 640, 455],
  hud: G => G.score + " pts · " + Math.min(FA_DEC.N, G.s.r + 1) + "/" + FA_DEC.N,
  regle: "Une photo d'une carte de 2027 revient morceau par morceau : touche le bon lieu le plus vite possible.",
  aide: "10 photos des cartes de 2027, déchirées par la faille. Les morceaux reviennent un par un : dès que tu reconnais le lieu, touche son nom. 100 points, moins 9 par seconde. Mauvais lieu : 0 point.",
  init(G) { const S = G.s; S.r = 0; S.plan = []; S.pris = new Set(); S.l = []; faDecPoser(G); },
  maj(G, dt) { const S = G.s, a = faImage(S.q.f);
    if (S.ph === "attend") { G.t -= dt; if (a.ok) { S.ph = "devine"; S.mele = !!(G.var && G.var.on); } else if (a.ko) { S.echecs = (S.echecs || 0) + 1; if (S.echecs > 6) { G.msg = "📶 Les photos ne viennent pas : vérifie ta connexion et rejoue."; G.nonClasse = true; G.finir(); return; } S.plan[S.r] = null; faDecPoser(G); } return; }
    if (S.ph === "devine") { S.tq += dt; return; }
    S.tv -= dt; if (S.tv <= 0) { S.r++; if (S.r >= FA_DEC.N) { S.r = FA_DEC.N - 1; G.msg = "🧩 " + S.l.filter(v => v > 0).length + " lieux reconnus sur " + FA_DEC.N + "."; G.finir(); } else faDecPoser(G); } },
  toucher(G, x, y, t) { const S = G.s, D = FA_DEC; if (t !== "down" || S.ph !== "devine") return; const i = faDecBouton(x, y); if (i < 0) return;
    S.rep = i; const bon = S.q.choix[i] === S.q.c, v = bon ? faDecPts(S.tq) : 0; S.l.push(v); G.score += v; S.gain = v; S.ph = "rep"; S.tv = D.pause; G.son(bon ? "ok" : "rate"); if (bon) avEclats(G, x, y, "#FFE14A"); },
  dessin(G, c, dt) { const S = G.s, D = FA_DEC, a = faImage(S.q.f), lw = D.w / D.c, lh = D.h / D.l; faFond(G, c, "dechiree");
    c.fillStyle = "rgba(8,3,26,.6)"; c.fillRect(D.x, D.y, D.w, D.h);
    if (a.ok && (G.enJeu || G.fin)) { if (S.ph === "rep" || G.fin) c.drawImage(a.i, D.x, D.y, D.w, D.h);
      else if (S.ph === "devine") { const n = S.tq / D.pas; for (let i = 0; i < 12 && i <= n; i++) { const o = S.q.ordre[i], p = S.mele ? S.q.place[o] : o, k = reduit ? 1 : Math.min(1, (n - i) * D.pas / .18), X = D.x + (p % D.c + .5) * lw, Y = D.y + (Math.floor(p / D.c) + .5) * lh;
        c.save(); c.translate(X, Y - (1 - k) * 30); c.rotate((1 - k) * (o % 2 ? .5 : -.5)); c.globalAlpha = k; faDechirure(c, lw, lh, o); c.fillStyle = "#F6F0E2"; c.fill(); c.clip(); c.drawImage(a.i, (o % D.c) * 150, Math.floor(o / D.c) * 100, 150, 100, -lw / 2 + 1.5, -lh / 2 + 1.5, lw - 3, lh - 3); c.restore(); } } }
    c.strokeStyle = "#E0703F"; c.lineWidth = 2; c.strokeRect(D.x, D.y, D.w, D.h);
    if (G.enJeu && S.ph === "attend") faAttente(c, D.y + D.h / 2);
    if (G.enJeu && S.ph === "devine") { const v = faDecPts(S.tq); c.fillStyle = "rgba(0,0,0,.5)"; avRond(c, 236, 8, 76, 28, 14); c.fill(); avTexte(c, "+" + v, 274, 22, 16, v > 60 ? "#FFE14A" : "#FFB27A"); }
    if (G.enJeu && S.ph !== "attend") S.q.choix.forEach((ci, i) => { const [x, y, w, h] = faDecCadre(i), L = faLieu(ci), bon = ci === S.q.c, fini = S.ph === "rep"; c.fillStyle = fini ? bon ? "#1F5FA8" : i === S.rep ? "#8A4A22" : "rgba(40,24,80,.55)" : "#3A1F70"; avRond(c, x, y, w, h, 12); c.fill(); c.strokeStyle = fini && bon ? "#FFE14A" : "rgba(255,255,255,.35)"; c.lineWidth = fini && bon ? 3 : 1.5; avRond(c, x, y, w, h, 12); c.stroke();
      avTexte(c, L.ico, x + w / 2, y + 21, 21); c.font = "800 14px Saira, system-ui, sans-serif"; avTexte(c, (fini && bon ? "✓ " : fini && i === S.rep ? "✗ " : "") + L.nom, x + w / 2, y + 47, Math.min(14, Math.floor(14 * (w - 12) / Math.max(1, c.measureText(L.nom + "✓ ").width)))); });
    if (S.ph === "rep") avTexte(c, S.gain ? "+" + S.gain + " points" : "Raté : 0 point", 160, 48, 17, S.gain ? "#FFE14A" : "#FFB27A");
    avMajEclats(G, c, dt); } };
function faDecCadre(i) { const D = FA_DEC; return [D.x + (i % 2) * 154, D.by + Math.floor(i / 2) * (D.bh + 8), 150, D.bh]; }
function faDecBouton(x, y) { for (let i = 0; i < 4; i++) { const [a, b, w, h] = faDecCadre(i); if (x >= a && x <= a + w && y >= b && y <= b + h) return i; } return -1; }
/** le contour déchiré d'un morceau (toujours le même pour un numéro) */
function faDechirure(c, w, h, k) { const r = faAlea(k * 97 + 13), a = w / 2 - .5, b = h / 2 - .5; c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(-a + i * a / 3, -b + r() * 2.4); for (let i = 1; i <= 5; i++) c.lineTo(a - r() * 2.4, -b + i * b / 2.5); for (let i = 1; i <= 6; i++) c.lineTo(a - i * a / 3, b - r() * 2.4); for (let i = 1; i < 5; i++) c.lineTo(-a + r() * 2.4, b - i * b / 2.5); c.closePath(); }

/* ---------- 🌠 case 17 · Les étoiles dans le vent ----------
   Le moteur des cadeaux de Noël (chaque lâcher vérifié « faisable », avCadOk), jamais modifié : la colonne d'arrivée d'un objet est celle du moteur. Le vent
   ne change que son CHEMIN dessiné : il part au vent et finit pile dans sa colonne en entrant dans la zone où on l'attrape (y 336). On vise donc où il va
   tomber, pas où il est ; et ce qui est prouvé faisable à Noël le reste ici. */
const FA_ETV = { y0: 70, bas: 330, min: 45, max: 120, vrille: 34 };
/** la force du vent au temps t (−120 à 120 px d'écart au départ ; le même pour tous) : il tourne toutes les 6 à 8 s, de plus en plus fort */
function faEtvVent(t) { const A = Math.min(FA_ETV.max, FA_ETV.min + t * 1.5), s = Math.sin(t * .45 + .9) + .35 * Math.sin(t * 1.13); return A * avBorne(s * 1.3, -1, 1); }
/** où l'objet est dessiné : u = 1 au départ, 0 à l'arrivée ; écart nul en bas */
function faEtvX(o, vrille) { const u = avBorne((FA_ETV.bas - o.y) / (FA_ETV.bas - FA_ETV.y0), 0, 1), dep = avBorne(o.x - faEtvVent(o.ts), 14, 306) - o.x; let x = o.x + dep * Math.pow(u, 1.25); if (vrille) x += FA_ETV.vrille * Math.sin(6.2832 * u * 1.5 + o.ts * 3) * Math.sin(Math.PI * u); return avBorne(x, 12, 308); }
/** une étoile qui tombe : halo, cinq branches, un éclat blanc */
function faEtvEtoile(c, x, y, r, a) { c.fillStyle = "rgba(255,225,90,.22)"; c.beginPath(); c.arc(x, y, r * 1.5, 0, 7); c.fill(); c.fillStyle = "#FFD84A"; c.strokeStyle = "#8A5A10"; c.lineWidth = 1.8; c.beginPath(); for (let i = 0; i < 10; i++) { const q = a + i * .6283, d = i % 2 ? r * .48 : r; c.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#FFF7D0"; c.beginPath(); c.arc(x - 2, y - 2, r * .24, 0, 7); c.fill(); }
const FA_ETOILES = { base: "cadeaux", nom: "Les étoiles dans le vent", ico: "🌠", unite: "étoiles", vies: true, parcours: true, monde: 17,
  regle: "Glisse pour déplacer la coupe : attrape les étoiles poussées par le vent, évite les météores.",
  aide: "Glisse le doigt pour déplacer ta coupe. Le vent pousse les étoiles : regarde la jauge et va là où elles vont TOMBER. Un météore attrapé ou une étoile perdue coûte une vie. 3 vies, ça accélère sans fin.",
  dessin(G, c, dt) { const S = G.s, vr = faVarOn(G), v = faEtvVent(G.enJeu ? G.t : 2); faFond(G, c, "etoiles");
    const bat = reduit ? .7 : .55 + .3 * Math.sin(G.horloge * 3); c.lineJoin = "round"; c.strokeStyle = "rgba(198,255,58," + (bat * .35).toFixed(2) + ")"; c.lineWidth = 10; c.beginPath(); for (let i = 0; i <= 16; i++) c.lineTo(i * 20, 58 + (i % 2 ? 5 : -4) + (i % 3) * 2); c.stroke(); c.strokeStyle = "rgba(240,255,200," + bat.toFixed(2) + ")"; c.lineWidth = 2.5; c.stroke();   // la faille du haut
    if (!reduit) { S.air = (S.air || 0) + v * 2.2 * dt; const f = Math.abs(v) / FA_ETV.max; c.strokeStyle = "rgba(225,255,190," + (.12 + .25 * f).toFixed(2) + ")"; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 9; i++) { const y = 90 + i * 27, x = ((i * 83 + S.air) % 400 + 400) % 400 - 40, L = 14 + 40 * f; c.moveTo(x, y); c.quadraticCurveTo(x + L / 2, y - 4, x + L, y); } c.stroke(); }
    S.l.forEach(o => { const x = faEtvX(o, vr), q = { x: o.x, y: Math.max(FA_ETV.y0, o.y - 22), ts: o.ts }, x2 = faEtvX(q, vr); c.strokeStyle = o.ch ? "rgba(255,110,60,.55)" : "rgba(255,225,120,.5)"; c.lineWidth = o.ch ? 8 : 5; c.lineCap = "round"; c.beginPath(); c.moveTo(x2, q.y); c.lineTo(x, o.y); c.stroke(); c.lineCap = "butt";   // la traînée dit d'où elle vient
      if (o.ch) { c.fillStyle = "#3A1A18"; c.strokeStyle = "#FF7A3D"; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * .785 + .3, r = 11 + (i % 3) * 1.6; c.lineTo(x + Math.cos(a) * r, o.y + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#FF7A3D"; c.beginPath(); c.arc(x - 3, o.y - 2, 2.5, 0, 7); c.arc(x + 4, o.y + 4, 2, 0, 7); c.fill(); }
      else faEtvEtoile(c, x, o.y, 14, reduit ? 0 : G.t * 1.5 + o.ts); });
    const x = S.hx; faHerosFace(c, x, 391, G.couleur, G.horloge, Math.abs(S.c - S.hx) > 2);
    c.fillStyle = "#E8B341"; c.beginPath(); c.moveTo(x - 38, 342); c.quadraticCurveTo(x - 30, 366, x, 366); c.quadraticCurveTo(x + 30, 366, x + 38, 342); c.closePath(); c.fill(); c.strokeStyle = "#FFF1B8"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 38, 342); c.lineTo(x + 38, 342); c.stroke(); c.fillStyle = "#9A6716"; c.fillRect(x - 12, 352, 24, 3);   // la coupe d'or : 76 px, la zone qui attrape
    const f = Math.abs(v) / FA_ETV.max, nb = f > .7 ? 3 : f > .35 ? 2 : 1; c.fillStyle = "rgba(0,0,0,.5)"; avRond(c, 104, 70, 112, 24, 12); c.fill(); avTexte(c, "🌬️ vent", 136, 82, 12, "#E9FFD0"); for (let i = 0; i < 3; i++) avTexte(c, v > 0 ? "▶" : "◀", v > 0 ? 172 + i * 14 : 200 - i * 14, 82, 13, i < nb ? "#C6FF3A" : "rgba(255,255,255,.25)");
    avMajEclats(G, c, dt); } };

/* ---------- 🧵 case 21 · Recouds la faille ---------- */
/* RECOUD-MOTEUR-DEBUT */
/** 🧵 « Recouds la faille » (case du 21/12/2027) : LE MOTEUR COMMUN, texte identique dans l'appli (js/45-failles-preferes.js) et le serveur (versus/Failles.js).
 *  6 failles, 2 traits chacune. Toutes les 0,05 s on note où est la pointe (ou « levée »). Un trait commence quand la pointe est à moins de PRISE d'un de ses
 *  bouts, finit quand elle arrive à l'autre bout ou se lève. Sa note = racine(ce qui est recouvert × ce qui ne déborde pas), en exp(−(écart/SIG)²).
 *  Score = la moyenne des 12 traits, en %, au dixième ; un trait pas fait = 0. Les traits sont les mêmes pour tout le monde. */
var RECOUD_MOTEUR = (function () {
  var HZ = 20, PREP = 1.5, NB = 6, LIM = [180, 170, 160, 160, 150, 150], REPOS = 20, PRISE = 24, FIN = 12, SIG = 7, W = 320, H = 400, SAUT = 80, LEVE = 4095;
  var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  /** les traits : points de passage ; d = brisé (sinon courbe) */
  var F = [
    [{ p: [[112, 100], [70, 160], [72, 230], [115, 295]] }, { p: [[208, 100], [250, 160], [248, 230], [205, 295]] }],
    [{ p: [[70, 110], [130, 145], [185, 225], [255, 285]] }, { p: [[255, 105], [195, 150], [135, 225], [66, 290]] }],
    [{ d: 1, p: [[190, 95], [118, 185], [204, 200], [130, 300]] }, { p: [[48, 262], [110, 225], [210, 275], [274, 240]] }],
    [{ p: [[52, 140], [105, 98], [155, 150], [205, 195], [268, 145]] }, { p: [[52, 238], [110, 196], [160, 250], [210, 298], [268, 248]] }],
    [{ p: [[158, 205], [184, 182], [200, 212], [165, 244], [122, 214], [132, 148], [195, 124], [252, 168]] }, { p: [[66, 105], [54, 185], [82, 262], [150, 300], [244, 288]] }],
    [{ d: 1, p: [[48, 135], [94, 98], [122, 168], [170, 104], [204, 172], [270, 112]] }, { d: 1, p: [[48, 238], [98, 298], [130, 215], [180, 298], [212, 218], [272, 282]] }]
  ];
  function dist(a, b) { var x = a[0] - b[0], y = a[1] - b[1]; return Math.sqrt(x * x + y * y); }
  /** une ligne redécoupée tous les pas px */
  function couper(P, pas) { var o = [P[0]], r = pas; for (var i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], L = dist(a, b), s = r; while (s <= L && L > 0) { o.push([a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L]); s += pas; } r = s - L; } o.push(P[P.length - 1]); return o; }
  /** un trait en points (Catmull-Rom entre les points de passage) */
  function ligne(T) { var P = T.p, o = []; if (T.d) return couper(P, 4);
    for (var i = 0; i < P.length - 1; i++) { var a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
      for (var k = 0; k < 16; k++) { var t = k / 16, q = []; for (var j = 0; j < 2; j++) q.push(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); o.push(q); } }
    o.push(P[P.length - 1]); return couper(o, 4); }
  function long(P) { var s = 0; for (var i = 1; i < P.length; i++) s += dist(P[i - 1], P[i]); return s; }
  var MOD = F.map(function (f) { return f.map(function (T) { var l = ligne(T); return { l: l, L: long(l) }; }); });
  function colle(A, B) { var s = 0; for (var i = 0; i < A.length; i++) { var m = 1e9; for (var j = 0; j < B.length; j++) { var x = A[i][0] - B[j][0], y = A[i][1] - B[j][1], d = x * x + y * y; if (d < m) m = d; } s += Math.exp(-m / (SIG * SIG)); } return s / A.length; }
  /** la note d'un trait (0 à 1) : pts = le chemin de la pointe */
  function note(pts, M) { var f = couper(pts, 3); return Math.sqrt(colle(M.l, f) * colle(f, M.l)); }
  function neuf() { return { r: 0, k: 0, repos: 0, cours: null, fait: [null, null], notes: [], som: 0, fini: false }; }
  function clore(E) { var c = E.cours; E.cours = null; if (c.pts.length < 4) return; var n = note(c.pts, MOD[E.r][c.i]); E.fait[c.i] = { n: n, pts: c.pts }; E.som += n; E.notes.push(n); }
  /** un relevé (0,05 s) : p = [x, y] ou null */
  function pas(E, p) {
    if (E.fini) return;
    if (E.repos > 0) { E.repos--; if (!E.repos) { E.r++; E.k = 0; E.cours = null; E.fait = [null, null]; if (E.r >= NB) { E.r = NB - 1; E.fini = true; } } return; }
    E.k++;
    if (p && E.cours) { var c = E.cours; c.d += dist(c.pts[c.pts.length - 1], p); c.pts.push(p); if (c.d >= .7 * MOD[E.r][c.i].L && dist(p, c.but) <= FIN) clore(E); }
    else if (p) { var b = null; for (var i = 0; i < 2; i++) if (!E.fait[i]) { var l = MOD[E.r][i].l; for (var s = 0; s < 2; s++) { var d = dist(p, s ? l[l.length - 1] : l[0]); if (d <= PRISE && (!b || d < b.d0)) b = { d0: d, i: i, but: s ? l[0] : l[l.length - 1] }; } } if (b) E.cours = { i: b.i, but: b.but, d: 0, pts: [p] }; }
    else if (E.cours) clore(E);
    if ((E.fait[0] && E.fait[1]) || E.k >= LIM[E.r]) { if (E.cours) clore(E); E.repos = REPOS; }
  }
  function score(E) { return Math.round(1000 * E.som / (2 * NB)) / 10; }
  var MAX = LIM.reduce(function (a, b) { return a + b; }, 0) + NB * REPOS;
  /** toute la partie rejouée depuis les relevés : { score, fini } */
  function rejouer(pts) { var E = neuf(); for (var k = 0; k < pts.length && !E.fini; k++) pas(E, pts[k]); return { score: score(E), fini: E.fini }; }
  function coder(pts) { var o = ""; for (var k = 0; k < pts.length; k++) { var p = pts[k]; if (!p) o += "____"; else o += B64[p[0] >> 6] + B64[p[0] & 63] + B64[p[1] >> 6] + B64[p[1] & 63]; } return o; }
  /** un relevé tel qu'il est gardé et noté des deux côtés : arrondi, dans le cadre ; null si levé, ou s'il saute de plus de SAUT */
  function garder(p, av) { if (!p) return null; var x = Math.max(0, Math.min(W, Math.round(p[0]))), y = Math.max(0, Math.min(H, Math.round(p[1]))); if (av && dist([x, y], av) > SAUT) return null; return [x, y]; }
  function decoder(s) { if (typeof s !== "string" || s.length % 4 || s.length > 4 * (MAX + 5) || !/^[A-Za-z0-9_-]*$/.test(s)) return null; var l = [], av = null;
    for (var i = 0; i < s.length; i += 4) { var x = B64.indexOf(s[i]) * 64 + B64.indexOf(s[i + 1]), y = B64.indexOf(s[i + 2]) * 64 + B64.indexOf(s[i + 3]); if (x === LEVE && y === LEVE) { l.push(null); av = null; continue; } if (x > W || y > H) return null; av = garder([x, y], av); l.push(av); } return l; }
  return { HZ: HZ, PREP: PREP, NB: NB, LIM: LIM, REPOS: REPOS, PRISE: PRISE, SIG: SIG, MAX: MAX, MOD: MOD, neuf: neuf, pas: pas, score: score, rejouer: rejouer, coder: coder, decoder: decoder, garder: garder };
})();
/* RECOUD-MOTEUR-FIN */
const faLigne = (c, P) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
/** le fil : le chemin de la pointe, avec des points de couture en travers */
function faFil(c, P, col) { c.lineCap = c.lineJoin = "round"; c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 7; faLigne(c, P); c.stroke(); c.strokeStyle = col; c.lineWidth = 3.5; c.stroke(); c.lineWidth = 2; c.beginPath(); let s = 0; for (let i = 1; i < P.length; i++) { const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], L = Math.hypot(dx, dy); s += L; if (s > 13 && L) { s = 0; c.moveTo(P[i][0] - dy / L * 6, P[i][1] + dx / L * 6); c.lineTo(P[i][0] + dy / L * 6, P[i][1] - dx / L * 6); } } c.stroke(); c.lineCap = "butt"; }
const FA_RECOUD = { nom: "Recouds la faille", ico: "🧵", unite: "%", dec: 1, monde: 21, exemple: [78.4, 66.1, 49.7], fmt: v => (Math.round(v * 10) / 10).toFixed(1).replace(".", ",") + " %",
  hud: G => "Faille " + (G.s.E.r + 1) + "/6" + (G.s.E.notes.length ? " · " + Math.round(100 * G.s.E.som / G.s.E.notes.length) + " %" : ""),
  regle: "Chaque faille a deux traits : passe la pointe dessus, d'un bout à l'autre, le plus juste possible.",
  aide: "6 failles à recoudre, 2 traits chacune. Pose le doigt : la pointe est juste au-dessus. Pars d'un rond, suis le trait jusqu'à l'autre rond, puis fais le second. Plus tu colles au trait, plus ton % monte. Lever le doigt arrête le trait.",
  preuveTrace: G => RECOUD_MOTEUR.coder(G.s.pts),
  init(G) { const S = G.s; S.pts = []; S.E = RECOUD_MOTEUR.neuf(); S.doigt = S.main = null; S.r = 0; S.nf = 0; },
  maj(G) { const S = G.s, M = RECOUD_MOTEUR, tj = G.t - M.PREP; while (tj >= 0 && !S.E.fini && tj >= S.pts.length / M.HZ) { const p = M.garder(S.doigt, S.pts.length ? S.pts[S.pts.length - 1] : null); S.pts.push(p); M.pas(S.E, p); }
    S.r = S.E.r; if (S.E.notes.length > S.nf) { S.nf = S.E.notes.length; G.son(S.E.notes[S.nf - 1] > .6 ? "ok" : "pop"); }
    G.score = M.score(S.E); if (S.E.fini) { const n = 12 - S.E.notes.length; G.msg = "🧵 Ta couture colle à " + faFmt("recoud", G.score) + (n ? " (" + n + " trait" + (n > 1 ? "s" : "") + " pas fait" + (n > 1 ? "s" : "") + ")" : "") + "."; G.finir(); } },
  toucher(G, x, y, t, type) { const S = G.s; if (t === "up") { S.doigt = S.main = null; return; } const r = avRondPoignee(x, y, type); S.doigt = r.rond; S.main = r.main; },
  dessin(G, c) { const S = G.s, M = RECOUD_MOTEUR, E = S.E, repos = E.repos > 0 || G.fin, mod = M.MOD[E.r], pr = G.enJeu && G.t < M.PREP; faFond(G, c, "recoud");
    const vu = !faVarOn(G) || repos ? 1 : avBorne(2.1 - E.k / M.HZ, 0, 1);   // 👻 la variante : le trait s'efface après 1,1 s
    mod.forEach((m, i) => { const fait = E.fait[i], a = fait && !repos ? .25 : vu; if (a > 0) { c.globalAlpha = a; c.lineCap = c.lineJoin = "round"; faLigne(c, m.l); c.strokeStyle = "rgba(255,120,60,.25)"; c.lineWidth = 22; c.stroke(); c.strokeStyle = "#1A0A08"; c.lineWidth = 11; c.stroke(); c.strokeStyle = "#FFC58A"; c.lineWidth = 2; c.setLineDash([7, 6]); c.stroke(); c.setLineDash([]); c.lineCap = "butt"; c.globalAlpha = 1; }
      if (fait) { faFil(c, fait.pts, "#FFE14A"); }
      else if (!repos) { const cours = E.cours && E.cours.i === i, bat = reduit || cours ? 1 : 1 + .14 * Math.sin(G.horloge * 6 + i); [m.l[0], m.l[m.l.length - 1]].forEach(q => { const but = cours && q === E.cours.but; c.fillStyle = "rgba(20,8,6,.7)"; c.strokeStyle = but ? "#34E6FF" : "#FFE14A"; c.lineWidth = 3; c.beginPath(); c.arc(q[0], q[1], (but ? 13 : 11) * bat, 0, 7); c.fill(); c.stroke(); avTexte(c, String(i + 1), q[0], q[1] + .5, 12, but ? "#B6F7FF" : "#FFE14A"); }); } });
    if (E.cours && E.cours.pts.length > 1) faFil(c, E.cours.pts, "#34E6FF");
    mod.forEach((m, i) => { const fait = E.fait[i]; if (!fait) return; const q = m.l[Math.floor(m.l.length * (i ? .75 : .25))], x = avBorne(q[0], 34, 286); c.fillStyle = "rgba(18,6,20,.85)"; avRond(c, x - 25, q[1] - 12, 50, 24, 12); c.fill(); avTexte(c, Math.round(100 * fait.n) + " %", x, q[1], 14, fait.n > .7 ? "#FFE14A" : fait.n > .45 ? "#FFFFFF" : "#FFB27A"); });
    if (S.doigt) { c.strokeStyle = "#FFFFFF"; c.lineWidth = 2; c.beginPath(); c.arc(S.doigt[0], S.doigt[1], 8, 0, 7); c.stroke(); c.fillStyle = E.cours ? "#34E6FF" : "#fff"; c.beginPath(); c.arc(S.doigt[0], S.doigt[1], 3, 0, 7); c.fill(); if (S.main) avPoignee(c, S.doigt[0], S.doigt[1], 8, S.main[0], S.main[1], "rgba(255,255,255,.85)"); }
    if (!G.enJeu) return; if (!repos) avBarreLimite(c, M.LIM[E.r] - E.k, M.LIM[E.r]);
    if (pr) { c.fillStyle = "rgba(18,6,20,.8)"; avRond(c, 30, 336, 260, 44, 14); c.fill(); avTexte(c, "Pars d'un rond, suis le trait", 160, 350, 15); avTexte(c, document.documentElement.classList.contains("ordi") ? "garde le bouton appuyé" : "le doigt dessous, la pointe au-dessus", 160, 369, 12, "#FFE58A"); }
    else if (E.repos > 0) avTexte(c, E.fait[0] && E.fait[1] ? "Faille refermée !" : "⏱️ Trop tard", 160, 350, 17, "#FFE58A"); } };

/* ---------- les fonds (dessinés une fois) ---------- */
Object.assign(FA_FONDS_PLUS, {
  detail: () => faFondCache("detail", x => faCosmos(x, "#150A30", "#24104C", [[160, 200, 220, "rgba(181,123,255,.2)"]])),
  dechiree: () => faFondCache("dechiree", x => faCosmos(x, "#1C0C0A", "#3A1812", [[160, 120, 200, "rgba(224,112,63,.22)"], [40, 340, 120, "rgba(255,61,203,.1)"]])),
  etoiles: () => faFondCache("etoiles", x => { faCosmos(x, "#071008", "#1A3310", [[160, 40, 200, "rgba(198,255,58,.16)"], [270, 300, 130, "rgba(52,230,255,.1)"]]); x.fillStyle = "#0C1C0A"; x.beginPath(); x.moveTo(0, 400); for (let i = 0; i <= 16; i++) x.lineTo(i * 20, 372 + 10 * Math.sin(i * .9) + (i % 2) * 4); x.lineTo(320, 400); x.fill(); }),
  recoud: () => faFondCache("recoud", x => { faCosmos(x, "#160B08", "#33190E", [[160, 200, 210, "rgba(208,136,80,.2)"]]); x.strokeStyle = "rgba(255,200,150,.05)"; x.lineWidth = 1; for (let i = 0; i < 40; i++) { x.beginPath(); x.moveTo(0, i * 10); x.lineTo(320, i * 10); x.moveTo(i * 10, 0); x.lineTo(i * 10, 400); x.stroke(); } })   // la trame du tissu
});
Object.assign(FA_DEFS, { detail: FA_DETAIL, dechiree: FA_DECHIREE, etoiles: FA_ETOILES, recoud: FA_RECOUD });
Object.assign(FA_VARS, { detail: { debut(G) { G.s.miroir = true; } }, dechiree: { debut(G) { G.s.mele = true; } }, etoiles: {}, recoud: {} });
Object.assign(FA_VAR_MOTS, { detail: ["🪞", "La vue retournée !", "La photo du bas passe en miroir : gauche et droite s'échangent."], dechiree: ["🔀", "Morceaux mélangés !", "Ils tombent à la mauvaise place : reconnais quand même le lieu."],
  etoiles: ["🌪️", "La bourrasque !", "Les étoiles zigzaguent : vise le bas de leur chute."], recoud: ["👻", "La faille s'efface !", "Les traits disparaissent vite : recouds de mémoire, d'un rond à l'autre."] });
