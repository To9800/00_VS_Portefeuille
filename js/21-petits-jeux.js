/* Versus · 🎯 LES 33 PETITS JEUX DE FÉVRIER À DÉCEMBRE 2027 (Théo, 04/12/2026 : « tu me les calques avec un skin de chaque univers,
   des petites variantes pour renouveler ; prends ce qui existe déjà »). APERÇU ADMIN SEULEMENT pour l'instant.
   · 3 par mois (semaines 2, 3 et 4), chacun = une mécanique des jeux de Noël où tout le monde a le même parcours (graine fixe), sans en
     changer une ligne (js/10-avent.js) : attraper (cadeaux), voler entre les obstacles (cheminées), taper ce qui surgit (boules),
     toucher ce qui tombe (flocons), lâcher au bon moment (livraison), éviter (luge), trier (biscuits).
   · Ce qui change : le décor de l'univers du mois (ciel, lointain qui défile, sol, particules), les personnages et objets, et une VARIANTE :
     ⚡ plus rapide (le temps du jeu file plus vite), 🪞 miroir (gauche et droite inversées), 🙃 à l'envers (tout est retourné),
     🌙 nuit (on n'y voit que près de soi), 🌬️ vent (ce qui tombe dérive).
   · SEM_PREVU n'est lu QUE par l'aperçu admin (ouvrirSemaine(…, { apercu: true })) : rien n'apparaît chez un joueur, rien n'est envoyé.
     Pour ouvrir un mois aux joueurs : le passer dans SEM_JEUX ET dans le serveur (app_scripts/versus/Semaine.js, VS_SEM_JEUX + plafonds).
   Test : outils-tests/tpetits-jeux.js */
"use strict";
/* ---------- 🖼️ les personnages et objets : un emoji dessiné une fois dans une petite toile, puis recopié (rapide à chaque image) ---------- */
const PJ_EMO = new Map();
function pjEmo(c, ch, x, y, s, rot, a) {
  if (!ch) return; const k = ch + "|" + Math.round(s); let cv = PJ_EMO.get(k);
  if (!cv) { const D = Math.ceil(s * 1.5) * 2; cv = document.createElement("canvas"); cv.width = cv.height = D; const o = cv.getContext("2d");
    o.font = Math.round(s * 2) + "px 'Noto Color Emoji','Apple Color Emoji','Segoe UI Emoji',sans-serif"; o.textAlign = "center"; o.textBaseline = "middle"; o.fillText(ch, D / 2, D / 2 + s * .12);
    PJ_EMO.set(k, cv); }
  const w = cv.width / 2; c.save(); if (a !== undefined) c.globalAlpha *= a; c.translate(x, y); if (rot) c.rotate(rot); c.drawImage(cv, -w / 2, -w / 2, w, w); c.restore();
}
const pjH = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };   // un hasard fixe (le décor est le même pour tous)
const pjChoix = (l, i) => Array.isArray(l) ? l[Math.floor(pjH(i) * l.length) % l.length] : l;

