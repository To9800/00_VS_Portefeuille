// 🔦 La fuite dans l'Envers : prototype de grand jeu (discrétion, vue de dessus)
(function () {
  window.PROTOS = window.PROTOS || {};
  const T = 30, COLS = 12, Z = 34; // taille d'une case, colonnes, rangées par zone
  const NOMS = ["Léa", "Max", "Sam", "Inès"];
  const ZONES = [
    { n: "Le collège", sol: "#232a3f", sol2: "#262e45", mur: "#4a3c66", bord: "#9c86d6" },
    { n: "La fête foraine", sol: "#2e2030", sol2: "#332335", mur: "#5c2f4a", bord: "#e07ab0" },
    { n: "Le labo", sol: "#1d2f30", sol2: "#203435", mur: "#2f5052", bord: "#6fd6cf" },
    { n: "Le centre commercial", sol: "#2f2a1f", sol2: "#342e22", mur: "#5a4a2c", bord: "#e6bf6a" },
    { n: "La forêt morte", sol: "#1f2a1c", sol2: "#232f20", mur: "#3c4a2a", bord: "#a6d06a" }
  ];
  const SCORES_AMIS = [["Inès", 2150], ["Léa", 1480], ["Max", 920], ["Sam", 540]];
  const mesTraces = []; // tes propres traces : restent d'une partie à l'autre

  function rngSeed(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  PROTOS["envers"] = function (canvas) {
    const ctx = canvas.getContext("2d");
    const dpr = canvas.width / 360;
    const nuit = document.createElement("canvas");
    nuit.width = canvas.width; nuit.height = canvas.height;
    const nctx = nuit.getContext("2d");
    const F = (s, w) => (w || 600) + " " + s + "px system-ui, sans-serif";

    let etat = "accueil", tEtat = 0, raf = 0, last = 0, vivant = true;
    let grid, zonesInfo, items, traces, monstres, joueur, camY, zone, score, vies, maxRow;
    let lampe, pile, brumeY, flash, toasts, invul, tCheck, aide, tJeu, parties = 0, finInfo = null;
    const doigt = { bas: false, x: 0, y: 0 };
    const touches = {};
    const spores = [];
    for (let i = 0; i < 46; i++) spores.push({ x: Math.random() * 360, y: Math.random() * 600, v: 4 + Math.random() * 10, p: Math.random() * 6, r: 0.8 + Math.random() * 1.8 });

    // ---------- carte ----------
    const get = (c, r) => { if (c < 0 || c >= COLS || r < 0) return 1; const row = grid[r]; return row ? row[c] : 1; };
    const libre = (c, r) => get(c, r) !== 1;
    const libreMonstre = (c, r) => { const v = get(c, r); return v === 0 || v === 4; };
    const cx = c => c * T + T / 2, cy = r => -(r * T + T / 2);
    const colDe = x => Math.floor(x / T), rowDe = y => Math.floor(-y / T);

    function bfs(sc, sr, tc, tr, ok) {
      const rmin = Math.max(0, Math.min(sr, tr) - 12), rmax = Math.max(sr, tr) + 12;
      const H = rmax - rmin + 1, prev = new Int32Array(COLS * H).fill(-1);
      const id = (c, r) => (r - rmin) * COLS + c;
      if (!ok(tc, tr)) return null;
      const s = id(sc, sr); prev[s] = s; const q = [s]; let qi = 0;
      while (qi < q.length) {
        const k = q[qi++], c = k % COLS, r = Math.floor(k / COLS) + rmin;
        if (c === tc && r === tr) {
          const p = []; let u = k;
          while (u !== s) { p.push([u % COLS, Math.floor(u / COLS) + rmin]); u = prev[u]; }
          return p.reverse();
        }
        const vs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (const [dc, dr] of vs) {
          const nc = c + dc, nr = r + dr;
          if (nr < rmin || nr > rmax || nc < 0 || nc >= COLS) continue;
          const n = id(nc, nr);
          if (prev[n] !== -1 || !ok(nc, nr)) continue;
          prev[n] = k; q.push(n);
        }
      }
      return null;
    }

    function genZone(k) {
      const R = rngSeed(2027 + k * 7919);
      const base = k * Z, entree = k === 0 ? [5, 6] : zonesInfo[k - 1].porte;
      let rows, porte;
      for (let essai = 0; essai < 60; essai++) {
        rows = [];
        for (let i = 0; i < Z; i++) { const a = new Uint8Array(COLS); a[0] = a[11] = 1; rows.push(a); }
        if (k === 0) rows[0].fill(1);
        const ex = 1 + Math.floor(R() * 9); porte = [ex, ex + 1];
        rows[Z - 1].fill(1); rows[Z - 1][ex] = 4; rows[Z - 1][ex + 1] = 4;
        for (const w of [7, 14, 21, 28]) {
          rows[w].fill(1);
          const g = 1 + Math.floor(R() * 9); rows[w][g] = rows[w][g + 1] = 0;
          if (R() < 0.45) { const g2 = 1 + Math.floor(R() * 9); rows[w][g2] = rows[w][g2 + 1] = 0; }
        }
        const bandes = [[1, 6], [8, 13], [15, 20], [22, 27], [29, 32]];
        for (const [lo, hi] of bandes) {
          const n = 2 + Math.floor(R() * 3) + (k > 1 ? 1 : 0);
          for (let i = 0; i < n; i++) {
            const c = 1 + Math.floor(R() * 10), r = lo + Math.floor(R() * (hi - lo + 1));
            if (rows[r][c] === 0) rows[r][c] = 1;
            if (R() < 0.5 && c < 10 && rows[r][c + 1] === 0) rows[r][c + 1] = 1;
          }
          if (R() < 0.9) {
            const r = lo + 1 + Math.floor(R() * Math.max(1, hi - lo - 1));
            if (R() < 0.5) { const c = 1 + Math.floor(R() * 10); rows[r][c] = 2; }
            else { const c = 1 + Math.floor(R() * 9); rows[r][c] = 3; rows[r][c + 1] = 3; }
          }
        }
        // entrée dégagée
        for (const c of entree) { rows[0][c] = 0; rows[1][c] = 0; if (k === 0) rows[2][c] = 0; }
        if (k === 0) { rows[0].fill(1); for (const c of [4, 5, 6, 7]) rows[1][c] = rows[2][c] = 0; }
        // connexion entrée → sortie ?
        const ok = (c, r) => r >= 0 && r < Z && c >= 0 && c < COLS && rows[r][c] !== 1;
        const sr = k === 0 ? 1 : 0, vu = new Set([entree[0] + "," + sr]), q = [[entree[0], sr]];
        let atteint = false;
        while (q.length) {
          const [c, r] = q.shift();
          if (r === Z - 1) { atteint = true; break; }
          for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nc = c + dc, nr = r + dr, key = nc + "," + nr;
            if (ok(nc, nr) && !vu.has(key)) { vu.add(key); q.push([nc, nr]); }
          }
        }
        if (atteint) break;
      }
      for (let i = 0; i < Z; i++) grid[base + i] = rows[i];
      const sols = [];
      for (let r = 3; r < Z - 1; r++) for (let c = 1; c < 11; c++) if (rows[r][c] === 0 && r !== 7 && r !== 14 && r !== 21 && r !== 28) sols.push([c, base + r]);
      const pioche = (rmin) => { for (let t = 0; t < 50; t++) { const s = sols[Math.floor(R() * sols.length)]; if (s[1] >= base + rmin) return s; } return sols[0]; };
      // objets
      for (let b = 0; b < 5; b++) {
        const n = 1 + (R() < 0.6 ? 1 : 0);
        for (let i = 0; i < n; i++) {
          const lo = b * 7 + 2;
          let s = null;
          for (let t = 0; t < 30 && !s; t++) { const p = sols[Math.floor(R() * sols.length)]; if (p[1] - base >= lo && p[1] - base < lo + 6) s = p; }
          if (s) items.push({ x: cx(s[0]) + (R() - 0.5) * 8, y: cy(s[1]), t: R() < 0.62 ? "cle" : "pile", pris: false, ph: R() * 6 });
        }
      }
      // traces des autres joueurs (simulées)
      const nT = k === 0 ? 2 : 3;
      for (let i = 0; i < nT; i++) { const s = pioche(6 + i * 7); traces.push({ x: cx(s[0]), y: cy(s[1]), nom: NOMS[(k + i) % 4] }); }
      // monstres : points d'apparition
      const spawns = [];
      for (let i = 0; i < 3; i++) spawns.push(pioche(11 + i * 6));
      zonesInfo[k] = { porte, spawns, base, top: base + Z - 1, sols };
    }

    function difficulte(k) {
      return {
        n: Math.min(3, 1 + Math.floor(k / 2)),
        inter: Math.max(2.2, 6.5 - k * 1.1),
        prep: Math.max(0.6, 1.0 - k * 0.08),
        ecoute: Math.min(2.3, 1.6 + k * 0.15),
        rayon: Math.min(175, 125 + k * 12),
        vit: 38 + k * 7,
        chasse: 84 + k * 7
      };
    }

    function creerMonstres(k) {
      monstres = [];
      const d = difficulte(k), info = zonesInfo[k];
      for (let i = 0; i < d.n; i++) {
        const s = info.spawns[i];
        monstres.push({ x: cx(s[0]), y: cy(s[1]), sp: s, z: k, etat: "patrouille", t: d.inter * (0.5 + Math.random() * 0.8) + i * 1.3, chemin: [], tChem: 0, ouv: 0, d });
      }
    }

    function nouvellePartie() {
      grid = []; zonesInfo = []; items = []; traces = [];
      zone = 0; score = 0; vies = 3; maxRow = 1;
      genZone(0); genZone(1);
      joueur = { x: cx(5) + T / 2, y: cy(1), fa: -Math.PI / 2, bouge: 0, chemin: [], cible: null, tChem: 0, cache: false };
      camY = joueur.y - 400;
      creerMonstres(0);
      lampe = false; pile = 60; brumeY = joueur.y + 260; flash = 0; toasts = []; invul = 1; aide = 0; tJeu = 0;
      tCheck = { x: joueur.x, y: joueur.y };
      parties++;
    }

    function toast(txt, x, y, col) { toasts.push({ txt, x, y, t: 0, col: col || "#fff" }); }

    // ---------- règles ----------
    function attrape(cause) {
      if (invul > 0) return;
      vies--; flash = 0.7;
      const tr = { x: joueur.x, y: joueur.y, nom: "Toi", moi: true, p: parties };
      mesTraces.push(tr);
      if (vies <= 0) {
        etat = "fin"; tEtat = 0; lampe = false; doigt.bas = false;
        const classement = SCORES_AMIS.concat([["Toi", score]]).sort((a, b) => b[1] - a[1]);
        finInfo = { classement, zone: zone + 1, cause };
        return;
      }
      toast("Attrapé·e ! −1 vie", joueur.x, joueur.y - 20, "#ff6b7d");
      joueur.x = tCheck.x; joueur.y = tCheck.y; joueur.chemin = []; lampe = false;
      brumeY = joueur.y + 280; invul = 1.8;
      for (const m of monstres) {
        if (Math.hypot(m.x - joueur.x, m.y - joueur.y) < 260 || m.etat === "chasse") {
          m.x = cx(m.sp[0]); m.y = cy(m.sp[1]); m.chemin = [];
        }
        m.etat = "patrouille"; m.t = m.d.inter + Math.random();
      }
    }

    function passerZone() {
      score += 200; zone++;
      const info = zonesInfo[zone - 1];
      tCheck = { x: (cx(info.porte[0]) + cx(info.porte[1])) / 2, y: cy(info.top + 1) };
      if (!zonesInfo[zone + 1]) genZone(zone + 1);
      creerMonstres(zone);
      brumeY = joueur.y + 280; invul = 1;
      toast("Zone " + (zone + 1) + " · " + ZONES[zone % 5].n + "  +200", joueur.x, joueur.y - 40, "#7dffcf");
    }

    function bouger(dx, dy) {
      const r = 8;
      const bloque = (x, y) => get(colDe(x - r), rowDe(y - r)) === 1 || get(colDe(x + r), rowDe(y - r)) === 1 || get(colDe(x - r), rowDe(y + r)) === 1 || get(colDe(x + r), rowDe(y + r)) === 1;
      if (!bloque(joueur.x + dx, joueur.y)) joueur.x += dx;
      if (!bloque(joueur.x, joueur.y + dy)) joueur.y += dy;
    }

    function majJoueur(dt) {
      const ax = joueur.x, ay = joueur.y, V = 100;
      let kx = (touches.ArrowRight ? 1 : 0) - (touches.ArrowLeft ? 1 : 0), ky = (touches.ArrowDown ? 1 : 0) - (touches.ArrowUp ? 1 : 0);
      if (kx || ky) {
        const n = Math.hypot(kx, ky); bouger(kx / n * V * dt, ky / n * V * dt); joueur.fa = Math.atan2(ky, kx);
      } else if (doigt.bas) {
        const wx = doigt.x, wy = doigt.y + camY;
        let tc = colDe(wx), tr = rowDe(wy);
        if (!libre(tc, tr)) { // case voisine libre la plus proche
          let best = null, bd = 1e9;
          for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) if (libre(tc + dc, tr + dr)) { const d = Math.hypot(cx(tc + dc) - wx, cy(tr + dr) - wy); if (d < bd) { bd = d; best = [tc + dc, tr + dr]; } }
          if (best) { tc = best[0]; tr = best[1]; }
        }
        const pc = colDe(joueur.x), pr = rowDe(joueur.y);
        joueur.tChem -= dt;
        const cle = tc + "," + tr;
        if (joueur.cible !== cle || joueur.tChem <= 0) { joueur.cible = cle; joueur.tChem = 0.2; joueur.chemin = bfs(pc, pr, tc, tr, libre) || []; }
        let px, py;
        if (joueur.chemin.length) {
          const [c, r] = joueur.chemin[0]; px = cx(c); py = cy(r);
          if (Math.hypot(px - joueur.x, py - joueur.y) < 4) { joueur.chemin.shift(); }
        } else if (pc === tc && pr === tr) { px = Math.max(cx(tc) - 7, Math.min(cx(tc) + 7, wx)); py = Math.max(cy(tr) - 7, Math.min(cy(tr) + 7, wy)); }
        if (px !== undefined) {
          const dx = px - joueur.x, dy = py - joueur.y, d = Math.hypot(dx, dy);
          if (d > 0.8) { const s = Math.min(d, V * dt); bouger(dx / d * s, dy / d * s); }
        }
        const fx = wx - joueur.x, fy = wy - joueur.y;
        if (Math.hypot(fx, fy) > 12) joueur.fa = Math.atan2(fy, fx);
      }
      joueur.bouge = Math.hypot(joueur.x - ax, joueur.y - ay);
      const v = get(colDe(joueur.x), rowDe(joueur.y));
      joueur.cache = (v === 2 || v === 3);
      if (joueur.bouge > 0.3) aide += joueur.bouge;
      // progression
      const r = rowDe(joueur.y);
      if (r > maxRow) { score += 5 * (r - maxRow); maxRow = r; }
      if (r >= zonesInfo[zone].top + 1 || (v === 4 && r === zonesInfo[zone].top)) passerZone();
      // objets
      for (const it of items) {
        if (it.pris || Math.hypot(it.x - joueur.x, it.y - joueur.y) > 16) continue;
        it.pris = true;
        if (it.t === "cle") { score += 50; toast("+50 clé", it.x, it.y, "#ffd84a"); }
        else { score += 20; pile = Math.min(100, pile + 40); toast("+20 pile", it.x, it.y, "#8cf7ff"); }
      }
      // lampe
      if (lampe) { pile -= 9 * dt; if (pile <= 0) { pile = 0; lampe = false; toast("Plus de pile !", joueur.x, joueur.y - 24, "#ffb347"); } }
      // brume
      const vb = 7 + zone * 2.5;
      brumeY = Math.min(brumeY - vb * dt, joueur.y + 260);
      if (joueur.y > brumeY - 6) attrape("brume");
    }

    function suivre(m, v, dt) {
      if (!m.chemin.length) return false;
      const [c, r] = m.chemin[0], px = cx(c), py = cy(r);
      const dx = px - m.x, dy = py - m.y, d = Math.hypot(dx, dy);
      if (d < 2) { m.chemin.shift(); return true; }
      const s = Math.min(d, v * dt); m.x += dx / d * s; m.y += dy / d * s; return true;
    }

    function repere(m) { if (m.etat !== "chasse") { m.etat = "chasse"; m.t = 6; m.tChem = 0; m.perdu = 0; toast("!", m.x, m.y - 34, "#ff3355"); } }

    function majMonstres(dt) {
      for (const m of monstres) {
        const d = m.d, dist = Math.hypot(m.x - joueur.x, m.y - joueur.y);
        const visible = !joueur.cache;
        // lampe allumée près de lui ou dans le cône
        if (lampe && m.etat !== "chasse") {
          let ang = Math.atan2(m.y - joueur.y, m.x - joueur.x) - joueur.fa;
          ang = Math.atan2(Math.sin(ang), Math.cos(ang));
          if (dist < 105 || (dist < 200 && Math.abs(ang) < 0.5)) repere(m);
        }
        if (m.etat === "patrouille") {
          m.ouv = Math.max(0, m.ouv - dt * 3);
          if (!suivre(m, d.vit, dt)) {
            const info = zonesInfo[m.z], s = info.sols[Math.floor(Math.random() * info.sols.length)];
            m.chemin = bfs(colDe(m.x), rowDe(m.y), s[0], s[1], libreMonstre) || [];
            if (m.chemin.length > 18) m.chemin.length = 18;
          }
          if (visible && joueur.bouge > 0.3 && dist < 42) repere(m);
          m.t -= dt;
          if (m.t <= 0) { m.etat = "prepare"; m.t = d.prep; }
        } else if (m.etat === "prepare") {
          m.ouv = Math.min(0.45, m.ouv + dt);
          m.t -= dt; if (m.t <= 0) { m.etat = "ecoute"; m.t = d.ecoute; }
        } else if (m.etat === "ecoute") {
          m.ouv = Math.min(1, m.ouv + dt * 5);
          if (visible && joueur.bouge > 0.3 && dist < d.rayon && invul <= 0) repere(m);
          else { m.t -= dt; if (m.t <= 0) { m.etat = "patrouille"; m.t = d.inter * (0.7 + Math.random() * 0.7); } }
        } else if (m.etat === "chasse") {
          m.ouv = 1; m.t -= dt; m.tChem -= dt;
          if (m.tChem <= 0) { m.tChem = 0.25; m.chemin = bfs(colDe(m.x), rowDe(m.y), colDe(joueur.x), rowDe(joueur.y), libreMonstre) || []; }
          if (!suivre(m, d.chasse, dt) && visible) {
            const dx = joueur.x - m.x, dy = joueur.y - m.y; if (dist > 1) { m.x += dx / dist * d.chasse * dt; m.y += dy / dist * d.chasse * dt; }
          }
          if (!visible || dist > 300) m.perdu += dt; else m.perdu = 0;
          if (m.t <= 0 || m.perdu > 0.7) { m.etat = "perdu"; m.t = 1.2; m.chemin = []; }
        } else if (m.etat === "perdu") {
          m.ouv = Math.max(0, m.ouv - dt * 2); m.t -= dt;
          if (m.t <= 0) { m.etat = "patrouille"; m.t = d.inter; }
        }
        if (visible && dist < 17) attrape();
      }
    }

    // ---------- dessin ----------
    function dessinerCarte() {
      const r0 = Math.max(0, Math.floor(-(camY + 600) / T) - 1), r1 = Math.floor(-camY / T) + 1;
      for (let r = r0; r <= r1; r++) {
        const pal = ZONES[Math.floor(r / Z) % 5], y = -(r + 1) * T - camY;
        for (let c = 0; c < COLS; c++) {
          const v = get(c, r), x = c * T;
          if (v === 1) {
            ctx.fillStyle = pal.mur; ctx.fillRect(x, y, T, T);
            ctx.fillStyle = pal.bord; ctx.fillRect(x, y + T - 4, T, 4);
            if ((r * 7 + c * 3) % 5 === 0) { // lianes de l'Envers
              ctx.strokeStyle = "rgba(20,10,20,.8)"; ctx.lineWidth = 2; ctx.beginPath();
              ctx.moveTo(x + 4, y + 2); ctx.quadraticCurveTo(x + 20, y + 10, x + 10, y + 26); ctx.stroke();
            }
          } else {
            ctx.fillStyle = (r + c) % 2 ? pal.sol : pal.sol2; ctx.fillRect(x, y, T, T);
            if (v === 4) { ctx.fillStyle = "#1b4d3e"; ctx.fillRect(x, y, T, T); ctx.fillStyle = "#3dffb0"; ctx.fillRect(x, y + 2, T, 3); }
          }
        }
        for (let c = 0; c < COLS; c++) { const v = get(c, r); if (v === 2) dessinerArmoire(c * T, y); if (v === 3 && get(c - 1, r) !== 3) dessinerVoiture(c * T, y, r); }
        // panneau SORTIE
        const k = Math.floor(r / Z);
        if (zonesInfo[k] && r === zonesInfo[k].top) {
          const p = zonesInfo[k].porte, sx = cx(p[0]) + T / 2;
          ctx.fillStyle = "#3dffb0"; ctx.font = F(14, 800); ctx.textAlign = "center"; ctx.fillText("SORTIE", sx, y - 6);
        }
      }
    }
    function dessinerArmoire(x, y) {
      ctx.fillStyle = "#8a5530"; ctx.fillRect(x + 3, y + 3, T - 6, T - 6);
      ctx.strokeStyle = "#3a1f0c"; ctx.lineWidth = 2; ctx.strokeRect(x + 3, y + 3, T - 6, T - 6);
      ctx.beginPath(); ctx.moveTo(x + T / 2, y + 4); ctx.lineTo(x + T / 2, y + T - 4); ctx.stroke();
      ctx.fillStyle = "#ffd27a"; ctx.fillRect(x + T / 2 - 4, y + 13, 2, 4); ctx.fillRect(x + T / 2 + 2, y + 13, 2, 4);
    }
    function dessinerVoiture(x, y, r) {
      const col = ["#2fa7a0", "#c8463c", "#d9a72e"][r % 3];
      ctx.fillStyle = "#0c0c12"; ctx.fillRect(x + 6, y + 2, 8, 3); ctx.fillRect(x + 46, y + 2, 8, 3); ctx.fillRect(x + 6, y + 25, 8, 3); ctx.fillRect(x + 46, y + 25, 8, 3);
      ctx.fillStyle = col; roundRect(x + 2, y + 4, 2 * T - 4, T - 8, 7); ctx.fill();
      ctx.fillStyle = "#17202e"; ctx.fillRect(x + 16, y + 7, 9, T - 14); ctx.fillRect(x + 38, y + 7, 7, T - 14);
    }
    function rond(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    function cercle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); }
    function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

    function dessinerObjet(it, t) {
      const x = it.x, y = it.y - camY + Math.sin(t * 3 + it.ph) * 2;
      if (it.t === "cle") {
        ctx.strokeStyle = "#ffd84a"; ctx.lineWidth = 3; cercle(x - 4, y, 4);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 9, y); ctx.moveTo(x + 7, y); ctx.lineTo(x + 7, y + 4); ctx.stroke();
      } else {
        ctx.fillStyle = "#8cf7ff"; ctx.fillRect(x - 4, y - 7, 8, 14); ctx.fillStyle = "#1a3d44"; ctx.fillRect(x - 2, y - 9, 4, 2); ctx.fillRect(x - 3, y - 1, 6, 2);
      }
    }

    // guirlandes : posées sous chaque mur intérieur
    function ampoules(t) {
      const res = [];
      const r0 = Math.max(0, Math.floor(-(camY + 600) / T) - 1), r1 = Math.floor(-camY / T) + 1;
      for (let r = r0; r <= r1; r++) {
        const lr = r % Z; if (lr !== 7 && lr !== 14 && lr !== 21 && lr !== 28) continue;
        for (let c = 1; c < 11; c++) {
          if (get(c, r) !== 1) continue;
          const x = c * T + 8 + ((r * 5 + c) % 3) * 6, y = -r * T + 3 + Math.sin(c * 1.7) * 2;
          res.push({ x, y, col: ["#ff4d4d", "#ffd23f", "#3dff8a", "#4dc3ff", "#ff7bd5"][(c + r) % 5], c, r });
        }
      }
      // le monstre fait vaciller les ampoules proches
      for (const a of res) {
        let pres = 0;
        for (const m of monstres) pres = Math.max(pres, 1 - Math.hypot(m.x - a.x, m.y - a.y) / 150);
        a.pres = pres;
        a.on = pres > 0 ? (Math.sin(t * 40 + a.c * 3 + a.r) > -0.2 + pres * 0.6 ? 1 : 0.15) : 0.75 + 0.25 * Math.sin(t * 2 + a.c);
      }
      return res;
    }

    function dessinerMonstre(m, t) {
      const x = m.x, y = m.y - camY, o = m.ouv;
      ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.beginPath(); ctx.ellipse(x, y + 6, 15, 8, 0, 0, 7); ctx.fill();
      // corps + bras longs
      ctx.strokeStyle = "#cfc6d8"; ctx.lineWidth = 3;
      const bal = Math.sin(t * 6 + m.x) * 4;
      ctx.beginPath(); ctx.moveTo(x - 9, y + 2); ctx.lineTo(x - 19, y + 10 + bal); ctx.lineTo(x - 21, y + 17 + bal); ctx.moveTo(x + 9, y + 2); ctx.lineTo(x + 19, y + 10 - bal); ctx.lineTo(x + 21, y + 17 - bal); ctx.stroke();
      ctx.fillStyle = "#cfc6d8"; ctx.beginPath(); ctx.ellipse(x, y + 4, 10, 13, 0, 0, 7); ctx.fill();
      // tête-bourgeon à 5 pétales, sans visage
      const tr = m.etat === "prepare" ? Math.sin(t * 50) * 1.5 : 0;
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * Math.PI * 2 / 5 + tr * 0.05;
        const L = 6 + o * 14, W = 4 + o * 4;
        ctx.save(); ctx.translate(x + tr, y - 9); ctx.rotate(a);
        ctx.fillStyle = "#e3dbe9"; ctx.beginPath(); ctx.ellipse(L * 0.6, 0, L * 0.7, W, 0, 0, 7); ctx.fill();
        if (o > 0.1) { ctx.fillStyle = "#ff2e4d"; ctx.globalAlpha = Math.min(1, o * 1.5); ctx.beginPath(); ctx.ellipse(L * 0.55, 0, L * 0.5, W * 0.6, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
        ctx.restore();
      }
      ctx.fillStyle = o > 0.3 ? "#2a0008" : "#b9afc4"; rond(x + tr, y - 9, 3 + o * 4);
      if (o > 0.5) { ctx.fillStyle = "#fff"; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.fillRect(x + tr + Math.cos(a) * (3 + o * 4) - 1, y - 9 + Math.sin(a) * (3 + o * 4) - 1, 2, 2); } }
    }

    function dessinerJoueur(t) {
      const x = joueur.x, y = joueur.y - camY;
      if (invul > 0 && Math.floor(t * 12) % 2) return;
      if (joueur.cache) {
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x - 3, y, 2, 0, 7); ctx.arc(x + 3, y, 2, 0, 7); ctx.fill();
        ctx.font = F(14, 800); ctx.textAlign = "center"; ctx.fillStyle = "#7dffcf"; ctx.fillText("caché·e", x, y - 20);
        return;
      }
      ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.beginPath(); ctx.ellipse(x, y + 5, 11, 6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffcf33"; rond(x, y, 10);
      ctx.strokeStyle = "#1a1408"; ctx.lineWidth = 2; ctx.stroke();
      const hx = x + Math.cos(joueur.fa) * 3, hy = y + Math.sin(joueur.fa) * 3;
      ctx.fillStyle = "#f2c9a0"; rond(hx, hy, 5.5);
      ctx.fillStyle = "#5a2d14"; rond(hx - Math.cos(joueur.fa) * 2, hy - Math.sin(joueur.fa) * 2, 5);
      // lampe dans la main
      const lx = x + Math.cos(joueur.fa + 0.7) * 10, ly = y + Math.sin(joueur.fa + 0.7) * 10;
      ctx.fillStyle = lampe ? "#fffbe0" : "#777"; rond(lx, ly, 3);
    }

    function dessinerNuit(t, amp) {
      const n = nctx; n.setTransform(dpr, 0, 0, dpr, 0, 0);
      n.globalCompositeOperation = "source-over"; n.clearRect(0, 0, 360, 600);
      n.fillStyle = "rgba(4,2,10,0.8)"; n.fillRect(0, 0, 360, 600);
      n.globalCompositeOperation = "destination-out";
      const trou = (x, y, r, a) => { const g = n.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(0,0,0," + a + ")"); g.addColorStop(1, "rgba(0,0,0,0)"); n.fillStyle = g; n.beginPath(); n.arc(x, y, r, 0, 7); n.fill(); };
      const px = joueur.x, py = joueur.y - camY;
      trou(px, py, 95, 1);
      if (lampe) {
        const g = n.createRadialGradient(px, py, 0, px, py, 220); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.7, "rgba(0,0,0,.9)"); g.addColorStop(1, "rgba(0,0,0,0)");
        n.fillStyle = g; n.beginPath(); n.moveTo(px, py); n.arc(px, py, 220, joueur.fa - 0.5, joueur.fa + 0.5); n.closePath(); n.fill();
      }
      for (const a of amp) if (a.on > 0.5) trou(a.x, a.y - camY, 30, 0.35 * a.on);
      const info = zonesInfo[zone]; if (info) trou(cx(info.porte[0]) + T / 2, cy(info.top) - camY, 90, 0.8);
      ctx.drawImage(nuit, 0, 0, 360, 600);
      if (lampe) { // faisceau visible
        const g = ctx.createRadialGradient(px, py, 0, px, py, 220); g.addColorStop(0, "rgba(255,245,200,.22)"); g.addColorStop(1, "rgba(255,245,200,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(px, py); ctx.arc(px, py, 220, joueur.fa - 0.5, joueur.fa + 0.5); ctx.closePath(); ctx.fill();
      }
    }

    function dessinerAmpoules(amp) {
      ctx.strokeStyle = "rgba(30,25,20,.9)"; ctx.lineWidth = 1.5;
      let rr = -1; ctx.beginPath();
      for (const a of amp) { const y = a.y - camY; if (a.r !== rr) { ctx.moveTo(a.x, y); rr = a.r; } else ctx.lineTo(a.x, y); }
      ctx.stroke();
      for (const a of amp) {
        const y = a.y - camY, col = a.pres > 0.2 && a.on > 0.5 ? "#ff3355" : a.col;
        ctx.globalAlpha = 0.3 * a.on; ctx.fillStyle = col; rond(a.x, y + 2, 7);
        ctx.globalAlpha = Math.max(0.25, a.on); rond(a.x, y + 2, 3);
      }
      ctx.globalAlpha = 1;
    }

    function dessinerOreilles(t) {
      for (const m of monstres) {
        const x = m.x, y = m.y - camY;
        if (y < -200 || y > 800) continue;
        if (m.etat === "prepare") {
          ctx.strokeStyle = "rgba(255,170,60," + (0.5 + 0.4 * Math.sin(t * 20)) + ")"; ctx.lineWidth = 2; ctx.setLineDash([4, 8]);
          cercle(x, y, m.d.rayon); ctx.setLineDash([]);
        } else if (m.etat === "ecoute") {
          ctx.fillStyle = "rgba(255,40,70,.10)"; rond(x, y, m.d.rayon);
          ctx.strokeStyle = "#ff3b5c"; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.lineDashOffset = -t * 30;
          cercle(x, y, m.d.rayon); ctx.setLineDash([]);
          const p = (t * 1.5) % 1; ctx.strokeStyle = "rgba(255,59,92," + (1 - p) * 0.6 + ")"; ctx.lineWidth = 2;
          cercle(x, y, m.d.rayon * p);
        }
      }
    }

    function dessinerTraces() {
      ctx.textAlign = "left";
      for (const tr of traces.concat(mesTraces)) {
        const d = Math.hypot(tr.x - joueur.x, tr.y - joueur.y); if (d > 260) continue;
        const a = Math.min(1, (260 - d) / 80), x = tr.x, y = tr.y - camY;
        ctx.globalAlpha = a;
        ctx.strokeStyle = tr.moi ? "#ffb0ff" : "#ff2a3d"; ctx.lineWidth = 4; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7); ctx.moveTo(x + 7, y - 7); ctx.lineTo(x - 7, y + 7); ctx.stroke(); ctx.lineCap = "butt";
        if (d < 200) {
          const txt = tr.moi ? (tr.p === parties ? "Tu t'es fait prendre ici" : "Toi, une partie d'avant") : tr.nom + " s'est fait prendre ici";
          ctx.font = F(14, 700); const w = ctx.measureText(txt).width + 14;
          let bx = Math.max(4, Math.min(356 - w, x - w / 2)), by = y + 12;
          ctx.fillStyle = "rgba(20,0,6,.85)"; roundRect(bx, by, w, 22, 6); ctx.fill();
          ctx.strokeStyle = tr.moi ? "#ffb0ff" : "#ff2a3d"; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.fillText(txt, bx + 7, by + 16);
        }
      }
      ctx.globalAlpha = 1;
    }

    function dessinerBrume(t) {
      const y = brumeY - camY; if (y > 640) return;
      const g = ctx.createLinearGradient(0, y - 50, 0, y + 40);
      g.addColorStop(0, "rgba(140,20,60,0)"); g.addColorStop(0.5, "rgba(170,30,70,.7)"); g.addColorStop(1, "rgba(60,0,25,.95)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 600);
      for (let x = 0; x <= 360; x += 20) ctx.lineTo(x, y - 30 + Math.sin(x * 0.05 + t * 2) * 8);
      ctx.lineTo(360, 600); ctx.closePath(); ctx.fill();
      if (y < 560) { ctx.font = F(14, 700); ctx.textAlign = "center"; ctx.fillStyle = "#ffc2d4"; ctx.fillText("La brume de l'Envers monte…", 180, Math.min(590, y + 24)); }
    }

    function dessinerSpores(dt) {
      ctx.fillStyle = "#d9d3e6";
      for (const s of spores) {
        s.y -= s.v * dt; s.p += dt; s.x += Math.sin(s.p) * 0.2;
        if (s.y < -5) { s.y = 605; s.x = Math.random() * 360; }
        ctx.globalAlpha = 0.25 + 0.2 * Math.sin(s.p * 2); rond(s.x, s.y, s.r);
      }
      ctx.globalAlpha = 1;
    }

    function coeur(x, y, plein) {
      ctx.beginPath(); ctx.moveTo(x, y + 5); ctx.bezierCurveTo(x - 10, y - 3, x - 5, y - 10, x, y - 4); ctx.bezierCurveTo(x + 5, y - 10, x + 10, y - 3, x, y + 5);
      ctx.fillStyle = plein ? "#ff4d6d" : "rgba(255,255,255,.15)"; ctx.fill();
    }

    function dessinerHUD(t) {
      ctx.fillStyle = "rgba(6,3,12,.82)"; ctx.fillRect(0, 0, 360, 40);
      ctx.font = F(18, 800); ctx.textAlign = "left"; ctx.fillStyle = "#ffd84a"; ctx.fillText("★ " + score, 10, 27);
      ctx.font = F(14, 700); ctx.textAlign = "center"; ctx.fillStyle = "#e9e3ff"; ctx.fillText("Zone " + (zone + 1) + " · " + ZONES[zone % 5].n, 186, 26);
      for (let i = 0; i < 3; i++) coeur(300 + i * 22, 22, i < vies);
      // bandeau d'alerte
      let alerte = null;
      for (const m of monstres) {
        const d = Math.hypot(m.x - joueur.x, m.y - joueur.y);
        if (m.etat === "chasse" && d < 400) alerte = ["IL TE CHASSE · CACHE-TOI !", "#ff3355"];
        else if (m.etat === "ecoute" && d < m.d.rayon + 80 && (!alerte || alerte[1] !== "#ff3355")) alerte = ["IL ÉCOUTE · NE BOUGE PLUS", "#ff3355"];
        else if (m.etat === "prepare" && d < m.d.rayon + 80 && !alerte) alerte = ["Ses pétales s'ouvrent…", "#ff9f1a"];
      }
      if (alerte) {
        const a = 0.75 + 0.25 * Math.sin(t * 14);
        ctx.globalAlpha = a; ctx.fillStyle = alerte[1]; roundRect(30, 48, 300, 34, 10); ctx.fill(); ctx.globalAlpha = 1;
        ctx.fillStyle = "#fff"; ctx.font = F(17, 900); ctx.textAlign = "center"; ctx.fillText(alerte[0], 180, 71);
      }
      // aide au début
      if (zone === 0 && aide < 120) {
        ctx.fillStyle = "rgba(0,0,0,.7)"; roundRect(40, 440, 280, 52, 10); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = F(15, 700); ctx.textAlign = "center";
        ctx.fillText("Garde le doigt appuyé là où aller ↑", 180, 462); ctx.fillText("Lâche pour t'immobiliser", 180, 482);
      }
      // bouton lampe
      const bx = 46, by = 552;
      ctx.fillStyle = lampe ? "#fff3b0" : "rgba(20,16,32,.9)"; rond(bx, by, 30);
      ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 5; cercle(bx, by, 35);
      ctx.strokeStyle = pile > 25 ? "#8cf7ff" : "#ff9f1a"; ctx.beginPath(); ctx.arc(bx, by, 35, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pile / 100); ctx.stroke();
      ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.6);
      ctx.fillStyle = lampe ? "#2b2410" : "#c9c2dc"; ctx.fillRect(-12, -5, 16, 10); ctx.beginPath(); ctx.moveTo(4, -7); ctx.lineTo(12, -10); ctx.lineTo(12, 10); ctx.lineTo(4, 7); ctx.fill();
      ctx.restore();
      ctx.font = F(14, 700); ctx.textAlign = "left"; ctx.fillStyle = "#e9e3ff"; ctx.fillText(lampe ? "Lampe allumée" : "Lampe", 86, 558);
    }

    function dessinerToasts(dt) {
      ctx.textAlign = "center";
      toasts = toasts.filter(o => (o.t += dt) < 1.3);
      for (const o of toasts) {
        ctx.globalAlpha = Math.min(1, 1.3 - o.t); ctx.font = F(16, 900); ctx.fillStyle = "#000";
        ctx.fillText(o.txt, o.x + 1, o.y - camY - o.t * 30 + 1); ctx.fillStyle = o.col; ctx.fillText(o.txt, o.x, o.y - camY - o.t * 30);
      }
      ctx.globalAlpha = 1;
    }

    function texteCentre(txt, y, taille, col, poids) { ctx.font = F(taille, poids || 700); ctx.textAlign = "center"; ctx.fillStyle = col; ctx.fillText(txt, 180, y); }

    function ecranAccueil(t) {
      ctx.fillStyle = "#0a0612"; ctx.fillRect(0, 0, 360, 600);
      // décor : couloir, guirlande, monstre
      for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? "#1a1528" : "#1d182d"; ctx.fillRect(0, 300 + i * 25, 360, 25); }
      ctx.strokeStyle = "#2a2030"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, 150);
      for (let x = 10; x <= 350; x += 34) ctx.quadraticCurveTo(x + 17, 168, x + 34, 150); ctx.stroke();
      for (let i = 0; i < 10; i++) {
        const on = Math.sin(t * 3 + i * 1.3) > -0.3; ctx.globalAlpha = on ? 1 : 0.25;
        ctx.fillStyle = ["#ff4d4d", "#ffd23f", "#3dff8a", "#4dc3ff", "#ff7bd5"][i % 5]; rond(27 + i * 34, 162, 5);
        ctx.globalAlpha = on ? 0.25 : 0; rond(27 + i * 34, 162, 12);
      }
      ctx.globalAlpha = 1;
      texteCentre("La fuite", 76, 34, "#fff3b0", 900);
      texteCentre("dans l'Envers", 116, 34, "#ff4d6d", 900);
      const m = { x: 250, y: 400 + camY, ouv: 0.5 + 0.5 * Math.sin(t * 1.5), etat: "x" };
      dessinerMonstre(m, t);
      ctx.strokeStyle = "rgba(255,59,92," + (0.3 + 0.3 * Math.sin(t * 3)) + ")"; ctx.lineWidth = 3; ctx.setLineDash([12, 8]);
      cercle(250, 400, 70); ctx.setLineDash([]);
      ctx.fillStyle = "#ffcf33"; rond(100, 480, 10);
      ctx.fillStyle = "rgba(255,245,200,.18)"; ctx.beginPath(); ctx.moveTo(100, 480); ctx.arc(100, 480, 120, -1.2, -0.3); ctx.fill();
      ctx.strokeStyle = "#ff2a3d"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(60, 380); ctx.lineTo(74, 394); ctx.moveTo(74, 380); ctx.lineTo(60, 394); ctx.stroke();
      ctx.font = F(14, 700); ctx.textAlign = "left"; ctx.fillStyle = "#ff8a98"; ctx.fillText("Léa s'est fait prendre ici", 30, 414);
      ctx.fillStyle = "rgba(0,0,0,.75)"; roundRect(18, 186, 324, 104, 12); ctx.fill();
      texteCentre("Garde le doigt appuyé pour avancer.", 212, 15, "#fff");
      texteCentre("Quand ses pétales s'ouvrent, il écoute :", 236, 15, "#ff8a98");
      texteCentre("lâche et ne bouge plus ! Cache-toi,", 258, 15, "#fff");
      texteCentre("ramasse clés et piles, trouve la SORTIE.", 280, 14, "#cfc8e6");
      if (Math.sin(t * 4) > -0.4) texteCentre("Touche pour jouer", 560, 22, "#7dffcf", 900);
    }

    function ecranFin(t) {
      ctx.fillStyle = "rgba(6,2,10,.88)"; ctx.fillRect(0, 0, 360, 600);
      texteCentre(finInfo.cause ? "La brume t'a rattrapé·e !" : "Le monstre t'a eu !", 80, 28, "#ff4d6d", 900);
      texteCentre("★ " + score, 128, 36, "#ffd84a", 900);
      texteCentre("Tu es allé·e jusqu'à la zone " + finInfo.zone + " · " + ZONES[(finInfo.zone - 1) % 5].n, 160, 14, "#e9e3ff");
      ctx.fillStyle = "rgba(255,255,255,.06)"; roundRect(40, 182, 280, 168, 12); ctx.fill();
      texteCentre("Les fuyards de la bande", 206, 15, "#cfc8e6", 800);
      finInfo.classement.forEach(([n, s], i) => {
        const y = 236 + i * 24, moi = n === "Toi";
        ctx.font = F(16, moi ? 900 : 600); ctx.textAlign = "left"; ctx.fillStyle = moi ? "#7dffcf" : "#fff";
        ctx.fillText((i + 1) + ". " + n, 70, y); ctx.textAlign = "right"; ctx.fillText(s, 290, y);
      });
      ctx.strokeStyle = "#ff2a3d"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(160, 380); ctx.lineTo(200, 420); ctx.moveTo(200, 380); ctx.lineTo(160, 420); ctx.stroke(); ctx.lineCap = "butt";
      texteCentre("Ta trace restera ici pour les autres :", 456, 15, "#fff");
      texteCentre("Léa, Max, Sam et Inès la verront en passant.", 478, 14, "#ffb0c0");
      if (tEtat > 1 && Math.sin(t * 4) > -0.4) texteCentre("Touche pour rejouer", 556, 22, "#7dffcf", 900);
    }

    // ---------- boucle ----------
    let temps = 0;
    function boucle(ts) {
      if (!vivant) return;
      raf = requestAnimationFrame(boucle);
      const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016); last = ts;
      temps += dt; tEtat += dt;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (etat === "accueil") { ecranAccueil(temps); dessinerSpores(dt); return; }
      if (etat === "jeu") {
        tJeu += dt; invul = Math.max(0, invul - dt); flash = Math.max(0, flash - dt);
        majJoueur(dt); if (etat === "jeu") majMonstres(dt);
        camY += (joueur.y - 390 - camY) * Math.min(1, dt * 4);
      }
      ctx.fillStyle = "#07050c"; ctx.fillRect(0, 0, 360, 600);
      dessinerCarte();
      for (const it of items) if (!it.pris) dessinerObjet(it, temps);
      const amp = ampoules(temps);
      dessinerNuit(temps, amp);
      for (const it of items) if (!it.pris && Math.abs(it.y - joueur.y) < 300) { // scintillement visible dans le noir
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(temps * 5 + it.ph); ctx.fillStyle = it.t === "cle" ? "#ffd84a" : "#8cf7ff";
        rond(it.x, it.y - camY, 2.5); ctx.globalAlpha = 1;
      }
      dessinerAmpoules(amp);
      dessinerTraces();
      dessinerOreilles(temps);
      for (const m of monstres) dessinerMonstre(m, temps);
      dessinerJoueur(temps);
      dessinerBrume(temps);
      dessinerSpores(dt);
      dessinerToasts(dt);
      dessinerHUD(temps);
      if (flash > 0) { ctx.fillStyle = "rgba(255,20,50," + flash * 0.6 + ")"; ctx.fillRect(0, 0, 360, 600); }
      if (etat === "fin") ecranFin(temps);
    }

    // ---------- commandes ----------
    function pos(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * 360 / r.width, (e.clientY - r.top) * 600 / r.height]; }
    function basculerLampe() { if (!lampe && pile <= 0) { toast("Plus de pile !", joueur.x, joueur.y - 24, "#ffb347"); return; } lampe = !lampe; }
    function demarrer() { nouvellePartie(); etat = "jeu"; tEtat = 0; }
    function onDown(e) {
      const [x, y] = pos(e);
      if (etat === "accueil") { demarrer(); return; }
      if (etat === "fin") { if (tEtat > 1) demarrer(); return; }
      if (Math.hypot(x - 46, y - 552) < 40) { basculerLampe(); return; }
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      doigt.bas = true; doigt.x = x; doigt.y = y; doigt.id = e.pointerId;
    }
    function onMove(e) { if (!doigt.bas || e.pointerId !== doigt.id) return; const [x, y] = pos(e); doigt.x = x; doigt.y = y; }
    function onUp(e) { if (e.pointerId === doigt.id) { doigt.bas = false; joueur && (joueur.chemin = []); } }
    function onKey(e) {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
      if (e.type === "keydown") {
        if (etat === "accueil" || (etat === "fin" && tEtat > 1)) { if (e.key === " " || e.key === "Enter") demarrer(); return; }
        if (e.key === " " && etat === "jeu" && !e.repeat) basculerLampe();
        touches[e.key] = true;
      } else touches[e.key] = false;
    }
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    nouvellePartie(); parties = 0;
    raf = requestAnimationFrame(boucle);

    return {
      stop() {
        vivant = false; cancelAnimationFrame(raf);
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerup", onUp);
        canvas.removeEventListener("pointercancel", onUp);
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("keyup", onKey);
      },
      // pour les tests uniquement
      etat: () => ({ brume: brumeY, sortie: zonesInfo && zonesInfo[zone] && { x: cx(zonesInfo[zone].porte[0]) + 15, y: cy(zonesInfo[zone].top) }, etat, zone, score, vies, lampe, pile, joueur: joueur && { x: joueur.x, y: joueur.y, cache: joueur.cache }, camY, monstres: monstres.map(m => ({ x: m.x, y: m.y, etat: m.etat })), images: temps })
    };
  };
})();
