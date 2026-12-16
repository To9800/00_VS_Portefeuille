// 🍫 Le toboggan de chocolat : prototype de grand jeu (octobre 2027, la chocolaterie)
(function () {
window.PROTOS = window.PROTOS || {};
PROTOS["toboggan"] = function (canvas) {
  const ctx = canvas.getContext("2d");
  const dpr = canvas.width / 360;
  const W = 360, H = 600, HZ = 250;
  const SEG = 200, ROADW = 900, CAMH = 1000, CAMD = 0.84, PZ = CAMH * CAMD, DRAW = 110;
  const L = 5000, FINZ = L * SEG, CF = 0.14;
  let raf = 0, alive = true, last = 0;

  // ---------- hasard reproductible ----------
  function mkR(seed) { return function () { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const R = mkR(20271031);

  // ---------- la piste ----------
  const segs = [];
  const lastY = () => segs.length ? segs[segs.length - 1].y2 : 0;
  function add(curve, y) { const i = segs.length; segs.push({ i, y1: lastY(), y2: y, curve, spr: [], p1: {}, p2: {}, clip: 0, haz: null, trou: false }); }
  const easeIn = (a, b, p) => a + (b - a) * p * p;
  const easeIO = (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5);
  function road(en, ho, le, curve, hy) {
    const sy = lastY(), ey = sy + hy * SEG, t = en + ho + le;
    for (let n = 0; n < en; n++) add(easeIn(0, curve, n / en), easeIO(sy, ey, n / t));
    for (let n = 0; n < ho; n++) add(curve, easeIO(sy, ey, (en + n) / t));
    for (let n = 0; n < le; n++) add(easeIO(curve, 0, n / le), easeIO(sy, ey, (en + ho + n) / t));
  }
  road(0, 70, 0, 0, 0);
  while (segs.length < L + DRAW + 60) {
    const p = Math.min(1, segs.length / L);
    if (segs.length > L - 80) { road(10, 200, 10, 0, -10); continue; }
    if (R() < 0.17) road(10, 25 + R() * 30, 10, 0, (R() - 0.5) * 30);
    else {
      const dir = R() < 0.5 ? -1 : 1;
      road(18 + R() * 12, 70 - 40 * p + R() * 25, 18 + R() * 12, dir * (1.6 + p * 3.4 + R() * 1.1), (R() - 0.55) * 40);
    }
  }
  for (let i = L; i < L + 4; i++) segs[i].fin = true;
  segs[L].arche = true;

  // objets : bonbons, sucettes, trous, barres de caramel
  const COLS = ["#ff4f8b", "#ffd23f", "#3fd0ff", "#8bff5a", "#c77dff"];
  const LANES = [-0.6, 0, 0.6];
  let nbBonbons = 0;
  function bonbon(i, o) { if (segs[i] && !segs[i].trou) { segs[i].spr.push({ k: "c", o, got: false, col: COLS[(i >> 2) % 5] }); nbBonbons++; } }
  let cur = 90, hazN = 0, lastHaz = -999;
  while (cur < L - 60) {
    const p = cur / L, r = R();
    if (r < 0.34) { // rangée de bonbons, parfois en zigzag
      const lane = LANES[(R() * 3) | 0], zig = R() < 0.4;
      for (let n = 0; n < 6; n++) bonbon(cur + n * 4, zig ? Math.sin(n * 0.9) * 0.6 : lane);
      cur += 24;
    } else if (r < 0.66 || cur < 260 || cur - lastHaz < 90) { // sucettes géantes + bonbons dans le couloir libre
      const free = (R() * 3) | 0;
      for (let k = 0; k < 3; k++) if (k !== free && (p > 0.35 || R() < 0.6)) segs[cur].spr.push({ k: "l", o: LANES[k] + (R() - 0.5) * 0.1, col: COLS[(R() * 5) | 0] });
      for (let n = 0; n < 3; n++) bonbon(cur - 6 + n * 6, LANES[free]);
      cur += 6;
    } else { // trou ou barre de caramel (il faut sauter)
      hazN++; lastHaz = cur;
      if (hazN % 2) {
        const len = 5;
        segs[cur].haz = { k: "trou", len, done: false };
        for (let n = 0; n < len; n++) segs[cur + n].trou = true;
        segs[cur + 2].spr.push({ k: "c", o: 0, got: false, col: "#ffd23f", air: true }); nbBonbons++;
        cur += len;
      } else {
        segs[cur].haz = { k: "barre", done: false };
        segs[cur].spr.push({ k: "b" });
      }
    }
    cur += Math.round(42 - 22 * p + R() * 18);
  }

  // ---------- fantômes (descentes enregistrées des autres) ----------
  const cap = (z) => 30 + 46 * Math.min(1, z / FINZ);
  const GH = [
    { n: "Léa", f: 1.05, c: "#ff6fb0", lane: -0.5 },
    { n: "Max", f: 0.97, c: "#4fc8ff", lane: 0.45 },
    { n: "Inès", f: 1.01, c: "#ffcf3a", lane: 0.1 },
    { n: "Sam", f: 0.93, c: "#8ff06a", lane: -0.2 }
  ];
  GH.forEach((g, k) => {
    const rg = mkR(777 + k * 31), dips = [];
    for (let n = 0; n < 3 + (rg() * 2 | 0); n++) dips.push(8 + rg() * 85);
    let z = PZ + (k + 1) * 3 * SEG, v = 0, t = 0; const dt = 1 / 60; g.zs = [z]; g.fin = 0;
    while (t < 240) {
      const tg = g.f * cap(z) + Math.sin(t * 0.5 + k) * 2;
      v += Math.max(-40 * dt, Math.min(14 * dt, tg - v));
      for (const d of dips) if (t < d && t + dt >= d) v *= 0.5;
      z += v * SEG * dt; t += dt;
      if (!g.fin && z >= FINZ) g.fin = t;
      if (Math.round(t * 60) % 6 === 0) g.zs.push(z);
      if (g.fin && t > g.fin + 5) break;
    }
  });
  const gz = (g, t) => { const f = t * 10, i = Math.floor(f); if (i >= g.zs.length - 1) return g.zs[g.zs.length - 1] + (i - g.zs.length + 1) * 15000; return g.zs[i] + (g.zs[i + 1] - g.zs[i]) * (f - i); };
  const gx = (g, t) => g.lane + 0.28 * Math.sin(t * 0.8 + g.n.length);

  // ---------- rivière commune ----------
  const OBJ = 2000;
  let autres = 1420; // déjà versés ce mois par Léa, Max, Sam, Inès…
  let flashRiv = 0;

  // ---------- état ----------
  let mode = "menu", t = 0, cnt = 0, pos = 0, px = 0, v = 0, boost = 0, vies = 3, inv = 0, jt = -1;
  let mes = 0, lastSeg = 0, shake = 0, flash = 0, tilt = 0, finT = 0, arrive = false, bgOff = 0, prevPx = 0, rivT = 0;
  let toasts = [], pops = [], devant = [];
  const keys = { l: false, r: false };

  function reset() {
    segs.forEach(s => { s.spr.forEach(o => o.got = false); if (s.haz) s.haz.done = false; });
    t = 0; pos = 0; px = 0; v = 0; boost = 0; vies = 3; inv = 0; jt = -1; mes = 0; lastSeg = Math.floor(PZ / SEG);
    shake = 0; flash = 0; tilt = 0; arrive = false; toasts = []; pops = []; autres = 1420; rivT = 4;
    devant = GH.map(() => true); mode = "count"; cnt = 2.4;
  }
  const jumpH = () => jt < 0 ? 0 : Math.sin(Math.PI * jt / 0.78);
  function toast(txt, col) { toasts.push({ txt, col: col || "#fff", t: 2.2 }); if (toasts.length > 2) toasts.shift(); }
  const coups = [];
  function aie(txt) {
    coups.push(txt + "@" + Math.round(t) + "s");
    vies--; inv = 1.7; v *= 0.5; boost = 0; shake = 0.45; flash = 0.35; jt = -1;
    toast(txt + " −1 cœur", "#ffb3b3");
    if (vies <= 0) { mode = "fin"; finT = 0; }
  }

  // ---------- mise à jour ----------
  function update(dt) {
    if (mode === "menu") { bgOff += dt * 8; return; }
    if (mode === "fin") { finT += dt; return; }
    if (mode === "count") { cnt -= dt; if (cnt <= 0) { mode = "jeu"; toast("Glisse !", "#ffe6a8"); } return; }
    t += dt;
    const lineZ = pos + PZ;
    const sg = segs[Math.floor(lineZ / SEG) % segs.length];
    const tg = cap(lineZ) + boost;
    v += Math.max(-40 * dt, Math.min(14 * dt, tg - v));
    boost = Math.max(0, boost - 1.5 * dt);
    pos += v * SEG * dt;
    const sp = v / 80;
    px += (keys.r - keys.l) * dt * 2.4;
    px -= dt * 2 * sp * sp * sg.curve * CF;
    bgOff += sg.curve * sp * dt * 14;
    tilt += ((px - prevPx) / Math.max(dt, 0.001) * 0.12 - tilt) * Math.min(1, dt * 10);
    tilt = Math.max(-0.35, Math.min(0.35, tilt)); prevPx = px;
    if (jt >= 0) { jt += dt; if (jt > 0.78) jt = -1; }
    inv = Math.max(0, inv - dt); shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt);
    // collisions sur chaque segment traversé
    const curSeg = Math.floor((pos + PZ) / SEG);
    for (let i = lastSeg + 1; i <= curSeg && mode === "jeu"; i++) {
      const s = segs[i]; if (!s) continue;
      for (const o of s.spr) {
        if (o.k === "c" && !o.got && Math.abs(o.o - px) < 0.32 && (!o.air || jumpH() > 0.3)) {
          o.got = true; mes++; boost = Math.min(5, boost + 0.7); flashRiv = 0.4;
          pops.push({ x: 180 + (o.o - px) * 160, y: 500, t: 0.7 });
        } else if (o.k === "l" && inv <= 0 && Math.abs(o.o - px) < 0.33) { aie("Sucette !"); break; }
      }
      if (s.haz && !s.haz.done && mode === "jeu") {
        s.haz.done = true;
        if (jumpH() < 0.3 && inv <= 0) aie(s.haz.k === "trou" ? "Trou !" : "Caramel !");
      }
    }
    lastSeg = curSeg;
    if (mode === "jeu" && Math.abs(px) > 1.02) { px = 0; prevPx = 0; aie("Sortie de piste !"); if (vies > 0) v *= 0.9; }
    // fantômes : dépassements
    GH.forEach((g, k) => {
      const ahead = gz(g, t) > pos + PZ;
      if (devant[k] && !ahead) toast("Tu doubles " + g.n + " !", g.c);
      else if (!devant[k] && ahead) toast(g.n + " te double !", g.c);
      devant[k] = ahead;
    });
    // la rivière se remplit aussi grâce aux autres
    rivT -= dt;
    if (rivT <= 0) { rivT = 7 + Math.random() * 6; const g = GH[(Math.random() * 4) | 0], n = 2 + ((Math.random() * 6) | 0); autres += n; toast(g.n + " verse " + n + " bonbons dans la rivière", "#f1d3b3"); flashRiv = 0.4; }
    flashRiv = Math.max(0, flashRiv - dt);
    toasts.forEach(o => o.t -= dt); toasts = toasts.filter(o => o.t > 0);
    pops.forEach(o => { o.t -= dt; o.y -= dt * 60; }); pops = pops.filter(o => o.t > 0);
    if (pos + PZ >= FINZ && mode === "jeu") { arrive = true; mode = "fin"; finT = 0; }
  }

  // ---------- dessin : outils ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function quad(c, x1, y1, x2, y2, x3, y3, x4, y4) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4); ctx.closePath(); ctx.fill(); }
  function circ(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  function txt(s, x, y, size, col, align, bold) { ctx.font = (bold === false ? "" : "bold ") + size + "px system-ui, sans-serif"; ctx.textAlign = align || "center"; ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function txtO(s, x, y, size, col, align) { ctx.font = "bold " + size + "px system-ui, sans-serif"; ctx.textAlign = align || "center"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(40,15,5,.85)"; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function wrap(s, x, y, maxW, lh, size, col, bold) {
    ctx.font = (bold ? "bold " : "") + size + "px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = col;
    let line = "", yy = y;
    for (const w of s.split(" ")) { const tst = line ? line + " " + w : w; if (ctx.measureText(tst).width > maxW && line) { ctx.fillText(line, x, yy); line = w; yy += lh; } else line = tst; }
    ctx.fillText(line, x, yy); return yy;
  }
  function heart(x, y, s, c) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y + s * 0.35);
    ctx.bezierCurveTo(x, y, x - s * 0.55, y, x - s * 0.55, y + s * 0.35);
    ctx.bezierCurveTo(x - s * 0.55, y + s * 0.65, x, y + s * 0.8, x, y + s);
    ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.55, y + s * 0.65, x + s * 0.55, y + s * 0.35);
    ctx.bezierCurveTo(x + s * 0.55, y, x, y, x, y + s * 0.35); ctx.fill();
  }
  function candy(x, y, r, col) {
    quad(col, x - r * 0.7, y, x - r * 1.5, y - r * 0.65, x - r * 1.5, y + r * 0.65, x - r * 0.7, y);
    quad(col, x + r * 0.7, y, x + r * 1.5, y - r * 0.65, x + r * 1.5, y + r * 0.65, x + r * 0.7, y);
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.75, 0, 0, Math.PI * 2); ctx.fill();
    if (r > 4) { ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = r * 0.18; ctx.beginPath(); ctx.moveTo(x - r * 0.4, y + r * 0.6); ctx.lineTo(x + r * 0.2, y - r * 0.65); ctx.stroke(); }
  }
  function lolli(x, yb, r, col) {
    const sh = r * 2.3;
    ctx.fillStyle = "#fff6ea"; ctx.fillRect(x - r * 0.1, yb - sh, r * 0.2, sh);
    circ(x, yb - sh - r * 0.7, r, col);
    if (r > 5) {
      ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = r * 0.16; ctx.beginPath();
      for (let a = 0; a < 10.5; a += 0.3) { const rr2 = r * 0.85 * a / 10.5; const X = x + Math.cos(a) * rr2, Y = yb - sh - r * 0.7 + Math.sin(a) * rr2; a ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
      ctx.stroke();
    }
  }
  function sled(x, y, k, col, ghost, tl) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tl); ctx.scale(k, k);
    if (ghost) { ctx.globalAlpha = 0.5; ctx.shadowColor = col; ctx.shadowBlur = 14; }
    ctx.fillStyle = ghost ? col : "#d7263d"; rr(-34, -18, 68, 20, 9); ctx.fill();
    ctx.fillStyle = ghost ? "rgba(255,255,255,.5)" : "#ff6b6b"; ctx.fillRect(-28, -15, 56, 4);
    ctx.fillStyle = "#4a220b"; ctx.fillRect(-30, 1, 9, 5); ctx.fillRect(21, 1, 9, 5);
    ctx.fillStyle = ghost ? "#ffffff" : "#fff7ef"; rr(-17, -50, 34, 36, 13); ctx.fill();
    ctx.fillStyle = ghost ? col : "#ff4f8b"; ctx.fillRect(-17, -32, 34, 7); ctx.fillRect(7, -27, 7, 15);
    circ(0, -60, 13, ghost ? "#ffffff" : "#fff7ef");
    ctx.fillStyle = ghost ? col : "#7b3f1d"; ctx.beginPath(); ctx.arc(0, -61, 14, Math.PI, 0); ctx.fill();
    ctx.fillRect(-15, -63, 30, 5);
    circ(0, -76, 5.5, ghost ? "#ffffff" : "#ffd23f");
    ctx.restore();
  }

  // ---------- décor (salle de sucreries) ----------
  const DECO = [];
  { const rd = mkR(42); for (let i = 0; i < 14; i++) DECO.push({ x: i * 52 + rd() * 30, k: rd() < 0.45 ? "m" : rd() < 0.6 ? "l" : "s", h: 30 + rd() * 50, c: ["#ff9ecf", "#b98cff", "#7fe0d0", "#ffd27a", "#ff8a8a"][(rd() * 5) | 0] }); }
  function fond() {
    const g = ctx.createLinearGradient(0, 0, 0, HZ + 40);
    g.addColorStop(0, "#6b2f8f"); g.addColorStop(0.55, "#d45fa8"); g.addColorStop(1, "#ffc2a8");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, HZ + 60);
    // guirlandes de bonbons au plafond
    for (let i = 0; i < 9; i++) { const x = ((i * 47 - bgOff * 0.3) % 423 + 423) % 423 - 30; circ(x, 96 + Math.sin(i) * 8, 5, COLS[i % 5]); }
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1;
    for (const d of DECO) {
      const x = ((d.x - bgOff) % 728 + 728) % 728 - 100, b = HZ + 18;
      if (d.k === "m") { ctx.fillStyle = d.c; ctx.beginPath(); ctx.arc(x, b, d.h, Math.PI, 0); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.45)"; for (let j = -2; j <= 2; j++) circ(x + j * d.h * 0.32, b - d.h * 0.75 + Math.abs(j) * 6, 3, "rgba(255,255,255,.6)"); }
      else if (d.k === "l") { ctx.fillStyle = "#fff3e0"; ctx.fillRect(x - 2, b - d.h * 1.4, 4, d.h * 1.4); circ(x, b - d.h * 1.4, d.h * 0.4, d.c); circ(x, b - d.h * 1.4, d.h * 0.22, "rgba(255,255,255,.5)"); }
      else { ctx.strokeStyle = "#fff"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, b); ctx.lineTo(x, b - d.h); ctx.arc(x + 10, b - d.h, 10, Math.PI, 0); ctx.stroke(); ctx.strokeStyle = "#ff4f6d"; ctx.setLineDash([5, 6]); ctx.stroke(); ctx.setLineDash([]); }
    }
    ctx.fillStyle = "#5a2a12"; ctx.fillRect(0, HZ + 10, W, H - HZ);
  }

  // ---------- dessin de la piste ----------
  function project(p, wx, wy, wz, cx, cy, cz) {
    p.cz = wz - cz; p.s = CAMD / p.cz;
    p.x = W / 2 + p.s * (wx - cx) * W / 2; p.y = HZ - p.s * (wy - cy) * H / 2; p.w = p.s * ROADW * W / 2;
  }
  function segDraw(s, a, b) {
    const st = (s.i >> 1) & 1, alt = (s.i >> 2) & 1;
    ctx.fillStyle = st ? "#6b3416" : "#5c2b12"; ctx.fillRect(0, b.y, W, a.y - b.y + 1);
    const r1 = a.w * 0.16, r2 = b.w * 0.16;
    if (s.trou) {
      quad("#2a1206", a.x - a.w - r1, a.y, a.x + a.w + r1, a.y, b.x + b.w + r2, b.y, b.x - b.w - r2, b.y);
      ctx.fillStyle = "rgba(255,190,120,.25)"; ctx.fillRect(a.x - a.w * 0.6, (a.y + b.y) / 2, a.w * 1.2, Math.max(1, (a.y - b.y) * 0.15));
      return;
    }
    const rim = alt ? "#ff5d8f" : "#fff1e6";
    quad(rim, a.x - a.w - r1, a.y, a.x - a.w, a.y, b.x - b.w, b.y, b.x - b.w - r2, b.y);
    quad(rim, a.x + a.w + r1, a.y, a.x + a.w, a.y, b.x + b.w, b.y, b.x + b.w + r2, b.y);
    let rc = st ? "#a0582a" : "#94501f";
    if (s.fin) rc = ((s.i - L) & 1) ? "#fff1e6" : "#3a1a08";
    quad(rc, a.x - a.w, a.y, a.x + a.w, a.y, b.x + b.w, b.y, b.x - b.w, b.y);
    if (!st && !s.fin) {
      const l1 = a.w / 40, l2 = b.w / 40;
      for (const f of [-0.33, 0.33]) quad("#f4dcb8", a.x + a.w * f - l1, a.y, a.x + a.w * f + l1, a.y, b.x + b.w * f + l2, b.y, b.x + b.w * f - l2, b.y);
    }
  }

  function scene() {
    const sh = shake > 0 ? (Math.random() - 0.5) * 10 * shake / 0.45 : 0;
    ctx.save(); ctx.translate(sh, 0);
    fond();
    const base = Math.floor(pos / SEG), bp = (pos % SEG) / SEG;
    const ps = segs[Math.floor((pos + PZ) / SEG)], pp = ((pos + PZ) % SEG) / SEG;
    const py = ps.y1 + (ps.y2 - ps.y1) * pp;
    const camY = py + CAMH;
    let maxy = H, x = 0, dx = -(segs[base].curve * bp);
    for (let n = 0; n < DRAW; n++) {
      const s = segs[base + n]; if (!s) break;
      project(s.p1, 0, s.y1, s.i * SEG, px * ROADW - x, camY, pos);
      project(s.p2, 0, s.y2, (s.i + 1) * SEG, px * ROADW - x - dx, camY, pos);
      x += dx; dx += s.curve; s.clip = maxy; s.vis = false;
      if (s.p1.cz <= CAMD || s.p2.y >= s.p1.y || s.p2.y >= maxy) continue;
      s.vis = true; segDraw(s, s.p1, s.p2); maxy = s.p1.y;
    }
    // objets et fantômes, du plus loin au plus proche
    const gs = GH.map(g => ({ g, z: gz(g, t), x: gx(g, t) }));
    for (let n = DRAW - 1; n > 0; n--) {
      const s = segs[base + n]; if (!s || s.p1.cz <= CAMD) continue;
      const a = s.p1, clipped = s.clip < H;
      if (clipped) { ctx.save(); ctx.beginPath(); ctx.rect(-20, 0, W + 40, s.clip); ctx.clip(); }
      const k = a.s * W / 2;
      if (s.arche) {
        const xl = a.x - a.w * 1.2, xr = a.x + a.w * 1.2, hgt = 1100 * k;
        ctx.fillStyle = "#fff1e6"; ctx.fillRect(xl - 30 * k, a.y - hgt, 60 * k, hgt); ctx.fillRect(xr - 30 * k, a.y - hgt, 60 * k, hgt);
        ctx.fillStyle = "#ff4f8b"; ctx.fillRect(xl, a.y - hgt, xr - xl, 260 * k);
        if (260 * k > 9) txt("ARRIVÉE", a.x, a.y - hgt + 190 * k, Math.round(170 * k), "#fff");
      }
      for (const o of s.spr) {
        if (o.k === "c") { if (!o.got) candy(a.x + o.o * a.w, a.y - (o.air ? 380 : 90) * k, 85 * k, o.col); }
        else if (o.k === "l") lolli(a.x + o.o * a.w, a.y, 210 * k, o.col);
        else if (o.k === "b") {
          const hb = 150 * k, yb = a.y - 40 * k;
          ctx.fillStyle = "#7a3d10"; ctx.fillRect(a.x - a.w - 20 * k, yb - hb, 40 * k, hb + 40 * k); ctx.fillRect(a.x + a.w - 20 * k, yb - hb, 40 * k, hb + 40 * k);
          const gg = ctx.createLinearGradient(0, yb - hb, 0, yb); gg.addColorStop(0, "#ffd27a"); gg.addColorStop(1, "#d98a1c");
          ctx.fillStyle = gg; rr(a.x - a.w, yb - hb, a.w * 2, hb * 0.75, Math.min(10, hb * 0.3)); ctx.fill();
          ctx.fillStyle = "#e9a23b"; for (let j = 0; j < 6; j++) ctx.fillRect(a.x - a.w + (j + 0.4) * a.w / 3, yb - hb * 0.3, 60 * k, hb * 0.25 * (1 + (j % 2)));
        }
      }
      for (const G of gs) {
        if (Math.floor(G.z / SEG) !== s.i || G.z - pos < PZ * 0.9) continue;
        const f = (G.z % SEG) / SEG, b2 = s.p2;
        const sx = a.x + (b2.x - a.x) * f, sy = a.y + (b2.y - a.y) * f, sw = a.w + (b2.w - a.w) * f;
        const kk = (a.s + (b2.s - a.s) * f) * PZ;
        sled(sx + G.x * sw, sy, kk, G.g.c, true, 0);
        if (kk > 0.12) {
          ctx.font = "bold 14px system-ui, sans-serif"; const tw = ctx.measureText(G.g.n).width + 12, ty = sy - 90 * kk - 22;
          ctx.fillStyle = "rgba(40,15,5,.7)"; rr(sx + G.x * sw - tw / 2, ty, tw, 20, 10); ctx.fill();
          txt(G.g.n, sx + G.x * sw, ty + 15, 14, G.g.c);
        }
      }
      if (clipped) ctx.restore();
    }
    // toi
    const jh = jumpH();
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(180, 556, 34 * (1 - jh * 0.3), 7, 0, 0, Math.PI * 2); ctx.fill();
    if (mode !== "menu" && !(inv > 0 && Math.floor(inv * 10) % 2)) sled(180, 552 - jh * 60, 1, "#d7263d", false, tilt);
    if (Math.abs(px) > 0.8 && mode === "jeu") { ctx.fillStyle = "rgba(255,60,60," + (0.25 + 0.2 * Math.sin(t * 20)) + ")"; ctx.fillRect(px > 0 ? W - 14 : 0, 120, 14, 480); }
    ctx.restore();
    if (flash > 0) { ctx.fillStyle = "rgba(255,40,60," + flash + ")"; ctx.fillRect(0, 0, W, H); }
  }

  // ---------- jauge de la rivière ----------
  const fr1 = (x) => x.toFixed(1).replace(".", ",");
  function jauge(x, y, w, h, small) {
    const tot = autres + mes, pc = Math.min(1, tot / OBJ), pa = Math.min(1, autres / OBJ);
    ctx.fillStyle = "rgba(255,255,255,.18)"; rr(x, y, w, h, h / 2); ctx.fill();
    ctx.save(); rr(x, y, w, h, h / 2); ctx.clip();
    ctx.fillStyle = "#6b2f0e"; ctx.fillRect(x, y, w * pa, h);
    ctx.fillStyle = flashRiv > 0 ? "#ffe0a3" : "#c9772f"; ctx.fillRect(x + w * pa, y, w * (pc - pa), h);
    ctx.fillStyle = "rgba(255,255,255,.18)"; for (let i = 0; i < w * pc; i += 14) ctx.fillRect(x + i + ((t * 20) % 14), y + 2, 6, 2);
    ctx.restore();
    if (!small) txtO("Rivière de chocolat du mois : " + fr1(pc * 100) + " %", x + w / 2, y + h - 3, 14, "#fff");
  }

  // ---------- interface ----------
  function hud() {
    ctx.fillStyle = "rgba(40,15,5,.55)"; ctx.fillRect(0, 0, W, 62);
    for (let i = 0; i < 3; i++) heart(18 + i * 24, 8, 20, i < vies ? "#ff3b5c" : "rgba(255,255,255,.25)");
    candy(108, 18, 8, "#ffd23f"); txt(String(mes), 124, 24, 18, "#fff", "left");
    const place = 1 + devant.filter(Boolean).length;
    txt(place + (place === 1 ? "re" : "e") + " / 5", W - 12, 24, 18, "#ffe6a8", "right");
    jauge(10, 36, W - 20, 20);
    // barre de progression avec les fantômes
    const x0 = W - 10, yT = 90, yB = 470, ly = (z) => yB - (yB - yT) * Math.min(1, Math.max(0, z / FINZ));
    ctx.fillStyle = "rgba(40,15,5,.45)"; rr(x0 - 4, yT - 4, 8, yB - yT + 8, 4); ctx.fill();
    for (let j = 0; j < 4; j++) { ctx.fillStyle = j % 2 ? "#fff" : "#222"; ctx.fillRect(x0 - 4 + (j % 2) * 4, yT - 10 + (j >> 1) * 4, 4, 4); }
    GH.forEach(g => circ(x0, ly(gz(g, t)), 5, g.c));
    circ(x0, ly(pos + PZ), 7, "#fff"); circ(x0, ly(pos + PZ), 4, "#d7263d");
    if (mode === "jeu" && t < 45) { // aide : les premiers obstacles à sauter
      const cs = Math.floor((pos + PZ) / SEG);
      for (let i = cs + 1; i < cs + v * 1.1; i++) if (segs[i] && segs[i].haz && !segs[i].haz.done) { if (Math.sin(performance.now() / 90) > -0.3) txtO("Touche pour sauter !", W / 2, 210, 20, "#ffe36b"); break; }
    }
    toasts.forEach((o, i) => { const a = Math.min(1, o.t * 2); ctx.globalAlpha = a; txtO(o.txt, W / 2, 92 + i * 24, 16, o.col); ctx.globalAlpha = 1; });
    pops.forEach(o => { ctx.globalAlpha = Math.min(1, o.t * 2); txtO("+1", o.x, o.y, 18, "#ffe36b"); ctx.globalAlpha = 1; });
  }
  function voile(a) { ctx.fillStyle = "rgba(30,10,30," + a + ")"; ctx.fillRect(0, 0, W, H); }
  function menu() {
    voile(0.66);
    txtO("Le toboggan", W / 2, 140, 34, "#ffe6a8"); txtO("de chocolat", W / 2, 180, 34, "#ffe6a8");
    wrap("Glisse le doigt pour pencher, touche pour sauter les trous et le caramel. Ramasse les bonbons, évite les sucettes et les bords !", W / 2, 230, 300, 21, 16, "#fff");
    ctx.fillStyle = "rgba(255,255,255,.12)"; rr(20, 318, 320, 110, 14); ctx.fill();
    txt("Avec toi sur la piste (fantômes) :", W / 2, 342, 15, "#f1d3b3");
    GH.forEach((g, i) => { circ(60 + i * 80, 366, 7, g.c); txt(g.n, 60 + i * 80, 392, 15, "#fff"); });
    txt("Tes bonbons remplissent la rivière commune", W / 2, 418, 14, "#f1d3b3", "center", false);
    jauge(30, 440, 300, 22);
    const a = 0.6 + 0.4 * Math.sin(performance.now() / 250);
    ctx.globalAlpha = a; txtO("Touche pour jouer", W / 2, 520, 22, "#fff"); ctx.globalAlpha = 1;
  }
  const tps = (s) => Math.floor(s / 60) + " min " + String(Math.floor(s % 60)).padStart(2, "0") + " s";
  function fin() {
    toasts = []; voile(Math.min(0.75, finT * 1.5));
    if (finT < 0.3) return;
    txtO(arrive ? "Arrivée !" : "Plus de cœurs !", W / 2, 70, 30, "#ffe6a8");
    const zMoi = arrive ? FINZ : pos + PZ;
    txt(arrive ? "Ton temps : " + tps(t) : "Tu t'arrêtes à " + Math.round(zMoi / FINZ * 100) + " % de la piste", W / 2, 100, 16, "#fff");
    // classement
    const rows = GH.map(g => ({ n: g.n, c: g.c, ok: arrive ? g.fin < t : true, v: tps(g.fin), tri: g.fin }));
    const avant = rows.filter(r => r.ok).sort((a, b) => a.tri - b.tri), apres = rows.filter(r => !r.ok).sort((a, b) => a.tri - b.tri);
    const moi = { n: "Toi", c: "#fff", moi: true, v: arrive ? tps(t) : Math.round(zMoi / FINZ * 100) + " %" };
    const list = avant.concat([moi], apres);
    ctx.fillStyle = "rgba(255,255,255,.1)"; rr(30, 116, 300, 172, 14); ctx.fill();
    list.forEach((r, i) => {
      const y = 142 + i * 32;
      if (r.moi) { ctx.fillStyle = "rgba(255,79,139,.45)"; rr(38, y - 21, 284, 28, 10); ctx.fill(); }
      txt((i + 1) + (i ? "e" : "re"), 70, y, 16, "#ffe6a8", "right");
      circ(88, y - 5, 6, r.moi ? "#d7263d" : r.c);
      txt(r.n + (r.moi ? "" : " (fantôme)"), 102, y, 16, "#fff", "left", !!r.moi);
      txt(r.v, 314, y, 15, "#fff", "right", false);
    });
    const place = avant.length + 1;
    txtO(place === 1 ? "Tu as battu tous les fantômes !" : arrive ? "Ta place : " + place + "e sur 5" : "Pas arrivé en bas : 5e sur 5", W / 2, 316, 18, "#fff");
    // rivière
    const tot = autres + mes;
    jauge(30, 364, 300, 22);
    wrap("Tu as versé " + mes + " bonbon" + (mes > 1 ? "s" : "") + " : ta part de la rivière est de " + fr1(mes / tot * 100) + " %.", W / 2, 412, 300, 20, 15, "#fff");
    wrap(Math.round(OBJ - tot) > 0 ? "Encore " + Math.round(OBJ - tot) + " bonbons à verser tous ensemble pour la remplir !" : "La rivière est pleine, bravo à tous !", W / 2, 456, 300, 20, 14, "#f1d3b3");
    if (finT > 1) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(performance.now() / 250); txtO("Touche pour rejouer", W / 2, 540, 22, "#fff"); ctx.globalAlpha = 1; }
  }
  function compte() {
    const n = Math.ceil(cnt / 0.8);
    txtO(n > 0 ? String(n) : "", W / 2, 300, 64, "#ffe6a8");
    txtO("Glisse le doigt ← → , touche pour sauter", W / 2, 350, 15, "#fff");
  }

  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
    update(dt);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scene();
    if (mode !== "menu") hud();
    if (mode === "menu") menu(); else if (mode === "count") compte(); else if (mode === "fin") fin();
  }

  // ---------- commandes ----------
  let drag = false, lx = 0, mv = 0, t0 = 0;
  const pt = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * 360 / r.width, y: (e.clientY - r.top) * 600 / r.height }; };
  function sauter() { if (mode === "jeu" && jt < 0) jt = 0; }
  function down(e) {
    e.preventDefault();
    if (mode === "menu" || (mode === "fin" && finT > 1)) { reset(); return; }
    const p = pt(e); drag = true; lx = p.x; mv = 0; t0 = performance.now();
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  }
  function move(e) {
    if (!drag) return; const p = pt(e), d = p.x - lx; lx = p.x; mv += Math.abs(d);
    if (mode === "jeu") px += d / 120;
  }
  function up(e) { if (!drag) return; drag = false; if (mv < 12 && performance.now() - t0 < 350) sauter(); }
  function cancel() { drag = false; }
  function kd(e) {
    const k = e.key;
    if (k === "ArrowLeft") keys.l = true; else if (k === "ArrowRight") keys.r = true;
    else if (k === " " || k === "ArrowUp" || k === "Enter") { if (mode === "menu" || (mode === "fin" && finT > 1)) reset(); else sauter(); }
    else return;
    e.preventDefault();
  }
  function ku(e) { if (e.key === "ArrowLeft") keys.l = false; else if (e.key === "ArrowRight") keys.r = false; }
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", cancel);
  window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
  raf = requestAnimationFrame(frame);

  return {
    stop() {
      alive = false; cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku);
    },
    // pour les tests : état visible
    _etat() { const cs = Math.floor((pos + PZ) / SEG), pro = []; for (let i = cs + 1; i < cs + 30; i++) { const s = segs[i]; if (!s) break; if (s.haz && !s.haz.done) pro.push({ d: i - cs, k: s.haz.k }); for (const o of s.spr) if (o.k === "l" || (o.k === "c" && !o.got && !o.air)) pro.push({ d: i - cs, k: o.k, o: o.o }); } return { v, jt, coups, pro, mode, t, vies, mes, px, z: pos + PZ, fin: FINZ, place: 1 + devant.filter(Boolean).length, gh: GH.map(g => [g.n, g.fin]) }; }
  };
};
})();