/* ---------- 🌄 le décor : ciel, étoiles, lune, lointain qui défile (ox), sol, particules ---------- */
function pjFond(G, c, T, ox) {
  const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, T.ciel[0]); g.addColorStop(1, T.ciel[1]); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
  if (T.etoiles) for (let i = 0; i < 46; i++) { c.globalAlpha = .35 + .5 * Math.abs(Math.sin(G.horloge * (.6 + pjH(i + 9)) + i)); c.fillStyle = "#FFFFFF"; c.fillRect(pjH(i) * G.W, pjH(i + 50) * (T.hY || 300) * .9, 1.6, 1.6); }
  c.globalAlpha = 1;
  if (T.lune) { c.fillStyle = T.lune; c.shadowColor = T.lune; c.shadowBlur = 24; c.beginPath(); c.arc(258, 64, 22, 0, 7); c.fill(); c.shadowBlur = 0; }
  if (T.loin) pjLoin(G, c, T, ox || 0);
  if (T.sol) { c.fillStyle = T.sol; c.fillRect(0, T.solY || 372, G.W, G.H); }
}
function pjLoin(G, c, T, ox) {
  const y0 = T.hY || 300, col = T.loinC || "rgba(0,0,0,.35)", t = G.horloge; c.fillStyle = col;
  const pas = (p, f) => { const d = ((ox * .35) % p + p) % p; for (let i = -1; i < G.W / p + 2; i++) f(i * p - d, i + Math.floor(ox * .35 / p)); };
  switch (T.loin) {
    case "tours": pas(74, (x, i) => { const w = 22 + pjH(i) * 16, h = 50 + pjH(i + 3) * 90; c.fillStyle = col; c.fillRect(x, y0 - h, w, h + 400);
      c.beginPath(); c.moveTo(x - 5, y0 - h); c.lineTo(x + w / 2, y0 - h - 30 - pjH(i + 7) * 20); c.lineTo(x + w + 5, y0 - h); c.fill();
      c.fillStyle = T.fen || "#FFD36E"; for (let k = 0; k < 3; k++) if (pjH(i * 7 + k) > .45) c.fillRect(x + w / 2 - 3, y0 - h + 14 + k * 22, 6, 9); }); break;
    case "montagnes": pas(90, (x, i) => { c.beginPath(); c.moveTo(x - 60, y0 + 400); c.lineTo(x + 30, y0 - 60 - pjH(i) * 90); c.lineTo(x + 120, y0 + 400); c.fill();
      if (T.neige) { c.fillStyle = T.neige; const hy = y0 - 60 - pjH(i) * 90; c.beginPath(); c.moveTo(x + 30, hy); c.lineTo(x + 14, hy + 26); c.lineTo(x + 46, hy + 26); c.fill(); c.fillStyle = col; } }); break;
    case "collines": c.beginPath(); c.moveTo(0, G.H); for (let x = 0; x <= G.W; x += 8) c.lineTo(x, y0 - 30 * Math.sin((x + ox * .35) / 60) - 16 * Math.sin((x + ox * .35) / 23)); c.lineTo(G.W, G.H); c.fill(); break;
    case "arbres": pas(36, (x, i) => { const h = 50 + pjH(i) * 50; c.beginPath(); c.moveTo(x, y0 - h); c.lineTo(x - 16, y0 + 4); c.lineTo(x + 16, y0 + 4); c.fill(); c.fillRect(x - 3, y0, 6, 400); }); c.fillRect(0, y0 + 2, G.W, 400); break;
    case "flottantes": pas(130, (x, i) => { const y = y0 - 120 + pjH(i) * 90 + Math.sin(t * .8 + i) * 6, w = 50 + pjH(i + 2) * 40;
      c.fillStyle = col; c.beginPath(); c.ellipse(x, y, w, 16, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - w * .8, y); c.lineTo(x, y + 50 + pjH(i + 4) * 30); c.lineTo(x + w * .8, y); c.fill();
      c.strokeStyle = T.fen || "#5FE3C0"; c.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * 12, y + 8); c.lineTo(x + k * 12 + 3, y + 30 + pjH(i + k) * 30); c.stroke(); } }); break;
    case "ville": pas(48, (x, i) => { const h = 40 + pjH(i) * 70; c.fillStyle = col; c.fillRect(x, y0 - h, 42, h + 400); c.fillStyle = T.fen || "#FFD36E";
      for (let k = 0; k < 6; k++) if (pjH(i * 11 + k) > .55) c.fillRect(x + 6 + (k % 2) * 18, y0 - h + 8 + Math.floor(k / 2) * 16, 10, 8); }); break;
    case "mur": c.fillRect(0, y0 - 150, G.W, 400); c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 1;
      for (let r = 0; r < 12; r++) { const y = y0 - 150 + r * 14; c.beginPath(); c.moveTo(0, y); c.lineTo(G.W, y); c.stroke(); for (let x = (r % 2) * 20 - ((ox * .35) % 40); x < G.W; x += 40) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 14); c.stroke(); } } break;
    case "vagues": for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? col : (T.loinC2 || col); c.globalAlpha = .55 + k * .12; c.beginPath(); c.moveTo(0, G.H);
      for (let x = 0; x <= G.W; x += 8) c.lineTo(x, y0 + k * 20 + 6 * Math.sin(x / 26 + t * (1 + k * .3) + k + ox * .02)); c.lineTo(G.W, G.H); c.fill(); } c.globalAlpha = 1; break;
    case "cuisine": for (let x = 0; x < G.W; x += 26) for (let y = 0; y < y0; y += 26) { c.fillStyle = (x / 26 + y / 26) % 2 ? col : (T.loinC2 || "rgba(255,255,255,.12)"); c.fillRect(x, y, 26, 26); }
      c.fillStyle = "#6B4423"; c.fillRect(0, y0 - 6, G.W, 8); break;
    case "nebuleuse": [[80, 120, "#7A3CFF"], [240, 200, "#FF4FA3"], [160, 300, "#2FD3FF"]].forEach(([x, y, k], i) => { const r = c.createRadialGradient(x, y, 0, x, y, 130); r.addColorStop(0, k + "66"); r.addColorStop(1, k + "00"); c.fillStyle = r; c.fillRect(0, 0, G.W, G.H); });
      c.strokeStyle = "rgba(255,255,255,.12)"; c.lineWidth = 1; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(160, 200, 40 + k * 34 + (t * 12) % 34, 0, 7); c.stroke(); } break;
    case "riviere": c.fillStyle = T.loinC2 || "#5A2E14"; c.fillRect(0, y0 - 10, G.W, 400); c.strokeStyle = "rgba(255,220,180,.25)"; c.lineWidth = 2;
      for (let k = 0; k < 4; k++) { c.beginPath(); for (let x = 0; x <= G.W; x += 10) c.lineTo(x, y0 + k * 18 + 4 * Math.sin(x / 20 + t * 2 + k)); c.stroke(); }
      pas(80, (x, i) => { c.strokeStyle = "#E9E2D0"; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y0 - 10); c.lineTo(x, y0 - 70 - pjH(i) * 40); c.stroke();
        c.fillStyle = ["#FF5C8A", "#7CE0FF", "#FFD23F"][i % 3 < 0 ? 0 : i % 3]; c.beginPath(); c.arc(x, y0 - 78 - pjH(i) * 40, 13, 0, 7); c.fill(); }); break;
    case "terrier": c.fillStyle = col; c.fillRect(0, 0, 34, G.H); c.fillRect(G.W - 34, 0, 34, G.H); c.strokeStyle = T.fen || "#5A3A1E"; c.lineWidth = 2;
      for (let k = 0; k < 9; k++) { const y = ((k * 52 - ox * .6) % 470 + 470) % 470 - 30; c.beginPath(); c.moveTo(34, y); c.quadraticCurveTo(52, y + 14, 46, y + 30); c.stroke(); c.beginPath(); c.moveTo(G.W - 34, y + 20); c.quadraticCurveTo(G.W - 54, y + 34, G.W - 46, y + 52); c.stroke(); } break;
  }
}
function pjParticules(G, c, P) {
  if (!P || reduit) return; c.fillStyle = P.col;
  for (let i = 0; i < P.n; i++) { const x = ((pjH(i) * 360 + G.horloge * (P.vx || 0) * (.6 + pjH(i + 3))) % 360 + 360) % 360 - 20, y = ((pjH(i + 40) * 440 + G.horloge * (P.vy || 0) * (.6 + pjH(i + 7))) % 440 + 440) % 440 - 20;
    if (P.emo) pjEmo(c, P.emo, x, y, P.r || 10, G.horloge + i, .7); else { c.globalAlpha = .4 + .4 * pjH(i + 2); c.beginPath(); c.arc(x, y, (P.r || 1.6) * (.6 + pjH(i + 5)), 0, 7); c.fill(); } }
  c.globalAlpha = 1;
}
/* ---------- 🌙 la nuit : tout est sombre, sauf autour de soi (et ce qui brille) ---------- */
let PJ_NUIT = null;
function pjNuit(G, c, trous, a) {
  if (!PJ_NUIT) { PJ_NUIT = document.createElement("canvas"); PJ_NUIT.width = G.W * 2; PJ_NUIT.height = G.H * 2; }
  const o = PJ_NUIT.getContext("2d"); o.setTransform(2, 0, 0, 2, 0, 0); o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, G.W, G.H);
  o.fillStyle = "rgba(4,6,18," + (a || .86) + ")"; o.fillRect(0, 0, G.W, G.H); o.globalCompositeOperation = "destination-out";
  trous.forEach(h => { o.save(); o.translate(h.x, h.y); if (h.sy) o.scale(1, h.sy); const r = o.createRadialGradient(0, 0, 0, 0, 0, h.r); r.addColorStop(0, "rgba(0,0,0,1)"); r.addColorStop(.55, "rgba(0,0,0,.85)"); r.addColorStop(1, "rgba(0,0,0,0)"); o.fillStyle = r; o.beginPath(); o.arc(0, 0, h.r, 0, 7); o.fill(); o.restore(); });
  c.drawImage(PJ_NUIT, 0, 0, G.W, G.H);
}
const pjMiroir = (T, x) => T.v === "miroir" ? 320 - x : x;
function pjFantHalo(c, x, y, or) { if (!or) return; c.fillStyle = "rgba(255,210,60,.55)"; c.beginPath(); c.arc(x, y, 26, 0, 7); c.fill(); }

