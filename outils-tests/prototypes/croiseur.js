// Prototype « L'assaut du croiseur » (grand jeu de juin 2027, la galaxie côté obscur)
// Contrat : protos/CONTRAT.md. Interaction simulée : boss commun du mois (Léa, Max, Sam, Inès inventés).
(function () {
  window.PROTOS = window.PROTOS || {};
  // Part déjà gagnée par « Toi » pendant la session (les parties s'ajoutent).
  let partSession = 0;

  window.PROTOS["croiseur"] = function (canvas) {
    const ctx = canvas.getContext("2d");
    const W = 360, H = 600;
    const COQUE = 300000;              // points de dégâts = 100 % de la coque commune
    const DUREE = 120;                 // secondes avant que le croiseur passe en hyperespace
    const PILOTES = [
      { nom: "Léa", pct: 21, coul: "#ff6b8a" },
      { nom: "Max", pct: 17, coul: "#ffd23f" },
      { nom: "Sam", pct: 14, coul: "#4cd4ff" },
      { nom: "Inès", pct: 10, coul: "#b28dff" },
    ];
    const COUL_TOI = "#7dff7a";
    const F = "system-ui, -apple-system, Segoe UI, Roboto, sans-serif";

    // ---------- état ----------
    let etat = "accueil", raf = 0, dernier = 0, t = 0, finDepuis = 0;
    let joueur, tirs, balles, chasseurs, eclats, ondes, tourelles, etoiles;
    let degats = 0, vies = 3, invul = 0, cadence = 0, prochaineVague = 0, prochaineBordee = 0;
    let tourellesDetruites = 0, chasseursAbattus = 0, flashCoque = 0, secousse = 0, croiseurX = 0;
    let textes = [];
    let doigt = null; // {id, x, y}
    const touches = {};

    // ---------- croiseur ----------
    const CY = 48; // haut de la coque
    function coqueTri() { // triangle pointe vers le bas
      return [[30 + croiseurX, CY], [330 + croiseurX, CY], [180 + croiseurX, CY + 150]];
    }
    function dansTri(px, py) {
      const [a, b, c] = coqueTri();
      const s = (p1, p2, p3) => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]);
      const p = [px, py];
      const d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a);
      const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
      return !(neg && pos);
    }
    const POS_TOURELLES = [[75, 66], [125, 88], [180, 112], [235, 88], [285, 66]];

    function initEtoiles() {
      etoiles = [];
      for (let i = 0; i < 90; i++) {
        const c = i % 3;
        etoiles.push({ x: Math.random() * W, y: Math.random() * H, v: [18, 40, 90][c], r: [0.7, 1.1, 1.6][c], a: [0.4, 0.65, 0.95][c] });
      }
    }

    function nouvellePartie() {
      joueur = { x: W / 2, y: 520 };
      tirs = []; balles = []; chasseurs = []; eclats = []; ondes = []; textes = [];
      tourelles = POS_TOURELLES.map(([x, y]) => ({ x, y, pv: 300, pvMax: 300, vivante: true, renaissance: 0, recharge: 1.5 + Math.random() * 1.5, gen: 0 }));
      degats = 0; vies = 3; invul = 2; cadence = 0; t = 0; prochaineVague = 4; prochaineBordee = 9;
      tourellesDetruites = 0; chasseursAbattus = 0; flashCoque = 0; secousse = 0; croiseurX = 0;
      etat = "jeu";
    }

    const niveau = () => 1 + t / 25; // monte doucement (≈ 5,8 à 2 min)

    // ---------- effets ----------
    function explosion(x, y, taille, coul) {
      const n = Math.min(22, 6 + taille);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 60 * (taille / 8 + 0.6);
        eclats.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 0.5 + Math.random() * 0.4, coul });
      }
      ondes.push({ x, y, r: 2, rMax: 6 + taille * 3, vie: 0.35, vieMax: 0.35 });
      if (eclats.length > 260) eclats.splice(0, eclats.length - 260);
    }
    function texte(x, y, s, coul) { textes.push({ x, y, s, coul, vie: 1 }); }

    function ajouterDegats(n) { degats += n; }

    // ---------- tirs ennemis ----------
    function balle(x, y, vx, vy, coul, r) {
      if (balles.length < 400) balles.push({ x, y, vx, vy, coul: coul || "#ff5a4e", r: r || 4 });
    }
    function salveTourelle(tr) {
      const n = niveau();
      const nb = 1 + Math.floor((n - 1) / 1.3);         // 1 → 4 balles
      const ecart = 0.18;
      const base = Math.atan2(joueur.y - tr.y, joueur.x - (tr.x + croiseurX));
      const v = 120 + n * 14;
      for (let i = 0; i < nb; i++) {
        const a = base + (i - (nb - 1) / 2) * ecart;
        balle(tr.x + croiseurX, tr.y + 6, Math.cos(a) * v, Math.sin(a) * v);
      }
    }
    function bordee() { // éventail depuis la proue
      const n = niveau();
      const nb = 9 + Math.floor(n * 2.2);
      const x = 180 + croiseurX, y = CY + 146;
      const decal = Math.random() * 0.2;
      for (let i = 0; i < nb; i++) {
        const a = 0.35 + decal + (Math.PI - 0.7) * (i / (nb - 1));
        balle(x, y, Math.cos(a) * (95 + n * 8), Math.sin(a) * (95 + n * 8), "#ff9f40", 4.5);
      }
      ondes.push({ x, y, r: 4, rMax: 30, vie: 0.3, vieMax: 0.3, coul: "255,160,64" });
    }
    function vague() {
      const n = niveau();
      const nb = Math.min(8, 2 + Math.floor(n));
      const cote = Math.random() < 0.5 ? -1 : 1;
      for (let i = 0; i < nb; i++) {
        chasseurs.push({
          x: cote < 0 ? -20 - i * 34 : W + 20 + i * 34, y: 210 + Math.random() * 30,
          vx: -cote * (70 + n * 6), phase: i * 0.7, amp: 26 + Math.random() * 20,
          pv: 3, recharge: 1.2 + Math.random() * 2, t: 0, baseY: 215 + Math.random() * 60,
        });
      }
    }

    // ---------- touché ----------
    function toucheJoueur() {
      if (invul > 0) return;
      vies--; invul = 2.2; secousse = 0.35;
      explosion(joueur.x, joueur.y, 14, "#9be7ff");
      balles.length = 0; // un peu de répit après un coup
      if (vies <= 0) finir("vies");
    }
    let raisonFin = "vies";
    function finir(raison) {
      raisonFin = raison; etat = "fin"; finDepuis = 0;
      partSession += degats / COQUE * 100;
    }

    // ---------- mise à jour ----------
    function maj(dt) {
      for (const e of etoiles) { e.y += e.v * dt; if (e.y > H) { e.y -= H; e.x = Math.random() * W; } }
      for (let i = eclats.length - 1; i >= 0; i--) { const p = eclats[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97; p.vy *= 0.97; p.vie -= dt; if (p.vie <= 0) eclats.splice(i, 1); }
      for (let i = ondes.length - 1; i >= 0; i--) { const o = ondes[i]; o.vie -= dt; o.r += (o.rMax - o.r) * Math.min(1, dt * 12); if (o.vie <= 0) ondes.splice(i, 1); }
      for (let i = textes.length - 1; i >= 0; i--) { const s = textes[i]; s.vie -= dt; s.y -= 30 * dt; if (s.vie <= 0) textes.splice(i, 1); }
      if (etat === "fin") { finDepuis += dt; return; }
      if (etat !== "jeu") return;

      t += dt;
      if (t >= DUREE) { finir("temps"); return; }
      const n = niveau();
      invul = Math.max(0, invul - dt); flashCoque = Math.max(0, flashCoque - dt); secousse = Math.max(0, secousse - dt);
      croiseurX = Math.sin(t * 0.4) * 10;

      // clavier
      const vk = 260 * dt;
      if (touches.ArrowLeft) joueur.x -= vk; if (touches.ArrowRight) joueur.x += vk;
      if (touches.ArrowUp) joueur.y -= vk; if (touches.ArrowDown) joueur.y += vk;
      joueur.x = Math.max(14, Math.min(W - 14, joueur.x));
      joueur.y = Math.max(250, Math.min(560, joueur.y));

      // tir automatique
      cadence -= dt;
      if (cadence <= 0) {
        cadence = 0.11;
        tirs.push({ x: joueur.x - 6, y: joueur.y - 12 }, { x: joueur.x + 6, y: joueur.y - 12 });
      }
      for (let i = tirs.length - 1; i >= 0; i--) {
        const b = tirs[i]; b.y -= 520 * dt;
        let touche = false;
        // tourelles d'abord
        for (const tr of tourelles) {
          if (!tr.vivante) continue;
          const dx = b.x - (tr.x + croiseurX), dy = b.y - tr.y;
          if (dx * dx + dy * dy < 13 * 13) {
            tr.pv -= 10; ajouterDegats(10); touche = true;
            if (tr.pv <= 0) {
              tr.vivante = false; tr.renaissance = 12; tourellesDetruites++;
              ajouterDegats(400); explosion(tr.x + croiseurX, tr.y, 16, "#ffb347");
              texte(tr.x + croiseurX, tr.y + 20, "Tourelle ! +400", "#ffd23f"); secousse = 0.15;
            }
            break;
          }
        }
        if (!touche) for (const c of chasseurs) {
          const dx = b.x - c.x, dy = b.y - c.y;
          if (dx * dx + dy * dy < 14 * 14) {
            c.pv--; touche = true;
            if (c.pv <= 0) { c.mort = true; chasseursAbattus++; ajouterDegats(150); explosion(c.x, c.y, 9, "#ff7b5c"); texte(c.x, c.y, "+150", "#ffffff"); }
            break;
          }
        }
        // vue de dessus : la balle raye le pont (dégâts une fois) puis continue vers les tourelles
        if (!touche && !b.coque && dansTri(b.x, b.y)) {
          b.coque = true; ajouterDegats(10); flashCoque = 0.06;
          if (Math.random() < 0.25) eclats.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 40, vie: 0.25, coul: "#ffe9a8" });
        }
        if (touche || b.y < CY - 6) tirs.splice(i, 1);
      }

      // tourelles
      for (const tr of tourelles) {
        if (!tr.vivante) {
          tr.renaissance -= dt;
          if (tr.renaissance <= 0) { tr.gen++; tr.vivante = true; tr.pvMax = 300 + 100 * tr.gen; tr.pv = tr.pvMax; tr.recharge = 2; }
          continue;
        }
        tr.recharge -= dt;
        if (tr.recharge <= 0) { salveTourelle(tr); tr.recharge = Math.max(0.75, 3.2 - n * 0.42) + Math.random() * 0.6; }
      }
      // bordée de la proue
      prochaineBordee -= dt;
      if (prochaineBordee <= 0) { bordee(); prochaineBordee = Math.max(3.5, 9 - n); }
      // vagues de chasseurs
      prochaineVague -= dt;
      if (prochaineVague <= 0) { vague(); prochaineVague = Math.max(4, 10 - n); }
      for (let i = chasseurs.length - 1; i >= 0; i--) {
        const c = chasseurs[i]; c.t += dt;
        c.x += c.vx * dt; c.y = c.baseY + Math.sin(c.t * 2.2 + c.phase) * c.amp;
        c.recharge -= dt;
        if (c.recharge <= 0 && c.x > 10 && c.x < W - 10) {
          c.recharge = Math.max(1, 2.8 - n * 0.25) + Math.random();
          const a = Math.atan2(joueur.y - c.y, joueur.x - c.x);
          balle(c.x, c.y + 8, Math.cos(a) * 150, Math.sin(a) * 150, "#ff4fd8", 3.5);
        }
        const dx = c.x - joueur.x, dy = c.y - joueur.y;
        if (dx * dx + dy * dy < 16 * 16) { c.mort = true; explosion(c.x, c.y, 9, "#ff7b5c"); toucheJoueur(); }
        if (c.mort || (c.vx > 0 && c.x > W + 300) || (c.vx < 0 && c.x < -300)) chasseurs.splice(i, 1);
      }
      // balles ennemies
      for (let i = balles.length - 1; i >= 0; i--) {
        const b = balles[i]; b.x += b.vx * dt; b.y += b.vy * dt;
        const dx = b.x - joueur.x, dy = b.y - joueur.y;
        if (etat === "jeu" && dx * dx + dy * dy < (b.r + 4) * (b.r + 4)) { balles.splice(i, 1); toucheJoueur(); if (etat !== "jeu") return; i = Math.min(i, balles.length); continue; }
        if (b.y > H + 10 || b.y < -10 || b.x < -10 || b.x > W + 10) balles.splice(i, 1);
      }
    }

    // ---------- dessin ----------
    function rect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
    function txt(s, x, y, taille, coul, align, gras) {
      ctx.font = (gras ? "700 " : "500 ") + taille + "px " + F;
      ctx.fillStyle = coul; ctx.textAlign = align || "center"; ctx.textBaseline = "middle";
      ctx.fillText(s, x, y);
    }

    function dessinFond() {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#07061a"); g.addColorStop(1, "#140b2b");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // nébuleuse
      const n = ctx.createRadialGradient(280, 420, 10, 280, 420, 220);
      n.addColorStop(0, "rgba(120,40,160,0.18)"); n.addColorStop(1, "rgba(120,40,160,0)");
      ctx.fillStyle = n; ctx.fillRect(0, 0, W, H);
      for (const e of etoiles) { ctx.globalAlpha = e.a; ctx.fillStyle = "#fff"; ctx.fillRect(e.x, e.y, e.r, e.r * (e.v > 60 ? 3 : 1)); }
      ctx.globalAlpha = 1;
    }

    function dessinCroiseur() {
      const [a, b, c] = coqueTri();
      // ombre
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath(); ctx.moveTo(a[0] + 6, a[1] + 8); ctx.lineTo(b[0] + 6, b[1] + 8); ctx.lineTo(c[0] + 6, c[1] + 8); ctx.fill();
      // coque
      const g = ctx.createLinearGradient(0, CY, 0, CY + 150);
      g.addColorStop(0, flashCoque > 0 ? "#c9ccd6" : "#8d93a3"); g.addColorStop(1, flashCoque > 0 ? "#9aa0b0" : "#4d5363");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#2b2f3a"; ctx.lineWidth = 2; ctx.stroke();
      // arête centrale et panneaux
      const cx = 180 + croiseurX;
      ctx.strokeStyle = "rgba(30,33,44,0.6)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx, CY); ctx.lineTo(cx, CY + 150); ctx.stroke();
      for (let k = 1; k < 6; k++) {
        const y = CY + k * 22, dx = 150 * (1 - k * 22 / 150);
        ctx.beginPath(); ctx.moveTo(cx - dx, y); ctx.lineTo(cx + dx, y); ctx.stroke();
      }
      // superstructure (pont)
      ctx.fillStyle = "#6b7182"; rect(cx - 26, CY - 4, 52, 20, 3); ctx.fill();
      ctx.fillStyle = "#5a6070"; rect(cx - 14, CY - 12, 28, 12, 3); ctx.fill();
      ctx.fillStyle = "#ffcf6e"; for (let k = -2; k <= 2; k++) ctx.fillRect(cx + k * 5 - 1.5, CY - 7, 3, 2);
      // réacteurs (bord haut)
      for (const rx of [-110, -60, 60, 110]) {
        ctx.fillStyle = "rgba(120,190,255," + (0.5 + 0.3 * Math.sin(t * 8 + rx)) + ")";
        ctx.beginPath(); ctx.arc(cx + rx, CY + 2, 5, 0, Math.PI * 2); ctx.fill();
      }
      // tourelles
      for (const tr of tourelles) {
        const x = tr.x + croiseurX, y = tr.y;
        if (!tr.vivante) {
          ctx.fillStyle = "#2a2a2e"; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "rgba(255,120,40," + (0.3 + 0.3 * Math.random()) + ")"; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
          continue;
        }
        const ang = Math.atan2(joueur.y - y, joueur.x - x);
        ctx.strokeStyle = "#1d2029"; ctx.lineWidth = 4; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * 15, y + Math.sin(ang) * 15); ctx.stroke();
        ctx.fillStyle = "#3a3f4d"; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = tr.recharge < 0.35 ? "#ff5a4e" : "#c23b3b"; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
        // petite jauge de vie
        const f = tr.pv / tr.pvMax;
        if (f < 1) { ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(x - 11, y - 17, 22, 4); ctx.fillStyle = "#ffd23f"; ctx.fillRect(x - 11, y - 17, 22 * f, 4); }
      }
    }

    function dessinChasseur(c) {
      ctx.save(); ctx.translate(c.x, c.y);
      ctx.fillStyle = "#585e70"; ctx.strokeStyle = "#20232c"; ctx.lineWidth = 1.5;
      // ailes hexagonales + cockpit rond (forme originale)
      ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(-9, 0); ctx.lineTo(-14, 8); ctx.lineTo(-10, 8); ctx.lineTo(-5, 0); ctx.lineTo(-10, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(9, 0); ctx.lineTo(14, 8); ctx.lineTo(10, 8); ctx.lineTo(5, 0); ctx.lineTo(10, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#8a90a2"; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ff4fd8"; ctx.beginPath(); ctx.arc(0, 1, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function dessinJoueur() {
      if (invul > 0 && Math.floor(invul * 10) % 2 === 0) return;
      const x = joueur.x, y = joueur.y;
      // flamme
      const fl = 8 + Math.random() * 6;
      ctx.fillStyle = "#4cd4ff"; ctx.beginPath(); ctx.moveTo(x - 4, y + 10); ctx.lineTo(x, y + 10 + fl); ctx.lineTo(x + 4, y + 10); ctx.fill();
      // ailes
      ctx.fillStyle = "#e8eef8"; ctx.strokeStyle = "#2a3a5a"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x + 5, y - 2); ctx.lineTo(x + 16, y + 8); ctx.lineTo(x + 5, y + 10); ctx.lineTo(x - 5, y + 10); ctx.lineTo(x - 16, y + 8); ctx.lineTo(x - 5, y - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ff8a3d"; ctx.fillRect(x - 15, y + 4, 4, 4); ctx.fillRect(x + 11, y + 4, 4, 4);
      ctx.fillStyle = "#4cd4ff"; ctx.beginPath(); ctx.ellipse(x, y - 3, 2.5, 5, 0, 0, Math.PI * 2); ctx.fill();
    }

    // barre commune (en haut)
    function dessinBarre(y, h, avecNoms) {
      txt("Coque du croiseur · tous les pilotes", 12, y + 8, 14, "#e6e9f2", "left", true);
      const pctToi = partSession + (etat === "jeu" ? degats / COQUE * 100 : 0);
      const total = 62 + pctToi;
      txt(Math.min(100, total).toFixed(1).replace(".", ",") + " %", W - 12, y + 8, 14, "#ffd23f", "right", true);
      const bx = 12, by = y + 18, bw = W - 24;
      ctx.fillStyle = "#262b3a"; rect(bx, by, bw, h, h / 2); ctx.fill();
      ctx.save(); rect(bx, by, bw, h, h / 2); ctx.clip();
      let x = bx;
      for (const p of PILOTES) { const w = bw * p.pct / 100; ctx.fillStyle = p.coul; ctx.fillRect(x, by, w, h); x += w; }
      const wt = bw * Math.min(38, pctToi) / 100;
      ctx.fillStyle = COUL_TOI; ctx.fillRect(x, by, wt, h);
      if (etat === "jeu") { ctx.fillStyle = "rgba(255,255,255," + (0.4 + 0.4 * Math.sin(t * 10)) + ")"; ctx.fillRect(x + wt - 2, by, 2, h); }
      ctx.restore();
      if (avecNoms) {
        let x2 = bx;
        for (const p of PILOTES) { const w = bw * p.pct / 100; txt(p.nom, x2 + w / 2, by + h / 2 + 1, 12.5, "#111", "center", true); x2 += w; }
        if (wt > 26) txt("Toi", x2 + wt / 2, by + h / 2 + 1, 12.5, "#111", "center", true);
      }
    }

    function dessinHUD() {
      dessinBarre(4, 10, false);
      ctx.fillStyle = "rgba(7,6,26,0.7)"; ctx.fillRect(0, H - 34, W, 34);
      txt("Dégâts " + degats.toLocaleString("fr-FR"), 12, H - 17, 16, "#ffffff", "left", true);
      const reste = Math.max(0, Math.ceil(DUREE - t));
      txt(Math.floor(reste / 60) + ":" + String(reste % 60).padStart(2, "0"), W / 2 + 10, H - 17, 15, reste <= 15 ? "#ff6b6b" : "#b9c0d4", "center", true);
      for (let i = 0; i < 3; i++) {
        const x = W - 20 - i * 22, y = H - 17;
        ctx.globalAlpha = i < vies ? 1 : 0.2;
        ctx.fillStyle = "#e8eef8"; ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 8, y + 6); ctx.lineTo(x - 8, y + 6); ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // annonce de début
      if (t < 2.5) txt("Glisse pour piloter, ton tir est automatique", W / 2, 400, 15, "rgba(255,255,255," + Math.min(1, 2.5 - t) + ")", "center", true);
    }

    function dessinEffets() {
      for (const o of ondes) {
        ctx.strokeStyle = "rgba(" + (o.coul || "255,220,150") + "," + (o.vie / o.vieMax) + ")"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.stroke();
      }
      for (const p of eclats) { ctx.globalAlpha = Math.max(0, Math.min(1, p.vie * 2)); ctx.fillStyle = p.coul; ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); }
      ctx.globalAlpha = 1;
      for (const s of textes) { ctx.globalAlpha = Math.min(1, s.vie * 2); txt(s.s, s.x, s.y, 14, s.coul, "center", true); }
      ctx.globalAlpha = 1;
    }

    function dessinJeu() {
      ctx.save();
      if (secousse > 0) ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
      dessinCroiseur();
      for (const c of chasseurs) dessinChasseur(c);
      ctx.fillStyle = "#9bffb0";
      for (const b of tirs) ctx.fillRect(b.x - 1.5, b.y - 6, 3, 10);
      for (const b of balles) {
        ctx.fillStyle = b.coul; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.4, 0, Math.PI * 2); ctx.fill();
      }
      if (etat === "jeu") dessinJoueur();
      dessinEffets();
      ctx.restore();
      dessinHUD();
    }

    function voile(a) { ctx.fillStyle = "rgba(5,4,18," + a + ")"; ctx.fillRect(0, 0, W, H); }

    function dessinAccueil() {
      dessinCroiseur();
      voile(0.55);
      txt("🚀 L'assaut du croiseur", W / 2, 250, 24, "#ffffff", "center", true);
      txt("Boss commun du mois · tous les pilotes", W / 2, 282, 15, "#ffd23f", "center", true);
      txt("Glisse ton doigt pour piloter : ton chasseur", W / 2, 330, 15, "#d6dbe8");
      txt("tire tout seul. Évite les tirs, casse les", W / 2, 352, 15, "#d6dbe8");
      txt("tourelles (+400) et abîme la coque.", W / 2, 374, 15, "#d6dbe8");
      txt("3 vies · 2 minutes", W / 2, 404, 15, "#9aa3ba");
      dessinBarre(440, 18, true);
      const a = 0.6 + 0.4 * Math.sin(performance.now() / 300);
      txt("Touche pour jouer", W / 2, 530, 20, "rgba(125,255,122," + a + ")", "center", true);
    }

    function dessinFin() {
      dessinJeu();
      voile(0.78);
      const pct = degats / COQUE * 100;
      txt(raisonFin === "temps" ? "Le croiseur file en hyperespace !" : "Ton chasseur est détruit !", W / 2, 70, 18, "#ffffff", "center", true);
      txt("Dégâts infligés : " + degats.toLocaleString("fr-FR"), W / 2, 104, 15, "#d6dbe8");
      txt("Tourelles : " + tourellesDetruites + " · Chasseurs : " + chasseursAbattus, W / 2, 126, 15, "#d6dbe8");
      // ta part
      const anim = Math.min(1, finDepuis / 1.2);
      txt("Ta part : +" + (pct * anim).toFixed(2).replace(".", ",") + " %", W / 2, 172, 26, COUL_TOI, "center", true);
      dessinBarre(200, 18, true);
      // classement des contributeurs
      const liste = PILOTES.map(p => ({ nom: p.nom, pct: p.pct, coul: p.coul })).concat([{ nom: "Toi", pct: partSession, coul: COUL_TOI, toi: true }]);
      liste.sort((x, y) => y.pct - x.pct);
      txt("Contributeurs du mois", W / 2, 268, 16, "#ffd23f", "center", true);
      liste.forEach((p, i) => {
        const y = 298 + i * 32;
        if (p.toi) { ctx.fillStyle = "rgba(125,255,122,0.14)"; rect(30, y - 14, W - 60, 28, 8); ctx.fill(); }
        txt((i + 1) + ".", 46, y, 15, "#9aa3ba", "left", true);
        ctx.fillStyle = p.coul; ctx.beginPath(); ctx.arc(76, y, 6, 0, Math.PI * 2); ctx.fill();
        txt(p.nom, 90, y, 15, "#ffffff", "left", p.toi);
        txt(p.pct.toFixed(p.toi ? 2 : 0).replace(".", ",") + " %", W - 46, y, 15, "#ffffff", "right", true);
      });
      if (finDepuis > 1) {
        const a = 0.6 + 0.4 * Math.sin(performance.now() / 300);
        txt("Touche pour rejouer", W / 2, 490, 20, "rgba(125,255,122," + a + ")", "center", true);
        txt("Tes dégâts s'ajoutent à chaque partie", W / 2, 520, 14, "#9aa3ba");
      }
    }

    // ---------- boucle ----------
    function boucle(now) {
      raf = requestAnimationFrame(boucle);
      const dt = Math.min(0.05, (now - (dernier || now)) / 1000); dernier = now;
      maj(dt);
      const dpr = canvas.width / 360;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dessinFond();
      if (etat === "accueil") dessinAccueil();
      else if (etat === "jeu") dessinJeu();
      else dessinFin();
    }

    // ---------- entrées ----------
    function pos(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * 360 / r.width, y: (e.clientY - r.top) * 600 / r.height }; }
    function onDown(e) {
      e.preventDefault();
      if (etat === "accueil") { nouvellePartie(); }
      else if (etat === "fin") { if (finDepuis > 1) nouvellePartie(); return; }
      const p = pos(e); doigt = { id: e.pointerId, x: p.x, y: p.y };
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    }
    function onMove(e) {
      if (etat !== "jeu") return;
      const p = pos(e);
      if (doigt && doigt.id === e.pointerId) {
        // déplacement relatif : le doigt ne cache jamais le chasseur
        joueur.x += (p.x - doigt.x) * 1.15; joueur.y += (p.y - doigt.y) * 1.15;
        doigt.x = p.x; doigt.y = p.y;
      }
    }
    function onUp(e) { if (doigt && doigt.id === e.pointerId) doigt = null; }
    function onKey(e) {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)) e.preventDefault();
      touches[e.key] = e.type === "keydown";
      if (e.type === "keydown" && e.key === " ") {
        if (etat === "accueil" || (etat === "fin" && finDepuis > 1)) nouvellePartie();
      }
    }
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);

    initEtoiles();
    joueur = { x: W / 2, y: 520 };
    tirs = []; balles = []; chasseurs = []; eclats = []; ondes = [];
    tourelles = POS_TOURELLES.map(([x, y]) => ({ x, y, pv: 300, pvMax: 300, vivante: true, renaissance: 0, recharge: 2, gen: 0 }));
    raf = requestAnimationFrame(boucle);

    return {
      stop() {
        cancelAnimationFrame(raf); raf = 0;
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerup", onUp);
        canvas.removeEventListener("pointercancel", onUp);
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("keyup", onKey);
      },
      // pour les tests uniquement
      _etat: () => ({ etat, degats, vies, t, tourellesDetruites, partSession }),
    };
  };
})();
