// Prototype « Le voyage d'Ulysse » : navigation au vent + carte commune de l'archipel (interaction simulée).
(function () {
  window.PROTOS = window.PROTOS || {};
  PROTOS["ulysse"] = function (canvas) {
    const ctx = canvas.getContext("2d");
    const dpr = canvas.width / 360;
    const W = 1260, H = 2400, CELL = 60, COLS = W / CELL, ROWS = H / CELL;
    const HUD = 62;
    const TAU = Math.PI * 2;
    const COUL = { "Léa": "#ff7a59", "Max": "#3ec7ff", "Sam": "#ffd23f", "Inès": "#6dff8a", "Toi": "#ffffff" };
    const AMIS = ["Léa", "Max", "Sam", "Inès"];
    const NOMS = ["Naxos", "Délos", "Milos", "Paros", "Zante", "Samos", "Éolie", "Ogygie", "Schérie", "Aiaié",
      "Thrinacie", "Lotos", "Cythère", "Corfou", "Andros", "Kéos", "Tinos", "Siphnos", "Ios", "Amorgos", "Égine"];
    const F = (s, b) => (b ? "bold " : "") + s + "px system-ui, sans-serif";

    // ---------- outils ----------
    let seed = 1;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const R = (a, b) => a + Math.random() * (b - a);
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
    const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

    // sprite de brouillard (dégradé rond pré-rendu)
    const brume = document.createElement("canvas");
    brume.width = brume.height = 128;
    {
      const b = brume.getContext("2d");
      const g = b.createRadialGradient(64, 64, 8, 64, 64, 64);
      g.addColorStop(0, "rgba(178,160,218,1)");
      g.addColorStop(0.66, "rgba(178,160,218,1)");
      g.addColorStop(1, "rgba(178,160,218,0)");
      b.fillStyle = g; b.fillRect(0, 0, 128, 128);
    }

    const miniBrume = document.createElement("canvas");
    miniBrume.width = COLS; miniBrume.height = ROWS;
    const mbx = miniBrume.getContext("2d"), mbImg = mbx.createImageData(COLS, ROWS);
    let brumeSale = true;
    function majMiniBrume() {
      if (!brumeSale) return; brumeSale = false;
      for (let k = 0; k < COLS * ROWS; k++) {
        mbImg.data[k * 4] = 165; mbImg.data[k * 4 + 1] = 145; mbImg.data[k * 4 + 2] = 210; mbImg.data[k * 4 + 3] = revele[k] ? 0 : 235;
      }
      mbx.putImageData(mbImg, 0, 0);
    }

    // ---------- carte (fixe, la même pour tous) ----------
    let iles, ecueils, tourbillons, revele, depart;
    function creerCarte() {
      seed = 20270915;
      depart = { x: W / 2, y: H - 120 };
      iles = [];
      iles.push({ nom: "Ithaque", x: W / 2, y: 120, r: 62 });
      let essais = 0;
      while (iles.length < 22 && essais < 5000) {
        essais++;
        const x = 90 + rnd() * (W - 180), y = 260 + rnd() * (H - 520);
        const r = 38 + rnd() * 26;
        if (iles.every(i => dist(x, y, i.x, i.y) > 250 + (i.r + r) * 0.3)) iles.push({ nom: "", x, y, r });
      }
      iles.slice(1).forEach((i, k) => { i.nom = NOMS[k % NOMS.length]; });
      iles.forEach(i => {
        i.pts = [];
        const n = 14;
        for (let k = 0; k < n; k++) i.pts.push(0.78 + rnd() * 0.32);
        i.vert = 0.45 + rnd() * 0.2;
        i.temple = rnd() < 0.5;
        i.decouvreur = null;
        i.visitee = false;
      });
      // îles déjà découvertes par les amis : 5, assez proches du départ pour s'y entraîner
      const parDist = iles.slice(1).sort((a, b) => dist(a.x, a.y, depart.x, depart.y) - dist(b.x, b.y, depart.x, depart.y));
      [[0, "Léa"], [2, "Max"], [4, "Sam"], [7, "Inès"], [10, "Léa"]].forEach(([k, n]) => { if (parDist[k]) parDist[k].decouvreur = n; });
      tourbillons = [];
      essais = 0;
      while (tourbillons.length < 4 && essais < 3000) {
        essais++;
        const x = 150 + rnd() * (W - 300), y = 300 + rnd() * (H - 650);
        if (iles.every(i => dist(x, y, i.x, i.y) > i.r + 150) && dist(x, y, depart.x, depart.y) > 400 &&
          tourbillons.every(t => dist(x, y, t.x, t.y) > 480)) tourbillons.push({ x, y, R: 175 });
      }
      ecueils = [];
      essais = 0;
      while (ecueils.length < 44 && essais < 6000) {
        essais++;
        const x = 40 + rnd() * (W - 80), y = 200 + rnd() * (H - 300);
        const r = 9 + rnd() * 7;
        if (iles.every(i => dist(x, y, i.x, i.y) > i.r + 70) && dist(x, y, depart.x, depart.y) > 170 &&
          tourbillons.every(t => dist(x, y, t.x, t.y) > t.R + 20) && ecueils.every(e => dist(x, y, e.x, e.y) > 70))
          ecueils.push({ x, y, r, rot: rnd() * TAU });
      }
      revele = new Uint8Array(COLS * ROWS); brumeSale = true;
      iles.forEach(i => { if (i.decouvreur) reveler(i.x, i.y, 170); });
      reveler(depart.x, depart.y, 230);
    }
    function reveler(x, y, r) {
      const c0 = Math.max(0, Math.floor((x - r) / CELL)), c1 = Math.min(COLS - 1, Math.floor((x + r) / CELL));
      const l0 = Math.max(0, Math.floor((y - r) / CELL)), l1 = Math.min(ROWS - 1, Math.floor((y + r) / CELL));
      for (let l = l0; l <= l1; l++) for (let c = c0; c <= c1; c++)
        if (!revele[l * COLS + c] && dist(x, y, c * CELL + CELL / 2, l * CELL + CELL / 2) < r) { revele[l * COLS + c] = 1; brumeSale = true; }
    }

    // ---------- état ----------
    let etat = "accueil", tFin = 0, t = 0, temps, score, coques, nav, vent, ventCible, ventForce, prochainVent;
    let toasts = [];
    let tempete, prochaineTempete, sillage, trace, cam, choc, inv, flash, annonces, aide, eff, dernierTrace;
    let tete = { gauche: false, droite: false };
    let doigt = null;
    let meilleur = 0;

    function nouvellePartie() {
      creerCarte();
      etat = "jeu"; t = 0; temps = 40; score = 0; coques = 3;
      nav = { x: depart.x, y: depart.y, h: -0.2, vx: 0, vy: 0, px: 0, py: 0, v: 0 };
      vent = 0.5; ventCible = 0.5; ventForce = 1; prochainVent = 6;
      tempete = { phase: 0, t: 0, rafale: 0 }; prochaineTempete = 20;
      toasts = []; sillage = []; trace = []; dernierTrace = 0;
      cam = { x: nav.x - 180, y: nav.y - 380 };
      choc = 0; inv = 0; flash = 0; aide = 6; eff = 1;
      annonces = [25, 55, 85, 115, 145].map(t => ({ t, fait: false }));
    }

    function toast(txt, coul, taille) { toasts.push({ txt, coul: coul || "#fff", t: 2.4, taille: taille || 17 }); if (toasts.length > 3) toasts.shift(); }

    function touche(raison) {
      if (inv > 0) return;
      coques--; inv = 1.6; choc = 0.45;
      toast(raison + " : coque touchée !", "#ff8a8a");
      if (coques <= 0) finir("Ta galère a coulé…");
    }
    let raisonFin = "";
    function finir(r) {
      if (etat !== "jeu") return;
      raisonFin = r; etat = "fin"; tFin = 0;
      meilleur = Math.max(meilleur, score);
    }

    // ---------- vitesse selon l'angle au vent ----------
    function efficacite(rel) { // rel = 0 vent arrière, PI = vent de face
      const a = Math.abs(rel);
      if (a <= Math.PI / 2) return 0.62 + 0.38 * Math.sin(a);
      if (a < 2.25) return 1 - (a - Math.PI / 2) / (2.25 - Math.PI / 2) * 0.35;
      return Math.max(0.04, 0.65 * (2.6 - a) / 0.35);
    }

    // ---------- mise à jour ----------
    function maj(dt) {
      t += dt;
      if (etat !== "jeu") { majToasts(dt); tFin += dt; return; }
      const d = Math.min(1, t / 120);
      temps -= dt;
      if (temps <= 0) { temps = 0; finir("Le temps est écoulé !"); }
      aide -= dt; inv -= dt; choc = Math.max(0, choc - dt); flash = Math.max(0, flash - dt * 2.5);

      // barre : glisser / maintenir un côté / clavier
      const tourne = 2.9;
      if (doigt && doigt.bouge < 10 && doigt.age > 0.13) nav.h += doigt.cote * tourne * dt;
      if (doigt) doigt.age += dt;
      if (tete.gauche) nav.h -= tourne * dt;
      if (tete.droite) nav.h += tourne * dt;

      // vent qui tourne
      prochainVent -= dt;
      if (prochainVent <= 0) {
        ventCible = vent + R(-1, 1) * (0.9 + d * 0.9);
        prochainVent = R(6, 9) - d * 3.5;
      }
      vent += clamp(angDiff(vent, ventCible), -dt * (0.7 + d * 0.6), dt * (0.7 + d * 0.6));

      // tempête
      prochaineTempete -= dt;
      if (tempete.phase === 0 && prochaineTempete <= 0) { tempete.phase = 1; tempete.t = 1.6; toast("Coup de tempête !", "#ffe36b", 22); }
      if (tempete.phase === 1) { tempete.t -= dt; if (tempete.t <= 0) { tempete.phase = 2; tempete.t = 4.5; flash = 1; tempete.rafale = 0.3; } }
      if (tempete.phase === 2) {
        tempete.t -= dt; tempete.rafale -= dt;
        if (tempete.rafale <= 0) {
          const a = R(0, TAU), f = 150 + 90 * d;
          nav.px += Math.sin(a) * f; nav.py -= Math.cos(a) * f; choc = Math.max(choc, 0.15);
          ventCible = vent + R(-1.4, 1.4);
          tempete.rafale = R(0.6, 1.1) - d * 0.25;
        }
        if (Math.random() < dt * 0.6) flash = 0.8;
        if (tempete.t <= 0) { tempete.phase = 0; prochaineTempete = R(14, 19) - d * 7; }
      }
      ventForce += ((tempete.phase === 2 ? 1.35 : 1) - ventForce) * Math.min(1, dt * 2);

      // vitesse au vent
      const rel = angDiff(vent, nav.h);
      eff = efficacite(rel);
      const cible = 26 + 168 * eff * ventForce;
      nav.v += (cible - nav.v) * Math.min(1, dt * 2.6);
      const dx = Math.sin(nav.h), dy = -Math.cos(nav.h);
      nav.vx += (dx * nav.v - nav.vx) * Math.min(1, dt * 4);
      nav.vy += (dy * nav.v - nav.vy) * Math.min(1, dt * 4);
      let mx = nav.vx + nav.px, my = nav.vy + nav.py;
      nav.px *= Math.pow(0.12, dt); nav.py *= Math.pow(0.12, dt);

      // Charybde
      for (const tb of tourbillons) {
        const dd = dist(nav.x, nav.y, tb.x, tb.y);
        if (dd < tb.R) {
          const nx = (tb.x - nav.x) / dd, ny = (tb.y - nav.y) / dd, k = 1 - dd / tb.R;
          const tire = (70 + 110 * d) * Math.sqrt(k), tour = 110 * k;
          mx += nx * tire - ny * tour; my += ny * tire + nx * tour;
          nav.h += dt * 1.2 * k;
          if (dd < 26) {
            touche("Charybde t'a aspiré");
            nav.x = tb.x - nx * 210; nav.y = tb.y - ny * 210; nav.px = -nx * 200; nav.py = -ny * 200;
            return;
          }
        }
      }
      nav.x += mx * dt; nav.y += my * dt;
      // bords
      if (nav.x < 14) { nav.x = 14; nav.vx = Math.abs(nav.vx); }
      if (nav.x > W - 14) { nav.x = W - 14; nav.vx = -Math.abs(nav.vx); }
      if (nav.y < 14) { nav.y = 14; nav.vy = Math.abs(nav.vy); }
      if (nav.y > H - 14) { nav.y = H - 14; nav.vy = -Math.abs(nav.vy); }

      // écueils
      for (const e of ecueils) {
        const dd = dist(nav.x, nav.y, e.x, e.y), mn = e.r + 10;
        if (dd < mn) {
          const nx = (nav.x - e.x) / dd, ny = (nav.y - e.y) / dd;
          nav.x = e.x + nx * mn; nav.y = e.y + ny * mn;
          nav.px = nx * 190; nav.py = ny * 190; nav.vx *= 0.2; nav.vy *= 0.2; nav.v *= 0.3;
          touche("Écueil");
        }
      }
      // îles : accoster
      for (const i of iles) {
        const dd = dist(nav.x, nav.y, i.x, i.y);
        if (!i.visitee && dd < i.r + 24) accoster(i, d);
        const mn = i.r * 0.95 + 12;
        if (dd < mn) {
          const nx = (nav.x - i.x) / dd, ny = (nav.y - i.y) / dd;
          nav.x = i.x + nx * mn; nav.y = i.y + ny * mn;
          const pv = nav.vx * nx + nav.vy * ny;
          if (pv < 0) { nav.vx -= pv * nx; nav.vy -= pv * ny; }
        }
      }
      reveler(nav.x, nav.y, 150);

      // annonces des amis (interaction simulée)
      for (const a of annonces) {
        if (!a.fait && t >= a.t) {
          a.fait = true;
          const libres = iles.filter(i => !i.decouvreur && i.nom !== "Ithaque" && dist(i.x, i.y, nav.x, nav.y) > 420);
          if (libres.length) {
            const i = libres[Math.floor(Math.random() * libres.length)];
            const qui = AMIS[Math.floor(Math.random() * 4)];
            i.decouvreur = qui; reveler(i.x, i.y, 150);
            toast(qui + " vient de découvrir " + i.nom + " !", COUL[qui]);
          }
        }
      }

      // sillage + trace
      if (Math.random() < dt * 30 * Math.min(1, nav.v / 120)) sillage.push({ x: nav.x - Math.sin(nav.h) * 16 + R(-4, 4), y: nav.y + Math.cos(nav.h) * 16 + R(-4, 4), t: 1 });
      for (const s of sillage) s.t -= dt * 1.3;
      while (sillage.length && sillage[0].t <= 0) sillage.shift();
      dernierTrace -= dt;
      if (dernierTrace <= 0) { trace.push(nav.x, nav.y); dernierTrace = 0.3; }

      // caméra (anticipe un peu la direction)
      const cx = clamp(nav.x - 180 + nav.vx * 0.35, 0, W - 360), cy = clamp(nav.y - 380 + nav.vy * 0.45, -HUD, H - 600);
      cam.x += (cx - cam.x) * Math.min(1, dt * 5); cam.y += (cy - cam.y) * Math.min(1, dt * 5);
      majToasts(dt);
      if (iles.every(i => i.visitee)) finir("Tu as fait le tour de l'archipel !");
    }
    function majToasts(dt) { for (const o of toasts) o.t -= dt; toasts = toasts.filter(o => o.t > 0); }

    function accoster(i, d) {
      i.visitee = true;
      if (!i.decouvreur) {
        i.decouvreur = "Toi";
        const ith = i.nom === "Ithaque";
        const p = ith ? 800 : 300, b = Math.round((ith ? 12 : 7) - d * 3);
        score += p; temps += b;
        toast((ith ? "Ithaque ! " : "") + "Tu découvres " + (ith ? "la maison" : i.nom) + " ! +" + p + "  +" + b + " s", "#fff", 18);
        toast("Ton drapeau flotte pour tout le monde", "#e9d8ff", 15);
        flash = 0.35;
      } else {
        const b = Math.round(3 - d);
        score += 100; temps += b;
        toast(i.nom + " (île de " + (i.decouvreur === "Toi" ? "toi" : i.decouvreur) + ") +100  +" + b + " s", COUL[i.decouvreur] || "#fff", 16);
      }
    }

    // ---------- dessin ----------
    function mer(sx, sy, a) {
      ctx.fillStyle = "#3a1a6b"; ctx.fillRect(0, 0, 360, 600);
      ctx.strokeStyle = "rgba(190,150,255," + (0.22 * a) + ")"; ctx.lineWidth = 2;
      const pas = 70, ox = ((sx % pas) + pas) % pas, oy = ((sy % pas) + pas) % pas;
      ctx.beginPath();
      for (let y = -pas; y < 600 + pas; y += pas) for (let x = -pas; x < 360 + pas; x += pas) {
        const j = ((Math.floor((x + sx) / pas) * 7 + Math.floor((y + sy) / pas) * 13) & 3) * 9;
        const px = x - ox + j, py = y - oy + j + Math.sin(t * 2 + x * 0.05 + y * 0.03) * 3;
        ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 8, py - 5, px + 16, py);
      }
      ctx.stroke();
    }

    function formeIle(i, ech) {
      ctx.beginPath();
      const n = i.pts.length;
      for (let k = 0; k <= n; k++) {
        const a = k / n * TAU, r = i.r * ech * i.pts[k % n];
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
    }
    function dessIle(i) {
      ctx.save(); ctx.translate(i.x, i.y);
      ctx.fillStyle = "rgba(120,220,255,0.25)"; formeIle(i, 1.18); ctx.fill();
      ctx.fillStyle = "#f1d39a"; formeIle(i, 1); ctx.fill();
      ctx.fillStyle = "#6d9a3a"; formeIle(i, 0.78); ctx.fill();
      ctx.fillStyle = "#4e7a2a"; formeIle(i, i.vert); ctx.fill();
      if (i.temple) { // petit temple vu de dessus
        ctx.fillStyle = "#f4efe3"; ctx.fillRect(-10, -7, 20, 14);
        ctx.fillStyle = "#c9603a"; ctx.fillRect(-10, -2, 20, 4);
      } else {
        ctx.fillStyle = "#8a8a8a"; ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(0, -12); ctx.lineTo(12, 8); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(-4, -5); ctx.lineTo(0, -12); ctx.lineTo(4, -5); ctx.fill();
      }
      ctx.restore();
    }
    function drapeau(i, x, y) {
      const qui = i.decouvreur; if (!qui) return;
      const c = COUL[qui];
      const fx = x + i.r * 0.35, fy = y - i.r * 0.35;
      ctx.strokeStyle = "#2b1a12"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 34); ctx.stroke();
      ctx.font = F(14, true);
      const tw = ctx.measureText(qui).width + 14, ond = Math.sin(t * 5 + i.x) * 2;
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.moveTo(fx, fy - 34); ctx.lineTo(fx + tw, fy - 34 + ond); ctx.lineTo(fx + tw - 5, fy - 25); ctx.lineTo(fx + tw, fy - 16 + ond); ctx.lineTo(fx, fy - 16); ctx.fill();
      ctx.fillStyle = "#1d0f33"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(qui, fx + 5, fy - 25 + ond / 2);
      ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.font = F(14, i.visitee); ctx.textAlign = "center";
      ctx.fillText((i.visitee ? "✓ " : "") + i.nom, x, y + i.r + 16);
    }

    function dessTourbillon(tb) {
      ctx.save(); ctx.translate(tb.x, tb.y);
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, tb.R);
      g.addColorStop(0, "rgba(10,0,25,0.95)"); g.addColorStop(0.25, "rgba(40,10,80,0.6)"); g.addColorStop(1, "rgba(58,26,107,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, tb.R, 0, TAU); ctx.fill();
      ctx.strokeStyle = "rgba(220,200,255,0.55)"; ctx.lineWidth = 2.5;
      for (let b = 0; b < 3; b++) {
        ctx.beginPath();
        for (let k = 0; k < 40; k++) {
          const r = 10 + k * 3.4, a = -t * 2.2 + b * TAU / 3 + k * 0.22;
          const x = Math.cos(a) * r, y = Math.sin(a) * r;
          k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    function dessEcueil(e) {
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot);
      ctx.fillStyle = "rgba(255,255,255," + (0.3 + 0.15 * Math.sin(t * 3 + e.x)) + ")";
      ctx.beginPath(); ctx.arc(0, 0, e.r + 6, 0, TAU); ctx.fill();
      ctx.fillStyle = "#2c2433";
      ctx.beginPath(); ctx.moveTo(-e.r, 2); ctx.lineTo(-e.r * 0.3, -e.r); ctx.lineTo(e.r * 0.7, -e.r * 0.6); ctx.lineTo(e.r, e.r * 0.4); ctx.lineTo(0, e.r); ctx.fill();
      ctx.fillStyle = "#5b4f66"; ctx.beginPath(); ctx.moveTo(-e.r * 0.3, -e.r); ctx.lineTo(e.r * 0.7, -e.r * 0.6); ctx.lineTo(0, 0); ctx.fill();
      ctx.restore();
    }

    function dessGalere(x, y, h, voileRel, e, ech) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(h); ctx.scale(ech, ech);
      // rames
      ctx.strokeStyle = "#e0c28a"; ctx.lineWidth = 1.6;
      const ph = Math.sin(t * 9) * 0.35;
      ctx.beginPath();
      for (let k = -2; k <= 2; k++) {
        const yy = k * 5 + 2;
        ctx.moveTo(-6, yy); ctx.lineTo(-16, yy + 4 + ph * 8);
        ctx.moveTo(6, yy); ctx.lineTo(16, yy + 4 + ph * 8);
      }
      ctx.stroke();
      // coque
      ctx.fillStyle = "#8a4b22";
      ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(9, -8, 7, 14); ctx.lineTo(0, 18); ctx.lineTo(-7, 14); ctx.quadraticCurveTo(-9, -8, 0, -22); ctx.fill();
      ctx.fillStyle = "#b8682e";
      ctx.beginPath(); ctx.moveTo(0, -17); ctx.quadraticCurveTo(5, -6, 4, 11); ctx.lineTo(-4, 11); ctx.quadraticCurveTo(-5, -6, 0, -17); ctx.fill();
      ctx.fillStyle = "#ffe36b"; ctx.beginPath(); ctx.arc(0, -19, 2, 0, TAU); ctx.fill(); // œil de proue
      // voile
      ctx.rotate(voileRel);
      const flotte = e < 0.25 ? Math.sin(t * 30) * 3 : 0, bombe = e < 0.25 ? flotte : 7 * e;
      ctx.fillStyle = e < 0.25 ? "#f0b0b0" : "#fff6e0";
      ctx.beginPath(); ctx.moveTo(-15, 0); ctx.quadraticCurveTo(0, -bombe * 2, 15, 0); ctx.lineTo(15, 3); ctx.quadraticCurveTo(0, -bombe * 2 + 3, -15, 3); ctx.fill();
      ctx.strokeStyle = "#9b3bd6"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-15, 1.5); ctx.quadraticCurveTo(0, -bombe * 2 + 1.5, 15, 1.5); ctx.stroke();
      ctx.fillStyle = "#4a2a12"; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, TAU); ctx.fill();
      ctx.restore();
    }

    function fleche(cx, cy, a, l, coul) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
      ctx.fillStyle = coul;
      ctx.beginPath(); ctx.moveTo(0, -l); ctx.lineTo(l * 0.55, -l * 0.2); ctx.lineTo(l * 0.2, -l * 0.2); ctx.lineTo(l * 0.2, l);
      ctx.lineTo(-l * 0.2, l); ctx.lineTo(-l * 0.2, -l * 0.2); ctx.lineTo(-l * 0.55, -l * 0.2); ctx.fill();
      ctx.restore();
    }

    function texteCentre(txt, y, taille, coul, gras) {
      ctx.font = F(taille, gras); ctx.fillStyle = coul; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, 180, y);
    }
    function paragraphe(txt, y, taille, coul, larg) {
      ctx.font = F(taille); ctx.fillStyle = coul; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const mots = txt.split(" "); let ligne = "", yy = y;
      for (const m of mots) {
        const essai = ligne ? ligne + " " + m : m;
        if (ctx.measureText(essai).width > larg && ligne) { ctx.fillText(ligne, 180, yy); ligne = m; yy += taille * 1.35; } else ligne = essai;
      }
      if (ligne) ctx.fillText(ligne, 180, yy);
      return yy;
    }

    function dessJeu() {
      const sx = cam.x + (choc ? R(-1, 1) * choc * 14 : 0), sy = cam.y + (choc ? R(-1, 1) * choc * 14 : 0);
      mer(sx, sy, 1);
      ctx.save(); ctx.translate(-sx, -sy);
      const vis = (x, y, m) => x > sx - m && x < sx + 360 + m && y > sy - m && y < sy + 600 + m;
      for (const tb of tourbillons) if (vis(tb.x, tb.y, tb.R)) dessTourbillon(tb);
      for (const s of sillage) { ctx.fillStyle = "rgba(230,215,255," + (s.t * 0.5) + ")"; ctx.beginPath(); ctx.arc(s.x, s.y, 2 + (1 - s.t) * 5, 0, TAU); ctx.fill(); }
      for (const i of iles) if (vis(i.x, i.y, i.r + 40)) dessIle(i);
      for (const e of ecueils) if (vis(e.x, e.y, 30)) dessEcueil(e);
      const voileRel = clamp(angDiff(nav.h, vent + Math.PI / 2) * 0.5, -1.2, 1.2);
      if (!(inv > 0 && Math.floor(t * 12) % 2)) dessGalere(nav.x, nav.y, nav.h, voileRel, eff, 1);
      // brouillard
      const c0 = Math.max(0, Math.floor(sx / CELL) - 1), c1 = Math.min(COLS - 1, Math.floor((sx + 360) / CELL) + 1);
      const l0 = Math.max(0, Math.floor(sy / CELL) - 1), l1 = Math.min(ROWS - 1, Math.floor((sy + 600) / CELL) + 1);
      const cache = (c, l) => c < 0 || l < 0 || c >= COLS || l >= ROWS || !revele[l * COLS + c];
      const plein = (c, l) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!cache(c + i, l + j)) return false; return true; };
      ctx.fillStyle = "rgb(178,160,218)"; ctx.beginPath();
      for (let l = l0; l <= l1; l++) for (let c = c0; c <= c1; c++) {
        if (revele[l * COLS + c]) continue;
        if (plein(c, l)) ctx.rect(c * CELL - 1, l * CELL - 1, CELL + 2, CELL + 2);
      }
      ctx.fill();
      for (let l = l0; l <= l1; l++) for (let c = c0; c <= c1; c++) {
        if (revele[l * COLS + c]) continue;
        if (!plein(c, l))
          ctx.drawImage(brume, c * CELL + CELL / 2 - 62 + Math.sin(t + c) * 4, l * CELL + CELL / 2 - 62 + Math.cos(t * 0.8 + l) * 4, 124, 124);
      }
      for (const i of iles) if (vis(i.x, i.y, i.r + 80) && i.decouvreur) drapeau(i, i.x, i.y);
      ctx.restore();

      // tempête : pluie + éclair
      if (tempete.phase === 2) {
        ctx.fillStyle = "rgba(15,5,35,0.3)"; ctx.fillRect(0, 0, 360, 600);
        ctx.strokeStyle = "rgba(220,210,255,0.5)"; ctx.lineWidth = 1.5; ctx.beginPath();
        for (let k = 0; k < 40; k++) { const x = (k * 97 + t * 400) % 400 - 20, y = (k * 53 + t * 900) % 640 - 20; ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 16); }
        ctx.stroke();
      }
      if (flash > 0) { ctx.fillStyle = "rgba(255,255,255," + flash * 0.35 + ")"; ctx.fillRect(0, 0, 360, 600); }

      // indicateurs d'îles connues hors écran
      const cibles = iles.filter(i => !i.visitee && i.decouvreur).map(i => ({ i, d: dist(i.x, i.y, nav.x, nav.y) })).sort((a, b) => a.d - b.d).slice(0, 3);
      for (const { i } of cibles) {
        const ex = i.x - sx, ey = i.y - sy;
        if (ex > 0 && ex < 360 && ey > HUD && ey < 600) continue;
        const a = Math.atan2(ex - 180, -(ey - 330));
        const bx = clamp(180 + Math.sin(a) * 400, 18, 342), by = clamp(330 - Math.cos(a) * 400, HUD + 18, 582);
        fleche(bx, by, a, 9, COUL[i.decouvreur]);
      }

      // aide « vent de face »
      if (eff < 0.25) {
        ctx.fillStyle = "rgba(30,10,50,0.75)"; ctx.fillRect(70, 520, 220, 30);
        texteCentre("Vent de face : tu cales !", 535, 15, "#ffb0b0", true);
      } else if (aide > 0) {
        ctx.fillStyle = "rgba(30,10,50,0.75)"; ctx.fillRect(30, 512, 300, 46);
        texteCentre("Glisse ← → pour tourner ta galère", 527, 15, "#fff", true);
        texteCentre("Vent dans le dos ou de côté = vite", 545, 14, "#e9d8ff");
      }
      dessHud();
      dessMiniCarte(270, 432, 0.068, true);
      // toasts
      toasts.forEach((o, k) => {
        const y = 96 + k * 30, a = Math.min(1, o.t * 2);
        ctx.globalAlpha = a; ctx.font = F(o.taille, true);
        const w = Math.min(350, ctx.measureText(o.txt).width + 20);
        ctx.fillStyle = "rgba(25,8,45,0.8)"; ctx.fillRect(180 - w / 2, y - 13, w, 26);
        texteCentre(o.txt, y, o.taille, o.coul, true); ctx.globalAlpha = 1;
      });
    }

    function dessHud() {
      ctx.fillStyle = "rgba(20,6,40,0.82)"; ctx.fillRect(0, 0, 360, HUD);
      ctx.textBaseline = "middle"; ctx.textAlign = "left";
      const bas = temps < 10, pulse = bas ? 1 + Math.sin(t * 12) * 0.08 : 1;
      ctx.font = F(Math.round(26 * pulse), true); ctx.fillStyle = bas ? "#ff7070" : "#fff";
      ctx.fillText(Math.ceil(temps) + " s", 12, 22);
      ctx.font = F(15, true); ctx.fillStyle = "#ffe36b"; ctx.fillText(score + " pts", 12, 47);
      // vent
      ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.beginPath(); ctx.arc(180, 31, 25, 0, TAU); ctx.fill();
      ctx.strokeStyle = tempete.phase === 2 ? "#ffe36b" : "rgba(255,255,255,0.5)"; ctx.lineWidth = 2; ctx.stroke();
      fleche(180, 31, vent, 17, tempete.phase === 2 ? "#ffe36b" : "#bfe9ff");
      ctx.font = F(14, true); ctx.fillStyle = "#e9d8ff"; ctx.textAlign = "right"; ctx.fillText("Vent", 148, 31);
      // jauge de vitesse
      ctx.fillStyle = "rgba(255,255,255,0.15)"; ctx.fillRect(212, 42, 50, 8);
      ctx.fillStyle = eff < 0.25 ? "#ff7070" : eff > 0.85 ? "#6dff8a" : "#ffe36b"; ctx.fillRect(212, 42, 50 * clamp(nav.v / 220, 0, 1), 8);
      ctx.font = F(14); ctx.fillStyle = "#e9d8ff"; ctx.textAlign = "left"; ctx.fillText("Voile", 212, 22);
      // coques
      for (let k = 0; k < 3; k++) {
        ctx.save(); ctx.translate(290 + k * 22, 20); ctx.rotate(Math.PI / 2);
        ctx.fillStyle = k < coques ? "#d07a3a" : "rgba(255,255,255,0.2)";
        ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(5, -3, 4, 8); ctx.lineTo(-4, 8); ctx.quadraticCurveTo(-5, -3, 0, -10); ctx.fill();
        ctx.restore();
      }
      const n = iles.filter(i => i.decouvreur === "Toi").length;
      ctx.font = F(14, true); ctx.fillStyle = "#fff"; ctx.textAlign = "right"; ctx.fillText("Tes îles : " + n, 350, 47);
    }

    function dessMiniCarte(x, y, e, cadre) {
      const w = W * e, h = H * e;
      ctx.save();
      if (cadre) { ctx.fillStyle = "rgba(20,6,40,0.75)"; ctx.fillRect(x - 3, y - 3, w + 6, h + 6); }
      ctx.fillStyle = "#4a2588"; ctx.fillRect(x, y, w, h);
      for (const tb of tourbillons) { ctx.fillStyle = "rgba(10,0,25,0.7)"; ctx.beginPath(); ctx.arc(x + tb.x * e, y + tb.y * e, Math.max(3, 40 * e), 0, TAU); ctx.fill(); }
      if (!cadre && trace.length > 2) {
        ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.beginPath();
        for (let k = 0; k < trace.length; k += 2) k ? ctx.lineTo(x + trace[k] * e, y + trace[k + 1] * e) : ctx.moveTo(x + trace[k] * e, y + trace[k + 1] * e);
        ctx.stroke(); ctx.setLineDash([]);
      }
      for (const i of iles) {
        ctx.fillStyle = i.decouvreur ? COUL[i.decouvreur] : "#d9c38f";
        ctx.beginPath(); ctx.arc(x + i.x * e, y + i.y * e, Math.max(cadre ? 2.5 : 5, i.r * e), 0, TAU); ctx.fill();
      }
      majMiniBrume();
      ctx.imageSmoothingEnabled = true; ctx.drawImage(miniBrume, x, y, w, h);
      if (cadre) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + nav.x * e, y + nav.y * e, 3, 0, TAU); ctx.fill(); }
      ctx.restore();
    }

    function dessAccueil() {
      cam = cam || { x: 0, y: 0 };
      mer(t * 20, t * 30, 1);
      ctx.fillStyle = "rgba(20,6,40,0.55)"; ctx.fillRect(0, 0, 360, 600);
      texteCentre("Le voyage d'Ulysse", 92, 30, "#ffe36b", true);
      texteCentre("Mer violette · septembre", 124, 15, "#e9d8ff");
      // illustration : galère + flèche de vent
      ctx.save(); ctx.translate(180, 240);
      fleche(-70, -20, 0.6 + Math.sin(t) * 0.2, 18, "#bfe9ff");
      dessGalere(0, 0, Math.sin(t * 0.8) * 0.3, -0.5, 1, 2.6);
      ctx.restore();
      paragraphe("Glisse à gauche ou à droite pour orienter ta galère. Vent dans le dos ou de côté : tu files. Vent de face : tu cales.", 338, 15, "#fff", 310);
      paragraphe("Va d'île en île (+ temps), évite écueils, Charybde et les tempêtes. Découvre les îles cachées dans le brouillard : ton drapeau y flottera pour Léa, Max, Sam et Inès !", 420, 15, "#e9d8ff", 316);
      const a = 0.6 + 0.4 * Math.sin(t * 4);
      ctx.globalAlpha = a; texteCentre("Touche pour jouer", 540, 22, "#fff", true); ctx.globalAlpha = 1;
      if (meilleur) texteCentre("Ton record : " + meilleur + " pts", 575, 14, "#ffe36b");
    }

    function dessFin() {
      ctx.fillStyle = "#1d0c3a"; ctx.fillRect(0, 0, 360, 600);
      texteCentre(raisonFin, 24, 16, "#ffb0b0", true);
      texteCentre("La carte commune de l'archipel", 50, 19, "#ffe36b", true);
      const e = 0.15, mx = 30, my = 70; // 189 × 360
      dessMiniCarte(mx, my, e, false);
      ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.lineWidth = 1; ctx.strokeRect(mx, my, W * e, H * e);
      // initiales sur les îles
      ctx.font = F(14, true); ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (const i of iles) if (i.decouvreur) {
        ctx.fillStyle = "#1d0c3a";
        ctx.fillText(i.decouvreur === "Toi" ? "T" : i.decouvreur[0], mx + i.x * e, my + i.y * e + 1);
      }
      // légende : îles découvertes par chacun
      const qui = ["Toi"].concat(AMIS).map(n => ({ n, k: iles.filter(i => i.decouvreur === n).length })).sort((a, b) => b.k - a.k);
      let y = 84;
      ctx.textAlign = "left"; ctx.font = F(14, true); ctx.fillStyle = "#e9d8ff"; ctx.fillText("Îles découvertes", 240, y - 6);
      y += 18;
      for (const q of qui) {
        ctx.fillStyle = COUL[q.n]; ctx.beginPath(); ctx.arc(248, y, 7, 0, TAU); ctx.fill();
        ctx.font = F(q.n === "Toi" ? 16 : 15, q.n === "Toi"); ctx.fillStyle = q.n === "Toi" ? "#fff" : "#e9d8ff";
        ctx.fillText(q.n, 261, y + 1);
        ctx.textAlign = "right"; ctx.fillText(String(q.k), 348, y + 1); ctx.textAlign = "left";
        y += 28;
      }
      const brumeRest = iles.filter(i => !i.decouvreur).length;
      ctx.font = F(14); ctx.fillStyle = "#b8a8d8";
      ctx.fillText("Encore", 240, y + 8); ctx.fillText("dans la brume : " + brumeRest, 240, y + 26);
      texteCentre("Score : " + score + " pts", 450, 24, "#fff", true);
      const toi = qui.find(q => q.n === "Toi").k;
      texteCentre(toi ? "Tu as planté " + toi + " drapeau" + (toi > 1 ? "x" : "") + " sur la carte de tous" : "Aucune île à ton nom… pour l'instant !", 482, 15, "#e9d8ff");
      if (meilleur === score && score > 0) texteCentre("Nouveau record !", 508, 15, "#ffe36b", true);
      if (tFin > 1.2) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4); texteCentre("Touche pour rejouer", 560, 22, "#fff", true); ctx.globalAlpha = 1; }
    }

    // ---------- boucle ----------
    let raf = 0, avant = performance.now();
    function boucle(now) {
      const dt = Math.min(0.05, (now - avant) / 1000); avant = now;
      maj(dt);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (etat === "accueil") dessAccueil(); else if (etat === "jeu") dessJeu(); else dessFin();
      raf = requestAnimationFrame(boucle);
    }

    // ---------- entrées ----------
    function pos(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * 360 / r.width, y: (e.clientY - r.top) * 600 / r.height }; }
    function bas(e) {
      e.preventDefault();
      const p = pos(e);
      if (etat === "accueil") { nouvellePartie(); return; }
      if (etat === "fin") { if (tFin > 1.2) nouvellePartie(); return; }
      doigt = { id: e.pointerId, x: p.x, bouge: 0, age: 0, cote: p.x < 180 ? -1 : 1 };
      try { canvas.setPointerCapture(e.pointerId); } catch (_) { }
    }
    function bouge(e) {
      if (!doigt || e.pointerId !== doigt.id || etat !== "jeu") return;
      const p = pos(e), dx = p.x - doigt.x;
      nav.h += dx * 0.019; doigt.bouge += Math.abs(dx); doigt.x = p.x;
    }
    function haut(e) {
      if (!doigt || e.pointerId !== doigt.id) return;
      if (etat === "jeu" && doigt.bouge < 10 && doigt.age <= 0.13) nav.h += doigt.cote * 0.3; // petite touche = petit coup de barre
      doigt = null;
    }
    function clavier(e, v) {
      if (e.key === "ArrowLeft") { tete.gauche = v; e.preventDefault(); }
      else if (e.key === "ArrowRight") { tete.droite = v; e.preventDefault(); }
      else if (v && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        if (etat === "accueil" || (etat === "fin" && tFin > 1.2)) nouvellePartie();
      }
    }
    const kd = e => clavier(e, true), ku = e => clavier(e, false);
    canvas.addEventListener("pointerdown", bas);
    canvas.addEventListener("pointermove", bouge);
    canvas.addEventListener("pointerup", haut);
    canvas.addEventListener("pointercancel", haut);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);

    creerCarte();
    nav = { x: depart.x, y: depart.y, h: 0, vx: 0, vy: 0, px: 0, py: 0, v: 0 };
    raf = requestAnimationFrame(boucle);

    return {
      stop() {
        cancelAnimationFrame(raf); raf = 0;
        boucle = function () { }; // garde-fou
        canvas.removeEventListener("pointerdown", bas);
        canvas.removeEventListener("pointermove", bouge);
        canvas.removeEventListener("pointerup", haut);
        canvas.removeEventListener("pointercancel", haut);
        window.removeEventListener("keydown", kd);
        window.removeEventListener("keyup", ku);
      },
      // pour les tests uniquement
      _etat() { return { etat, temps, score, coques, t, x: nav.x, y: nav.y, h: nav.h, vent, raf, tp: tempete.phase, ec: ecueils.map(e => [e.x, e.y]), tb: tourbillons.map(e => [e.x, e.y]), iles: iles.map(i => ({ n: i.nom, d: i.decouvreur, v: i.visitee, x: i.x, y: i.y })) }; }
    };
  };
})();