/* ---------- 🎨 un dessin par mécanique ; T = le thème du jeu ---------- */
const PJ_DESSIN = {
  cadeaux(G, c, dt, T) { const S = G.s, m = x => pjMiroir(T, x); pjFond(G, c, T, G.horloge * 20); pjParticules(G, c, T.part);
    pjEmo(c, T.e.lanceur, m(S.tx || 160), 52 + Math.sin(G.horloge * 3) * 3, 40, Math.sin(G.horloge * 2) * .12);
    S.l.forEach(o => o.ch ? pjEmo(c, T.e.mauvais, m(o.x), o.y, 26, Math.sin(o.y / 30) * .4) : pjEmo(c, pjChoix(T.e.bon, Math.round(o.ts * 100)), m(o.x), o.y, 28, Math.sin(o.y / 40) * .2));
    avDessinFantomes(G, c);
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(m(S.hx), 382, 34, 7, 0, 0, 7); c.fill();
    pjEmo(c, T.e.joueur, m(S.hx), 354, 50);
    c.save(); if (T.v === "miroir") { c.translate(320, 0); c.scale(-1, 1); } avMajEclats(G, c, dt); c.restore(); },
  cheminees(G, c, dt, T) { const S = G.s; c.save(); if (T.v === "envers") { c.translate(0, G.H); c.scale(1, -1); }
    pjFond(G, c, T, S.d); pjParticules(G, c, T.part);
    S.o.forEach(o => { const h = o.cy - o.gap / 2, b = o.cy + o.gap / 2;
      [[0, h], [b, G.H]].forEach(([y1, y2], k) => { c.fillStyle = T.col; c.fillRect(o.x - 26, y1, 52, y2 - y1); c.fillStyle = "rgba(0,0,0,.22)"; c.fillRect(o.x + 14, y1, 12, y2 - y1);
        c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 1; for (let y = y1 + 12; y < y2; y += 16) { c.beginPath(); c.moveTo(o.x - 26, y); c.lineTo(o.x + 26, y); c.stroke(); }
        const cy = k ? y1 : y2; c.fillStyle = T.colCap || T.col; avRond(c, o.x - 32, k ? cy : cy - 14, 64, 14, 4); c.fill();
        if (T.e.cap) pjEmo(c, T.e.cap, o.x, k ? cy - 12 : cy + 12, 22, k ? 0 : Math.PI); }); });
    c.save(); c.translate(80, S.y); c.rotate(avBorne(S.vy / 900, -.4, .5)); pjEmo(c, T.e.joueur, 0, 0, 34, 0, G.inv > 0 && G.inv < AV_INVINCIBLE ? .5 + .5 * Math.sin(G.horloge * 30) : 1); c.restore();
    c.restore(); semFantomesScore(G, c); },
  boules(G, c, dt, T) { const S = G.s; pjFond(G, c, T, G.horloge * 6); c.fillStyle = T.terre; c.fillRect(0, 150, G.W, G.H - 150); pjParticules(G, c, T.part);
    S.tr.forEach(t => { c.save(); c.beginPath(); c.rect(t.x - 50, t.y - 92, 100, 92); c.clip();
      if (t.type) pjEmo(c, t.type === "lutin" ? pjChoix(T.e.cible, Math.round(t.t0 * 10)) : T.e.piege, t.x, t.y + 6 - t.h * 46, 46);
      c.restore(); c.fillStyle = T.cache; c.beginPath(); c.ellipse(t.x, t.y + 4, 48, 20, 0, Math.PI, 0); c.fill(); c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(t.x, t.y + 6, 48, 8, 0, 0, Math.PI); c.fill();
      if (T.e.cacheDeco) pjEmo(c, T.e.cacheDeco, t.x + 30, t.y - 6, 16); });
    S.spl.forEach(s => pjEmo(c, T.e.coup || "💥", s.x, s.y, 30 * (1.2 - s.v), 0, Math.min(1, s.v * 2.5))); semFantomesScore(G, c); },
  flocons(G, c, dt, T) { const S = G.s; pjFond(G, c, T, G.horloge * 8); pjParticules(G, c, T.part);
    if (T.v === "vent" && S.vent) { c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const y = 70 + pjH(i) * 280, x = ((pjH(i + 3) * 400 + G.horloge * S.vent * 4) % 400 + 400) % 400 - 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sign(S.vent) * 34, y); c.stroke(); } }
    c.fillStyle = T.base || "rgba(0,0,0,.3)"; c.fillRect(0, G.H - 26, G.W, 26); if (T.e.base) for (let x = 14; x < G.W; x += 34) pjEmo(c, T.e.base, x, G.H - 20, 18);
    S.f.forEach(f => pjEmo(c, f.or ? T.e.or : pjChoix(T.e.bon, Math.round(f.t0 * 100)), f.x, f.y, f.r * 2.1, Math.sin(G.horloge * 2 + f.w) * .3));
    if (T.v === "nuit") pjNuit(G, c, S.f.map(f => ({ x: f.x, y: f.y, r: f.or ? 64 : 52 })).concat([{ x: 160, y: G.H, r: 70, sy: .5 }]), .9);
    avMajEclats(G, c, dt); semFantomesScore(G, c); },
  livraison(G, c, dt, T) { const S = G.s; pjFond(G, c, T, S.d); pjParticules(G, c, T.part); c.fillStyle = T.sol2 || "#2A2A2A"; c.fillRect(0, G.H - 40, G.W, 40);
    S.m.forEach((m, k) => { const y = G.H - 40 - m.h, i = Math.round(m.p);
      c.fillStyle = pjChoix(T.bat, i); c.fillRect(m.x, y, 70, m.h + 10); c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(m.x + 56, y, 14, m.h + 10);
      c.fillStyle = T.toit; if (T.toitForme === "plat") c.fillRect(m.x - 4, y - 6, 78, 8); else { c.beginPath(); c.moveTo(m.x - 6, y + 2); c.lineTo(m.x + 35, y - 20); c.lineTo(m.x + 76, y + 2); c.fill(); }
      c.fillStyle = m.servie ? (T.fen || "#FFD36E") : m.ratee ? "#2A2F3A" : "rgba(0,0,0,.35)"; c.fillRect(m.x + 12, y + 18, 14, 14); c.fillRect(m.x + 44, y + 18, 14, 14); });
    S.m.forEach(m => { const y = G.H - 40 - m.h, x = m.x + m.cx; c.fillStyle = T.chem; c.fillRect(x - 11, y - 26, 22, 28); c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(x - 13, y - 28, 26, 5);
      pjEmo(c, m.servie ? T.e.servi : T.e.cible, x, y - 36, 20); });
    S.c.forEach(o => pjEmo(c, T.e.colis, o.x, o.y, 18, o.vy / 400));
    pjEmo(c, T.e.joueur, 80, 70 + (reduit ? 0 : Math.sin(G.horloge * 3) * 4), 40); avMajEclats(G, c, dt); semFantomesScore(G, c); },
  luge(G, c, dt, T) { const S = G.s; c.fillStyle = T.plan; c.fillRect(0, 0, G.W, G.H);
    c.strokeStyle = T.rides || "rgba(0,0,0,.08)"; c.lineWidth = 2; const dd = S.d % 44;
    for (let k = -1; k < 11; k++) { const y = k * 44 - dd + 30; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= G.W; x += 40) c.quadraticCurveTo(x + 20, y + (k % 2 ? 7 : -7), x + 40, y); c.stroke(); }
    if (T.loin === "terrier") pjLoin(G, c, T, S.d);
    if (T.e.bord) for (let k = 0; k < 6; k++) { const y = ((k * 90 - S.d) % 540 + 540) % 540 - 60; pjEmo(c, pjChoix(T.e.bord, k), 10, y, 22); pjEmo(c, pjChoix(T.e.bord, k + 3), 310, y + 45, 22); }
    c.strokeStyle = T.trace || "rgba(0,0,0,.25)"; c.lineWidth = 3; [-6, 6].forEach(dx => { c.beginPath(); S.tr.forEach((p, i) => i ? c.lineTo(p[0] + dx, p[1]) : c.moveTo(p[0] + dx, p[1])); c.stroke(); });
    S.o.forEach(o => pjEmo(c, o.roc ? T.e.obst[1] : T.e.obst[0], o.x, o.y, o.r * 2.2, Math.sin(o.t0 * 7) * .3));
    avDessinFantomes(G, c);
    pjEmo(c, T.e.joueur, S.x, 104, 34, avBorne((S.c - S.x) / 120, -.5, .5), G.inv > 0 && G.inv < AV_INVINCIBLE ? .5 + .5 * Math.sin(G.horloge * 30) : 1);
    pjParticules(G, c, T.part);
    if (T.v === "nuit") pjNuit(G, c, [{ x: S.x, y: 104, r: 46 }, { x: S.x, y: 250, r: 150, sy: 1.25 }], .88); },
  biscuits(G, c, dt, T) { const S = G.s; pjFond(G, c, T, G.horloge * 10); pjParticules(G, c, T.part);
    pjEmo(c, T.e.source, 160, 66, 54, Math.sin(G.horloge * 2) * .08);
    [[70, 0], [250, 1]].forEach(([x, k]) => { c.fillStyle = T.bac; c.beginPath(); c.ellipse(x, 340, 58, 16, 0, 0, 7); c.fill(); c.strokeStyle = "rgba(0,0,0,.2)"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, 340, 46, 11, 0, 0, 7); c.stroke();
      pjEmo(c, T.e.tri[k][0], x - 36, 378, 16); avTexte(c, T.tri[k], x - 24, 380, 12, T.triTxt || "#fff", "left");
      for (let i = 0; i < Math.min(5, S.ok[k]); i++) pjEmo(c, T.e.tri[k][i % T.e.tri[k].length], x - 24 + i * 12, 332 - i * 2, 16); });
    c.setLineDash([5, 7]); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(160, 120); c.lineTo(160, 390); c.stroke(); c.setLineDash([]);
    if (S.brule) { pjEmo(c, T.e.rate || "💨", S.brule.x, S.brule.y, 40, 0, Math.min(1, S.brule.v * 2.5)); }
    if (S.b) pjEmo(c, pjChoix(T.e.tri[S.b.k], S.b.i * 7), S.b.x, S.b.y, 46, S.b.a);
    avMajEclats(G, c, dt); semFantomesScore(G, c); }
};
/* ---------- 🎛️ les plafonds (une partie au-dessus est refusée, comme pour janvier ; le serveur devra avoir les mêmes) ---------- */
function pjFloconsMax(id, cle, d) {   // le maximum EXACT, comme semTempeteMax, avec la graine de CE jeu
  const rp = avParcours("sem·" + id + "·" + cle), F = { t: -1e9, q: [] }; let tn = 0, tot = 0;
  while (tn <= d) { rp(); const v = Math.min(700, 45 + rp() * 40 + tn * 2.2); rp(); const or = rp() < .12; rp();
    if (avFile(F, tn, [tn + AV_REACTION, tn + 316 / v - .03])) { tot += or ? 3 : 1; tn += tn < 73.85 ? Math.max(.12, .6 - tn * .0065) : Math.max(.02, .12 - (tn - 73.85) * .0005); } else tn += .04; }
  return tot;
}
const PJ_PLAFOND = {
  cadeaux: () => d => Math.ceil(20 + Math.min(5.5 * d, 2 * d + .03 * d * d)), luge: () => d => Math.floor(avLugeD(d + 1) / 10) + 10,
  flocons: id => (d, cle) => pjFloconsMax(id, cle || semCleDe(id), d + .01), cheminees: () => d => Math.ceil(d * 3) + 3,
  boules: () => d => Math.ceil(d * 40) + 10, livraison: () => d => Math.ceil(d * 5) + 5, biscuits: () => d => Math.ceil(d * 10) + 5
};
const PJ_VAR = { vite: "⚡ Plus rapide", miroir: "🪞 Miroir : gauche et droite inversées", envers: "🙃 Tout est à l'envers", nuit: "🌙 De nuit : on n'y voit que de près", vent: "🌬️ Le vent fait dériver" };

