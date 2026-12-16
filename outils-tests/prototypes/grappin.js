/* 🪝 Le grappin — prototype de grand jeu Versus (univers « le Mur des titans »)
   Appuie : le câble s'accroche au toit devant toi. Lâche : tu es projeté.
   Le Mur commun est réparé par les géants abattus de Léa, Max, Sam, Inès et toi. */
(function () {
  window.PROTOS = window.PROTOS || {};
  PROTOS["grappin"] = function (canvas) {
    const ctx = canvas.getContext("2d");
    const W = 360, H = 600, SOL = 556, DUREE = 120;
    const G = 980, GAIN = 0.25;
    const NOMS = ["Léa", "Max", "Sam", "Inès"];
    const COUL = { "Léa": "#e0629a", "Max": "#4f8fe8", "Sam": "#3db07a", "Inès": "#e8a33a", "Toi": "#ffd23f" };
    let raf = 0, last = 0, vivant = true;
    let etat = "accueil", tEtat = 0;
    let J; // la partie
    let appui = false;

    // ---------- outils ----------
    let graine = 1;
    const rnd = () => { graine = (graine * 16807) % 2147483647; return (graine - 1) / 2147483646; };
    const entre = (a, b) => a + (b - a) * rnd();
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const pct = (v) => v.toFixed(1).replace(".", ",") + " %";

    // ---------- monde ----------
    function nouvellePartie() {
      graine = (Date.now() % 100000) + 7;
      J = {
        t: 0, score: 0, vies: 3, geants: 0, combo: 0, dist: 0,
        bats: [], ancres: [], geantsL: [], parts: [], toasts: [],
        camX: 0, finX: 0,
        p: { x: 0, y: 0, vx: 0, vy: 0 },
        mode: "perche", ancre: null, perche: null, L: 0, L0: 0, th: 0, om: 0, lache: 9,
        cible: null, flash: 0, sec: 0, choc: 0,
        mur: 58.0, compte: { "Toi": 0, "Léa": 0, "Max": 0, "Sam": 0, "Inès": 0 },
        bots: NOMS.map((n, i) => ({ n, t: 3 + i * 2.3 + rnd() * 4 })),
        murFlash: 0, murCoul: "#ffd23f", fini: false
      };
      // premier toit
      ajouteBat(40, 300, "maison", 90);
      while (J.finX < 1400) genere();
      const a = J.ancres[0];
      J.perche = a; J.p.x = a.x; J.p.y = a.y - 12;
      J.camX = J.p.x - 110;
    }
    function prog() { return clamp(J.t / DUREE, 0, 1); }
    function ajouteBat(cx, pic, type, w) {
      const b = { cx, pic, type, w, x: cx - w / 2 };
      if (type === "maison") {
        b.toitH = 30 + rnd() * 16; b.base = pic + b.toitH;
        b.mur = ["#f1dfb8", "#e9cfa1", "#f4e6cc", "#dcc39a"][Math.floor(rnd() * 4)];
        b.toit = ["#c4532f", "#b8452a", "#d0663a", "#a9402b"][Math.floor(rnd() * 4)];
        b.colom = rnd() < 0.5;
      } else {
        b.toitH = 62; b.base = pic + b.toitH;
        b.mur = "#cdbfa6"; b.toit = "#4b5878";
      }
      b.fen = [];
      for (let y = b.base + 16; y < SOL - 30; y += 34)
        for (let x = b.x + 10; x < b.x + b.w - 18; x += 24) b.fen.push([x, y, rnd() < 0.35]);
      J.bats.push(b);
      J.ancres.push({ x: cx, y: pic, b });
      J.finX = cx;
      return b;
    }
    function genere() {
      const p = J.ancres.length ? Math.min(1, J.ancres.length / 70) : 0;
      const ecart = 140 + 95 * p + entre(-15, 25);
      const prec = J.ancres[J.ancres.length - 1];
      const cx = prec.x + ecart;
      const tour = rnd() < 0.2 + 0.15 * p;
      const pic = tour ? entre(120, 175) : clamp(prec.y + entre(-60, 60), 190, 320);
      const w = tour ? 44 : entre(62, 100);
      ajouteBat(cx, pic, tour ? "tour" : "maison", w);
      // un géant entre les deux toits ?
      if (J.ancres.length > 3 && rnd() < 0.42 + 0.3 * p) {
        const a = J.ancres[J.ancres.length - 1];
        const nx = prec.x + ecart * entre(0.5, 0.66);
        const ny = clamp(a.y + ecart * entre(0.62, 0.82), 250, 470);
        J.geantsL.push({ nx, ny, x: nx - 20, hy: ny - 12, mont: 0, mort: 0, vu: false, rire: rnd() * 6, pal: Math.floor(rnd() * 3) });
      }
    }

    // ---------- câble ----------
    function choisitAncre() {
      const p = J.p; let best = null, bd = 1e9, sec = null, sd = 1e9;
      for (const a of J.ancres) {
        if (a === J.ancre || a === J.perche) continue;
        const dx = a.x - p.x, dy = a.y - p.y, d = Math.hypot(dx, dy);
        if (dx < 25 || d > 380) continue;
        if (dy < -20) { if (dx < bd) { bd = dx; best = a; } }
        else if (dx < sd) { sd = dx; sec = a; }
      }
      return best || sec;
    }
    function accroche() {
      const a = choisitAncre();
      if (!a) { J.rate = 0.25; return; }
      const p = J.p;
      if (J.mode === "perche") { p.vx = 230 + 60 * prog(); p.vy = -60; }
      const dx = p.x - a.x, dy = p.y - a.y;
      J.L0 = Math.max(50, Math.hypot(dx, dy));
      J.L = J.L0; J.th = Math.atan2(dx, dy);
      const tx = Math.cos(J.th), ty = -Math.sin(J.th);
      J.om = (p.vx * tx + p.vy * ty) / J.L;
      const vmin = 240 + 80 * prog();
      if (J.om * J.L < vmin) J.om = vmin / J.L; // toujours vers l'avant : pardonnant
      J.ancre = a; J.mode = "corde"; J.perche = null; J.lancer = 0;
      son(520, 0.05);
    }
    function lache() {
      if (J.mode !== "corde") return;
      const v = J.L * J.om;
      J.p.vx = v * Math.cos(J.th); J.p.vy = -v * Math.sin(J.th);
      if (J.p.vy < 0 && J.p.vx > 0) { J.p.vx *= 1.07; J.p.vy *= 1.07; } // petit coup de pouce
      J.mode = "air"; J.dernier = J.ancre; J.ancre = null; J.lache = 0;
    }
    function presse() {
      if (etat === "accueil") { nouvellePartie(); etat = "jeu"; tEtat = 0; return; }
      if (etat === "fin") { if (tEtat > 0.8) { etat = "accueil"; tEtat = 0; } return; }
      appui = true;
      if (J.mode === "perche" || J.mode === "air") accroche();
    }
    function relache() {
      appui = false;
      if (etat === "jeu") lache();
    }

    // ---------- petits sons (optionnels) ----------
    let ac = null;
    function son(f, d) {
      try {
        if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); }
        const o = ac.createOscillator(), g = ac.createGain();
        o.frequency.value = f; o.type = "triangle"; g.gain.value = 0.05;
        g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d * 3);
        o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d * 3);
      } catch (e) { /* pas de son, pas grave */ }
    }

    // ---------- vapeur ----------
    function vapeur(x, y, n, f) {
      for (let i = 0; i < n; i++) J.parts.push({ x, y, vx: entre(-60, 60) * f, vy: entre(-120, -20) * f, r: entre(6, 14), v: 0, max: entre(0.7, 1.3) });
    }
    function toast(txt, coul) { J.toasts.push({ txt, coul, t: 0 }); if (J.toasts.length > 3) J.toasts.shift(); }

    // ---------- mise à jour ----------
    function maj(dt) {
      tEtat += dt;
      if (etat !== "jeu") { if (J) majParts(dt); return; }
      const ts = 1 + 0.3 * prog();
      const d = dt * ts;
      J.t += dt; J.flash = Math.max(0, J.flash - dt); J.murFlash = Math.max(0, J.murFlash - dt);
      J.choc = Math.max(0, J.choc - dt);
      // le Mur s'use lentement, les autres soldats réparent
      J.mur = clamp(J.mur - 0.07 * dt, 0, 100);
      for (const b of J.bots) {
        b.t -= dt;
        if (b.t <= 0) {
          b.t = entre(8, 15);
          J.compte[b.n]++; J.mur = clamp(J.mur + GAIN, 0, 100);
          J.murFlash = 0.6; J.murCoul = COUL[b.n];
          toast(b.n + " a abattu un géant · +0,25 %", COUL[b.n]);
        }
      }
      for (const t of J.toasts) t.t += dt;
      J.toasts = J.toasts.filter(t => t.t < 3.2);
      if (J.rate) J.rate = Math.max(0, J.rate - dt);

      const p = J.p;
      if (J.mode === "corde") {
        J.lancer = Math.min(1, (J.lancer || 0) + dt * 9);
        const n = 4, h = d / n;
        for (let i = 0; i < n; i++) {
          // on enroule un peu le câble : élan gratuit
          const Lc = Math.max(J.L0 * 0.9, J.L - 60 * h);
          if (Lc < J.L) { J.om *= (J.L / Lc) * (J.L / Lc); J.L = Lc; }
          J.om += -(G / J.L) * Math.sin(J.th) * h;
          J.th += J.om * h;
        }
        const vmax = 430 + 200 * prog(); // vitesse qui monte, mais plafonnée
        if (Math.abs(J.om * J.L) > vmax) J.om = Math.sign(J.om) * vmax / J.L;
        J.th = clamp(J.th, -2.6, 2.6);
        p.x = J.ancre.x + J.L * Math.sin(J.th); p.y = J.ancre.y + J.L * Math.cos(J.th);
        const v = J.L * J.om; p.vx = v * Math.cos(J.th); p.vy = -v * Math.sin(J.th);
      } else if (J.mode === "air") {
        J.lache += d;
        p.vy += G * d; p.x += p.vx * d; p.y += p.vy * d;
        // accroche « auto » si on garde le doigt posé et qu'on retombe
        if (appui && p.vy > 0) accroche();
      } else if (J.mode === "perche") {
        p.x = J.perche.x; p.y = J.perche.y - 12; p.vx = p.vy = 0;
      } else if (J.mode === "tombe") {
        J.tombe -= dt;
        if (J.tombe <= 0) {
          if (J.vies <= 0) return finPartie();
          J.mode = "perche"; J.perche = J.dernier || J.ancres[0];
        }
      }
      if (p.y > SOL - 8 && (J.mode === "air" || J.mode === "corde")) {
        p.y = SOL - 8; J.vies--; J.combo = 0; J.choc = 0.5;
        vapeur(p.x, SOL - 6, 10, 0.6); son(140, 0.12);
        J.mode = "tombe"; J.tombe = 0.9; J.ancre = null;
        // dernier toit atteint = la dernière ancre derrière soi
        let der = J.ancres[0];
        for (const a of J.ancres) if (a.x < p.x - 10) der = a;
        J.dernier = der;
      }
      J.dist = Math.max(J.dist, p.x);
      // géants
      for (const g of J.geantsL) {
        if (g.mort) { g.mort += dt; continue; }
        const sx = g.x - J.camX;
        if (sx < W + 40) { g.vu = true; g.mont = Math.min(1, g.mont + dt * 1.6); }
        if (g.mont > 0.85 && (J.mode === "corde" || (J.mode === "air" && J.lache < 0.5))) {
          if (Math.hypot(p.x - g.nx, p.y - g.ny) < 27) {
            g.mort = 0.001; J.geants++; J.combo++;
            const pts = 100 + 25 * Math.min(J.combo - 1, 8);
            J.score += pts; J.compte["Toi"]++;
            J.mur = clamp(J.mur + GAIN, 0, 100); J.murFlash = 0.9; J.murCoul = COUL["Toi"];
            J.flash = 0.5; J.gainTxt = { x: g.nx, y: g.ny - 30, t: 0, txt: "+" + pts + (J.combo > 1 ? "  combo ×" + J.combo : "") };
            vapeur(g.nx, g.ny, 22, 1); son(880, 0.08); setTimeout(() => vivant && son(1320, 0.06), 70);
          }
        }
      }
      if (J.gainTxt) { J.gainTxt.t += dt; if (J.gainTxt.t > 1.2) J.gainTxt = null; }
      majParts(dt);
      // caméra
      const cible = p.x - 120 + clamp(p.vx * 0.12, -20, 60);
      J.camX += (cible - J.camX) * Math.min(1, dt * 5);
      while (J.finX < J.camX + W + 500) genere();
      // ménage
      if (J.bats.length > 30) { J.bats.splice(0, 8); }
      if (J.ancres.length > 40 && J.ancres[8].x < J.camX - 400) J.ancres.splice(0, 8);
      J.geantsL = J.geantsL.filter(g => g.nx > J.camX - 200 && g.mort < 2);
      J.cible = (J.mode === "perche" || J.mode === "air") ? choisitAncre() : null;
      J.score = Math.max(J.score, 0);
      if (J.t >= DUREE) finPartie();
    }
    function majParts(dt) {
      for (const q of J.parts) { q.v += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy *= 0.97; q.vx *= 0.97; q.r += 18 * dt; }
      J.parts = J.parts.filter(q => q.v < q.max);
    }
    function finPartie() {
      if (etat !== "jeu") return;
      J.score += Math.floor(J.dist / 20);
      etat = "fin"; tEtat = 0; appui = false;
      const tot = Object.values(J.compte).reduce((a, b) => a + b, 0);
      J.part = tot ? J.compte["Toi"] / tot : 0;
      J.classement = Object.keys(J.compte).map(n => ({ n, v: J.compte[n] })).sort((a, b) => b.v - a.v || (a.n === "Toi" ? -1 : 1));
    }

    // ---------- dessin ----------
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
    function ciel() {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#f7b76b"); g.addColorStop(0.45, "#f9d9a0"); g.addColorStop(1, "#cfe3e8");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,246,220,.85)"; ctx.beginPath(); ctx.arc(270, 150, 34, 0, 7); ctx.fill();
    }
    function grandMur(cam) {
      // l'immense Mur, au loin
      const off = -(cam * 0.25) % 48;
      ctx.fillStyle = "#b9a78b"; ctx.fillRect(0, 130, W, SOL - 130);
      ctx.fillStyle = "#a8957a";
      for (let x = off - 48; x < W + 48; x += 48) ctx.fillRect(x, 112, 26, 20);
      ctx.strokeStyle = "rgba(90,70,50,.18)"; ctx.lineWidth = 1;
      for (let y = 150; y < SOL; y += 26) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        const dec = (y / 26) % 2 ? 24 : 0;
        for (let x = off - 48 + dec; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 26); ctx.stroke(); }
      }
      // brume devant le mur
      const g = ctx.createLinearGradient(0, 300, 0, SOL);
      g.addColorStop(0, "rgba(249,217,160,0)"); g.addColorStop(1, "rgba(249,225,190,.75)");
      ctx.fillStyle = g; ctx.fillRect(0, 300, W, SOL - 300);
    }
    function geant(g, cam) {
      const sx = g.x - cam;
      if (sx < -90 || sx > W + 90) return;
      const pal = [["#f2c49b", "#7a4a2a"], ["#e8b48a", "#3c3a3a"], ["#f5d0aa", "#b5652e"]][g.pal];
      const m = g.mont, mort = g.mort;
      const desc = (1 - easeOut(m)) * 260 + (mort ? mort * mort * 140 : 0);
      const hy = g.hy + desc, hx = sx;
      ctx.save();
      if (mort) ctx.globalAlpha = Math.max(0, 1 - mort * 0.6);
      // corps (derrière les maisons)
      ctx.fillStyle = "#8a6f9c"; rr(hx - 46, hy + 30, 92, 260, 30); ctx.fill();
      ctx.fillStyle = pal[0]; rr(hx - 11, hy + 18, 22, 20, 6); ctx.fill();
      // bras qui se balancent
      const ba = Math.sin(J.t * 2 + g.rire) * 0.2;
      ctx.save(); ctx.translate(hx - 40, hy + 50); ctx.rotate(0.3 + ba);
      ctx.fillStyle = "#8a6f9c"; rr(-12, 0, 24, 90, 12); ctx.fill();
      ctx.fillStyle = pal[0]; ctx.beginPath(); ctx.arc(0, 94, 13, 0, 7); ctx.fill(); ctx.restore();
      // tête ronde, regarde à gauche
      ctx.fillStyle = pal[0]; ctx.beginPath(); ctx.ellipse(hx, hy, 30, 32, 0, 0, 7); ctx.fill();
      ctx.fillStyle = pal[1]; ctx.beginPath(); ctx.ellipse(hx + 6, hy - 22, 24, 13, 0.2, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hx + 22, hy - 10, 10, 16, 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = "#2b2230";
      ctx.beginPath(); ctx.arc(hx - 14, hy - 4, 3.5, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(hx + 2, hy - 4, 3.5, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(230,110,110,.5)"; ctx.beginPath(); ctx.arc(hx - 20, hy + 7, 5, 0, 7); ctx.fill();
      // grand sourire rieur
      const ouv = mort ? 2 : 6 + 3 * Math.sin(J.t * 7 + g.rire);
      ctx.fillStyle = "#6b2b2b"; ctx.beginPath(); ctx.ellipse(hx - 8, hy + 12, 11, ouv, 0, 0, Math.PI); ctx.fill();
      // nuque lumineuse
      if (!mort && m > 0.6) {
        const nx = g.nx - cam, ny = g.ny + desc;
        const pu = 0.5 + 0.5 * Math.sin(J.t * 6 + g.rire);
        const rg = ctx.createRadialGradient(nx, ny, 2, nx, ny, 34);
        rg.addColorStop(0, "rgba(255,250,170,.95)"); rg.addColorStop(0.45, "rgba(255,220,80," + (0.45 + 0.25 * pu) + ")"); rg.addColorStop(1, "rgba(255,200,60,0)");
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(nx, ny, 34, 0, 7); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255," + (0.5 + 0.4 * pu) + ")"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(nx, ny, 12 + 4 * pu, 0, 7); ctx.stroke();
      }
      ctx.restore();
    }
    function easeOut(t) { return 1 - (1 - t) * (1 - t) * (1 - t); }
    function batiment(b, cam) {
      const x = b.x - cam;
      if (x > W + 10 || x + b.w < -10) return;
      ctx.fillStyle = b.mur; ctx.fillRect(x, b.base, b.w, SOL - b.base);
      if (b.colom) {
        ctx.strokeStyle = "#7a5233"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, b.base + 3); ctx.lineTo(x + b.w, b.base + 3);
        ctx.moveTo(x + 3, b.base); ctx.lineTo(x + 3, SOL); ctx.moveTo(x + b.w - 3, b.base); ctx.lineTo(x + b.w - 3, SOL);
        ctx.moveTo(x, b.base + 3); ctx.lineTo(x + b.w * 0.5, b.base + 50); ctx.lineTo(x + b.w, b.base + 3); ctx.stroke();
      }
      for (const f of b.fen) {
        const fx = f[0] - cam;
        ctx.fillStyle = f[2] ? "#ffd57a" : "#5a4a5e"; ctx.fillRect(fx, f[1], 10, 14);
        ctx.fillStyle = "#7a5233"; ctx.fillRect(fx - 2, f[1] + 14, 14, 3);
      }
      ctx.fillStyle = "#6b4a33"; ctx.fillRect(x + b.w / 2 - 8, SOL - 24, 16, 24);
      // toit
      const px = b.cx - cam;
      ctx.fillStyle = b.toit;
      ctx.beginPath(); ctx.moveTo(x - 6, b.base); ctx.lineTo(px, b.pic); ctx.lineTo(x + b.w + 6, b.base); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = "rgba(60,20,10,.28)"; ctx.lineWidth = 1.5;
      for (let y = b.pic + 7; y < b.base; y += 7) {
        ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + b.w + 6, y); ctx.stroke();
        for (let xx = x - 6 + ((y / 7) % 2) * 5; xx < x + b.w + 6; xx += 10) { ctx.beginPath(); ctx.moveTo(xx, y - 7); ctx.lineTo(xx, y); ctx.stroke(); }
      }
      ctx.restore();
      if (b.type === "tour") {
        ctx.fillStyle = "#f7efe0"; ctx.beginPath(); ctx.arc(px, b.base + 26, 13, 0, 7); ctx.fill();
        ctx.strokeStyle = "#333"; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(px, b.base + 26); ctx.lineTo(px, b.base + 17); ctx.moveTo(px, b.base + 26); ctx.lineTo(px + 7, b.base + 28); ctx.stroke();
      }
      // anneau d'accroche
      ctx.strokeStyle = "#e9b93b"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(px, b.pic - 5, 5, 0, 7); ctx.stroke();
    }
    function soldat(x, y, ang) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      // cape
      const fl = Math.sin(J.t * 18) * 3;
      ctx.fillStyle = "#2f7a4e"; ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(-18, 8 + fl); ctx.lineTo(-8, 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#6d4c35"; rr(-6, -6, 12, 16, 4); ctx.fill();
      ctx.fillStyle = "#3a2c25"; ctx.fillRect(-5, 9, 4, 7); ctx.fillRect(1, 9, 4, 7);
      ctx.fillStyle = "#f3cfa6"; ctx.beginPath(); ctx.arc(0, -11, 6, 0, 7); ctx.fill();
      ctx.fillStyle = "#4a3220"; ctx.beginPath(); ctx.arc(0, -13, 6, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#9aa3ad"; ctx.fillRect(-7, 0, 14, 4);
      ctx.restore();
    }
    function coeur(x, y, plein) {
      ctx.fillStyle = plein ? "#e2443e" : "rgba(255,255,255,.35)";
      ctx.beginPath(); ctx.moveTo(x, y + 5);
      ctx.bezierCurveTo(x, y + 2, x - 8, y - 4, x - 8, y + 2);
      ctx.bezierCurveTo(x - 8, y + 8, x, y + 11, x, y + 15);
      ctx.bezierCurveTo(x, y + 11, x + 8, y + 8, x + 8, y + 2);
      ctx.bezierCurveTo(x + 8, y - 4, x, y + 2, x, y + 5); ctx.fill();
    }
    function hudMur(y, compact) {
      ctx.fillStyle = "rgba(34,28,40,.82)"; rr(8, y, W - 16, 52, 12); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "600 14px system-ui,sans-serif"; ctx.textAlign = "left";
      ctx.fillText("🧱 Solidité du Mur · tous les soldats", 18, y + 19);
      ctx.textAlign = "right"; ctx.fillStyle = J.murFlash > 0 ? J.murCoul : "#fff";
      ctx.fillText(pct(J.mur), W - 18, y + 19);
      ctx.fillStyle = "rgba(255,255,255,.18)"; rr(18, y + 28, W - 36, 14, 7); ctx.fill();
      const w = (W - 36) * J.mur / 100;
      const g = ctx.createLinearGradient(18, 0, 18 + w, 0);
      g.addColorStop(0, "#c98a3b"); g.addColorStop(1, "#ffd23f");
      ctx.fillStyle = g; rr(18, y + 28, Math.max(10, w), 14, 7); ctx.fill();
      if (J.murFlash > 0) {
        ctx.fillStyle = J.murCoul; ctx.globalAlpha = J.murFlash;
        rr(18 + w - 12, y + 26, 14, 18, 6); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    function dessine() {
      ctx.setTransform(canvas.width / W, 0, 0, canvas.width / W, 0, 0);
      if (!J) nouvellePartie();
      const cam = J.camX;
      const sh = J.choc > 0 ? (Math.random() - 0.5) * 8 * J.choc : 0;
      ctx.save(); ctx.translate(sh, 0);
      ciel(); grandMur(cam);
      for (const g of J.geantsL) geant(g, cam);
      for (const b of J.bats) batiment(b, cam);
      // rue pavée
      ctx.fillStyle = "#8c7a66"; ctx.fillRect(-10, SOL, W + 20, H - SOL);
      ctx.fillStyle = "#7a6857";
      for (let x = -((cam) % 22) - 22; x < W + 22; x += 22) { ctx.fillRect(x, SOL + 8, 16, 7); ctx.fillRect(x + 11, SOL + 22, 16, 7); ctx.fillRect(x, SOL + 36, 16, 7); }
      // cible du câble
      if (etat === "jeu" && J.cible) {
        const cx = J.cible.x - cam, cy = J.cible.y - 5, pu = Math.sin(J.t * 8) * 3;
        ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.arc(cx, cy, 14 + pu, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      }
      // câble
      const p = J.p;
      if (J.mode === "corde") {
        const ax = J.ancre.x - cam, ay = J.ancre.y - 5, k = J.lancer;
        ctx.strokeStyle = "#3b2f2a"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(p.x - cam, p.y - 4); ctx.lineTo(p.x - cam + (ax - p.x + cam) * k, p.y - 4 + (ay - p.y + 4) * k); ctx.stroke();
        ctx.fillStyle = "#d9d9d9"; ctx.beginPath(); ctx.arc(ax, ay, 3, 0, 7); ctx.fill();
      }
      // vapeur
      for (const q of J.parts) {
        ctx.fillStyle = "rgba(255,255,255," + (0.8 * (1 - q.v / q.max)) + ")";
        ctx.beginPath(); ctx.arc(q.x - cam, q.y, q.r, 0, 7); ctx.fill();
      }
      if (etat !== "accueil") {
        const ang = J.mode === "corde" ? -J.th * 0.7 : J.mode === "air" ? clamp(p.vx / 900, -0.5, 0.5) : 0;
        if (!(J.mode === "tombe" && Math.floor(J.tombe * 10) % 2)) soldat(p.x - cam, p.y, ang);
        if (p.y < 70) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(p.x - cam, 74); ctx.lineTo(p.x - cam - 6, 84); ctx.lineTo(p.x - cam + 6, 84); ctx.fill(); }
      }
      if (J.gainTxt) {
        const g = J.gainTxt;
        ctx.fillStyle = "rgba(255,210,63," + (1 - g.t / 1.2) + ")"; ctx.font = "800 20px system-ui,sans-serif"; ctx.textAlign = "center";
        ctx.strokeStyle = "rgba(40,20,10," + (0.7 * (1 - g.t / 1.2)) + ")"; ctx.lineWidth = 4;
        ctx.strokeText(g.txt, g.x - cam, g.y - g.t * 40); ctx.fillText(g.txt, g.x - cam, g.y - g.t * 40);
      }
      ctx.restore();
      if (J.flash > 0) { ctx.fillStyle = "rgba(255,240,180," + J.flash * 0.5 + ")"; ctx.fillRect(0, 0, W, H); }

      if (etat === "jeu") hudJeu();
      else if (etat === "accueil") ecranAccueil();
      else ecranFin();
    }
    function hudJeu() {
      hudMur(8, false);
      ctx.fillStyle = "rgba(34,28,40,.7)"; rr(8, 66, W - 16, 30, 10); ctx.fill();
      ctx.font = "700 15px system-ui,sans-serif"; ctx.fillStyle = "#fff"; ctx.textAlign = "left";
      ctx.fillText("⭐ " + J.score + "   🗡️ " + J.geants, 18, 86);
      ctx.textAlign = "center";
      const r = Math.max(0, Math.ceil(DUREE - J.t));
      ctx.fillStyle = r <= 10 ? "#ff8a7a" : "#fff";
      ctx.fillText("⏱ " + Math.floor(r / 60) + ":" + String(r % 60).padStart(2, "0"), 196, 86);
      for (let i = 0; i < 3; i++) coeur(W - 70 + i * 22, 74, i < J.vies);
      let y = 104;
      for (const t of J.toasts) {
        const a = t.t < 0.25 ? t.t / 0.25 : t.t > 2.7 ? (3.2 - t.t) / 0.5 : 1;
        ctx.globalAlpha = a; ctx.font = "600 14px system-ui,sans-serif";
        const tw = ctx.measureText(t.txt).width + 26;
        ctx.fillStyle = "rgba(255,255,255,.88)"; rr(W - 8 - tw, y, tw, 24, 12); ctx.fill();
        ctx.fillStyle = t.coul; ctx.beginPath(); ctx.arc(W - tw + 4, y + 12, 5, 0, 7); ctx.fill();
        ctx.fillStyle = "#2b2230"; ctx.textAlign = "left"; ctx.fillText(t.txt, W - tw + 14, y + 17);
        ctx.globalAlpha = 1; y += 28;
      }
      if (J.mode === "perche" || (J.t < 6 && J.mode !== "tombe")) {
        ctx.font = "700 16px system-ui,sans-serif"; ctx.textAlign = "center";
        const txt = J.mode === "perche" ? "Appuie pour lancer le grappin" : J.mode === "corde" ? "Lâche pour t'envoler !" : "Appuie pour t'accrocher";
        const tw = ctx.measureText(txt).width + 30;
        ctx.fillStyle = "rgba(34,28,40,.78)"; rr(180 - tw / 2, 500, tw, 34, 17); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.fillText(txt, 180, 522);
      }
      if (J.mode === "tombe") {
        ctx.font = "800 22px system-ui,sans-serif"; ctx.textAlign = "center";
        ctx.fillStyle = "#fff"; ctx.strokeStyle = "rgba(60,20,20,.8)"; ctx.lineWidth = 5;
        ctx.strokeText("Aïe ! −1 ❤️", 180, 300); ctx.fillText("Aïe ! −1 ❤️", 180, 300);
      }
    }
    function voile() { ctx.fillStyle = "rgba(28,22,36,.72)"; ctx.fillRect(0, 0, W, H); }
    function ecranAccueil() {
      voile();
      ctx.textAlign = "center"; ctx.fillStyle = "#ffd23f"; ctx.font = "800 34px system-ui,sans-serif";
      ctx.fillText("🪝 Le grappin", 180, 130);
      ctx.fillStyle = "#fff"; ctx.font = "600 15px system-ui,sans-serif";
      ctx.fillText("Le Mur des titans · garde de 2 minutes", 180, 160);
      const lignes = ["Appuie : ton câble s'accroche au toit", "devant toi. Lâche : tu t'envoles.", "Frôle la nuque lumineuse des géants", "pour les abattre. Le sol coûte un ❤️."];
      ctx.font = "16px system-ui,sans-serif";
      lignes.forEach((l, i) => ctx.fillText(l, 180, 210 + i * 24));
      hudMurAccueil();
      const pu = 0.6 + 0.4 * Math.sin(tEtat * 4);
      ctx.globalAlpha = pu; ctx.fillStyle = "#ffd23f"; rr(70, 460, 220, 50, 25); ctx.fill();
      ctx.globalAlpha = 1; ctx.fillStyle = "#2b2230"; ctx.font = "800 18px system-ui,sans-serif";
      ctx.fillText("Touche pour jouer", 180, 491);
      soldat(180, 420, Math.sin(tEtat * 2) * 0.2);
    }
    function hudMurAccueil() {
      ctx.fillStyle = "rgba(255,255,255,.1)"; rr(20, 318, 320, 84, 14); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "600 14px system-ui,sans-serif"; ctx.textAlign = "center";
      ctx.fillText("🧱 Le Mur commun : " + pct(J.mur), 180, 342);
      ctx.fillText("Léa, Max, Sam et Inès réparent déjà.", 180, 364);
      ctx.fillText("Chaque géant abattu le renforce.", 180, 386);
    }
    function ecranFin() {
      voile();
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffd23f"; ctx.font = "800 28px system-ui,sans-serif";
      ctx.fillText(J.vies > 0 ? "Fin de la garde !" : "Tu es à terre !", 180, 70);
      ctx.fillStyle = "#fff"; ctx.font = "700 18px system-ui,sans-serif";
      ctx.fillText("⭐ " + J.score + " points · 🗡️ " + J.geants + " géant" + (J.geants > 1 ? "s" : ""), 180, 104);
      hudMur(122, true);
      ctx.fillStyle = "#fff"; ctx.font = "600 16px system-ui,sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Ta part de la réparation : " + Math.round(J.part * 100) + " %", 180, 206);
      // camembert simple de ta part
      ctx.fillStyle = "rgba(255,255,255,.15)"; ctx.beginPath(); ctx.arc(180, 250, 26, 0, 7); ctx.fill();
      if (J.part > 0) { ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.moveTo(180, 250); ctx.arc(180, 250, 26, -Math.PI / 2, -Math.PI / 2 + J.part * Math.PI * 2); ctx.fill(); }
      ctx.font = "700 16px system-ui,sans-serif"; ctx.fillText("Classement des réparateurs", 180, 308);
      const max = Math.max(1, J.classement[0].v);
      J.classement.forEach((c, i) => {
        const y = 324 + i * 34, moi = c.n === "Toi";
        ctx.fillStyle = moi ? "rgba(255,210,63,.22)" : "rgba(255,255,255,.08)"; rr(24, y, 312, 28, 8); ctx.fill();
        ctx.textAlign = "left"; ctx.fillStyle = "#fff"; ctx.font = (moi ? "800 " : "600 ") + "15px system-ui,sans-serif";
        ctx.fillText((i + 1) + ". " + c.n, 34, y + 19);
        ctx.fillStyle = COUL[c.n]; rr(118, y + 9, 136 * Math.min(1, c.v / max) * Math.min(1, tEtat * 1.5) + 4, 10, 5); ctx.fill();
        ctx.textAlign = "right"; ctx.fillStyle = "#fff"; ctx.fillText(c.v + " 🗡️", 326, y + 19);
      });
      if (tEtat > 0.8) {
        const pu = 0.6 + 0.4 * Math.sin(tEtat * 4);
        ctx.globalAlpha = pu; ctx.fillStyle = "#ffd23f"; rr(70, 512, 220, 48, 24); ctx.fill();
        ctx.globalAlpha = 1; ctx.fillStyle = "#2b2230"; ctx.font = "800 18px system-ui,sans-serif"; ctx.textAlign = "center";
        ctx.fillText("Touche pour rejouer", 180, 542);
      }
    }

    // ---------- boucle ----------
    function boucle(ts) {
      if (!vivant) return;
      const dt = last ? Math.min(1 / 30, (ts - last) / 1000) : 1 / 60;
      last = ts;
      maj(dt); dessine();
      raf = requestAnimationFrame(boucle);
    }

    // ---------- écouteurs ----------
    const pd = (e) => { e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (_) { } presse(); };
    const pu = (e) => { e.preventDefault(); relache(); };
    const kd = (e) => { if ((e.code === "Space" || e.code === "ArrowUp") && !e.repeat) { e.preventDefault(); presse(); } };
    const ku = (e) => { if (e.code === "Space" || e.code === "ArrowUp") { e.preventDefault(); relache(); } };
    canvas.addEventListener("pointerdown", pd);
    canvas.addEventListener("pointerup", pu);
    canvas.addEventListener("pointercancel", pu);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    nouvellePartie();
    raf = requestAnimationFrame(boucle);

    return {
      stop() {
        vivant = false; cancelAnimationFrame(raf);
        canvas.removeEventListener("pointerdown", pd);
        canvas.removeEventListener("pointerup", pu);
        canvas.removeEventListener("pointercancel", pu);
        window.removeEventListener("keydown", kd);
        window.removeEventListener("keyup", ku);
        try { if (ac) ac.close(); } catch (_) { }
      },
      etat() { return { etat, mode: J.mode, x: J.p.x, y: J.p.y, vx: J.p.vx, vy: J.p.vy, th: J.th, om: J.om, vies: J.vies, geants: J.geants, score: J.score, t: J.t, mur: J.mur, actif: vivant }; }
    };
  };
})();
