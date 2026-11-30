/* ============================================================
   Versus · 🪱 « Chevaucher le ver » (prototype, 30/11/2026, Théo)
   Mini-jeu de janvier (univers Dune) : le joueur est un cavalier debout sur un ver des sables, caméra derrière lui.
   Glisser le doigt pour diriger, « Plonger » pour passer SOUS un rocher, l'épice donne un élan. Une course de 60 à 90 s, au chrono.
   PROTOTYPE : visible pour l'ADMIN seulement (carte en haut du Podium), rien n'est envoyé au serveur, aucun point du championnat.
   Le meilleur temps est gardé sur l'appareil (versus.verMeilleur). Rendu en pseudo-3D sur un canvas 2D (léger et fluide sur téléphone).
   Le boss d'équipe (le Baron) se branche sur le résultat : window.VER_APRES(temps) s'il existe.
   ============================================================ */
(function () {
  "use strict";
  const LONGUEUR = 4200, V_BASE = 56, V_BOOST = 1.45, V_CHOC = 22, X_MAX = 52;   // mètres, m/s
  const PLONGEE = 1.5, RECHARGE = 2.6, BOOST_T = 2.2, PENALITE = 1.5;           // secondes
  const CAM_H = 9.5, CAM_D = 16, FOCALE = .95;
  const CLE_RECORD = "versus.verMeilleur";
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* privé */ } };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  /** hasard reproductible : le même parcours à chaque course (le chrono se compare) */
  function alea(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  const fmt = t => { const m = Math.floor(t / 60), s = t - m * 60; return (m ? m + ":" + (s < 10 ? "0" : "") : "") + s.toFixed(1).replace(".", ",") + (m ? "" : " s"); };

  /* ---------- le parcours : rochers à éviter, traînées d'épice, la porte du sietch à l'arrivée ---------- */
  function parcours() {
    const r = alea(1965), rocs = [], epice = [];
    for (let z = 160; z < LONGUEUR - 160; z += 55 + r() * 70) {
      const n = r() < .25 ? 2 : 1;
      for (let k = 0; k < n; k++) rocs.push({ z: z + k * 6, x: (r() * 2 - 1) * (X_MAX - 8), R: 3.2 + r() * 3.6, h: 4 + r() * 7, f: r(), touche: false });
    }
    for (let z = 260; z < LONGUEUR - 200; z += 170 + r() * 120) {
      const x0 = (r() * 2 - 1) * (X_MAX - 14), dx = (r() * 2 - 1) * 1.6;
      if (rocs.some(o => Math.abs(o.z - z - 12) < 26 && Math.abs(o.x - x0) < 12)) continue;
      for (let k = 0; k < 6; k++) epice.push({ z: z + k * 5, x: x0 + dx * k, pris: false, g: Math.floor(z) });
    }
    return { rocs, epice };
  }

  /* ---------- le son : un grondement grave qui suit la vitesse, un choc sourd (WebAudio, coupé si indisponible) ---------- */
  function sonVer() {
    let ac = null, gain = null, filtre = null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ac = new AC(); const n = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = n.getChannelData(0); let b = 0;
      for (let i = 0; i < d.length; i++) { b = b * .97 + (Math.random() * 2 - 1) * .03; d[i] = b * 6; }   // bruit brun : du sable qui roule
      const src = ac.createBufferSource(); src.buffer = n; src.loop = true;
      filtre = ac.createBiquadFilter(); filtre.type = "lowpass"; filtre.frequency.value = 220;
      gain = ac.createGain(); gain.gain.value = 0; src.connect(filtre); filtre.connect(gain); gain.connect(ac.destination); src.start();
    } catch (e) { return null; }
    return {
      vitesse(v, sous) { try { gain.gain.setTargetAtTime(clamp(v / 90, 0, 1) * (sous ? .16 : .3), ac.currentTime, .15); filtre.frequency.setTargetAtTime(sous ? 120 : 160 + v * 3, ac.currentTime, .2); } catch (e) { } },
      choc() { try { const o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.setValueAtTime(90, ac.currentTime); o.frequency.exponentialRampToValueAtTime(35, ac.currentTime + .35);
        g.gain.setValueAtTime(.5, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .4); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + .45); } catch (e) { } },
      epice() { try { const o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(660, ac.currentTime); o.frequency.exponentialRampToValueAtTime(1320, ac.currentTime + .12);
        g.gain.setValueAtTime(.08, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .2); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + .22); } catch (e) { } },
      fin() { try { ac.close(); } catch (e) { } }
    };
  }

  /* ---------- le jeu ---------- */
  let JEU = null;
  function ouvrirVer() {
    if (JEU) return;
    styleVer(); window.__BARON_AVANT = degats(+lire(CLE_RECORD) || 0);
    const o = document.createElement("div"); o.className = "ver-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Chevaucher le ver");
    o.innerHTML = '<canvas class="ver-cv" aria-hidden="true"></canvas>' +
      '<div class="ver-hud"><b class="ver-chr">0,0 s</b><span class="ver-rec"></span><button type="button" class="ver-x" aria-label="Fermer">✕</button></div>' +
      '<div class="ver-prog" aria-hidden="true"><i></i></div>' +
      '<div class="ver-bas"><span class="ver-ep" aria-label="Épice ramassée">✨ 0</span><button type="button" class="ver-plonge" aria-label="Plonger sous le sable">⤓<small>Plonger</small></button></div>' +
      '<div class="ver-msg" aria-live="polite"></div>';
    document.body.appendChild(o);
    const cv = o.querySelector("canvas"), g = cv.getContext("2d"), P = parcours(), S = window.VER_SON_OFF ? null : sonVer();
    const J = JEU = { o, cv, g, P, S, s: 0, x: 0, xc: 0, vx: 0, v: 0, t: 0, chrono: 0, penal: 0, etat: "depart", t0: performance.now(), dernier: 0, plonge: 0, recharge: 0, boost: 0,
      ep: 0, secousse: 0, emerge: 0, part: [], hist: [], cible: 0, raf: 0, fini: false, W: 1, H: 1, dpr: 1, ips: [], msgT: 0 };
    const taille = () => { const r = o.getBoundingClientRect(); J.dpr = Math.min(2, window.devicePixelRatio || 1); J.W = r.width; J.H = r.height; cv.width = Math.round(J.W * J.dpr); cv.height = Math.round(J.H * J.dpr); };
    taille(); J.taille = taille; addEventListener("resize", taille);
    const rec = +lire(CLE_RECORD); o.querySelector(".ver-rec").textContent = rec > 0 ? "🏁 Record " + fmt(rec) : "Premier essai";
    // diriger : glisser le doigt (n'importe où, sauf les boutons) ; flèches au clavier
    let tir = null;
    o.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; tir = { x: e.clientX, c: J.cible }; try { o.setPointerCapture(e.pointerId); } catch (er) { } });
    o.addEventListener("pointermove", e => { if (!tir) return; J.cible = clamp(tir.c + (e.clientX - tir.x) / J.W * 150, -X_MAX, X_MAX); });
    const lache = () => { tir = null; }; o.addEventListener("pointerup", lache); o.addEventListener("pointercancel", lache);
    J.clavier = e => { if (e.key === "ArrowLeft") J.cible = clamp(J.cible - 9, -X_MAX, X_MAX); else if (e.key === "ArrowRight") J.cible = clamp(J.cible + 9, -X_MAX, X_MAX); else if (e.key === " " || e.key === "ArrowDown") { e.preventDefault(); plonger(); } else if (e.key === "Escape") fermerVer(); };
    document.addEventListener("keydown", J.clavier);
    const plonger = () => { if (J.etat !== "course" || J.plonge > 0 || J.recharge > 0) return; J.plonge = PLONGEE; J.secousse = Math.max(J.secousse, .35); emettre(28, 1.4); };
    J.plonger = plonger;
    o.querySelector(".ver-plonge").addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); plonger(); });
    o.querySelector(".ver-x").addEventListener("click", () => fermerVer());
    message('Le ver se réveille…<small class="ver-aide">👆 Glisse le doigt pour diriger<br>⤓ Plonger = passer sous un rocher · ✨ Épice = élan</small>', 1.75);
    J.raf = requestAnimationFrame(boucle);
  }
  function fermerVer() { const J = JEU; if (!J) return; cancelAnimationFrame(J.raf); removeEventListener("resize", J.taille); document.removeEventListener("keydown", J.clavier); if (J.S) J.S.fin(); J.o.remove(); JEU = null; poserEntreeVer(); }
  function message(txt, duree, gros) { const J = JEU; if (!J) return; const m = J.o.querySelector(".ver-msg"); m.className = "ver-msg on" + (gros ? " gros" : ""); m.innerHTML = txt; J.msgT = duree || 1.4; }
  /** gerbe de sable autour de la tête du ver (n grains, force) */
  function emettre(n, f) { const J = JEU; if (!J) return; for (let i = 0; i < n && J.part.length < 260; i++) { const cote = Math.random() < .5 ? -1 : 1;
    J.part.push({ x: J.x + cote * (3 + Math.random() * 3), y: .5, z: J.s + 2 + Math.random() * 6, vx: cote * (6 + Math.random() * 10) * f, vy: (7 + Math.random() * 12) * f, vz: (Math.random() - .3) * 8, t: 0, d: .9 + Math.random() * .8, r: .25 + Math.random() * .45 }); } }

  function boucle(now) {
    const J = JEU; if (!J) return;
    const dt = Math.min(.05, J.dernier ? (now - J.dernier) / 1000 : .016); J.dernier = now; J.t += dt;
    J.ips.push(dt); if (J.ips.length > 90) J.ips.shift();
    maj(dt); dessiner();
    J.raf = requestAnimationFrame(boucle);
  }
  function maj(dt) {
    const J = JEU;
    if (J.msgT > 0 && (J.msgT -= dt) <= 0) J.o.querySelector(".ver-msg").classList.remove("on");
    if (J.etat === "depart") {   // le ver jaillit du sable, puis 3 · 2 · 1
      const e = J.t; J.emerge = clamp(e / 1.6, 0, 1); J.secousse = Math.max(J.secousse, e < 1.6 ? .55 : 0);
      if (e < 1.6 && Math.random() < .7) emettre(6, 1.6);
      const c = e < 1.8 ? "" : e < 2.5 ? "3" : e < 3.2 ? "2" : e < 3.9 ? "1" : "";
      if (c && J._c !== c) { J._c = c; message(c, .6, true); }
      if (e >= 3.9) { J.etat = "course"; message("Chevauche !", 1, true); J.v = V_BASE * .6; }
    } else if (J.etat === "course") {
      J.chrono += dt;
      J.plonge = Math.max(0, J.plonge - dt); if (J.plonge === 0 && J._sous) { J._sous = false; J.recharge = RECHARGE; emettre(30, 1.5); J.secousse = .3; }
      if (J.plonge > 0) J._sous = true;
      J.recharge = Math.max(0, J.recharge - dt); J.boost = Math.max(0, J.boost - dt);
      const vCible = V_BASE * (J.boost > 0 ? V_BOOST : 1) * (J.plonge > 0 ? .82 : 1);
      J.v = lerp(J.v, vCible, 1 - Math.exp(-dt * 1.6));
      J.s += J.v * dt;
      // diriger : le ver suit le doigt avec de l'inertie (il ondule, il ne se téléporte pas)
      const ax = (J.cible - J.x) * 3.2 - J.vx * 2.4; J.vx += ax * dt; J.x = clamp(J.x + J.vx * dt, -X_MAX, X_MAX);
      if (Math.random() < .35) emettre(2, .8);
      // rochers : un choc coûte du temps, sauf sous le sable
      for (const r of J.P.rocs) { if (r.touche || r.z < J.s - 2 || r.z > J.s + 4) continue;
        if (Math.abs(r.x - J.x) < r.R + 3.4) { if (J.plonge > 0) { r.touche = "sous"; continue; } r.touche = true; J.v = V_CHOC; J.penal += PENALITE; J.chrono += PENALITE; J.secousse = 1; emettre(40, 1.8);
          message("💥 +" + String(PENALITE).replace(".", ",") + " s" + (J._chocs ? "" : '<small class="ver-aide">⤓ Plonge pour passer dessous</small>'), 1.2); J._chocs = (J._chocs || 0) + 1; if (J.S) J.S.choc(); try { if (window.SONS && SONS.vibrer) SONS.vibrer([60, 40, 60]); } catch (e) { } } }
      // épice : élan
      for (const p of J.P.epice) { if (p.pris || J.plonge > 0 || Math.abs(p.z - J.s - 1) > 3) continue; if (Math.abs(p.x - J.x) < 5) { p.pris = true; J.ep++; if (J.boost <= 0) message("✨ Élan !", .7); J.boost = BOOST_T; if (J.S) J.S.epice(); } }
      if (J.s >= LONGUEUR) finir();
    } else if (J.etat === "fin") { J.v = lerp(J.v, 8, 1 - Math.exp(-dt * 1.2)); J.s += J.v * dt; }
    J.hist.unshift([J.s, J.x]); if (J.hist.length > 160) J.hist.pop();
    J.xc = lerp(J.xc, J.x, 1 - Math.exp(-dt * 5));
    J.secousse = Math.max(0, J.secousse - dt * 1.6);
    for (const q of J.part) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vy -= 22 * dt; if (q.y < 0) { q.y = 0; q.vy = 0; q.vx *= .8; } }
    J.part = J.part.filter(q => q.t < q.d);
    if (J.S) J.S.vitesse(J.etat === "course" ? J.v : J.etat === "depart" ? 40 * J.emerge : 10, J.plonge > 0);
    // tête haute
    J.o.querySelector(".ver-chr").textContent = fmt(J.chrono);
    J.o.querySelector(".ver-ep").textContent = "✨ " + J.ep;
    J.o.querySelector(".ver-prog i").style.width = clamp(J.s / LONGUEUR * 100, 0, 100).toFixed(1) + "%";
    const b = J.o.querySelector(".ver-plonge"); b.classList.toggle("sous", J.plonge > 0); b.classList.toggle("attente", J.recharge > 0 || J.etat !== "course");
  }
  function finir() {
    const J = JEU; J.etat = "fin"; J.fini = true; if (J.S) J.S.vitesse(0); J.o.querySelector(".ver-bas").style.visibility = "hidden";
    const ancien = +lire(CLE_RECORD), record = !(ancien > 0) || J.chrono < ancien; if (record) ecrire(CLE_RECORD, String(J.chrono));
    const apres = typeof window.VER_APRES === "function" ? window.VER_APRES(J.chrono) : "";
    const m = J.o.querySelector(".ver-msg"); m.className = "ver-msg on fin";
    m.innerHTML = '<span class="ver-k">🏜️ Arrivée au sietch</span><b class="ver-t">' + fmt(J.chrono) + "</b>" +
      "<span>" + (record ? (ancien > 0 ? "🏆 Nouveau record ! (avant : " + fmt(ancien) + ")" : "🏁 Ton premier temps") : "Record : " + fmt(ancien)) + "</span>" +
      "<small>✨ " + J.ep + " épice" + (J.ep > 1 ? "s" : "") + " · " + (J.penal ? "💥 " + Math.round(J.penal / PENALITE) + " rocher" + (J.penal / PENALITE > 1 ? "s" : "") + " (+" + String(J.penal).replace(".", ",") + " s)" : "aucun rocher touché") + "</small>" + (apres || "") +
      '<span class="ver-bts"><button type="button" class="ver-rejouer">↻ Rejouer</button><button type="button" class="ver-fermer">Fermer</button></span>';
    J.msgT = 0;
    m.querySelector(".ver-rejouer").addEventListener("click", () => { fermerVer(); ouvrirVer(); });
    m.querySelector(".ver-fermer").addEventListener("click", () => fermerVer());
  }

  /* ---------- le dessin ---------- */
  function dessiner() {
    const J = JEU, g = J.g, W = J.W, H = J.H, d = J.dpr;
    g.setTransform(d, 0, 0, d, 0, 0);
    const sx = (Math.random() - .5) * J.secousse * 9, sy = (Math.random() - .5) * J.secousse * 7; g.save(); g.translate(sx, sy);
    const HOR = H * .36, F = W * FOCALE * 1.05, sous = J.plonge > 0 ? 1 : 0;
    const camX = J.xc, camZ = J.s - CAM_D, camH = CAM_H - sous * 3.2 + (J.etat === "depart" ? (1 - J.emerge) * -2 : 0), roul = clamp(J.vx * .006, -.12, .12);
    const proj = (x, y, z) => { const dz = z - camZ; if (dz < .5) return null; const s = F / dz; return [W / 2 + (x - camX) * s, HOR + (camH - y) * s, s]; };
    g.save(); g.translate(W / 2, HOR); g.rotate(-roul); g.translate(-W / 2, -HOR);
    // ciel du couchant, deux lunes, le soleil bas
    const ciel = g.createLinearGradient(0, -H * .2, 0, HOR); ciel.addColorStop(0, "#22183F"); ciel.addColorStop(.55, "#7A3F63"); ciel.addColorStop(1, "#F39A55");
    g.fillStyle = ciel; g.fillRect(-W * .3, -H * .3, W * 1.6, HOR + H * .3);
    const sol0 = W * .22 - camX * .4, soleil = g.createRadialGradient(sol0, HOR - 8, 2, sol0, HOR - 8, W * .5); soleil.addColorStop(0, "rgba(255,226,160,.95)"); soleil.addColorStop(.12, "rgba(255,170,90,.55)"); soleil.addColorStop(1, "rgba(255,120,60,0)");
    g.fillStyle = soleil; g.fillRect(-W * .3, -H * .3, W * 1.6, HOR + H * .3);
    g.fillStyle = "#FFE3A8"; g.beginPath(); g.arc(sol0, HOR - 6, 10, Math.PI, Math.PI * 2); g.fill();   // le disque du soleil, posé sur l'horizon
    [[.74, .1, 15, .9], [.86, .17, 8, .7]].forEach(([u, v, r, a]) => { const lx = W * u - camX * .25, ly = H * v; g.fillStyle = "rgba(240,228,215," + a + ")"; g.beginPath(); g.arc(lx, ly, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(160,130,170,.35)"; g.beginPath(); g.arc(lx + r * .3, ly - r * .2, r * .8, 0, Math.PI * 2); g.fill(); });
    // dunes lointaines en couches (parallaxe)
    [[.18, "#B86A55", .12, 30], [.35, "#C97A52", .2, 22], [.6, "#D88A56", .32, 14]].forEach(([prof, col, par, amp], k) => {
      g.fillStyle = col; g.beginPath(); g.moveTo(-W * .3, HOR + 2);
      for (let x = -W * .3; x <= W * 1.3; x += 8) { const u = x + camX * par * 4 + J.s * par * .02; const y = HOR - amp * (.55 + .45 * Math.sin(u / (90 + k * 40) + k) * Math.sin(u / (37 + k * 11))) * (1 - prof * .3); g.lineTo(x, y); }
      g.lineTo(W * 1.3, HOR + 2); g.closePath(); g.fill(); });
    // le sable : dégradé, rides du vent qui défilent
    const sab = g.createLinearGradient(0, HOR, 0, H); sab.addColorStop(0, "#E6A266"); sab.addColorStop(.35, "#D9864F"); sab.addColorStop(1, "#B85F37");
    g.fillStyle = sab; g.fillRect(-W * .3, HOR, W * 1.6, H - HOR + H * .2);
    const ride0 = Math.floor(J.s / 6) * 6;
    for (let z = ride0 + 4 * 6; z < J.s + 420; z += 6) { const a = proj(-90, 0, z), b = proj(90, 0, z); if (!a || !b) continue; const al = clamp(1 - (z - J.s) / 420, 0, 1) * .22;
      g.strokeStyle = "rgba(255,226,170," + al + ")"; g.lineWidth = Math.max(.5, a[2] * .35); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2, a[1] - a[2] * 1.2 * Math.sin(z * .07), b[0], b[1]); g.stroke(); }
    // brume chaude sur l'horizon
    const br = g.createLinearGradient(0, HOR - 30, 0, HOR + 60); br.addColorStop(0, "rgba(250,170,110,0)"); br.addColorStop(.45, "rgba(250,175,115,.55)"); br.addColorStop(1, "rgba(250,175,115,0)");
    g.fillStyle = br; g.fillRect(-W * .3, HOR - 30, W * 1.6, 90);
    // objets, du plus loin au plus près : rochers, épice, la porte du sietch, puis le ver
    const objs = [];
    for (const r of J.P.rocs) if (r.z > camZ + 2 && r.z < J.s + 520) objs.push([r.z, () => roc(r)]);
    for (const p of J.P.epice) if (!p.pris && p.z > camZ + 2 && p.z < J.s + 360) objs.push([p.z, () => epice(p)]);
    if (LONGUEUR + 30 < J.s + 900) objs.push([LONGUEUR + 30, porte]);
    objs.sort((a, b) => b[0] - a[0]).forEach(o => o[1]());
    ver();
    // grains de sable
    for (const q of J.part) { const p = proj(q.x, q.y, q.z); if (!p) continue; const al = 1 - q.t / q.d; g.fillStyle = "rgba(240,190,130," + (al * .85).toFixed(2) + ")"; const rr = clamp(q.r * p[2] * .5, .7, 3.2); g.beginPath(); g.arc(p[0], p[1], rr, 0, Math.PI * 2); g.fill(); }
    g.restore();
    // sous le sable : voile ocre
    if (sous) { const k = Math.min(1, J.plonge / PLONGEE * 3, (PLONGEE - J.plonge) * 6 + .2); g.fillStyle = "rgba(150,80,40," + (.42 * k).toFixed(2) + ")"; g.fillRect(-20, -20, W + 40, H + 40); }
    // élan d'épice : bords dorés
    if (J.boost > 0) { const k = Math.min(1, J.boost / .6) * .5; const v = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); v.addColorStop(0, "rgba(255,200,80,0)"); v.addColorStop(1, "rgba(255,190,70," + k.toFixed(2) + ")"); g.fillStyle = v; g.fillRect(-20, -20, W + 40, H + 40); }
    { const vg = g.createRadialGradient(W / 2, H * .55, H * .35, W / 2, H * .55, H * .8); vg.addColorStop(0, "rgba(30,12,20,0)"); vg.addColorStop(1, "rgba(30,12,20,.35)"); g.fillStyle = vg; g.fillRect(-20, -20, W + 40, H + 40); }   // cadre sombre (cinéma)
    g.restore();

    function roc(r) { const p = proj(r.x, 0, r.z); if (!p) return; const s = p[2], w = r.R * s, h = r.h * s; if (p[0] < -w * 2 || p[0] > W + w * 2) return;
      const al = clamp(1 - (r.z - J.s) / 520, .25, 1);
      g.globalAlpha = al; g.fillStyle = "rgba(90,40,30,.28)"; g.beginPath(); g.ellipse(p[0] + w * .5, p[1], w * 1.25, w * .28, 0, 0, Math.PI * 2); g.fill();   // ombre au sol, vers l'est
      g.fillStyle = r.touche === true ? "#7A3426" : "#8E4A33"; g.beginPath(); g.moveTo(p[0] - w, p[1]); g.lineTo(p[0] - w * .7, p[1] - h * .7); g.lineTo(p[0] - w * .2 + r.f * w * .3, p[1] - h); g.lineTo(p[0] + w * .5, p[1] - h * .82); g.lineTo(p[0] + w, p[1]); g.closePath(); g.fill();
      g.fillStyle = "#C47A4A"; g.beginPath(); g.moveTo(p[0] - w * .7, p[1] - h * .7); g.lineTo(p[0] - w * .2 + r.f * w * .3, p[1] - h); g.lineTo(p[0] - w * .1, p[1] - h * .35); g.lineTo(p[0] - w * .9, p[1] - h * .1); g.closePath(); g.fill();   // la face au soleil couchant
      g.globalAlpha = 1; }
    function epice(q) { const p = proj(q.x, .8, q.z); if (!p) return; const s = p[2], rr = Math.max(1.5, 1.3 * s), pul = .7 + .3 * Math.sin(J.t * 6 + q.z);
      const lu = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], rr * 3); lu.addColorStop(0, "rgba(255,240,170," + pul + ")"); lu.addColorStop(.35, "rgba(255,170,60," + (pul * .6).toFixed(2) + ")"); lu.addColorStop(1, "rgba(255,120,30,0)");
      g.fillStyle = lu; g.beginPath(); g.arc(p[0], p[1], rr * 3, 0, Math.PI * 2); g.fill(); }
    function porte() { const z = LONGUEUR + 30, p1 = proj(-34, 0, z), p2 = proj(34, 0, z); if (!p1 || !p2) return; const s = p1[2], h = 46 * s, e = 12 * s;
      g.fillStyle = "#6E3A2C"; g.fillRect(p1[0] - e, p1[1] - h, e * 1.6, h); g.fillRect(p2[0] - e * .6, p2[1] - h, e * 1.6, h);
      g.beginPath(); g.moveTo(p1[0] - e, p1[1] - h); g.quadraticCurveTo((p1[0] + p2[0]) / 2, p1[1] - h * 1.45, p2[0] + e, p2[1] - h); g.lineTo(p2[0] + e, p2[1] - h * .8); g.quadraticCurveTo((p1[0] + p2[0]) / 2, p1[1] - h * 1.2, p1[0] - e, p1[1] - h * .8); g.closePath(); g.fill();
      g.fillStyle = "rgba(255,190,90,.8)"; for (let k = 0; k < 4; k++) { const y = p1[1] - h * (.3 + k * .15); g.fillRect(p1[0] - e * .2, y, e * .25, e * .3); g.fillRect(p2[0] + e * .1, y, e * .25, e * .3); }   // les fenêtres du sietch
      if (J.s > LONGUEUR - 400) { g.fillStyle = "rgba(255,230,160,.85)"; g.font = "700 " + Math.max(10, 7 * s) + "px system-ui, sans-serif"; g.textAlign = "center"; g.fillText("SIETCH", (p1[0] + p2[0]) / 2, p1[1] - h * 1.5); } }
    /** le ver : des anneaux du plus loin (la tête) au plus près (sous la caméra), qui ondulent selon le chemin suivi ; le cavalier debout dessus */
    function ver() {
      const em = J.etat === "depart" ? J.emerge : 1, plg = sous ? 1 : 0, R0 = 4.3, lev = (1 - em) * -7 - plg * 4.6;
      const xAt = z => { const h = J.hist; if (!h.length) return J.x; for (let i = 0; i < h.length - 1; i++) if (h[i][0] >= z && h[i + 1][0] <= z) { const t = (h[i][0] - z) / Math.max(.001, h[i][0] - h[i + 1][0]); return lerp(h[i][1], h[i + 1][1], t); } return h[h.length - 1][1]; };
      const tete = J.s + 4, seg = [];
      for (let z = tete; z > camZ + 8; z -= 1.15) { const k = (tete - z) / (tete - camZ), y = R0 * .55 + lev + Math.sin(J.t * 3 - z * .18) * .25; seg.push([z, xAt(z), y, k]); }
      // sillon dans le sable derrière la tête
      seg.forEach(([z, x], i) => { if (i % 2) return; const p = proj(x, 0, z); if (!p) return; g.fillStyle = "rgba(110,50,30,.16)"; g.beginPath(); g.ellipse(p[0], p[1] + 1, R0 * 1.45 * p[2], R0 * .3 * p[2], 0, 0, Math.PI * 2); g.fill(); });
      seg.forEach(([z, x, y, k], i) => { const p = proj(x, y, z); if (!p) return; const s = p[2], rx = R0 * s, ry = R0 * .9 * s;
        if (y + R0 * .9 < -.2) return;   // sous le sable
        const bande = Math.floor((J.s - z) / 1.15 + 1e5) % 3 === 0;
        const c1 = bande ? "#6E3E2E" : "#8B5539", c2 = bande ? "#9A6A4E" : "#B47A55";
        const gr = g.createLinearGradient(p[0], p[1] - ry, p[0], p[1] + ry); gr.addColorStop(0, c2); gr.addColorStop(.55, c1); gr.addColorStop(1, "#4A2A22");
        g.fillStyle = gr; g.beginPath(); g.ellipse(p[0], p[1], rx, ry, 0, Math.PI, Math.PI * 2); g.lineTo(p[0] + rx, p[1] + ry * .15); g.ellipse(p[0], p[1] + ry * .15, rx, ry * .35, 0, 0, Math.PI); g.closePath(); g.fill();
        g.strokeStyle = "rgba(255,205,140,.5)"; g.lineWidth = Math.max(1, s * .25); g.beginPath(); g.ellipse(p[0], p[1], rx * .97, ry * .97, 0, Math.PI * 1.08, Math.PI * 1.45); g.stroke();   // liseré de soleil (côté couchant)
        if (bande) { g.strokeStyle = "rgba(40,20,15,.35)"; g.lineWidth = Math.max(.6, s * .18); g.beginPath(); g.ellipse(p[0], p[1], rx * .98, ry * .98, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
        if (i === 0) { // gerbes de sable de part et d'autre de la tête (tracés fixes, plus hautes pendant l'élan)
          const hg = ry * (1.4 + .25 * Math.sin(J.t * 8)) * (J.boost > 0 ? 1.5 : 1);
          g.strokeStyle = "rgba(240,190,130,.35)"; g.lineWidth = Math.max(1, s * .5);
          [-1, 1].forEach(sd => { for (let k = 0; k < 3; k++) { const x0 = p[0] + sd * rx * (.95 + k * .05), x1 = p[0] + sd * rx * (1.9 + k * .3); g.beginPath(); g.moveTo(x0, p[1] + ry * .1); g.quadraticCurveTo((x0 + x1) / 2, p[1] - hg * (1 - k * .2), x1, p[1] + ry * .25); g.stroke(); } }); }
        if (i === 0) { // le front de la tête : une collerette de plaques
          g.strokeStyle = "rgba(60,30,22,.55)"; g.lineWidth = Math.max(1, s * .35); g.beginPath(); g.ellipse(p[0], p[1], rx * 1.02, ry * 1.02, 0, Math.PI * 1.02, Math.PI * 1.98); g.stroke();
          g.strokeStyle = "rgba(255,210,160,.35)"; g.lineWidth = Math.max(.6, s * .12); g.beginPath(); g.ellipse(p[0], p[1] - s * .2, rx * .9, ry * .85, 0, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } });
      // le cavalier, debout sur le dos du ver, un peu derrière la tête : manteau, écharpe au vent, les crochets plantés dans les anneaux
      if (!sous && em > .6) { const zc = J.s - 1.5, xc = xAt(zc), yc = R0 * 1.42 + lev, p = proj(xc, yc, zc); if (p) { const s = p[2], h = 1.9 * s, w = .55 * s, pe = Math.sin(J.t * 9) * .12 * s;
        const pc = proj(xc - 1.4, yc - .6, zc + 2.4), pd = proj(xc + 1.4, yc - .6, zc + 2.4);
        g.strokeStyle = "#2A1A16"; g.lineWidth = Math.max(1, s * .08); if (pc && pd) { g.beginPath(); g.moveTo(p[0] - w * .6, p[1] - h * .62); g.lineTo(pc[0], pc[1]); g.moveTo(p[0] + w * .6, p[1] - h * .62); g.lineTo(pd[0], pd[1]); g.stroke(); }   // les crochets
        g.fillStyle = "#3B2B33"; g.beginPath(); g.moveTo(p[0] - w, p[1]); g.lineTo(p[0] - w * .8 + pe, p[1] - h * .7); g.lineTo(p[0], p[1] - h * .82); g.lineTo(p[0] + w * .8 + pe, p[1] - h * .7); g.lineTo(p[0] + w * 1.2 + pe * 2, p[1]); g.closePath(); g.fill();   // le manteau
        g.fillStyle = "#2A1F26"; g.beginPath(); g.arc(p[0], p[1] - h * .9, w * .55, 0, Math.PI * 2); g.fill();   // la tête encapuchonnée
        g.strokeStyle = "#D9B36A"; g.lineWidth = Math.max(1, s * .14); g.beginPath(); g.moveTo(p[0], p[1] - h * .8); g.quadraticCurveTo(p[0] - w * 1.6, p[1] - h * (.85 + Math.sin(J.t * 7) * .05), p[0] - w * 2.8, p[1] - h * (.72 + Math.sin(J.t * 6 + 1) * .08)); g.stroke(); } }   // l'écharpe qui claque au vent
    }
  }

  function styleVer() {
    if (document.getElementById("ver-style")) return;
    const s = document.createElement("style"); s.id = "ver-style";
    s.textContent = ".ver-ov{position:fixed;inset:0;z-index:9000;background:#1A1224;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}" +
      ".ver-cv{position:absolute;inset:0;width:100%;height:100%;display:block}" +
      ".ver-hud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 10px);left:12px;right:12px;display:flex;align-items:center;gap:10px;color:#FFF3E0;text-shadow:0 1px 3px rgba(0,0,0,.6);pointer-events:none}" +
      ".ver-chr{font:800 26px/1 system-ui,sans-serif;font-variant-numeric:tabular-nums}.ver-rec{font:600 13px system-ui,sans-serif;opacity:.85;flex:1}" +
      ".ver-x{pointer-events:auto;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(20,12,20,.45);color:#fff;font-size:16px}" +
      ".ver-prog{position:absolute;top:calc(env(safe-area-inset-top,0px) + 58px);left:12px;right:12px;height:4px;border-radius:4px;background:rgba(255,255,255,.18);pointer-events:none}.ver-prog i{display:block;height:100%;width:0;border-radius:4px;background:linear-gradient(90deg,#FFB45A,#FFE6A6)}" +
      ".ver-bas{position:absolute;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);display:flex;align-items:flex-end;justify-content:space-between;pointer-events:none}" +
      ".ver-ep{font:700 16px system-ui,sans-serif;color:#FFE6A6;text-shadow:0 1px 3px rgba(0,0,0,.6)}" +
      ".ver-plonge{pointer-events:auto;width:84px;height:84px;border-radius:50%;border:2px solid rgba(255,230,170,.8);background:rgba(60,30,20,.55);color:#FFE6A6;font:800 26px/1 system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;backdrop-filter:blur(3px)}" +
      ".ver-plonge small{font:700 11px system-ui,sans-serif;letter-spacing:.04em}.ver-plonge.sous{background:rgba(255,180,90,.55);color:#2A1408}.ver-plonge.attente{opacity:.45}" +
      ".ver-msg{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%) scale(.9);opacity:0;transition:opacity .25s,transform .25s;color:#FFF3E0;font:800 22px/1.2 system-ui,sans-serif;text-align:center;text-shadow:0 2px 8px rgba(0,0,0,.6);pointer-events:none;width:min(88vw,420px)}" +
      ".ver-msg.on{opacity:1;transform:translate(-50%,-50%) scale(1)}.ver-msg.gros{font-size:64px}" +
      ".ver-msg.fin{pointer-events:auto;display:flex;flex-direction:column;gap:8px;align-items:center;background:rgba(30,16,22,.82);border:1px solid rgba(255,210,150,.35);border-radius:18px;padding:18px 16px;font-size:15px;font-weight:600;backdrop-filter:blur(6px)}" +
      ".ver-k{font:700 12px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#FFC67E}.ver-t{font:800 46px/1 system-ui,sans-serif;font-variant-numeric:tabular-nums}.ver-msg.fin small{opacity:.8;font-weight:500}" +
      ".ver-bts{display:flex;gap:10px;margin-top:6px}.ver-bts button{min-width:110px;padding:11px 14px;border-radius:12px;border:1px solid rgba(255,230,170,.5);background:rgba(255,255,255,.08);color:#FFF3E0;font:700 15px system-ui,sans-serif}.ver-bts .ver-rejouer{background:#E8893E;border-color:#E8893E;color:#1A0E08}" +
      ".ver-bloc{margin:0 0 12px}.ver-entree{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;padding:11px 14px;border-radius:14px;cursor:pointer;background:linear-gradient(100deg,#3A1F2E,#7A3F2E 60%,#C9733E);color:#FFF1DC;font:700 14px/1.25 system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.18)}" +
      ".ver-aide{display:block;margin-top:8px;font:600 14px/1.45 system-ui,sans-serif}.vb-proto{opacity:.7!important;font-size:11px!important}.vb-proto b{opacity:1;color:#FFC67E}.ver-baron{width:100%;margin-top:4px}.vb{display:flex;gap:10px;align-items:center;text-align:left;width:100%}.vb-img{flex:none;width:54px;height:54px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.4));animation:vb-flotte 3s ease-in-out infinite}.vb-img svg{width:100%;height:100%}" +
      "@keyframes vb-flotte{50%{transform:translateY(-3px)}}@media (prefers-reduced-motion:reduce){.vb-img{animation:none}}" +
      ".vb-c{display:flex;flex-direction:column;gap:4px;flex:1;min-width:0}.vb-c b{font:800 14px system-ui,sans-serif}.vb-c small{font:500 12px system-ui,sans-serif;opacity:.85}.vb-coup{font:700 13px system-ui,sans-serif;font-style:normal;color:#FFC67E}" +
      ".vb-bar{display:block;height:9px;border-radius:9px;background:rgba(0,0,0,.35);overflow:hidden;border:1px solid rgba(255,255,255,.15)}.vb-bar i{display:block;height:100%;background:linear-gradient(90deg,#8B1A1A,#E0402F);border-radius:9px;transition:width .8s}" +
      ".vb-entree{all:unset;box-sizing:border-box;display:block;width:100%;margin-top:8px;padding:10px 12px;border-radius:14px;cursor:pointer;background:linear-gradient(100deg,#15131A,#3A1E24);color:#F4E6E0;box-shadow:0 2px 10px rgba(0,0,0,.18)}.vb-entree:focus-visible{outline:2px solid var(--accent,#4C9AFF);outline-offset:2px}" +
      ".vb-ov{display:flex;align-items:center;justify-content:center;background:rgba(10,8,14,.72);padding:16px}.vb-fiche{width:min(100%,400px);background:#1E1820;color:#F4E6E0;border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px}" +
      ".vb-coups{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}.vb-coups li{display:grid;grid-template-columns:1fr auto 56px;gap:8px;font:600 14px system-ui,sans-serif;padding:6px 8px;border-radius:8px;background:rgba(255,255,255,.05)}.vb-coups li.moi{background:rgba(232,137,62,.22)}.vb-coups b{text-align:right;color:#FF8A70}" +
      ".vb-note{margin:0;font:500 12px system-ui,sans-serif;opacity:.7}.vb-f{align-self:center;min-width:120px;padding:10px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;font:700 15px system-ui,sans-serif}" +
      ".ver-entree small{display:block;font-weight:500;opacity:.85;font-size:12px}.ver-entree .ver-ico{font-size:24px}.ver-entree:focus-visible{outline:2px solid var(--accent,#4C9AFF);outline-offset:2px}";
    document.head.appendChild(s);
  }

  /* ---------- 👹 Le BARON HARKONNEN, boss d'équipe de janvier (prototype, 30/11/2026, Théo) ----------
     Une jauge de vie commune à tout le groupe. Chaque pilote le frappe avec son MEILLEUR chrono du mois (rejouer pour s'améliorer, jamais pour
     cumuler) : plus le chrono est bon, plus le coup est fort. Battu avant la fin du mois : l'accessoire de janvier pour tout le monde.
     PROTOTYPE : les coups des autres pilotes sont INVENTÉS (aucun serveur, aucun partage) ; seul ton meilleur temps vient de tes courses. */
  const BARON_PV = 600, FAUX_COUPS = [["Kévin", 77.0], ["Devlin", 80.4], ["Nicolas", 79.1], ["Clément", null]];
  /** le coup d'un chrono : 5 par seconde sous 100 s, de 20 à 200 (une course normale, ~75 s : ~125 ; il faut les 5 pilotes pour 600 PV) */
  const degats = t => t > 0 ? Math.round(clamp((100 - t) * 5, 20, 200)) : 0;
  function etatBaron() {
    const moi = +lire(CLE_RECORD) || 0, coups = FAUX_COUPS.map(([n, t]) => ({ n, t, d: degats(t) })).concat([{ n: "Toi", t: moi || null, d: degats(moi), moi: true }]);
    const total = coups.reduce((a, c) => a + c.d, 0); return { coups, total, pv: Math.max(0, BARON_PV - total), battu: total >= BARON_PV };
  }
  const SVG_BARON = '<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="vb-g" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#5B5560"/><stop offset="1" stop-color="#15131A"/></radialGradient>' +
    '<radialGradient id="vb-s" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#7A6CFF" stop-opacity=".55"/><stop offset="1" stop-color="#7A6CFF" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse cx="60" cy="108" rx="30" ry="9" fill="url(#vb-s)"/>' +
    '<path d="M24 76 Q20 42 60 40 Q100 42 96 76 Q94 100 60 101 Q26 100 24 76Z" fill="url(#vb-g)" stroke="#8B1A1A" stroke-width="2.5"/><path d="M34 62 Q60 54 86 62" stroke="#8B1A1A" stroke-width="3" fill="none"/>' +
    '<circle cx="60" cy="27" r="17" fill="#D9C9BE"/><path d="M50 22 l7 3 M70 22 l-7 3" stroke="#3A2626" stroke-width="2.4" stroke-linecap="round"/><circle cx="54" cy="28" r="2" fill="#C0281C"/><circle cx="66" cy="28" r="2" fill="#C0281C"/>' +
    '<path d="M53 37 Q60 34 67 37" stroke="#5A3030" stroke-width="2" fill="none"/></svg>';
  function htmlBaron(e, coupMoi, voir) {
    const part = clamp(e.pv / BARON_PV, 0, 1);
    return '<div class="vb">' + '<span class="vb-img">' + SVG_BARON + "</span><span class=\"vb-c\"><b>" + (e.battu ? "👹 Le Baron est vaincu !" : "👹 Le Baron Harkonnen") + "</b>" +
      '<span class="vb-bar" role="progressbar" aria-label="Vie du Baron" aria-valuemin="0" aria-valuemax="' + BARON_PV + '" aria-valuenow="' + e.pv + '"><i style="width:' + (part * 100).toFixed(1) + '%"></i></span>' +
      "<small>" + (e.battu ? "Accessoire de janvier pour tout le groupe 🎁" : e.pv + " / " + BARON_PV + " points de vie · ensemble, faites-le tomber avant le 31 janvier") + "</small>" +
      '<small class="vb-proto">Prototype : coups des autres inventés' + (voir ? " · <b>› Voir les coups</b>" : "") + "</small>" + (coupMoi || "") + "</span></div>";
  }
  function htmlCoups(e) { return '<ul class="vb-coups">' + e.coups.slice().sort((a, b) => b.d - a.d).map(c => "<li" + (c.moi ? ' class="moi"' : "") + "><span>" + c.n + "</span><span>" + (c.t ? fmt(c.t) : "pas encore couru") + "</span><b>" + (c.d ? "−" + c.d : "—") + "</b></li>").join("") + "</ul><p class=\"vb-note\">Prototype : les coups des autres pilotes sont inventés. Chacun frappe avec son meilleur chrono du mois.</p>"; }
  window.VER_APRES = function (t) {
    const avant = window.__BARON_AVANT || 0, e = etatBaron(), coup = degats(+lire(CLE_RECORD) || 0);
    const gagne = coup - avant;
    return '<div class="ver-baron">' + htmlBaron(e, '<em class="vb-coup">' + "⚔️ Ton coup : " + coup + " dégâts" + (gagne > 0 && avant > 0 ? " (+" + gagne + ", record battu)" : "") + "<br><small>ton meilleur chrono du mois, pas la somme des courses</small>" + "</em>") + "</div>";
  };
  function ouvrirCoups() { styleVer(); const e = etatBaron(), o = document.createElement("div"); o.className = "ver-ov vb-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Le Baron Harkonnen");
    o.innerHTML = '<div class="vb-fiche">' + htmlBaron(e) + htmlCoups(e) + '<button type="button" class="vb-f">Fermer</button></div>'; document.body.appendChild(o);
    o.addEventListener("click", ev => { if (ev.target === o || ev.target.closest(".vb-f")) o.remove(); }); }

  /* ---------- l'entrée : une carte en haut du Podium, pour l'ADMIN seulement (prototype secret) ---------- */
  function adminVer() { try { return typeof D !== "undefined" && D && D.session && D.session.role === "admin"; } catch (e) { return false; } }
  function poserEntreeVer() {
    try {
      const v = document.querySelector("#v-trophees"); if (!v) return; let el = v.querySelector(":scope > .ver-bloc");
      if (!adminVer()) { if (el) el.remove(); return; }
      styleVer();
      if (!el) { el = document.createElement("div"); el.className = "ver-bloc";
        el.addEventListener("click", ev => { if (ev.target.closest(".ver-entree")) ouvrirVer(); else if (ev.target.closest(".vb-entree")) ouvrirCoups(); }); }
      const h = '<button type="button" class="ver-entree"><span class="ver-ico" aria-hidden="true">🪱</span><span>Chevaucher le ver<small>Prototype de janvier · visible par toi seul (admin)</small></span></button>' +
        '<button type="button" class="vb-entree" aria-label="Le Baron Harkonnen : voir les coups du groupe">' + htmlBaron(etatBaron(), "", true) + "</button>";
      if (el._h !== h) { el.innerHTML = h; el._h = h; }
      const av = v.querySelector(":scope > .av-bloc"); if (av) { if (av.nextSibling !== el) av.after(el); } else if (v.firstChild !== el) v.prepend(el);
    } catch (e) { /* jamais bloquant */ }
  }
  if (typeof window.rendreTrophees === "function") { const f0 = window.rendreTrophees; window.rendreTrophees = function () { const r = f0.apply(this, arguments); poserEntreeVer(); return r; }; }
  window.ouvrirVer = ouvrirVer; window.fermerVer = fermerVer; window.ouvrirCoupsBaron = ouvrirCoups; window.__BARON = etatBaron; window.poserEntreeVer = poserEntreeVer;
  window.__VER = () => JEU;   // tests seulement : l'état de la course
})();