/* ---------- 📜 les 33 jeux : mécanique de Noël + univers + variante ---------- */
const PJ = [
  // ——— février · le château des sorciers (hiboux, balais, lumière de bougies)
  [202702, 2, "hiboux", "flocons", { nom: "Le courrier des hiboux", ico: "🦉", unite: "lettres", v: "vent",
    aide: "Les lettres pleuvent sur la grande salle : touche-les avant qu'elles ne touchent le sol. Les lettres au sceau d'or valent 3 ! Le vent les fait dériver. 3 vies.",
    ciel: ["#141A3A", "#3E3F73"], etoiles: true, lune: "#FFF3C4", loin: "tours", loinC: "#0E1230", fen: "#FFC94A", hY: 330, base: "#2A1E14", part: { n: 14, col: "#FFE9A8", vy: -12, r: 1.4 },
    e: { bon: ["✉️", "📜"], or: "🪶", base: "🕯️" } }],
  [202702, 3, "balai", "cheminees", { nom: "Le vol au-dessus des tours", ico: "🧹", unite: "tours",
    aide: "Touche l'écran pour remonter sur ton balai : passe entre les tours du château sans les toucher. 3 vies : chaque choc en coûte une.",
    ciel: ["#0B1030", "#33336A"], etoiles: true, lune: "#FFF3C4", loin: "montagnes", loinC: "#121637", hY: 360, col: "#5B5470", colCap: "#7A6F90", part: { n: 10, col: "#FFE9A8", vx: -18, r: 1.2 },
    e: { joueur: "🧙", cap: "🕯️" } }],
  [202702, 4, "choixpeau", "biscuits", { nom: "Le choixpeau répartit", ico: "🎩", unite: "élèves", v: "vite", k: 1.12,
    aide: "Le choixpeau envoie chaque élève dans sa maison : touche à gauche pour le lion, à droite pour le serpent. 3 vies : une erreur ou un élève oublié en coûte une. Un peu plus rapide que Noël !",
    ciel: ["#2A1E3A", "#4A3048"], loin: "tours", loinC: "rgba(0,0,0,.35)", fen: "#FFC94A", hY: 250, bac: "#E9DCC0", triTxt: "#FFE9C2", tri: ["lion", "serpent"], part: { n: 12, col: "#FFE9A8", vy: -10 },
    e: { source: "🎩", tri: [["🦁", "🟥"], ["🐍", "🟩"]], rate: "💨" } }],
  // ——— mars · de l'autre côté du miroir (cartes, chat qui sourit, terrier)
  [202703, 2, "cartes", "cadeaux", { nom: "La pluie de cartes", ico: "🃏", unite: "cartes", v: "miroir",
    aide: "Les cartes de la Reine tombent : glisse le chapeau pour attraper les cœurs, évite les piques ! De l'autre côté du miroir, gauche et droite sont inversées. 3 vies.",
    ciel: ["#FFD6E8", "#B9E6FF"], loin: "collines", loinC: "#7BC67B", hY: 330, sol: "#5FA85F", solY: 380, part: { n: 10, emo: "🌹", vx: 8, vy: 20, r: 8 },
    e: { lanceur: "👸", bon: ["♥️", "🃏"], mauvais: "♠️", joueur: "🎩" } }],
  [202703, 3, "chat", "boules", { nom: "Le chat qui sourit", ico: "😺", unite: "chats",
    aide: "Le chat sourit dans les rosiers puis disparaît : touche-le avant qu'il ne s'efface ! Pas le flamant de la Reine. 3 vies : un chat échappé ou un flamant touché en coûte une.",
    ciel: ["#F7C6E0", "#C9F0D8"], loin: "collines", loinC: "#9AD39A", hY: 160, terre: "#78B86C", cache: "#3E8E41", coup: "✨",
    e: { cible: ["😺", "😸"], piege: "🦩", cacheDeco: "🌹" } }],
  [202703, 4, "terrier", "luge", { nom: "La chute dans le terrier", ico: "🐇", unite: "m", v: "vite", k: 1.1,
    aide: "Tu tombes dans le terrier : glisse le doigt pour éviter les horloges et les théières qui remontent. 3 vies. Ça tombe de plus en plus vite !",
    plan: "#6B4A2E", rides: "rgba(0,0,0,.12)", loin: "terrier", loinC: "#4A311C", fen: "#2E1E10", trace: "rgba(255,230,200,.25)",
    e: { joueur: "👧", obst: ["⏰", "🫖"], bord: ["🍄", "🗝️", "🃏"] } }],
  // ——— avril · la terre du milieu (anneau, feux d'alerte, forêts)
  [202704, 2, "gue", "luge", { nom: "La fuite vers le gué", ico: "🐎", unite: "m",
    aide: "Galope vers le gué : glisse le doigt pour éviter les arbres et les rochers. 3 vies : chaque choc en coûte une. Ça accélère sans fin !",
    plan: "#5E7A3A", rides: "rgba(0,0,0,.1)", trace: "rgba(60,40,20,.35)",
    e: { joueur: "🐎", obst: ["🌲", "🪨"], bord: ["🌿", "🍂"] } }],
  [202704, 3, "feux", "livraison", { nom: "Les feux d'alerte", ico: "🔥", unite: "feux", v: "vite", k: 1.08,
    aide: "L'aigle survole les sommets : touche pour lâcher une flamme pile dans chaque brasier. 3 vies : un brasier qui passe sans s'allumer en coûte une.",
    ciel: ["#2B2A4A", "#C97A4A"], loin: "montagnes", loinC: "#3A3248", neige: "#E9E6F0", hY: 300, sol2: "#4A4038", bat: ["#7A6F66", "#8A7E70", "#6A6058"], toit: "#5A5048", toitForme: "plat", chem: "#5A4A40", fen: "#FFB347",
    e: { joueur: "🦅", colis: "🔥", cible: "🪵", servi: "🔥" } }],
  [202704, 4, "anneau", "flocons", { nom: "Les flèches dans la nuit", ico: "🏹", unite: "flèches", v: "nuit",
    aide: "Les flèches pleuvent sur la forteresse, dans la nuit : touche-les avant qu'elles ne tombent ! L'anneau d'or vaut 3. On ne voit que ce qui brille. 3 vies.",
    ciel: ["#0C1018", "#2A2E3A"], etoiles: true, loin: "montagnes", loinC: "#161A24", hY: 320, base: "#3A3A40", part: { n: 8, col: "#FFAA55", vy: -20 },
    e: { bon: ["🏹", "🗡️"], or: "💍", base: "🛡️" } }],
  // ——— mai · la planète bleue (montagnes flottantes, graines lumineuses)
  [202705, 2, "ikran", "cheminees", { nom: "Le vol entre les montagnes flottantes", ico: "🐉", unite: "passages", v: "vite", k: 1.05,
    aide: "Touche l'écran pour remonter : vole entre les montagnes flottantes sans les toucher. 3 vies : chaque choc en coûte une.",
    ciel: ["#0E3A5A", "#4FB3C9"], loin: "flottantes", loinC: "rgba(20,60,60,.6)", fen: "#5FE3C0", hY: 330, col: "#3E6A4A", colCap: "#5FA070", part: { n: 16, col: "#B8FFF0", vx: -10, vy: -6, r: 1.6 },
    e: { joueur: "🐉", cap: "🌿" } }],
  [202705, 3, "graines", "flocons", { nom: "Les graines de l'Arbre", ico: "🌱", unite: "graines", v: "vent",
    aide: "Les graines sacrées descendent de l'Arbre : touche-les avant qu'elles ne touchent le sol. Les dorées valent 3 ! Le vent les fait dériver. 3 vies.",
    ciel: ["#071A2E", "#123E4A"], etoiles: true, loin: "arbres", loinC: "#0A2A2A", hY: 340, base: "#0E3A2A", part: { n: 22, col: "#7CF7FF", vy: -8, vx: 4, r: 1.8 },
    e: { bon: ["🪼", "🌱"], or: "🌟", base: "🍄" } }],
  [202705, 4, "fruits", "cadeaux", { nom: "La cueillette de la forêt", ico: "🍇", unite: "fruits",
    aide: "Le grand oiseau lâche des fruits : glisse le panier pour les attraper, évite les scorpions. 3 vies : un fruit perdu ou un scorpion attrapé en coûte une.",
    ciel: ["#0A2A3A", "#1E6A5A"], loin: "arbres", loinC: "#0A3A30", hY: 330, sol: "#0E4A3A", solY: 378, part: { n: 18, col: "#7CF7FF", vy: -10, r: 1.6 },
    e: { lanceur: "🦜", bon: ["🍇", "🫐", "🍈"], mauvais: "🦂", joueur: "🧺" } }],
  // ——— juin · la galaxie lointaine (vaisseaux, droïdes, cristaux)
  [202706, 2, "asteroides", "luge", { nom: "Le champ d'astéroïdes", ico: "☄️", unite: "km", v: "vite", k: 1.12,
    aide: "Pilote ton vaisseau dans le champ d'astéroïdes : glisse le doigt pour les éviter. 3 vies. Plus rapide que d'habitude !",
    plan: "#0A0E1E", rides: "rgba(120,160,255,.06)", trace: "rgba(120,200,255,.5)", part: { n: 40, col: "#FFFFFF", vy: -120, r: 1 },
    e: { joueur: "🚀", obst: ["🪨", "☄️"], bord: ["🛰️", "🪐", "✨"] } }],
  [202706, 3, "droides", "boules", { nom: "Les droïdes en embuscade", ico: "🤖", unite: "droïdes",
    aide: "Les droïdes surgissent derrière les caisses : touche-les avant qu'ils ne se cachent ! Pas l'astronaute, c'est un allié. 3 vies.",
    ciel: ["#1A1E2A", "#3A4258"], loin: "ville", loinC: "#22283A", fen: "#7FD3FF", hY: 160, terre: "#4A5060", cache: "#6A7080", coup: "⚡",
    e: { cible: ["🤖", "👾"], piege: "🧑‍🚀", cacheDeco: "🔩" } }],
  [202706, 4, "cristaux", "biscuits", { nom: "Le tri des cristaux", ico: "💎", unite: "cristaux", v: "vite", k: 1.15,
    aide: "La mine livre des cristaux : touche à gauche pour les bleus, à droite pour les rouges. 3 vies : une erreur ou un cristal oublié en coûte une. Plus rapide !",
    ciel: ["#0A0E1E", "#2A3050"], etoiles: true, loin: "nebuleuse", hY: 300, bac: "#3A4060", triTxt: "#CFE6FF", tri: ["bleus", "rouges"],
    e: { source: "🛸", tri: [["💎", "🔷", "🔵"], ["🔴", "♦️", "🟥"]], rate: "💥" } }],
  // ——— juillet · la cuisine du grand chef (ingrédients, service)
  [202707, 2, "ingredients", "cadeaux", { nom: "Les ingrédients qui volent", ico: "🍅", unite: "ingrédients",
    aide: "Le petit chef lance les ingrédients du haut de l'étagère : glisse la casserole pour les attraper, évite les balais. 3 vies.",
    ciel: ["#FFF3E0", "#FFD9B0"], loin: "cuisine", loinC: "#F2E6D0", loinC2: "#E0D0B0", hY: 360, sol: "#B5651D", solY: 380,
    e: { lanceur: "🐀", bon: ["🍅", "🧀", "🍄", "🧄"], mauvais: "🧹", joueur: "🍲" } }],
  [202707, 3, "service", "biscuits", { nom: "Sucré ou salé ?", ico: "🧀", unite: "plats", v: "vite", k: 1.1,
    aide: "Les plats sortent du four : touche à gauche pour le salé, à droite pour le sucré. 3 vies : une erreur ou un plat oublié en coûte une.",
    ciel: ["#FFF3E0", "#F2D0A0"], loin: "cuisine", loinC: "#F7EEDD", loinC2: "#E8D8B8", hY: 250, bac: "#FFFFFF", triTxt: "#7A3B2A", tri: ["salé", "sucré"],
    e: { source: "🧑‍🍳", tri: [["🧀", "🥖", "🍅", "🍄"], ["🍰", "🍓", "🍫", "🍮"]], rate: "💨" } }],
  [202707, 4, "tables", "livraison", { nom: "Le grand service", ico: "🍽️", unite: "tables",
    aide: "Du lustre, le petit chef lâche un plat pile sur chaque table qui passe. 3 vies : une table servie trop tard en coûte une. Ça accélère sans fin !",
    ciel: ["#3A1E14", "#7A4A2A"], loin: "cuisine", loinC: "#5A3420", loinC2: "#4A2A18", hY: 220, sol2: "#3A2418", bat: ["#F7EEDD", "#EFE2C8"], toit: "#B5651D", toitForme: "plat", chem: "#E8E0D0", fen: "#FFD36E",
    e: { joueur: "🐀", colis: "🍲", cible: "🍽️", servi: "⭐" } }],
  // ——— août · la petite ville et l'autre monde (vélos, guirlandes, envers)
  [202708, 2, "lumieres", "flocons", { nom: "Les lumières qui parlent", ico: "💡", unite: "lumières", v: "nuit",
    aide: "Dans le noir, les ampoules tombent de la guirlande : touche-les avant qu'elles ne s'écrasent. Les rouges valent 3 ! On ne voit que ce qui brille. 3 vies.",
    ciel: ["#120A14", "#2A1420"], loin: "ville", loinC: "#1A0E16", fen: "#FFB347", hY: 340, base: "#2A1A14",
    e: { bon: ["💡"], or: "🔴", base: "🪴" } }],
  [202708, 3, "velos", "luge", { nom: "La fuite à vélo", ico: "🚲", unite: "m", v: "nuit",
    aide: "Fonce à vélo dans la forêt, de nuit : glisse le doigt pour éviter les arbres et les barrières. Seul ton phare éclaire. 3 vies.",
    plan: "#1E2A1A", rides: "rgba(255,255,255,.05)", trace: "rgba(200,200,160,.3)",
    e: { joueur: "🚲", obst: ["🌲", "🚧"], bord: ["🌲", "🍂"] } }],
  [202708, 4, "envers", "cheminees", { nom: "L'Envers", ico: "🙃", unite: "passages", v: "envers",
    aide: "Tout est à l'envers ! Touche l'écran pour te propulser et passe entre les lianes de l'autre monde. 3 vies : chaque choc en coûte une.",
    ciel: ["#0A0E1A", "#2A1A2E"], loin: "ville", loinC: "#160E1E", fen: "#5A2A4A", hY: 340, col: "#3A2A3A", colCap: "#5A3A4A", part: { n: 26, col: "#C9B8D8", vy: 14, vx: 6, r: 1.4 },
    e: { joueur: "🧒", cap: "🕸️" } }],
  // ——— septembre · l'odyssée (mer, cyclope, dieux)
  [202709, 2, "ecueils", "luge", { nom: "Entre les écueils", ico: "⛵", unite: "milles", v: "vite", k: 1.08,
    aide: "Dirige le navire entre les rochers et les tourbillons : glisse le doigt. 3 vies : chaque choc en coûte une. Ça accélère sans fin !",
    plan: "#1F6FA8", rides: "rgba(255,255,255,.18)", trace: "rgba(255,255,255,.55)",
    e: { joueur: "⛵", obst: ["🌀", "🪨"], bord: ["🐬", "🐚"] } }],
  [202709, 3, "moutons", "boules", { nom: "Les moutons du cyclope", ico: "🐑", unite: "moutons",
    aide: "Les moutons sortent de derrière les rochers : touche-les pour t'y accrocher et fuir la grotte ! Pas l'œil du cyclope. 3 vies.",
    ciel: ["#3A2E22", "#7A6040"], loin: "montagnes", loinC: "#4A3A2A", hY: 160, terre: "#8A7050", cache: "#6A5A48", coup: "💨",
    e: { cible: ["🐑", "🐏"], piege: "👁️", cacheDeco: "🪨" } }],
  [202709, 4, "outres", "cadeaux", { nom: "Le cadeau des vents", ico: "🏺", unite: "amphores",
    aide: "Le dieu des vents lâche des amphores : glisse le navire pour les attraper, évite les éclairs. 3 vies.",
    ciel: ["#6FB8E8", "#D8F0FF"], loin: "vagues", loinC: "#2E7DB8", loinC2: "#1F5F98", hY: 340, part: { n: 6, emo: "☁️", vx: 14, r: 14 },
    e: { lanceur: "🌬️", bon: ["🏺", "🍇", "🫒"], mauvais: "⚡", joueur: "⛵" } }],
  // ——— octobre · la chocolaterie (rivière de chocolat, bonbons, ticket d'or)
  [202710, 2, "chocolat", "cadeaux", { nom: "Les tablettes en cascade", ico: "🍫", unite: "tablettes", v: "vite", k: 1.1,
    aide: "La machine lâche des tablettes : glisse le chariot pour les attraper, évite les vers ! 3 vies. Plus rapide que d'habitude.",
    ciel: ["#FFE8F0", "#FFD0E0"], loin: "riviere", loinC2: "#6A3418", hY: 330, sol: "#5A2E14", solY: 380,
    e: { lanceur: "🏭", bon: ["🍫", "🍬", "🍭"], mauvais: "🐛", joueur: "🛒" } }],
  [202710, 3, "bonbons", "biscuits", { nom: "Le tri des bonbons", ico: "🍭", unite: "bonbons", v: "vite", k: 1.15,
    aide: "La machine sort des sucreries : touche à gauche pour les sucettes, à droite pour le chocolat. 3 vies : une erreur ou un bonbon oublié en coûte une.",
    ciel: ["#FFF0F6", "#FFD6EA"], loin: "riviere", loinC2: "#7A3C1C", hY: 300, bac: "#FFFFFF", triTxt: "#7A3B2A", tri: ["sucettes", "chocolat"],
    e: { source: "🏭", tri: [["🍭", "🍬"], ["🍫", "🍩"]], rate: "💨" } }],
  [202710, 4, "ticket", "flocons", { nom: "La pluie de bonbons", ico: "🎟️", unite: "bonbons", v: "vent",
    aide: "Il pleut des bonbons : touche-les avant qu'ils ne tombent dans la rivière ! Le ticket d'or vaut 3. Le vent les fait dériver. 3 vies.",
    ciel: ["#FFE0EE", "#FFC4DE"], loin: "riviere", loinC2: "#6A3418", hY: 320, base: "#5A2E14",
    e: { bon: ["🍬", "🍭", "🧁"], or: "🎟️", base: "🍫" } }],
  // ——— novembre · les titans (mur, cape verte, grappins)
  [202711, 2, "grappin", "cheminees", { nom: "Le vol au grappin", ico: "🪝", unite: "passages", v: "vite", k: 1.1,
    aide: "Touche l'écran pour lancer ton grappin et remonter : passe entre les toits sans les toucher. 3 vies : chaque choc en coûte une.",
    ciel: ["#6A8AA8", "#D8C8A8"], loin: "mur", loinC: "#B8A890", hY: 330, col: "#8A6A4A", colCap: "#A88A6A", part: { n: 8, col: "#FFFFFF", vx: -40, r: 1.2 },
    e: { joueur: "🦸", cap: "🧱" } }],
  [202711, 3, "titans", "boules", { nom: "Les titans derrière le mur", ico: "👹", unite: "titans",
    aide: "Les titans surgissent derrière le mur : touche-les avant qu'ils ne redescendent ! Pas les soldats. 3 vies.",
    ciel: ["#8AA0B8", "#E0D0B0"], loin: "mur", loinC: "#A89880", hY: 170, terre: "#9A8A70", cache: "#7A6A58", coup: "💥",
    e: { cible: ["👹", "🧌"], piege: "💂", cacheDeco: "🧱" } }],
  [202711, 4, "charge", "luge", { nom: "La charge à cheval", ico: "🐎", unite: "m", v: "miroir",
    aide: "Le bataillon charge hors du mur : glisse le doigt pour éviter les rochers et les pieds de titans. Attention, gauche et droite sont inversées ! 3 vies.",
    plan: "#8A9A5A", rides: "rgba(0,0,0,.08)", trace: "rgba(60,40,20,.35)",
    e: { joueur: "🐎", obst: ["🦶", "🪨"], bord: ["🌾", "🌿"] } }],
  // ——— décembre · le multivers (portails, araignées, fragments)
  [202712, 2, "portails", "boules", { nom: "Les portails", ico: "🌀", unite: "intrus",
    aide: "Des intrus d'autres mondes sortent des portails : touche-les avant qu'ils ne repartent ! Pas le chat. 3 vies.",
    ciel: ["#1A0A2E", "#3A1A5A"], loin: "nebuleuse", hY: 150, terre: "#2A1A4A", cache: "#5A2A8A", coup: "💫",
    e: { cible: ["👾", "🕷️", "👽"], piege: "🐈", cacheDeco: "🌀" } }],
  [202712, 3, "fragments", "flocons", { nom: "Les fragments du multivers", ico: "💠", unite: "fragments", v: "nuit",
    aide: "Le multivers se brise : touche les fragments avant qu'ils ne disparaissent au sol. Les étoiles valent 3 ! Dans le noir, seuls les fragments brillent. 3 vies.",
    ciel: ["#0A0A1E", "#2A0A3A"], etoiles: true, loin: "nebuleuse", hY: 300, base: "#1A0A2E",
    e: { bon: ["💠", "🔷", "🔶"], or: "⭐", base: "🌀" } }],
  [202712, 4, "toile", "cadeaux", { nom: "La toile entre les mondes", ico: "🕸️", unite: "fragments", v: "miroir",
    aide: "Les mondes se mélangent : glisse la toile pour attraper les fragments, évite les bombes. En miroir : gauche et droite sont inversées ! 3 vies.",
    ciel: ["#2A0A3A", "#FF4FA3"], loin: "ville", loinC: "#1A0A2A", fen: "#2FD3FF", hY: 340, part: { n: 14, col: "#FFFFFF", vy: 30, r: 1.2 },
    e: { lanceur: "🌀", bon: ["💠", "⭐", "🔷"], mauvais: "💣", joueur: "🕸️" } }]
];

