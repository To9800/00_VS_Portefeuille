/* 🍳 Le coup de feu — prototype de grand jeu (Versus, juillet 2027, univers « la cuisine ») */
(function () {
  window.PROTOS = window.PROTOS || {};
  PROTOS["coupdefeu"] = function (canvas) {
    const ctx = canvas.getContext("2d");
    const dpr = canvas.width / 360;
    const W = 360, H = 600, F = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    const DUREE = 120;               // durée du service (s)
    const AMIS = ["Léa", "Max", "Sam", "Inès"];
    const ING = [
      { nom: "tomate", c: "#e2412f" }, { nom: "fromage", c: "#f4c430" }, { nom: "basilic", c: "#3fa34d" },
      { nom: "champignon", court: "champi", c: "#9a6a44" }, { nom: "œuf", c: "#f2efe6" }
    ];
    const PLATS = ["La tartine", "Le velouté", "La poêlée", "Le gratin", "La tourte", "L'omelette"];
    const TK_Y = 64, TK_H = 46, TK_G = 6;            // tickets
    const PX = 200, PY = 318, PR = 58;                // assiette
    const BIN_Y = 470, BIN_H = 96;                    // bacs
    const POUB = { x: 312, y: 318, r: 24 };

    let raf = 0, last = 0, vivant = true;
    let ecran = "accueil", tEcran = 0;
    let S = null;

    function rnd(a, b) { return a + Math.random() * (b - a); }
    function ri(a, b) { return Math.floor(rnd(a, b + 1)); }

    function nouvellePartie() {
      S = {
        t: 0, score: 0, vies: 3, tickets: [], assiette: [], verrou: 0, prochain: 0.6,
        servis: 0, servisAmis: 0, partis: 0, meilleure: null, flot: [], vole: [], poub: null,
        nIng: 3, annonce: null, joie: 0, triste: 0, idT: 0, premier: true, serie: 0
      };
    }

    // ---------- difficulté ----------
    function diff(t) {
      return {
        nIng: t < 30 ? 3 : t < 65 ? 4 : 5,
        maxT: t < 12 ? 1 : t < 35 ? 2 : t < 80 ? 3 : 4,
        lmin: t < 65 ? 2 : 3,
        lmax: t < 20 ? 2 : t < 90 ? 3 : 4,
        patience: Math.max(9, 21 - t * 0.1),
        ecart: Math.max(1.2, 4.5 - t * 0.03)
      };
    }
    function recette(L, n) {
      const r = [];
      for (let i = 0; i < L; i++) {
        let k; do { k = ri(0, n - 1); } while (i >= 2 && k === r[i - 1] && k === r[i - 2]);
        r.push(k);
      }
      return r;
    }
    function ajouterTicket() {
      const d = diff(S.t);
      const dore = S.t > 18 && !S.tickets.some(k => k.dore) && Math.random() < 0.25;
      let L = ri(d.lmin, d.lmax);
      if (S.premier) { L = 2; S.premier = false; }
      if (dore) L = Math.max(3, L);
      const p = d.patience * (dore ? 1.15 : 1) * (S.t < 3 ? 1.4 : 1);
      S.tickets.push({
        id: ++S.idT, r: recette(L, d.nIng), pat: p, max: p, dore,
        ami: dore ? AMIS[ri(0, 3)] : null, plat: PLATS[ri(0, PLATS.length - 1)], appar: 0, sort: 0, ok: false
      });
    }

    // ---------- géométrie ----------
    function rectTicket(i) { return { x: 10, y: TK_Y + i * (TK_H + TK_G), w: 340, h: TK_H }; }
    function rectBac(i, n) {
      const g = 6, w = (340 - g * (n - 1)) / n;
      return { x: 10 + i * (w + g), y: BIN_Y, w, h: BIN_H };
    }
    function dans(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }
    function correspond(tk) {
      const a = S.assiette;
      if (a.length !== tk.r.length) return false;
      for (let i = 0; i < a.length; i++) if (a[i] !== tk.r[i]) return false;
      return true;
    }
    function prefixe(tk) {
      const a = S.assiette;
      if (!a.length || a.length > tk.r.length) return false;
      for (let i = 0; i < a.length; i++) if (a[i] !== tk.r[i]) return false;
      return true;
    }

    // ---------- actions ----------
    function flot(txt, x, y, c, gros) { S.flot.push({ txt, x, y, c, v: 0, gros: !!gros }); }
    function jeter(msg) {
      if (!S.assiette.length) return;
      S.poub = { items: S.assiette.slice(), v: 0 };
      S.assiette = [];
      S.verrou = 0.75; S.triste = 0.9; S.serie = 0;
      if (msg) flot(msg, PX, PY - 80, "#c0392b");
    }
    function toucheBac(k) {
      if (S.verrou > 0) return;
      if (S.assiette.length >= 4) { jeter("Trop plein ! À la poubelle"); return; }
      const r = rectBac(k, S.nIng);
      S.vole.push({ k, x0: r.x + r.w / 2, y0: r.y + 40, v: 0, slot: S.assiette.length });
      S.assiette.push(k);
    }
    function toucheTicket(tk) {
      if (S.verrou > 0 || tk.sort) return;
      if (!S.assiette.length) { flot("Remplis d'abord l'assiette", PX, PY - 80, "#7a4b1e"); return; }
      if (!correspond(tk)) { jeter("Raté ! À la poubelle"); return; }
      const ratio = tk.pat / tk.max;
      S.serie++;
      let pts = tk.r.length * 10 + Math.round(ratio * 15) + Math.min(S.serie - 1, 5) * 2;
      if (tk.dore) pts *= 2;
      S.score += pts; S.servis++; if (tk.dore) S.servisAmis++;
      if (!tk.dore && (!S.meilleure || pts > S.meilleure.pts)) S.meilleure = { r: tk.r.slice(), pts, plat: tk.plat };
      tk.sort = 0.001; tk.ok = true; S.assiette = []; S.joie = 0.9;
      const i = S.tickets.indexOf(tk), rt = rectTicket(i);
      flot("+" + pts + (tk.dore ? "  ×2 !" : ""), rt.x + rt.w - 60, rt.y + 24, tk.dore ? "#b8860b" : "#2e8b3a", tk.dore);
    }

    // ---------- pointeur ----------
    function pos(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
    }
    function onDown(e) {
      e.preventDefault();
      const p = pos(e);
      if (ecran === "accueil") { if (tEcran > 0.3) { nouvellePartie(); ecran = "jeu"; tEcran = 0; } return; }
      if (ecran === "fin") { if (tEcran > 1.0) { ecran = "accueil"; tEcran = 0; } return; }
      for (let i = 0; i < S.tickets.length; i++) if (dans(p, rectTicket(i))) { toucheTicket(S.tickets[i]); return; }
      for (let i = 0; i < S.nIng; i++) if (dans(p, rectBac(i, S.nIng))) { toucheBac(i); return; }
      if (Math.hypot(p.x - POUB.x, p.y - POUB.y) < POUB.r + 10 || Math.hypot(p.x - PX, p.y - PY) < PR) {
        if (S.assiette.length && S.verrou <= 0) jeter(null);
      }
    }
    function onRien(e) { e.preventDefault(); }
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onRien);
    canvas.addEventListener("pointerup", onRien);
    canvas.addEventListener("pointercancel", onRien);

    // ---------- mise à jour ----------
    function maj(dt) {
      tEcran += dt;
      if (ecran !== "jeu") return;
      S.t += dt;
      const d = diff(S.t);
      if (d.nIng > S.nIng) { S.nIng = d.nIng; S.annonce = { txt: "Nouveau bac : " + ING[d.nIng - 1].nom + " !", v: 0 }; }
      if (S.annonce) { S.annonce.v += dt; if (S.annonce.v > 2.4) S.annonce = null; }
      S.verrou = Math.max(0, S.verrou - dt);
      S.joie = Math.max(0, S.joie - dt); S.triste = Math.max(0, S.triste - dt);
      const actifs = S.tickets.filter(k => !k.sort).length;
      S.prochain -= dt;
      if (S.prochain <= 0 && actifs < d.maxT) { ajouterTicket(); S.prochain = d.ecart; }
      else if (actifs === 0 && S.prochain > 0.5) S.prochain = 0.5;
      for (const tk of S.tickets) {
        tk.appar = Math.min(1, tk.appar + dt * 4);
        if (tk.sort) { tk.sort += dt; continue; }
        tk.pat -= dt;
        if (tk.pat <= 0) {
          tk.sort = 0.001; tk.ok = false; S.vies--; S.partis++; S.triste = 1; S.serie = 0;
          const rt = rectTicket(S.tickets.indexOf(tk));
          flot("Client parti ! −1 vie", 180, rt.y + 24, "#c0392b", true);
        }
      }
      S.tickets = S.tickets.filter(k => !k.sort || k.sort < 0.45);
      for (const f of S.flot) f.v += dt;
      S.flot = S.flot.filter(f => f.v < 1.2);
      for (const v of S.vole) v.v += dt * 5;
      S.vole = S.vole.filter(v => v.v < 1);
      if (S.poub) { S.poub.v += dt * 1.6; if (S.poub.v >= 1) S.poub = null; }
      if (S.vies <= 0 || S.t >= DUREE) { ecran = "fin"; tEcran = 0; }
    }

    // ---------- dessin : ingrédients ----------
    function ing(k, x, y, s) {
      ctx.save(); ctx.translate(x, y);
      if (k === 0) {            // tomate
        ctx.fillStyle = "#e2412f"; ctx.beginPath(); ctx.arc(0, s * 0.08, s * 0.5, 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(-s * 0.18, -s * 0.08, s * 0.12, s * 0.08, -0.6, 0, 7); ctx.fill();
        ctx.fillStyle = "#2f8a3a";
        for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; ctx.beginPath(); ctx.ellipse(Math.cos(a) * s * 0.12, -s * 0.38 + Math.sin(a) * s * 0.07, s * 0.14, s * 0.05, a, 0, 7); ctx.fill(); }
      } else if (k === 1) {     // fromage
        ctx.fillStyle = "#f4c430"; ctx.strokeStyle = "#c99a12"; ctx.lineWidth = Math.max(1, s * 0.05);
        ctx.beginPath(); ctx.moveTo(-s * 0.5, s * 0.35); ctx.lineTo(s * 0.5, s * 0.35); ctx.lineTo(s * 0.5, -s * 0.05); ctx.lineTo(-s * 0.5, s * 0.0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffe27a"; ctx.beginPath(); ctx.moveTo(-s * 0.5, 0); ctx.lineTo(s * 0.5, -s * 0.05); ctx.lineTo(s * 0.1, -s * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#d9a514";
        [[-0.2, 0.18, 0.08], [0.18, 0.2, 0.06], [0.33, 0.08, 0.05]].forEach(h => { ctx.beginPath(); ctx.arc(h[0] * s, h[1] * s, h[2] * s, 0, 7); ctx.fill(); });
      } else if (k === 2) {     // basilic
        ctx.fillStyle = "#3fa34d";
        ctx.beginPath(); ctx.ellipse(-s * 0.16, 0, s * 0.36, s * 0.2, -0.6, 0, 7); ctx.fill();
        ctx.fillStyle = "#57c266";
        ctx.beginPath(); ctx.ellipse(s * 0.18, -s * 0.04, s * 0.34, s * 0.19, 0.7, 0, 7); ctx.fill();
        ctx.strokeStyle = "rgba(20,70,25,.6)"; ctx.lineWidth = Math.max(1, s * 0.04);
        ctx.beginPath(); ctx.moveTo(-s * 0.4, s * 0.2); ctx.lineTo(s * 0.06, -s * 0.2); ctx.moveTo(-s * 0.06, s * 0.2); ctx.lineTo(s * 0.42, -s * 0.24); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, s * 0.42); ctx.lineTo(-s * 0.02, s * 0.12); ctx.stroke();
      } else if (k === 3) {     // champignon
        ctx.fillStyle = "#efe0c4"; ctx.fillRect(-s * 0.13, -s * 0.02, s * 0.26, s * 0.42);
        ctx.fillStyle = "#9a6a44"; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.48, s * 0.36, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#f6ead6";
        [[-0.22, -0.14, 0.07], [0.12, -0.24, 0.06], [0.26, -0.08, 0.05]].forEach(h => { ctx.beginPath(); ctx.arc(h[0] * s, h[1] * s, h[2] * s, 0, 7); ctx.fill(); });
      } else {                  // œuf au plat
        ctx.fillStyle = "#fbf9f2"; ctx.strokeStyle = "#d8d2c0"; ctx.lineWidth = Math.max(1, s * 0.04);
        ctx.beginPath();
        for (let i = 0; i <= 10; i++) { const a = i / 10 * 6.283, rr = s * (0.44 + 0.06 * Math.sin(i * 2.7)); i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.85) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.85); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f7a823"; ctx.beginPath(); ctx.arc(s * 0.04, -s * 0.02, s * 0.18, 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.arc(-s * 0.02, -s * 0.08, s * 0.05, 0, 7); ctx.fill();
      }
      ctx.restore();
    }

    function rr(x, y, w, h, r) {
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    function txt(s, x, y, taille, c, align, gras) {
      ctx.font = (gras === false ? "" : "700 ") + taille + "px " + F;
      ctx.fillStyle = c; ctx.textAlign = align || "center"; ctx.textBaseline = "middle"; ctx.fillText(s, x, y);
    }
    function coeur(x, y, s, plein) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s / 20, s / 20);
      ctx.beginPath(); ctx.moveTo(0, 7); ctx.bezierCurveTo(-11, -1, -8, -11, 0, -5); ctx.bezierCurveTo(8, -11, 11, -1, 0, 7);
      ctx.fillStyle = plein ? "#e2412f" : "rgba(120,80,60,.25)"; ctx.fill(); ctx.restore();
    }

    // ---------- dessin : le petit rat cuisinier ----------
    function rat(x, y, tps, humeur) {
      const saut = humeur > 0 ? -Math.abs(Math.sin(tps * 14)) * 8 : 0;
      const bob = Math.sin(tps * 3) * 2;
      ctx.save(); ctx.translate(x, y + bob + saut);
      // queue
      ctx.strokeStyle = "#d98a9a"; ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(14, 38); ctx.quadraticCurveTo(44, 46 + Math.sin(tps * 4) * 6, 40, 20); ctx.stroke();
      // corps + tablier
      ctx.fillStyle = "#8f95a3"; ctx.beginPath(); ctx.ellipse(0, 30, 22, 26, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(0, 34, 15, 20, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#e2412f"; ctx.fillRect(-15, 24, 30, 3);
      // oreilles
      for (const sx of [-1, 1]) {
        ctx.fillStyle = "#8f95a3"; ctx.beginPath(); ctx.arc(sx * 17, -10, 12, 0, 7); ctx.fill();
        ctx.fillStyle = "#f3b6c2"; ctx.beginPath(); ctx.arc(sx * 17, -10, 7, 0, 7); ctx.fill();
      }
      // tête
      ctx.fillStyle = "#9da3b1"; ctx.beginPath(); ctx.ellipse(0, 2, 18, 16, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(10, 8, 12, 8, 0.25, 0, 7); ctx.fill();
      ctx.fillStyle = "#f08aa0"; ctx.beginPath(); ctx.arc(21, 10, 4, 0, 7); ctx.fill();
      // yeux
      ctx.fillStyle = "#1d1d26";
      if (humeur > 0) { ctx.strokeStyle = "#1d1d26"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-3, 0, 3.5, 3.4, 6.0); ctx.stroke(); ctx.beginPath(); ctx.arc(8, -1, 3.5, 3.4, 6.0); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(-3, 0, 2.8, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(8, -1, 2.8, 0, 7); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-2, -1, 1, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(9, -2, 1, 0, 7); ctx.fill(); }
      if (humeur < 0) { ctx.strokeStyle = "#1d1d26"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-7, -6); ctx.lineTo(0, -4); ctx.moveTo(12, -6); ctx.lineTo(5, -4); ctx.stroke(); }
      // moustaches
      ctx.strokeStyle = "rgba(40,40,50,.55)"; ctx.lineWidth = 1;
      for (const dy of [-3, 1, 5]) { ctx.beginPath(); ctx.moveTo(18, 10); ctx.lineTo(34, 8 + dy * 1.5); ctx.stroke(); }
      // toque
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#d9dde5"; ctx.lineWidth = 1.5;
      ctx.fillRect(-11, -26, 22, 12); ctx.strokeRect(-11, -26, 22, 12);
      ctx.beginPath(); ctx.arc(-8, -30, 9, 0, 7); ctx.arc(8, -30, 9, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -36, 11, 0, 7); ctx.fill();
      // cuillère
      ctx.save(); ctx.translate(-22, 26); ctx.rotate(-0.5 + (humeur > 0 ? Math.sin(tps * 20) * 0.4 : 0));
      ctx.fillStyle = "#b07a3c"; ctx.fillRect(-2, -26, 4, 26); ctx.beginPath(); ctx.ellipse(0, -30, 6, 8, 0, 0, 7); ctx.fill();
      ctx.restore();
      ctx.restore();
    }

    // ---------- dessin : décor ----------
    function decor(tps) {
      ctx.fillStyle = "#fbefdc"; ctx.fillRect(0, 0, W, H);
      // carrelage
      ctx.fillStyle = "#f3e1c4";
      for (let y = 250; y < 440; y += 24) for (let x = (y / 24 % 2) * 24; x < W; x += 48) ctx.fillRect(x, y, 24, 24);
      // passe-plat (barre à tickets)
      ctx.fillStyle = "#5b3a24"; ctx.fillRect(0, 52, W, 8);
      ctx.fillStyle = "#b9bec8"; ctx.fillRect(0, 56, W, 3);
      // plan de travail
      ctx.fillStyle = "#c9cdd6"; ctx.fillRect(0, 440, W, 8);
      ctx.fillStyle = "#6c4a32"; ctx.fillRect(0, 448, W, H - 448);
      ctx.fillStyle = "#7d573b"; for (let x = 0; x < W; x += 60) ctx.fillRect(x, 448, 2, H);
    }

    function entete() {
      ctx.fillStyle = "#2b1d14"; ctx.fillRect(0, 0, W, 52);
      txt(S.score + " pts", 14, 26, 18, "#ffe27a", "left");
      for (let i = 0; i < 3; i++) coeur(268 + i * 30, 27, 26, i < S.vies);
      // horloge du service
      const f = Math.min(1, S.t / DUREE);
      ctx.fillStyle = "rgba(255,255,255,.15)"; rr(140, 12, 100, 12, 6); ctx.fill();
      ctx.fillStyle = f > 0.85 ? "#f7a823" : "#7fd08a"; rr(140, 12, Math.max(12, 100 * (1 - f)), 12, 6); ctx.fill();
      txt(Math.ceil(DUREE - S.t) + " s", 190, 38, 14, "rgba(255,255,255,.85)", "center", false);
    }

    function ticket(tk, i, tps) {
      const r = rectTicket(i);
      let x = r.x + (1 - tk.appar) * 380, y = r.y, a = 1;
      if (tk.sort) { a = Math.max(0, 1 - tk.sort / 0.45); if (tk.ok) x -= tk.sort * 600; else y += tk.sort * 60; }
      ctx.save(); ctx.globalAlpha = a;
      const ratio = Math.max(0, tk.pat / tk.max);
      const pret = !tk.sort && correspond(tk), pref = !tk.sort && !pret && prefixe(tk);
      const urgent = ratio < 0.3 && !tk.sort;
      const sec = urgent ? Math.sin(tps * 30) * 2 : 0;
      x += sec;
      // pince
      ctx.fillStyle = "#b9bec8"; ctx.fillRect(x + 160, y - 6, 20, 8);
      // papier
      ctx.shadowColor = "rgba(60,30,10,.25)"; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
      ctx.fillStyle = tk.dore ? "#ffe9a6" : "#fffdf7"; rr(x, y, r.w, r.h, 8); ctx.fill();
      ctx.shadowColor = "transparent";
      if (tk.dore) {
        ctx.strokeStyle = "#d4a017"; ctx.lineWidth = 2.5; rr(x + 1, y + 1, r.w - 2, r.h - 2, 7); ctx.stroke();
        for (let s = 0; s < 3; s++) { const sx = x + 150 + s * 50 + Math.sin(tps * 3 + s) * 6, sy = y + 8 + (s % 2) * 30; ctx.fillStyle = "rgba(255,255,255," + (0.5 + 0.5 * Math.sin(tps * 6 + s * 2)) + ")"; ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, 7); ctx.fill(); }
      }
      if (pret || pref) {
        ctx.strokeStyle = pret ? "#2e8b3a" : "rgba(46,139,58,.5)"; ctx.lineWidth = pret ? 4 : 2.5;
        rr(x + 1, y + 1, r.w - 2, r.h - 2, 7); ctx.stroke();
      }
      // étiquette
      if (tk.dore) {
        txt("Le plat " + (/^[AEIOUÉÈ]/.test(tk.ami) ? "d'" : "de ") + tk.ami, x + 10, y + 15, 14, "#7a5400", "left");
        txt("×2 points", x + 10, y + 32, 14, "#b8860b", "left");
      } else {
        txt(tk.plat, x + 10, y + 15, 14, "#4a3426", "left");
        txt("Table " + (tk.id % 12 + 1), x + 10, y + 32, 14, "#9b8470", "left", false);
      }
      // recette (avec repère de progression)
      const n = tk.r.length, s = 30, x0 = x + r.w - 14 - n * (s + 4);
      for (let j = 0; j < n; j++) {
        const cx = x0 + j * (s + 4) + s / 2, cy = y + r.h / 2 - 2;
        const fait = (pret || pref) && j < S.assiette.length;
        ctx.fillStyle = fait ? "rgba(46,139,58,.18)" : "rgba(120,90,60,.08)"; rr(cx - s / 2, cy - s / 2, s, s, 7); ctx.fill();
        ing(tk.r[j], cx, cy, 24);
        if (j < n - 1) txt("›", cx + s / 2 + 2, cy, 13, "#b9a690");
      }
      // jauge de patience
      ctx.fillStyle = "rgba(0,0,0,.08)"; ctx.fillRect(x + 8, y + r.h - 6, r.w - 16, 4);
      ctx.fillStyle = ratio > 0.55 ? "#3fa34d" : ratio > 0.3 ? "#f2a72e" : "#e2412f";
      ctx.fillRect(x + 8, y + r.h - 6, (r.w - 16) * ratio, 4);
      if (pret) {
        ctx.fillStyle = "#2e8b3a"; rr(x + 108, y + 8, 92, 22, 11); ctx.fill();
        txt("Servir !", x + 154, y + 19, 14, "#fff");
      }
      ctx.restore();
    }

    function assiette(tps) {
      // ombre + assiette
      ctx.fillStyle = "rgba(80,50,20,.18)"; ctx.beginPath(); ctx.ellipse(PX + 4, PY + 8, PR + 4, PR * 0.62, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(PX, PY, PR + 4, PR * 0.62 + 2, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "#dfe3ea"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(PX, PY, PR - 10, PR * 0.62 - 8, 0, 0, 7); ctx.stroke();
      const a = S.assiette, n = a.length;
      for (let i = 0; i < n; i++) {
        if (S.vole.some(v => v.slot === i)) continue;
        ing(a[i], PX - (n - 1) * 15 + i * 30, PY - 2 + (i % 2 ? -4 : 4), 30);
      }
      if (!n && !S.poub) txt("ton assiette", PX, PY, 14, "#b9b2a6", "center", false);
      // ingrédients en vol
      for (const v of S.vole) {
        const e = 1 - Math.pow(1 - Math.min(1, v.v), 3);
        const tx = PX - (S.assiette.length - 1) * 15 + v.slot * 30, ty = PY - 2;
        const x = v.x0 + (tx - v.x0) * e, y = v.y0 + (ty - v.y0) * e - Math.sin(e * Math.PI) * 50;
        ing(v.k, x, y, 30);
      }
      // poubelle
      const ouvert = S.poub ? 1 : 0;
      ctx.fillStyle = "#7d8592"; rr(POUB.x - 18, POUB.y - 14, 36, 40, 5); ctx.fill();
      ctx.fillStyle = "#666d79"; for (let i = -1; i <= 1; i++) ctx.fillRect(POUB.x + i * 9 - 1.5, POUB.y - 8, 3, 28);
      ctx.save(); ctx.translate(POUB.x - 20, POUB.y - 16); ctx.rotate(-ouvert * 0.7);
      ctx.fillStyle = "#9aa1ad"; rr(0, -5, 40, 7, 3); ctx.fill(); ctx.fillRect(16, -9, 8, 5); ctx.restore();
      txt("jeter", POUB.x, POUB.y + 38, 14, "#7a5b44", "center", false);
      if (S.poub) {
        const e = S.poub.v;
        S.poub.items.forEach((k, i) => {
          const x0 = PX - (S.poub.items.length - 1) * 15 + i * 30;
          const x = x0 + (POUB.x - x0) * e, y = PY + (POUB.y - 10 - PY) * e - Math.sin(e * Math.PI) * 40;
          ctx.save(); ctx.globalAlpha = 1 - e * 0.6; ing(k, x, y, 30 * (1 - e * 0.5)); ctx.restore();
        });
      }
      // aide de départ
      if (S.t < 9 && S.tickets.length) {
        const tk = S.tickets[0];
        const msg = correspond(tk) ? "Touche le ticket pour servir ↑" : "Touche les bacs dans l'ordre du ticket ↓";
        ctx.fillStyle = "rgba(43,29,20,.85)"; rr(40, 396, 280, 30, 15); ctx.fill();
        txt(msg, 180, 411, 14, "#fff");
      }
    }

    function bacs(tps) {
      const n = S.nIng;
      // quel ingrédient est attendu ensuite ? (aide douce)
      const suivants = new Set();
      for (const tk of S.tickets) if (!tk.sort && (prefixe(tk) || !S.assiette.length) && S.assiette.length < tk.r.length) suivants.add(tk.r[S.assiette.length]);
      for (let i = 0; i < n; i++) {
        const r = rectBac(i, n);
        const nouveau = S.annonce && i === n - 1;
        ctx.fillStyle = "#3b2a1e"; rr(r.x, r.y, r.w, r.h, 10); ctx.fill();
        ctx.fillStyle = "#d7dbe2"; rr(r.x + 3, r.y + 3, r.w - 6, r.h - 30, 8); ctx.fill();
        ctx.fillStyle = "#aeb4bf"; rr(r.x + 7, r.y + 9, r.w - 14, r.h - 40, 6); ctx.fill();
        // tas d'ingrédients
        const s = Math.min(34, r.w * 0.46);
        ing(i, r.x + r.w / 2 - s * 0.35, r.y + 40, s * 0.8);
        ing(i, r.x + r.w / 2 + s * 0.35, r.y + 42, s * 0.8);
        ing(i, r.x + r.w / 2, r.y + 32, s);
        txt(n >= 5 && ING[i].court ? ING[i].court : ING[i].nom, r.x + r.w / 2, r.y + r.h - 13, 14, "#fbefdc", "center", true);
        if (nouveau) { ctx.strokeStyle = "rgba(255,226,122," + (0.6 + 0.4 * Math.sin(tps * 10)) + ")"; ctx.lineWidth = 4; rr(r.x, r.y, r.w, r.h, 10); ctx.stroke(); }
      }
    }

    function flots() {
      for (const f of S.flot) {
        ctx.save(); ctx.globalAlpha = Math.min(1, 2.4 - f.v * 2);
        const y = f.y - f.v * 30;
        ctx.font = "700 " + (f.gros ? 18 : 15) + "px " + F;
        const w = ctx.measureText(f.txt).width + 18;
        let x = Math.min(W - w / 2 - 4, Math.max(w / 2 + 4, f.x));
        ctx.fillStyle = "rgba(255,255,255,.92)"; rr(x - w / 2, y - 14, w, 28, 14); ctx.fill();
        txt(f.txt, x, y, f.gros ? 18 : 15, f.c);
        ctx.restore();
      }
      if (S.annonce) {
        const v = S.annonce.v, a = Math.min(1, v * 4, (2.4 - v) * 3);
        ctx.save(); ctx.globalAlpha = a;
        ctx.fillStyle = "#2b1d14"; rr(50, 410, 260, 40, 20); ctx.fill();
        txt(S.annonce.txt, 180, 430, 15, "#ffe27a");
        ctx.restore();
      }
    }

    function dessinJeu(tps) {
      decor(tps);
      S.tickets.forEach((tk, i) => ticket(tk, i, tps));
      if (!S.tickets.length) txt("Les commandes arrivent…", 180, 120, 15, "#9b8470", "center", false);
      rat(58, 326, tps, S.joie > 0 ? 1 : S.triste > 0 ? -1 : 0);
      assiette(tps);
      bacs(tps);
      entete();
      flots();
    }

    // ---------- écrans ----------
    function bouton(t, y, tps) {
      const p = 1 + Math.sin(tps * 4) * 0.03;
      ctx.save(); ctx.translate(180, y); ctx.scale(p, p);
      ctx.fillStyle = "#e2412f"; rr(-120, -24, 240, 48, 24); ctx.fill();
      txt(t, 0, 1, 18, "#fff"); ctx.restore();
    }
    function accueil(tps) {
      ctx.fillStyle = "#2b1d14"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#3a2719"; for (let y = 0; y < H; y += 40) for (let x = (y / 40 % 2) * 40; x < W; x += 80) ctx.fillRect(x, y, 40, 40);
      txt("Juillet · la cuisine", 180, 48, 14, "#f4c430", "center", false);
      txt("Le coup de feu", 180, 86, 32, "#fff");
      rat(180, 190, tps, 0);
      // mini démo
      ctx.fillStyle = "#fffdf7"; rr(40, 270, 280, 46, 8); ctx.fill();
      txt("La tartine", 52, 293, 14, "#4a3426", "left");
      [0, 1, 2].forEach((k, j) => ing(k, 206 + j * 36, 292, 26));
      txt("1. Touche les ingrédients", 180, 344, 16, "#fbefdc");
      txt("dans l'ordre du ticket.", 180, 366, 16, "#fbefdc", "center", false);
      txt("2. Touche le ticket pour servir.", 180, 396, 16, "#fbefdc");
      txt("Un client attend trop : −1 vie", 180, 424, 14, "#f7a823", "center", false);
      ctx.fillStyle = "rgba(255,233,166,.12)"; rr(30, 444, 300, 44, 12); ctx.fill();
      txt("Ticket doré = le plat d'un ami : ×2 !", 180, 466, 15, "#ffe27a");
      bouton("Touche pour jouer", 534, tps);
    }
    function fin(tps) {
      ctx.fillStyle = "#2b1d14"; ctx.fillRect(0, 0, W, H);
      const fini = S.vies > 0;
      txt(fini ? "Service terminé !" : "Le restaurant ferme…", 180, 44, 24, "#fff");
      txt(S.score + " points", 180, 86, 34, "#ffe27a");
      txt(S.servis + " plats servis · " + S.servisAmis + " plats d'amis · " + S.partis + " partis", 180, 118, 14, "#d9c8b4", "center", false);
      // recette signature
      ctx.fillStyle = "#fffdf7"; rr(24, 146, 312, 214, 14); ctx.fill();
      ctx.strokeStyle = "#d4a017"; ctx.lineWidth = 3; rr(28, 150, 304, 206, 12); ctx.stroke();
      txt("Ta recette signature", 180, 176, 18, "#7a5400");
      if (S.meilleure) {
        const m = S.meilleure, n = m.r.length;
        txt(m.plat + " du petit chef", 180, 204, 15, "#4a3426", "center", false);
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(180, 252, 110, 34, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = "#dfe3ea"; ctx.lineWidth = 2; ctx.stroke();
        for (let j = 0; j < n; j++) ing(m.r[j], 180 - (n - 1) * 24 + j * 48, 252 + Math.sin(tps * 3 + j) * 2, 38);
        txt(m.r.map(k => ING[k].nom).join(" + "), 180, 302, 14, "#7a5b44", "center", false);
        txt("sera servie chez les autres demain", 180, 332, 15, "#b8860b");
      } else {
        txt("Aucun plat servi cette fois…", 180, 240, 15, "#7a5b44", "center", false);
        txt("Sers un plat pour créer la tienne !", 180, 270, 15, "#7a5b44", "center", false);
      }
      // tables des autres
      AMIS.forEach((a, i) => {
        const x = 54 + i * 84, y = 400;
        ctx.fillStyle = "#3a2719"; rr(x - 36, y - 22, 72, 58, 10); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(x, y - 2, 20, 9, 0, 0, 7); ctx.fill();
        if (S.meilleure) ing(S.meilleure.r[0], x, y - 6 + Math.sin(tps * 4 + i) * 2, 16);
        txt(a, x, y + 22, 14, "#fbefdc");
      });
      txt("Demain, ta recette arrive en ticket doré", 180, 460, 14, "#d9c8b4", "center", false);
      txt("chez Léa, Max, Sam et Inès.", 180, 480, 14, "#d9c8b4", "center", false);
      if (tEcran > 1.0) bouton("Touche pour rejouer", 540, tps);
    }

    // ---------- boucle ----------
    function boucle(ts) {
      if (!vivant) return;
      const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
      last = ts;
      maj(dt);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const tps = ts / 1000;
      if (ecran === "accueil") accueil(tps);
      else if (ecran === "jeu") dessinJeu(tps);
      else fin(tps);
      raf = requestAnimationFrame(boucle);
    }
    raf = requestAnimationFrame(boucle);

    return {
      stop() {
        vivant = false; cancelAnimationFrame(raf);
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("pointermove", onRien);
        canvas.removeEventListener("pointerup", onRien);
        canvas.removeEventListener("pointercancel", onRien);
      },
      get _etat() { return { ecran, S, nIng: S && S.nIng }; } // pour les tests uniquement
    };
  };
})();