/** SEM_PREVU[mois][semaine] = id (aperçu admin seulement) ; janvier reste dans SEM_JEUX (js/17-semaine.js) */
const SEM_PREVU = {};
PJ.forEach(([mois, s, id, mec, T]) => {
  (SEM_PREVU[mois] = SEM_PREVU[mois] || {})[s] = id;
  const base = JEUX_AVENT[mec], k = T.v === "vite" ? (T.k || 1.1) : 1, pos = mec === "cadeaux" || mec === "luge";
  const B = { nom: T.nom, ico: T.ico, base: mec, unite: T.unite, max: 200000, variante: T.v ? PJ_VAR[T.v] : "", aide: T.aide + (T.v ? " " + PJ_VAR[T.v].split(" ")[0] : ""),
    plafond: PJ_PLAFOND[mec](id), chocVie: mec === "luge" || mec === "cheminees", mineVie: mec === "cadeaux", suitX: pos,
    dessin(G, c, dt) { PJ_DESSIN[mec](G, c, dt, T); } };
  if (k !== 1 || T.v === "vent" || mec === "cheminees") B.maj = (G, dt) => {
    if (k !== 1) G.t += dt * (k - 1);   // ⚡ le temps du jeu file plus vite : tout (chutes, vitesse, cadence) suit, et reste le même pour tous
    const v0 = G.vies; base.maj(G, dt * k);
    if (T.v === "vent") { const S = G.s; S.vent = 46 * Math.sin(G.t * .32 + 1.3) + 18 * Math.sin(G.t * .9); S.f.forEach(f => f.x = avBorne(f.x + S.vent * dt * k, 22, 298)); }
    if (mec === "cheminees" && G.vies < v0) { const S = G.s; if (S.y > G.H - 40 || S.y < 0) { S.y = 200; S.vy = -180; } } };   // 🪶 après un choc au bord, on repart du milieu
  if (T.v === "miroir") B.toucher = (G, x, y, t) => base.toucher(G, 320 - x, y, t);
  if (pos) { const jY = mec === "cadeaux" ? 354 : 104, jS = mec === "cadeaux" ? 50 : 34;
    Object.assign(B, { fantX: mec === "cadeaux" ? G => pjMiroir(T, G.s.hx) : G => pjMiroir(T, G.s.x), fantY: mec === "cadeaux" ? 318 : 76, legY: mec === "cadeaux" ? 84 : 44,
      fantTxt: or => or ? "#FFE596" : "#FFFFFF", fantDessin(c, x, or) { pjFantHalo(c, x, jY, or); pjEmo(c, T.e.joueur, x, jY, jS); } }); }
  else Object.assign(B, { fantScore: true, fantX: G => G.score });
  SEM_DEFS[id] = B;
  SEM_AP_CLAS[id] = [["Pilote A", 0], ["Pilote B", 0], ["Pilote C", 0]].map(([n], i) => [n, Math.round((60 - i * 17) * (mec === "luge" ? 30 : 1))]);
});
/** les mois de l'aperçu admin : janvier (SEM_JEUX) puis février → décembre (SEM_PREVU) */
function semJeuApercu(mois, s) { return ((SEM_JEUX[mois] || {})[s]) || ((SEM_PREVU[mois] || {})[s]) || null; }
