/* Versus · 🪱 l'épreuve du ver (30/11/2026). Chargé pour l'administrateur, et pour tout le monde le mois où c'est le mini-jeu (js/10-avent.js, chargerJeuVer).
   v21.42 : jouable par tous le mois où le serveur en fait le mini-jeu (V108) + les fantômes des amis (le chemin de leur meilleur tour, dans leur couleur). */
(function () {
  "use strict";
  const LONGUEUR = 4200, V_BASE = 56, V_BOOST = 1.45, V_CHOC = 22, X_MAX = 52;   // mètres, m/s
  const PLONGEE = 1.5, RECHARGE = 2.6, BOOST_T = 2.2, PENALITE = 1.5;           // secondes
  const CAM_H = 9.5, CAM_D = 16, FOCALE = .95;
  /* v21.42 (relectures) : le record de l'appareil vaut pour UN mois (comme le serveur : meilleur chrono du mois), arrondi à 0,1 s comme le serveur */
  const MOIS_K = (() => { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; })();
  const CLE_RECORD = "versus.verMeilleur." + MOIS_K;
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
      pause() { try { ac.suspend(); } catch (e) { } }, reprise() { try { ac.resume(); } catch (e) { } },
      fin() { try { ac.close(); } catch (e) { } }
    };
  }

  /* ---------- le jeu ---------- */
  let JEU = null;
  function ouvrirVer() {
    if (JEU) return;
    if (!window.VER_2D && window.Piste && Piste.outils && (!Piste.supporte || Piste.supporte())) { try { ouvrirVer3D(); return; } catch (e) { if (JEU) { try { fermerVer(); } catch (e2) { } } } }   // la vraie 3D de Dune ; sinon, le dessin
    styleVer(); window.__BARON_AVANT = degats(+lire(CLE_RECORD) || 0);
    const o = document.createElement("div"); o.className = "ver-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Chevaucher le ver");
    o.innerHTML = '<canvas class="ver-cv" aria-hidden="true"></canvas>' +
      '<div class="ver-hud"><b class="ver-chr">0,0 s</b><span class="ver-rec"></span><span class="ver-ecart" aria-live="polite"></span><button type="button" class="ver-x" aria-label="Fermer">✕</button></div>' +
      '<div class="ver-prog" aria-hidden="true"><i></i></div>' +
      '<div class="ver-bas"><span class="ver-ep" aria-label="Épice ramassée">✨ 0</span><button type="button" class="ver-plonge" aria-label="Plonger sous le sable">⤓<small>Plonger</small></button></div>' +
      '<div class="ver-msg" aria-live="polite"></div>';
    document.body.appendChild(o);
    const cv = o.querySelector("canvas"), g = cv.getContext("2d"), P = parcours(), S = window.VER_SON_OFF || lire("versus.son") === "0" ? null : sonVer();
    const J = JEU = { o, cv, g, P, S, s: 0, x: 0, xc: 0, vx: 0, v: 0, t: 0, chrono: 0, penal: 0, etat: "depart", t0: performance.now(), dernier: 0, plonge: 0, recharge: 0, boost: 0,
      ep: 0, secousse: 0, emerge: 0, part: [], hist: [], cible: 0, raf: 0, fini: false, W: 1, H: 1, dpr: 1, ips: [], msgT: 0 };
    const taille = () => { const r = o.getBoundingClientRect(); J.dpr = Math.min(1.5, window.devicePixelRatio || 1); J.W = r.width; J.H = r.height; cv.width = Math.round(J.W * J.dpr); cv.height = Math.round(J.H * J.dpr); };
    taille(); J.taille = taille; addEventListener("resize", taille);
    const rec = +lire(CLE_RECORD); o.querySelector(".ver-rec").textContent = rec > 0 ? "🏁 Record " + fmt(rec) : "Premier essai";
    // diriger : glisser le doigt (n'importe où, sauf les boutons)  (v21.35 : plus de flèches au clavier, équité téléphone / ordinateur)
    let tir = null;
    o.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; tir = { x: e.clientX, c: J.cible }; try { o.setPointerCapture(e.pointerId); } catch (er) { } });
    o.addEventListener("pointermove", e => { if (!tir) return; J.cible = clamp(tir.c + (e.clientX - tir.x) / J.W * 150, -X_MAX, X_MAX); });
    const lache = () => { tir = null; }; o.addEventListener("pointerup", lache); o.addEventListener("pointercancel", lache);
    J.clavier = e => { /* v21.35 : équité, pas de flèches pour diriger */ if (e.key === " " || e.key === "ArrowDown") { e.preventDefault(); plonger(); } else if (e.key === "Escape") fermerVer(); };
    document.addEventListener("keydown", J.clavier);
    try { J.reduit = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { J.reduit = false; }
    J.visib = () => { if (!J.S) return; if (document.visibilityState === "hidden") J.S.pause(); else J.S.reprise(); }; document.addEventListener("visibilitychange", J.visib);
    const plonger = () => { if (J.etat !== "course" || J.plonge > 0 || J.recharge > 0) return; J.plonge = PLONGEE; J.secousse = Math.max(J.secousse, .35); emettre(28, 1.4); };
    J.plonger = plonger;
    o.querySelector(".ver-plonge").addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); plonger(); });
    o.querySelector(".ver-x").addEventListener("click", () => fermerVer());
    message('Le ver se réveille…<small class="ver-aide">👆 Glisse le doigt pour diriger<br>⤓ Plonger = passer sous un rocher · ✨ Épice = élan</small>', 1.75);
    J.raf = requestAnimationFrame(boucle);
  }
  function fermerVer() { const J = JEU; window.__VER_SANS_ENVOI = false; if (!J) return; cancelAnimationFrame(J.raf); if (J.api) { try { J.api.detruire(); } catch (e) { } } removeEventListener("resize", J.taille); if (J.orient) removeEventListener("resize", J.orient); if (J.mode3d) { try { if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); } catch (e) { } try { screen.orientation.unlock(); } catch (e) { } } document.removeEventListener("keydown", J.clavier); document.removeEventListener("visibilitychange", J.visib); if (J.S) J.S.fin(); J.o.remove(); JEU = null; poserEntreeVer(); }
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
    const J = JEU; J.chrono = Math.round(J.chrono * 10) / 10; J.etat = "fin"; J.fini = true; if (J.S) J.S.vitesse(0); J.o.querySelector(".ver-bas").style.visibility = "hidden"; if (J.mode3d) J.o.classList.add("fini");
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

  /* ==================== 🪱 L'ÉPREUVE EN VRAIE 3D (v21.31) : le ver sur le circuit de Dune, à l'aube ====================
     Même lieu que la course du Versus, autre épreuve : pas de F1, toi seul à cheval sur le ver, un couloir de balises Fremen autour du tracé.
     Rochers (esquiver ou plonger), épice et marteleurs (élan), bombardements d'ornithoptères Harkonnen (éviter les cercles rouges),
     boucliers de Sardaukars (plonger), une tempête de sable. Le moteur 3D (piste.js, o.jeu) dessine le décor ; ici : la course, le ver, la caméra. */
  const LARG = 24, R_VER = 3.1, N_SEG = 22, PAS_SEG = 2.15, S0 = 150;   // S0 : le ver part juste après le portique de départ (la caméra ne passe pas dessous)
  /* v21.51 (Théo) · caméra « drone » au-dessus de l'épaule : plus haute, plus en arrière, le regard loin devant (le ver ≈ le tiers bas de l'écran).
     [portrait, paysage] : recul derrière la tête (m), hauteur au-dessus du sable (m), regard devant la tête (m), champ vertical (rad).
     Garde-fous : jamais à moins de CAM_MARGE m de la peau du ver (doux : CAM_MARGE_DOUX, lissé), jamais à moins de CAM_SOL m du sable. */
  const CAM_REC = [30, 28], CAM_HAUT = [15, 13], CAM_AV = [70, 75], CAM_FOV = [1.04, .84], CAM_MARGE = 3, CAM_MARGE_DOUX = 6.5, CAM_SOL = 3.5, CAM_PENTE = .095;
  /* v21.51 (Théo) · TROIS COULOIRS : glisser (ou ←/→, A/D) = un couloir de côté, en ≈ 0,2 s. Les rochers, l'épice, les cercles rouges sont posés sur les couloirs.
     Le chrono récompense l'habileté : l'épice remplit la jauge d'ÉLAN (vitesse), les combos sans choc la remplissent plus vite, un choc la coupe de moitié et ralentit. */
  const COULOIRS = [-14, 0, 14], T_COULOIR = 13;   // positions (m) ; vitesse du glissement (≈ 95 % du chemin en 0,23 s)
  const V_FOND = .85, V_ELAN = .16, ELAN_EPICE = .04, ELAN_COMBO = .1, ELAN_PERTE = .08, RALENTI = 1.5, ALERTE_T = 2.1;   // élan 0..1 ; vitesse = V3 × V_FOND × (1 + V_ELAN × élan)
  function geosVer(O) {
    const H = O.hex, G = () => new O.Geo();
    /** ellipsoïde lisse (allongé en x) : les anneaux du ver */
    const ovo = (g, rx, r, col, em, la, lo) => { la = la || 7; lo = lo || 12; for (let i = 0; i < la; i++) for (let j = 0; j < lo; j++) { const t0 = i / la * Math.PI, t1 = (i + 1) / la * Math.PI, p0 = j / lo * Math.PI * 2, p1 = (j + 1) / lo * Math.PI * 2;
      const P = (t, p) => [Math.cos(t) * rx, Math.sin(t) * Math.cos(p) * r, Math.sin(t) * Math.sin(p) * r], m = P((t0 + t1) / 2, (p0 + p1) / 2);
      if (i === 0) g.tri(P(t0, p0), P(t1, p1), P(t1, p0), col, em, m); else if (i === la - 1) g.tri(P(t0, p0), P(t0, p1), P(t1, p0), col, em, m); else g.quad(P(t0, p0), P(t0, p1), P(t1, p1), P(t1, p0), col, em, m); } };
    const anneau = (c1, c2) => { const g = G(); ovo(g, 1.25, 1, H(c1), 0); const o = g.ov(); for (let j = 0; j < 12; j++) { const a0 = j / 12 * Math.PI * 2, a1 = (j + 1) / 12 * Math.PI * 2, P = (x, a) => [x, Math.cos(a) * 1.02, Math.sin(a) * 1.02]; o.quad(P(-.12, a0), P(-.12, a1), P(.12, a1), P(.12, a0), H(c2), 0, [0, Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2)]); } return g; };
    const tete = (() => { const g = G(); ovo(g, 1.5, 1.08, H("#8B5539"), 0); const P = H("#6E3E2E"), D = H("#F2E6D0"), F = H("#3A1810");   // la gueule : trois pétales ouverts vers l'avant, une couronne de dents, un gouffre
      for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + .5, ca = Math.cos(a), sa = Math.sin(a), b = [1.3, ca * .95, sa * .95], c = [1.3, Math.cos(a + 2.09) * .95, Math.sin(a + 2.09) * .95], tip = [2.6, Math.cos(a + 1.05) * 1.9, Math.sin(a + 1.05) * 1.9]; g.tri(b, c, tip, P, 0, [1, Math.cos(a + 1.05), Math.sin(a + 1.05)]); }
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, r = .78; g.tri([1.45, Math.cos(a) * r, Math.sin(a) * r], [1.45, Math.cos(a + .2) * r, Math.sin(a + .2) * r], [1.15, Math.cos(a + .1) * .45, Math.sin(a + .1) * .45], D, .25, [1, 0, 0]); }
      g.cylindre(1.4, -.6, 0, .55, .02, 10, F, .05); return g; })();
    const cavalier = (() => { const g = G(); g.cylindre(0, 0, 0, .5, 1.6, 7, H("#3B2B33"), 0, .22); g.boule(0, 1.82, 0, .26, H("#2A1F26"), 0, 1, true);
      g.quad([0, 1.55, 0], [-1.6, 1.25, .25], [-1.6, 1.05, .25], [0, 1.4, 0], H("#D9B36A"), .1, [0, 0, 1]); g.quad([0, 1.55, 0], [0, 1.4, 0], [-1.6, 1.05, .25], [-1.6, 1.25, .25], H("#D9B36A"), .1, [0, 0, -1]);   // l'écharpe au vent
      [-1, 1].forEach(sd => g.boite(.9, 1.0, sd * .5, 1.9, .06, .06, H("#241614"), 0, sd * .35)); return g; })();   // les crochets plantés
    const roc = (() => { const g = G(); g.boule(0, .2, 0, 1, H("#8E4A33"), 0, .75, true); g.boule(.6, .1, .5, .55, H("#A0583A"), 0, .7); g.boule(-.5, .05, -.4, .45, H("#7E4430"), 0, .7); return g; })();
    const epice = (() => { const g = G(); g.boule(0, 0, 0, .55, H("#FFB040"), 1, 1, true); g.boule(0, 0, 0, .9, H("#FF8A20"), .55, .25); return g; })();
    const balise = (() => { const g = G(); g.cylindre(0, 0, 0, .22, 7, 5, H("#3A2A22"), 0); g.quad([0, 6.6, 0], [0, 4.4, 0], [1.8, 4.6, .1], [1.8, 6.4, .1], H("#2E6FB0"), .25, [0, 0, 1]); g.quad([0, 6.6, 0], [1.8, 6.4, .1], [1.8, 4.6, .1], [0, 4.4, 0], H("#2E6FB0"), .25, [0, 0, -1]); g.boule(0, 7.2, 0, .35, H("#BFE4FF"), 1, 1); return g; })();
    const marteleur = (() => { const g = G(); g.cylindre(0, 0, 0, .45, 2.6, 7, H("#7A7F8A"), 0, .3); g.cylindre(0, 2.6, 0, .55, .5, 7, H("#4A4A52"), 0); g.cylindre(0, .05, 0, 2.6, .08, 16, H("#FFC060"), .85, 2.4); return g; })();
    const cible = (() => { const g = G(); g.cylindre(0, .06, 0, 1, .05, 18, H("#E0302A"), .9); g.cylindre(0, .1, 0, .55, .05, 14, H("#6A0A0A"), .5); return g; })();
    const orni = (() => { const g = G(), N = H("#2A2226"), Rr = H("#A3161A"); g.boite(0, 0, 0, 7, 1.6, 1.8, N, 0, 0); g.boite(-.5, .2, 0, 3, 1.2, 1.9, Rr, .05, 0); [-1, 1].forEach(sd => { g.boite(.5, .5, sd * 3.6, 2.6, .12, 5.4, N, 0, 0); g.boite(.5, .55, sd * 3.6, .6, .1, 5.4, Rr, 0, 0); }); g.boite(3.8, 0, 0, 1, .9, 1, H("#FFE0A0"), .9, 0); return g; })();
    const bouclier = (() => { const g = G(); g.boite(0, 0, 0, .35, 6.5, 4.3, H("#6FA8FF"), .75, 0); g.boite(-1.6, 0, 0, 1.2, 3.2, 1.1, H("#5A5E68"), 0, 0); g.boule(-1.6, 3.5, 0, .45, H("#3E3F46"), 0); return g; })();
    const bouffee = (() => { const g = G(); g.boule(0, 0, 0, 1, H("#E8C090"), .2, 1); return g; })();
    const portail = (() => { const g = G(), Pi = H("#6E3A2C"); [-1, 1].forEach(sd => g.boite(0, 0, sd * 28, 6, 30, 6, Pi, 0, 0)); g.boite(0, 30, 0, 7, 6, 62, Pi, 0, 0); g.boite(0, 25, 0, 7.2, 2, 50, H("#FFC86A"), .6, 0); return g; })();
    const fantome = (() => { const g = G(); ovo(g, 1.25, 1, H("#9FD8FF"), .75, 6, 10); return g; })();   // le ver fantôme de ton record : bleu pâle, lumineux
    /* v21.51 · l'annonce d'un rocher : deux chevrons rouges lumineux « ^ », dressés sur son couloir et un peu couchés vers l'arrière (lisibles de loin, vus de la caméra) */
    const alerte = (() => { const g = G(), Ro = H("#FF2A1E"), Ro2 = H("#FFD0C0"), av = [-1, 0, 0], ar = [1, 0, 0], P = (y, z) => [-y * .5, y, z];
      for (const [y0, col] of [[0, Ro], [1.9, Ro2]]) for (const sd of [-1, 1]) { const A = P(y0, sd * 3), B = P(y0 + .9, sd * 3), C = P(y0 + 2.6, 0), D = P(y0 + 1.7, 0);
        g.quad(A, B, C, D, col, 1, av); g.quad(D, C, B, A, col, 1, ar); }
      return g; })();
    return [anneau("#B47A55", "#6E3E2E"), anneau("#9A6A4E", "#5A3226"), tete, geoCavalier(O), roc, epice, balise, marteleur, cible, orni, bouclier, bouffee, portail, fantome, alerte];
  }
  const GV = { anneauA: 0, anneauB: 1, tete: 2, cavalier: 3, roc: 4, epice: 5, balise: 6, marteleur: 7, cible: 8, orni: 9, bouclier: 10, bouffee: 11, portail: 12, fantome: 13, alerte: 14 };
  const CLE_FANTOME = "versus.verFantome." + MOIS_K;   // ton meilleur tour, gardé sur l'appareil : [pas, [s, u]…] toutes les 0,2 s, et les temps intermédiaires
  function lireFantome() { try { const f = JSON.parse(lire(CLE_FANTOME) || "null"); return f && Array.isArray(f.p) && f.p.length > 10 ? f : null; } catch (e) { return null; } }
  /** le parcours sur le circuit : obstacles et bonus placés à l'avance (le même à chaque course : le chrono se compare) */
  function parcours3D(L) {
    const r = alea(2027), O = { rocs: [], epice: [], balises: [], marteleurs: [], bombes: [], boucliers: [] };
    for (let s = 70; s < L; s += 70) O.balises.push({ s, u: (Math.floor(s / 70) % 2 ? 1 : -1) * (LARG + 3) });
    const libre = (s, d) => O.bombes.concat(O.boucliers).every(b => Math.abs(b.s - s) > d);
    O.bombes.push({ s: L * .3 }, { s: L * .78 }); O.boucliers.push({ s: L * .45 }, { s: L * .9 });
    O.bombes.forEach(b => { const trou = Math.floor(r() * 3); b.c = COULOIRS.map((u, k) => ({ u, voie: k, actif: k !== trou, touche: false })); });
    // v21.51 · des rangées de rochers sur les couloirs : 1 couloir (70 %) ou 2 (30 %), JAMAIS les 3 (il reste toujours un passage)
    for (let s = 170; s < L - 60; s += 50 + r() * 50) { if (!libre(s, 70)) continue; const ouvert = Math.floor(r() * 3), autres = [0, 1, 2].filter(k => k !== ouvert), voies = r() < .3 ? autres : [autres[Math.floor(r() * 2)]];
      for (const k of voies) O.rocs.push({ s: s + (r() - .5) * 3, u: COULOIRS[k] + (r() - .5) * 2, voie: k, e: 2.6 + r() * 1.8, cap: r() * 6, touche: false }); }
    // des traînées d'épice sur un couloir libre ; une sur trois est « risquée » : plus longue (9 au lieu de 6), juste derrière un rocher du même couloir (il faut s'y glisser au dernier moment)
    const bloque = (k, a, b) => O.rocs.some(o => o.voie === k && o.s > a && o.s < b);
    for (let s = 230; s < L - 90; s += 110 + r() * 80) { if (!libre(s, 60)) continue; const risque = r() < .34, n = risque ? 9 : 6;
      let ok = [0, 1, 2].filter(k => !bloque(k, s - 6, s + n * 6 + 4)); if (risque) { const r2 = ok.filter(k => bloque(k, s - 34, s - 6)); if (r2.length) ok = r2; }
      if (!ok.length) continue; const k = ok[Math.floor(r() * ok.length)];
      for (let q = 0; q < n; q++) O.epice.push({ s: s + q * 6, u: COULOIRS[k], voie: k, pris: false, risque }); }
    for (const f of [.2, .55, .68]) { const k = r() < .5 ? 0 : 2; O.marteleurs.push({ s: L * f, u: COULOIRS[k], voie: k, pris: false }); }
    return O;
  }
  /* ---------- v21.32 · le ver en UN corps lisse (plus d'anneaux empilés) : une peau à plaques, une gueule en trois pétales, des rangées de dents, une gorge qui rougeoie ---------- */
  const R_CORPS = 4.2, LONG_VER = 60, PAS_VER = .75, NRAD = 22, PLAQUE = 1.8;
  const rgb = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const C_VER = { dos: rgb("#3E3128"), flanc: rgb("#857260"), ventre: rgb("#B8A68C"), sillon: rgb("#17110D"), arete: rgb("#E4D6BE"), sable: rgb("#D6A468"),
    peau: rgb("#4A3A2E"), chair: rgb("#C2503A"), chair2: rgb("#FFB070"), gorge: rgb("#5A140C"), feu: rgb("#FFB04A"), dent: rgb("#FFF6E2"), cape: rgb("#8C6A48"), cape2: rgb("#4E3A28") };
  const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  function rayonVer(d) { const f = d / LONG_VER, base = R_CORPS * (1 - .6 * Math.pow(f, 1.35)) * (d < 3.5 ? .86 + .14 * d / 3.5 : 1);
    const ph = (d % PLAQUE) / PLAQUE, g = Math.exp(-Math.pow(Math.min(ph, 1 - ph) / .055, 2)); return { r: base * (1 - .085 * g + .03 * Math.sin(ph * Math.PI)), g, ph }; }
  function Maille(cap) { this.f = new Float32Array(cap); this.n = 0; }
  Maille.prototype.v = function (p, n, c, e) { const i = this.n * 10; if (i + 10 > this.f.length) return; const f = this.f; f[i] = p[0]; f[i + 1] = p[1]; f[i + 2] = p[2]; f[i + 3] = n[0]; f[i + 4] = n[1]; f[i + 5] = n[2]; f[i + 6] = c[0]; f[i + 7] = c[1]; f[i + 8] = c[2]; f[i + 9] = e || 0; this.n++; };
  /** triangle avec une normale par sommet (ombrage lisse) */
  Maille.prototype.t3 = function (A, B, C) { this.v(A.p, A.n, A.c, A.e); this.v(B.p, B.n, B.c, B.e); this.v(C.p, C.n, C.c, C.e); };
  Maille.prototype.q4 = function (A, B, C, D) { this.t3(A, B, C); this.t3(A, C, D); };
  const nrm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /** l'échine : un point tous les PAS_VER mètres le long du chemin suivi par la tête, avec son repère (avant, côté, haut) */
  function echine(J) {
    const h = J.hist, t = J.tete, E = []; if (!t || !h.length) return E; let acc = 0, i = 0; const enf = J._enfonce || 0;
    for (let d = 0; d <= LONG_VER + 1e-6; d += PAS_VER) {
      let x, z, sl, dv;
      if (d === 0) { x = t.x; z = t.z; sl = t.sol; dv = enf; }
      else { while (i < h.length - 1) { const dd = Math.hypot(h[i + 1].x - h[i].x, h[i + 1].z - h[i].z); if (acc + dd >= d) break; acc += dd; i++; }
        if (i < h.length - 1) { const a = h[i], b = h[i + 1], dd = Math.hypot(b.x - a.x, b.z - a.z) || 1, w = clamp((d - acc) / dd, 0, 1); x = lerp(a.x, b.x, w); z = lerp(a.z, b.z, w); sl = lerp(a.sol, b.sol, w); dv = lerp(a.dive, b.dive, w); }
        else { const a = h[h.length - 1], rest = d - acc; x = a.x - t.tx * rest; z = a.z - t.tz * rest; sl = a.sol; dv = a.dive; } }
      const R = rayonVer(d), ond = Math.sin(J.t * 3.2 - d * .2) * .4 * Math.min(1, d / 8), dresse = (J.etat === "depart" ? 1.6 + 3.2 * Math.sin(Math.PI * clamp(J.t / 4.6, 0, 1)) : 1.6) * Math.exp(-d / 7) * (1 - J.plg);
      E.push({ c: [x, sl + R.r * .28 + ond + dresse - dv, z], sl, d, R });
    }
    for (let k = 0; k < E.length; k++) { const a = E[Math.max(0, k - 1)].c, b = E[Math.min(E.length - 1, k + 1)].c, T = nrm([a[0] - b[0], a[1] - b[1], a[2] - b[2]]);
      const S = nrm([-T[2], 0, T[0]]), N = croix(S, T); E[k].T = T; E[k].S = S; E[k].N = N; }
    return E;
  }
  function maillageVer(J) {
    const E = J._E || (J._E = echine(J)); if (E.length < 3) return null;
    const M = J._maille || (J._maille = new Maille(260000)); M.n = 0;
    // les anneaux de peau, écrits directement dans des tableaux réutilisés (aucun objet créé par image : pas de saccade du nettoyeur de mémoire)
    const NV = NRAD + 1, K = E.length, RG = J._rg && J._rg.length >= K * NV * 10 ? J._rg : (J._rg = new Float32Array(K * NV * 10)), SO = J._so && J._so.length >= K * NV ? J._so : (J._so = new Uint8Array(K * NV));
    const Cv = C_VER, cv = [0, 0, 0];
    for (let k = 0; k < K; k++) { const e = E[k], rp = rayonVer(e.d + .06).r, rm = rayonVer(Math.max(0, e.d - .06)).r, pente = (rp - rm) / .12, S = e.S, N = e.N, T = e.T, r = e.R.r, g = e.R.g, ph = e.R.ph;
      const arP = Math.exp(-Math.pow((ph - .13) / .05, 2));
      for (let j = 0; j < NV; j++) { const a = j / NRAD * Math.PI * 2 - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), sy = sa < 0 ? sa * .8 : sa, sn = sa * (sa < 0 ? 1.2 : 1), o = (k * NV + j) * 10;
        const px = e.c[0] + (S[0] * ca + N[0] * sy) * r, py = e.c[1] + (S[1] * ca + N[1] * sy) * r, pz = e.c[2] + (S[2] * ca + N[2] * sy) * r;
        let nx = S[0] * ca + N[0] * sn + T[0] * pente, ny = S[1] * ca + N[1] * sn + T[1] * pente, nz = S[2] * ca + N[2] * sn + T[2] * pente; const ln = Math.hypot(nx, ny, nz) || 1;
        // couleur : ventre clair, flancs, dos sombre, arête blanchie, stries, sillon entre les plaques, sable collé en bas, tête plus foncée
        let w = clamp(sa + .45, 0, 1); for (let q = 0; q < 3; q++) cv[q] = Cv.ventre[q] + (Cv.flanc[q] - Cv.ventre[q]) * w;
        w = Math.pow(Math.max(0, sa), 1.6) * .75; for (let q = 0; q < 3; q++) cv[q] += (Cv.dos[q] - cv[q]) * w;
        w = arP * Math.max(0, sa + .2) * .45; for (let q = 0; q < 3; q++) cv[q] += (Cv.arete[q] - cv[q]) * w;
        const strie = 1 + (j % 3 === 0 ? .06 : 0) + (hash(k * 13.1 + j * 7.7) - .5) * .16 + (hash(Math.floor(k / 3) * 3.3 + Math.floor(j / 2)) - .5) * .1;
        for (let q = 0; q < 3; q++) cv[q] = clamp(cv[q] * strie, 0, 1);
        w = g * .88; for (let q = 0; q < 3; q++) cv[q] += (Cv.sillon[q] - cv[q]) * w;
        const hs = py - e.sl; if (hs < 1.1) { w = clamp(1 - hs / 1.1, 0, 1) * .85; for (let q = 0; q < 3; q++) cv[q] += (Cv.sable[q] - cv[q]) * w; }
        if (e.d < 2.5) { w = (1 - e.d / 2.5) * .5; for (let q = 0; q < 3; q++) cv[q] += (Cv.peau[q] - cv[q]) * w; }
        RG[o] = px; RG[o + 1] = py; RG[o + 2] = pz; RG[o + 3] = nx / ln; RG[o + 4] = ny / ln; RG[o + 5] = nz / ln; RG[o + 6] = cv[0]; RG[o + 7] = cv[1]; RG[o + 8] = cv[2]; RG[o + 9] = 0; SO[k * NV + j] = hs < -.25 ? 1 : 0; } }
    const F = M.f, cp = i => { const d = M.n * 10; if (d + 10 > F.length) return; F.set(RG.subarray(i * 10, i * 10 + 10), d); M.n++; };
    for (let k = 0; k < K - 1; k++) for (let j = 0; j < NRAD; j++) { const a = k * NV + j, b = (k + 1) * NV + j; if (SO[a] && SO[a + 1] && SO[b] && SO[b + 1]) continue; cp(a); cp(b); cp(b + 1); cp(a); cp(b + 1); cp(a + 1); }
    const lit = i => ({ p: [RG[i * 10], RG[i * 10 + 1], RG[i * 10 + 2]], n: [RG[i * 10 + 3], RG[i * 10 + 4], RG[i * 10 + 5]], c: [RG[i * 10 + 6], RG[i * 10 + 7], RG[i * 10 + 8]], e: 0 });
    // la queue se referme
    const der = E[K - 1], bout = { p: add(der.c, der.T, -1.2), n: [-der.T[0], -der.T[1], -der.T[2]], c: C_VER.flanc, e: 0 };
    for (let j = 0; j < NRAD; j++) M.t3(lit((K - 1) * NV + j + 1), lit((K - 1) * NV + j), bout);
    const anneau0 = []; for (let j = 0; j < NV; j++) anneau0.push(lit(j));
    gueule(M, J, E[0], anneau0);
    return M;
  }
  /** la gueule : la lèvre, trois pétales qui s'ouvrent (peau dehors, chair dedans, dents), la gorge qui rougeoie et ses couronnes d'aiguilles */
  function gueule(M, J, e, A) {
    const T = e.T, S = e.S, N = e.N, r0 = e.R.r, C0 = e.c, ouv = J.etat === "depart" ? .25 + .75 * J.emerge : clamp(.72 + (J.boost > 0 ? .3 : 0) + .1 * Math.sin(J.t * 1.7) - J.plg * .6, .1, 1.05);
    const radial = a => [S[0] * Math.cos(a) + N[0] * Math.sin(a), S[1] * Math.cos(a) + N[1] * Math.sin(a), S[2] * Math.cos(a) + N[2] * Math.sin(a)];
    const V = (p, n, c, em) => ({ p, n, c, e: em || 0 }), inv = n => [-n[0], -n[1], -n[2]];
    // la gorge : des anneaux qui s'enfoncent et rétrécissent, de plus en plus rouges
    const G = []; for (let q = 0; q <= 6; q++) { const pr = q * .75, rr = r0 * (.9 - q * .1), row = [], k = q / 6;
      for (let j = 0; j <= NRAD; j++) { const a = j / NRAD * Math.PI * 2 - Math.PI / 2, d = radial(a); row.push(V(add(add(C0, T, -pr), d, rr), inv(d), mix3(C_VER.chair, k > .6 ? C_VER.feu : C_VER.gorge, k), k > .6 ? (k - .6) * 2 : 0)); } G.push(row); }
    for (let q = 0; q < 6; q++) for (let j = 0; j < NRAD; j++) M.q4(G[q][j], G[q][j + 1], G[q + 1][j + 1], G[q + 1][j]);
    const fond = V(add(C0, T, -5), T, C_VER.feu, 1); for (let j = 0; j < NRAD; j++) M.t3(G[6][j], G[6][j + 1], fond);
    // la lèvre entre la peau et la gorge
    for (let j = 0; j < NRAD; j++) { const a = A[j], b = A[j + 1], c = G[0][j + 1], d = G[0][j]; M.q4(V(a.p, T, C_VER.peau), V(b.p, T, C_VER.peau), V(c.p, T, C_VER.chair), V(d.p, T, C_VER.chair)); }
    // les couronnes d'aiguilles dans la gorge
    for (let q = 1; q <= 4; q++) { const pr = q * .8, rr = r0 * (.9 - q * .11), nb = 18 - q;
      for (let k = 0; k < nb; k++) { const a = (k + q * .5) / nb * Math.PI * 2, d = radial(a), d2 = radial(a + .09), base = add(add(C0, T, -pr), d, rr), base2 = add(add(C0, T, -pr), d2, rr), pointe = add(add(C0, T, -pr - .35), d, rr * .42);
        const n = nrm(croix([base2[0] - base[0], base2[1] - base[1], base2[2] - base[2]], [pointe[0] - base[0], pointe[1] - base[1], pointe[2] - base[2]]));
        M.t3(V(base, n, C_VER.dent, .12), V(base2, n, C_VER.dent, .12), V(pointe, n, C_VER.dent, .3)); M.t3(V(base2, inv(n), C_VER.dent, .12), V(base, inv(n), C_VER.dent, .12), V(pointe, inv(n), C_VER.dent, .3)); } }
    // les trois pétales
    const NU = 6, NV = 8, LP = r0 * 1.15;
    for (let k = 0; k < 3; k++) { const ac = k / 3 * Math.PI * 2 + Math.PI / 2, P = [];
      for (let iv = 0; iv <= NV; iv++) { const v = iv / NV, row = [];
        for (let iu = 0; iu <= NU; iu++) { const u = iu / NU * 2 - 1, a = ac + u * (Math.PI / 3) * (1 - .6 * v), d = radial(a);
          let p = add(C0, d, r0 * (1 - .04 * Math.abs(u))), th = 0; for (let s = 0; s < iv; s++) { th = ouv * (.25 + 1.5 * (s + .5) / NV); p = add(add(p, T, LP / NV * Math.cos(th)), d, LP / NV * Math.sin(th)); }
          th = ouv * (.25 + 1.5 * v); const no = nrm([d[0] * Math.cos(th) - T[0] * Math.sin(th), d[1] * Math.cos(th) - T[1] * Math.sin(th), d[2] * Math.cos(th) - T[2] * Math.sin(th)]);
          row.push({ p, no, v, u, d, th }); }
        P.push(row); }
      for (let iv = 0; iv < NV; iv++) for (let iu = 0; iu < NU; iu++) { const a = P[iv][iu], b = P[iv][iu + 1], c = P[iv + 1][iu + 1], d = P[iv + 1][iu];
        const pe = x => mix3(C_VER.peau, C_VER.dos, x.v * .5), ch = x => mix3(C_VER.chair, C_VER.chair2, x.v), ec = x => .3 + x.v * .35;
        M.q4(V(a.p, a.no, pe(a)), V(d.p, d.no, pe(d)), V(c.p, c.no, pe(c)), V(b.p, b.no, pe(b)));
        M.q4(V(a.p, inv(a.no), ch(a), ec(a)), V(b.p, inv(b.no), ch(b), ec(b)), V(c.p, inv(c.no), ch(c), ec(c)), V(d.p, inv(d.no), ch(d), ec(d))); }
      // les dents, en rangées sur la face intérieure de chaque pétale
      for (const iv of [2, 4, 6]) for (let iu = 1; iu < NU; iu++) { const b0 = P[iv][iu], b1 = P[iv][iu + 1 > NU ? NU : iu + 1], L = (.75 - iv * .05) * (r0 / 4), pointe = add(add(b0.p, inv(b0.no), L), T, .12);
        const mid = [(b0.p[0] + b1.p[0]) / 2, (b0.p[1] + b1.p[1]) / 2, (b0.p[2] + b1.p[2]) / 2], n = nrm(croix([mid[0] - b0.p[0], mid[1] - b0.p[1], mid[2] - b0.p[2]], [pointe[0] - b0.p[0], pointe[1] - b0.p[1], pointe[2] - b0.p[2]]));
        M.t3(V(b0.p, n, C_VER.dent, .15), V(mid, n, C_VER.dent, .15), V(pointe, n, C_VER.dent, .35)); M.t3(V(mid, inv(n), C_VER.dent, .15), V(b0.p, inv(n), C_VER.dent, .15), V(pointe, inv(n), C_VER.dent, .35)); } }
  }
  /** la cape du cavalier : elle claque au vent derrière lui (accrochée aux épaules) */
  function cape(J, Mx) {
    const C = J._cape || (J._cape = new Maille(12000)); C.n = 0; if (!Mx) return C;
    const { o, F, S, U } = Mx, vent = clamp(J.v / 40, .35, 1.1), NUc = 5, NVc = 7, P = [];
    for (let iv = 0; iv <= NVc; iv++) { const v = iv / NVc, row = [];
      for (let iu = 0; iu <= NUc; iu++) { const u = iu / NUc * 2 - 1, fl = Math.sin(J.t * 11 - v * 4 + u * 1.3) * .22 * v, fl2 = Math.sin(J.t * 7.3 + v * 3 + u * 2) * .14 * v;
        let p = add(add(add(o, S, u * (.3 + v * .18) * 1.6), U, 1.6 * 1.6), F, -.22 * 1.6); p = add(p, F, -(v * 1.5 * vent) * 1.6); p = add(p, U, -(v * 1.05 * (1.15 - vent * .7)) * 1.6 + fl2); p = add(p, S, fl); row.push(p); }
      P.push(row); }
    for (let iv = 0; iv < NVc; iv++) for (let iu = 0; iu < NUc; iu++) { const a = P[iv][iu], b = P[iv][iu + 1], c = P[iv + 1][iu + 1], d = P[iv + 1][iu];
      const n = nrm(croix([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]])), k = iv / NVc;
      const cA = mix3(C_VER.cape, C_VER.cape2, k * .4), cB = C_VER.cape2;
      C.q4({ p: a, n, c: cA }, { p: b, n, c: cA }, { p: c, n, c: cA }, { p: d, n, c: cA }); const m = [-n[0], -n[1], -n[2]]; C.q4({ p: a, n: m, c: cB }, { p: d, n: m, c: cB }, { p: c, n: m, c: cB }, { p: b, n: m, c: cB }); }
    return C;
  }
  /** le cavalier, en combinaison du désert : bottes, distille, ceinture, capuche, foulard, les deux crochets plantés dans le ver (géométrie fixe ; la cape est à part) */
  function geoCavalier(O) {
    const H = O.hex, g = new O.Geo(), Su = H("#4E4034"), Su2 = H("#3A2E25"), Cu = H("#2A1F18"), Ca = H("#A9784A"), Fo = H("#C9A06A"), Bo = H("#1E1612");
    [-1, 1].forEach(sd => { g.boite(.05, .12, sd * .34, .42, .24, .2, Bo, 0, 0); g.cylindre(0, .2, sd * .3, .13, .75, 7, Su, 0, .11); g.cylindre(0, .9, sd * .22, .15, .2, 7, Su2, 0, .13); });   // bottes, jambes écartées
    g.cylindre(0, .98, 0, .3, .62, 9, Su, 0, .34); g.cylindre(0, 1.08, 0, .32, .1, 9, Cu, 0, .32); g.cylindre(0, 1.6, 0, .34, .14, 9, Su2, 0, .2);   // la distille, la ceinture, les épaules
    [[.12, 1.3, .18], [.12, 1.42, -.16]].forEach(([x, y, z]) => g.boite(x + .2, y, z, .08, .06, .3, Cu, 0, 0));   // les sangles et tubes de la distille
    g.cylindre(0, 1.72, 0, .11, .12, 7, Fo, 0, .11); g.boule(.02, 1.98, 0, .22, Ca, 0, 1.05); g.boule(.12, 1.93, 0, .15, H("#2E241D"), 0, .9);   // le cou, la capuche, le masque et ses lunettes
    g.boite(.22, 1.86, 0, .06, .1, .26, H("#1A1410"), .05, 0);
    [-1, 1].forEach(sd => { g.boite(.32, 1.45, sd * .36, .55, .12, .12, Su, 0, sd * .2); g.boule(.6, 1.32, sd * .42, .08, Cu, 0, 1);   // les bras tendus vers les crochets
      g.boite(.9, .55, sd * .5, .07, 2.4, .07, H("#2B1E15"), 0, 0); g.boite(.9, 1.72, sd * .5, .16, .08, .08, H("#8A6A40"), 0, 0); });   // les crochets du faiseur, plantés dans les plaques
    return g;
  }
  /** les nuages de sable : de vrais points flous (et non plus des boules), sur les flancs de la tête et dans le sillage */
  const SABLE_PT = [.86, .68, .46];
  function poussiereVer(J, dt) {
    const P = J.dust || (J.dust = []), e = J._E && J._E[0]; if (!e) return null;
    const vite = J.etat === "course" ? J.v / 40 : J.etat === "depart" ? J.emerge * .8 : .2, n = Math.min(14, Math.random() < (vite * 22 + J.plg * 30) * dt % 1 ? Math.ceil((vite * 22 + J.plg * 30) * dt) : Math.floor((vite * 22 + J.plg * 30) * dt));
    for (let i = 0; i < n && P.length < 240; i++) { const sd = Math.random() < .5 ? -1 : 1, r = e.R.r * (1 + Math.random() * .4), d = Math.random() * 6;
      const p = add(add([e.c[0], e.sl + .3, e.c[2]], e.S, sd * r), e.T, -d), v = add(add([0, 3 + Math.random() * 6, 0], e.S, sd * (3 + Math.random() * 6)), e.T, -Math.random() * 4);
      P.push({ p, v, t: 0, d: 1.2 + Math.random() * 1.6, s: 3 + Math.random() * 4 }); }
    for (const q of J.part) { if (q._d) continue; q._d = 1; for (let k = 0; k < 3 && P.length < 260; k++) P.push({ p: [q.x, q.y, q.z], v: [q.vx * .6, q.vy * .7, q.vz * .6], t: 0, d: 1 + Math.random(), s: 4 + Math.random() * 4 }); }
    const out = J._pp || (J._pp = new Float32Array(340 * 8)); let w = 0;
    for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; q.t += dt; if (q.t > q.d) { P.splice(i, 1); continue; } q.v[1] -= (q.leger ? -1.2 : 4.5) * dt; q.v[0] *= 1 - dt * .9; q.v[2] *= 1 - dt * .9; q.p[0] += q.v[0] * dt; q.p[1] += q.v[1] * dt; q.p[2] += q.v[2] * dt; if (w + 8 > out.length) continue;
      const k = q.t / q.d, al = Math.sin(Math.PI * Math.min(1, k * 1.4)) * .5 * (1 - k); const qc = q.c || SABLE_PT; out[w] = q.p[0]; out[w + 1] = q.p[1]; out[w + 2] = q.p[2]; out[w + 3] = qc[0]; out[w + 4] = qc[1]; out[w + 5] = qc[2]; out[w + 6] = al * (q.a || 1); out[w + 7] = q.s * (1 + k * 1.8); w += 8; }
    return out.subarray(0, w);
  }
  /* ---------- v21.34 (Théo) · 👹 LE BARON en 3D : un colosse obèse en lévitation au-dessus du sietch, robe noire, crâne chauve et blafard,
     bajoues et double menton, peau marbrée de taches ; les suspenseurs luisent sous lui. Sculpté une fois (surfaces de révolution, ombrage lisse). ---------- */
  function sculpterBaron() {
    const M = new Maille(700000); M.fixe = "baron";
    const C = h => rgb(h), T1 = C("#8F969D"), T2 = C("#5E656D"), T3 = C("#B4BAC0"), DRAP = C("#3A3F46"), DRAP2 = C("#23272C"), PEAU = C("#D9D5D0"), PEAU2 = C("#B9B3AD"), TACHE = C("#A2877F"), CREUX = C("#2E2B2C"), LEV = C("#7A5C5A"), BLEU = C("#A8D4FF");
    /** surface de révolution autour d'un axe vertical (cx, cz), y de y0 à y1 ; R(t, a) le rayon, col(t, a) → [couleur, émission] ; a = 0 : vers l'avant (+x) */
    const rev = (cx, cz, y0, y1, nt, na, R, col, fermeBas, fermeHaut) => {
      const P = (t, a) => { const r = R(t, a); return [cx + Math.cos(a) * r, y0 + (y1 - y0) * t, cz + Math.sin(a) * r]; }, rows = [];
      for (let i = 0; i <= nt; i++) { const t = i / nt, row = [];
        for (let j = 0; j <= na; j++) { const a = j / na * Math.PI * 2, p = P(t, a), e = 1e-3, pt1 = P(Math.min(1, t + e), a), pt0 = P(Math.max(0, t - e), a), pa1 = P(t, a + e), pa0 = P(t, a - e);
          let n = croix([pa1[0] - pa0[0], pa1[1] - pa0[1], pa1[2] - pa0[2]], [pt1[0] - pt0[0], pt1[1] - pt0[1], pt1[2] - pt0[2]]); n = nrm(n);
          const rad = [Math.cos(a), 0, Math.sin(a)]; if (n[0] * rad[0] + n[2] * rad[2] < 0) n = [-n[0], -n[1], -n[2]];
          const [c, em] = col(t, a); row.push({ p, n, c, e: em || 0 }); }
        rows.push(row); }
      for (let i = 0; i < nt; i++) for (let j = 0; j < na; j++) M.q4(rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]);
      if (fermeBas) { const c = { p: [cx, y0, cz], n: [0, -1, 0], c: rows[0][0].c, e: 0 }; for (let j = 0; j < na; j++) M.t3(rows[0][j + 1], rows[0][j], c); }
      if (fermeHaut) { const c = { p: [cx, y1, cz], n: [0, 1, 0], c: rows[nt][0].c, e: 0 }; for (let j = 0; j < na; j++) M.t3(rows[nt][j], rows[nt][j + 1], c); }
    };
    const g = (x, m, s) => Math.exp(-Math.pow((x - m) / s, 2)), av = a => Math.max(0, Math.cos(a)), bruit = (t, a, k) => hash(Math.floor(t * k) * 17.3 + Math.floor((a / 6.2832) * k * 2) * 3.1);
    const froisse = (t, a) => .5 + .5 * Math.sin(a * 11 + Math.sin(t * 9) * 1.6) * Math.cos(t * 23 + a * 3);
    // 1. le long pan de tissu sombre qui pend sous lui jusqu'au sable, froissé, qui se balance
    rev(.3, 0, -11, .4, 26, 22, (t, a) => (1.25 + .55 * t + .25 * Math.pow(t, 6)) * (1 + .09 * Math.sin(a * 7 + t * 14) + .05 * Math.sin(a * 3 - t * 30)), (t, a) => [mix3(DRAP2, DRAP, froisse(t, a) * .8 + t * .2), 0], true, false);
    // 2. la tunique grise et ample : énorme ventre rond qui pousse vers l'avant, hanches larges, épaules tombantes, plis et froissures
    rev(0, 0, 0, 10.4, 32, 34, (t, a) => { let r = 4.25 + 1.15 * Math.sin(Math.PI * Math.min(1, t / .8)) + .25 * (1 - t);   // la tunique tombe presque droit jusqu'en bas
        if (t > .78) r *= 1 - .5 * Math.pow((t - .78) / .22, 1.5);   // les épaules tombent vers le cou
        r += 2.2 * g(t, .5, .2) * Math.pow(av(a), 1.3) + .5 * g(t, .3, .14) * Math.pow(Math.abs(Math.sin(a)), 1.5);   // le ventre, les hanches
        r *= 1 + .028 * Math.sin(a * 13 + t * 5) + .018 * Math.sin(t * 40 + a * 2) * g(t, .4, .3);
        if (t < .06) r *= .96 + .06 * Math.sin(a * 8); return r; },
      (t, a) => { const f = froisse(t, a); let c = mix3(T2, T1, .45 + .4 * f + .25 * g(t, .42, .16) * av(a)); if (av(a) > .6 && g(t, .45, .12) > .5) c = mix3(c, T3, .25 * f);
        if (t > .96) c = mix3(c, T2, .5); return [c, 0]; }, true, false);
    // 3. le cou : court et gras, un bourrelet pâle sous le menton
    rev(.25, 0, 10.0, 11.3, 8, 24, (t, a) => (2.0 - t * .35) * (1 + .04 * Math.sin(t * Math.PI * 3)) + .5 * g(t, .9, .2) * Math.pow(av(a), 1.4), (t, a) => [mix3(PEAU2, PEAU, .6 + .4 * Math.abs(Math.sin(t * Math.PI * 3))), 0], false, false);
    // 4. la tête : petite pour ce corps, chauve, pâle, lisse et luisante ; bajoues, yeux enfoncés, bouche mince ; visage inventé
    const HY0 = 10.9, HY1 = 14.9;
    rev(.4, 0, HY0, HY1, 26, 30, (t, a) => { const s = Math.pow(Math.sin(Math.PI * Math.min(1, t * .985 + .015)), .66); let r = 1.75 * s * (1 + .12 * (1 - t));
        r += .42 * g(t, .26, .13) * (.5 + .5 * Math.pow(Math.abs(Math.sin(a)), .6));   // les bajoues
        r += .22 * g(t, .5, .05) * Math.pow(av(a), 34);   // le nez
        r -= .18 * g(t, .6, .05) * (g(a, .36, .1) + g(a, 6.283 - .36, .1));   // les orbites
        r -= .05 * g(t, .32, .014) * Math.pow(av(a), 12);   // la bouche
        r += .14 * g(t, .6, .06) * (g(a, 1.5, .12) + g(a, 6.283 - 1.5, .12));   // les oreilles
        return r * (1 + .015 * (bruit(t, a, 9) - .5)); },
      (t, a) => { let c = mix3(PEAU, PEAU2, .3 * (1 - av(a)) + .2 * g(t, .26, .12)); const b = bruit(t, a, 8);
        if (b > .82) c = mix3(c, TACHE, Math.min(1, (b - .82) * 3));
        if (g(t, .6, .045) * (g(a, .36, .08) + g(a, 6.283 - .36, .08)) > .5) c = CREUX;
        if (Math.abs(t - .32) < .018 && av(a) > .95) c = LEV;
        return [c, 0]; }, false, true);
    // 5. les bras : le long du corps, manches grises froissées, les mains enfoncées dans les poches (on ne les voit pas)
    [-1, 1].forEach(sd => rev(.1, sd * 5.3, 3.2, 9.6, 14, 16, (t, a) => (1.15 + .25 * Math.sin(Math.PI * t) - .2 * (1 - t)) * (1 + .05 * Math.sin(a * 7 + t * 9)), (t, a) => [mix3(T2, T1, .4 + .4 * froisse(t, a)), 0], true, true));
    // 6. les suspenseurs : une faible lueur froide sous la tunique
    for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + .78; rev(Math.cos(a) * 2.4, Math.sin(a) * 2.4, -.3, -.05, 1, 14, () => .6, () => [BLEU, .8], true, true); }
    return M;
  }
  function ouvrirVer3D() {
    styleVer(); window.__BARON_AVANT = degats(+lire(CLE_RECORD) || 0);
    const O = Piste.outils, TR = O.trace("silverstone"), L = TR.L, V3 = clamp(L / 62, 34, 60);
    const nomJ = (typeof ETAT !== "undefined" && ETAT && ETAT.moi) || "Théo";   // ton vrai personnage, en tenue du désert (accessoire « dunes »)
    const avDune = (() => { try { return typeof avatarCourse === "function" ? avatarCourse(nomJ, { skin: "dunes" }) : ""; } catch (e) { return ""; } })();
    const o = document.createElement("div"); o.className = "ver-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Chevaucher le ver");
    o.innerHTML = '<div class="ver-3d"></div><div class="ver-tempete" aria-hidden="true"></div><div class="ver-vit" aria-hidden="true"></div>' +
      '<div class="ver-visage" aria-hidden="true">' + avDune + '</div>' +
      '<div class="ver-hud"><span class="ver-pil" aria-hidden="true">' + avDune + '</span><b class="ver-chr">0,0 s</b><span class="ver-rec"></span><button type="button" class="ver-x" aria-label="Fermer">✕</button></div>' +
      '<div class="ver-prog" aria-hidden="true"><i></i></div>' +
      '<div class="ver-bas"><span class="ver-elan"><span class="ver-ep" aria-label="Épice ramassée">✨ 0</span><span class="ver-jauge" aria-hidden="true"><i></i></span></span><button type="button" class="ver-plonge" aria-label="Plonger sous le sable">⤓<small>Plonger</small></button></div>' +
      '<div class="ver-msg" aria-live="polite"></div>' +
      '<div class="ver-tourne" role="dialog" aria-label="Tourne ton téléphone"><span class="ver-tel" aria-hidden="true">📱</span><b>Tourne ton téléphone</b><small>L’épreuve se joue en grand, à l’horizontale.</small><button type="button">Jouer en vertical</button></div>';
    document.body.appendChild(o);
    // plein écran, téléphone à l'horizontale (Android) ; ailleurs (iPhone…), on propose de tourner le téléphone
    (async () => { try { if (!document.fullscreenElement && o.requestFullscreen) await o.requestFullscreen({ navigationUI: "hide" }); } catch (e) { } try { if (screen.orientation && screen.orientation.lock) await screen.orientation.lock("landscape"); } catch (e) { } })();
    const S = window.VER_SON_OFF || lire("versus.son") === "0" ? null : sonVer(), P = parcours3D(L);
    const J = JEU = { o, S, P, L, s: S0, u: 0, vu: 0, v: 0, t: 0, chrono: 0, penal: 0, etat: "depart", plonge: 0, plg: 0, recharge: 0, boost: 0, ep: 0, secousse: 0, emerge: 0, part: [], hist: [], cible: 0, raf: 0, fini: false,
      msgT: 0, ips: [], tempete: 0, taille: () => { }, chocs: 0, mode3d: true, arrivee: L + S0, voie: 1, elan: 0, combo: 0, comboMax: 0, ralenti: 0, trace: [], interm: [], fant: lireFantome(), _tTrace: 0, moisDepart: (() => { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; })() };
    const rec = +lire(CLE_RECORD); o.querySelector(".ver-rec").textContent = rec > 0 ? "🏁 Record " + fmt(rec) : "Premier essai";
    const AMIS = amisFantomes();   /* v21.42 : les fantômes des amis (chargés à l'ouverture de la fiche ; sinon, au prochain tour) */
    chargerFantomes();
    let tir = null;
    /* v21.51 (Théo) · trois couloirs : un glissement = un couloir de côté (on peut en enchaîner deux sans lever le doigt) ; au clavier ←/→ ou A/D (même chose : plus d'avantage à l'ordinateur) */
    J.allerVoie = k => { if (J.attente || J.etat === "fin") return; J.voie = clamp(k, 0, 2); };
    const glisse = d => J.allerVoie(J.voie + d);
    o.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; tir = { x: e.clientX }; try { o.setPointerCapture(e.pointerId); } catch (er) { } });
    o.addEventListener("pointermove", e => { if (!tir) return; const dx = e.clientX - tir.x, seuil = clamp(o.clientWidth * .06, 22, 48); if (Math.abs(dx) > seuil) { glisse(dx > 0 ? 1 : -1); tir.x = e.clientX; } });
    const lache = () => { tir = null; }; o.addEventListener("pointerup", lache); o.addEventListener("pointercancel", lache);
    J.clavier = e => { const k = e.key; if (k === " " || k === "ArrowDown") { e.preventDefault(); J.plonger(); } else if (k === "ArrowLeft" || k === "a" || k === "A" || k === "q" || k === "Q") { e.preventDefault(); glisse(-1); } else if (k === "ArrowRight" || k === "d" || k === "D") { e.preventDefault(); glisse(1); } else if (k === "Escape") fermerVer(); };
    document.addEventListener("keydown", J.clavier);
    try { J.reduit = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { J.reduit = false; }
    J.visib = () => { if (!J.S) return; if (document.visibilityState === "hidden") J.S.pause(); else J.S.reprise(); }; document.addEventListener("visibilitychange", J.visib);
    J.plonger = () => { if (J.etat !== "course" || J.plonge > 0 || J.recharge > 0) return; J.plonge = PLONGEE; J.secousse = Math.max(J.secousse, .35); bouffees(14, 1.2); if (J.mode3d && !(J.msgT > 0)) message("🌊 Sous le sable…", .8); };
    o.querySelector(".ver-plonge").addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); J.plonger(); });
    o.querySelector(".ver-x").addEventListener("click", () => fermerVer());
    // le sol sous le ver : le sable de Dune (hors piste), la piste elle-même au milieu
    const sol = (x, z, yp, u) => { const h = O.sable(x, z); if (h === null) return yp; return Math.abs(u) < O.DEMI + 1.5 ? Math.max(h, yp + .1) : h; };
    const pt = (s, u) => { const q = TR.a(s, u); q.y = sol(q.x, q.z, q.y, u); return q; };
    J.pt = pt; J.V3 = V3; J.COULOIRS = COULOIRS;
    J.simuler = dt => { majJeu(dt); majVer(); };   // tests seulement : faire avancer la course sans dessiner (pilotes automatiques)
    function bouffees(n, f) { const q = J.tete; if (!q) return; for (let i = 0; i < n && J.part.length < 40; i++) { const sd = Math.random() < .5 ? -1 : 1, nx = -q.tz, nz = q.tx;
      J.part.push({ x: q.x + nx * sd * (2.5 + Math.random() * 2), y: q.y, z: q.z + nz * sd * (2.5 + Math.random() * 2), vx: nx * sd * (4 + Math.random() * 6) * f, vy: (5 + Math.random() * 8) * f, vz: nz * sd * (4 + Math.random() * 6) * f, t: 0, d: .8 + Math.random() * .7, r: .8 + Math.random() * 1.2 }); } }
    J.bouffees = bouffees;
    function penalite(txt, cut) { J.v = Math.min(J.v, V3 * (cut || .45)); J.penal += PENALITE; J.chrono += PENALITE; J.secousse = 1; bouffees(16, 1.6); J.chocs++;
      J.elan *= .5; J.combo = 0; J.ralenti = RALENTI;   // v21.51 : un choc coupe l'élan de moitié, casse le combo et ralentit 1,5 s
      message(txt + " +" + String(PENALITE).replace(".", ",") + " s" + (J.chocs === 1 ? '<small class="ver-aide">⤓ Plonge pour passer dessous</small>' : ""), 1.2); if (J.S) J.S.choc(); try { if (window.SONS && SONS.vibrer) SONS.vibrer([60, 40, 60]); } catch (e) { } }
    function majJeu(dt) {
      if (J.attente) return;   // « tourne ton téléphone » affiché : rien ne part
      J.t += dt; J.ips.push(dt); if (J.ips.length > 90) J.ips.shift();
      if (J.msgT > 0 && (J.msgT -= dt) <= 0) o.querySelector(".ver-msg").classList.remove("on");
      if (J.etat === "depart") {
        const e = J.t; J.emerge = clamp((e - .4) / 1.6, 0, 1); if (e < 2 && Math.random() < .5) bouffees(3, 1.4); J.secousse = Math.max(J.secousse, e > .4 && e < 2 ? .45 : 0);
        const c = e < 2.1 ? "" : e < 2.8 ? "3" : e < 3.5 ? "2" : e < 4.2 ? "1" : ""; if (c && J._c !== c) { J._c = c; message(c + '<small class="ver-aide">👈 👉 Glisse (ou ← →) pour changer de couloir<br>⤓ Plonge sous les rochers et les boucliers<br>✨ L’épice remplit ton élan : enchaîne-la sans choc pour filer' + (J.fant ? "<br>👻 Le ver argenté, c’est ton record" : "") + (AMIS.length ? "<br>👥 Les vers colorés : les records de tes amis" : "") + "</small>", .75, true); }
        if (e >= 4.2) { J.etat = "course"; message("Chevauche\u00a0!", 1, true); J.v = V3 * .5; }
      } else if (J.etat === "course") {
        J.chrono += dt; J.tc = (J.tc || 0) + dt;   /* v21.42 : temps de course sans pénalités (les fantômes des amis avancent à ce rythme) */
        J.plonge = Math.max(0, J.plonge - dt); if (J.plonge === 0 && J._sous) { J._sous = false; J.recharge = RECHARGE; bouffees(18, 1.5); J.secousse = .35; } if (J.plonge > 0) J._sous = true;
        J.recharge = Math.max(0, J.recharge - dt); J.ralenti = Math.max(0, J.ralenti - dt);
        J.elan = Math.max(0, J.elan - ELAN_PERTE * dt); J.boost = J.elan > .12 ? J.elan : 0;   // J.boost : l'élan « visible » (gueule grande ouverte, traits de vitesse)
        const vC = V3 * V_FOND * (1 + V_ELAN * J.elan) * (J.ralenti > 0 ? .55 : 1) * (J.plonge > 0 ? .85 : 1) * (J.tempete > .3 ? .9 : 1);
        J.v = lerp(J.v, vC, 1 - Math.exp(-dt * (vC < J.v ? 3 : 1.5))); J.s += J.v * dt;
        // les couloirs : glissement doux vers le couloir choisi (le cap du ver penche dans le glissement)
        J.cible = COULOIRS[J.voie]; const u0 = J.u; J.u += (J.cible - J.u) * (1 - Math.exp(-dt * T_COULOIR)); if (Math.abs(J.cible - J.u) < .04) J.u = J.cible; J.vu = (J.u - u0) / Math.max(dt, 1e-3);
        // tempête : entre 58 et 70 % du tour, la vue se brouille et le ver peine (le vent ne pousse plus : on reste dans son couloir)
        const f = (J.s - S0) / L; J.tempete = lerp(J.tempete, f > .58 && f < .7 ? 1 : 0, 1 - Math.exp(-dt * 1.2));
        const pres = (o2, ds, du) => Math.abs(o2.s - J.s) < ds && Math.abs(o2.u - J.u) < du;
        for (const r of P.rocs) if (!r.touche && pres(r, 2.5, r.e * .8 + 2.6)) { if (J.plonge > 0) r.touche = "sous"; else { r.touche = true; penalite("💥 Rocher !"); } }
        for (const q of P.epice) if (!q.pris && J.plonge <= 0 && pres(q, 3, 4.5)) { q.pris = true; J.ep++; J.combo++; J.comboMax = Math.max(J.comboMax, J.combo);
          J.elan = Math.min(1, J.elan + ELAN_EPICE * (1 + Math.min(J.combo, 20) * ELAN_COMBO));   // le combo (épices d'affilée sans choc) remplit la jauge plus vite
          if (J.combo > 1 && J.combo % 6 === 0) message("✨ Combo ×" + J.combo + " !", .8); else if (J.combo === 1 && !(J.msgT > 0)) message("✨ Élan !", .7); if (J.S) J.S.epice(); }
        for (const m of P.marteleurs) if (!m.pris && pres(m, 4, 6)) { m.pris = true; J.elan = Math.min(1, J.elan + .25); message("🥁 Le marteleur t'appelle : élan !", 1); if (J.S) J.S.epice(); }
        for (const b of P.bombes) { if (Math.abs(b.s - J.s) < 2.5 && !b.fait) { b.fait = true; for (const c of b.c) if (c.actif && Math.abs(c.u - J.u) < 6) { if (J.plonge > 0) continue; c.touche = true; penalite("💣 Bombardé !"); } }
          if (!b.vu && b.s - J.s < 200 && b.s > J.s) { b.vu = true; message("🚁 Ornithoptères Harkonnen : évite les cercles rouges !", 1.6); } }
        for (const b of P.boucliers) { if (!b.vu && b.s - J.s < 180 && b.s > J.s) { b.vu = true; message("🛡️ Boucliers Sardaukars : plonge !", 1.6); }
          if (!b.fait && Math.abs(b.s - J.s) < 2) { b.fait = true; if (J.plonge <= 0) penalite("🛡️ Bouclier !", .3); } }
        J._tTrace += dt; if (!J.trace.length) J.trace.push([Math.round(J.s * 10) / 10, Math.round(J.u * 10) / 10]); /* v21.42 : la position à 0 s, puis une toutes les 0,2 s pile */ if (J._tTrace >= .2) { J._tTrace -= .2; J.trace.push([Math.round(J.s * 10) / 10, Math.round(J.u * 10) / 10]); }
        [.25, .5, .75].forEach((f2, k) => { if (J.interm[k] === undefined && J.s - S0 >= L * f2) { J.interm[k] = J.chrono; const ref = J.fant && J.fant.i && J.fant.i[k];
          if (ref) { const d = J.chrono - ref, el = o.querySelector(".ver-ecart"); if (el) { el.className = "ver-ecart on " + (d <= 0 ? "av" : "ret"); el.textContent = (d <= 0 ? "−" : "+") + Math.abs(d).toFixed(1).replace(".", ",") + "\u00a0s vs record"; J.ecartT = 2.6; } } } });   // l'écart au record : en petit sous le chrono (n'écrase jamais une alerte)
        if (J.ecartT > 0 && (J.ecartT -= dt) <= 0) { const el = o.querySelector(".ver-ecart"); if (el) el.classList.remove("on"); }
        if (!J._tempeteVue && f > .58) { J._tempeteVue = true; message("🌪️ Tempête de sable : tiens bon !", 1.4); }
        if (J.s >= L + S0) { if (J.fant ? J.chrono + 0 < (+lire(CLE_RECORD) || 1e9) : true) ecrire(CLE_FANTOME, JSON.stringify({ p: J.trace, i: J.interm, t: J.chrono })); finir(); }
      } else if (J.etat === "fin") { J.v = lerp(J.v, 6, 1 - Math.exp(-dt * 1.2)); J.s += J.v * dt; }
      J.plg = lerp(J.plg, J.plonge > 0 ? 1 : 0, 1 - Math.exp(-dt * 7));
      J.secousse = Math.max(0, J.secousse - dt * 1.6);
      for (const q of J.part) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vy -= 14 * dt; }
      J.part = J.part.filter(q => q.t < q.d);
      if (J.S) J.S.vitesse(J.etat === "course" ? J.v * 1.3 : J.etat === "depart" ? 40 * J.emerge : 8, J.plonge > 0);
      o.querySelector(".ver-chr").textContent = fmt(J.chrono); o.querySelector(".ver-ep").textContent = "✨ " + J.ep + (J.combo > 1 ? " · ×" + J.combo : "");
      o.querySelector(".ver-jauge i").style.width = (J.elan * 100).toFixed(0) + "%";
      o.querySelector(".ver-prog i").style.width = clamp((J.s - S0) / L * 100, 0, 100).toFixed(1) + "%";
      const b = o.querySelector(".ver-plonge"); b.classList.toggle("sous", J.plonge > 0); b.classList.toggle("attente", J.recharge > 0 || J.etat !== "course");
      o.querySelector(".ver-tempete").style.opacity = (J.tempete * .6).toFixed(2); o.querySelector(".ver-vit").style.opacity = (J.boost > 0 ? .9 : 0).toString();
    }
    // la tête du ver et son chemin : on garde les positions passées, le corps les suit (il ondule, il ne se téléporte pas)
    function majVer() {
      const q = pt(J.s, J.u), em = J.etat === "depart" ? J.emerge : 1, enfonce = (1 - em) * (R_VER + 5) + J.plg * (R_VER + 3.5);
      J._enfonce = enfonce; const tete = { x: q.x, y: q.y + 1.9 - enfonce, z: q.z, tx: q.tx, tz: q.tz, sol: q.y };
      // le cap tient compte du glissement latéral
      const vlat = J.v > 1 ? J.vu / J.v : 0, a = Math.atan2(-q.tz, q.tx) - clamp(Math.atan(vlat) * .7, -.5, .5); tete.cap = a; J.tete = tete;
      const h = J.hist, d0 = h.length ? Math.hypot(h[0].x - tete.x, h[0].z - tete.z) : 99; if (d0 > .6) h.unshift({ x: tete.x, z: tete.z, sol: q.y, dive: enfonce }); else if (h.length) { h[0].dive = enfonce; }
      if (h.length > 380) h.pop();   // v21.34 : le chemin gardé sert aussi à la trace dans le sable (≈ 230 m)
    }
    function corps() {
      const h = J.hist, out = []; if (!h.length) return out; let k = 1, acc = 0, i = 0; const t = J.tete;
      out.push({ x: t.x, y: t.y, z: t.z, cap: t.cap, R: R_VER * 1.05, tete: true });
      while (k < N_SEG) { const cible = k * PAS_SEG; while (i < h.length - 1) { const dd = Math.hypot(h[i + 1].x - h[i].x, h[i + 1].z - h[i].z); if (acc + dd >= cible) break; acc += dd; i++; }
        let x, z, sl, dv, cap; if (i < h.length - 1) { const a = h[i], b = h[i + 1], dd = Math.hypot(b.x - a.x, b.z - a.z) || 1, w = (cible - acc) / dd; x = lerp(a.x, b.x, w); z = lerp(a.z, b.z, w); sl = lerp(a.sol, b.sol, w); dv = lerp(a.dive, b.dive, w); cap = Math.atan2(-(a.z - b.z), a.x - b.x); }
        else { const a = h[h.length - 1], rest = cible - acc; x = a.x - t.tx * rest; z = a.z - t.tz * rest; sl = a.sol; dv = a.dive; cap = t.cap; }
        const R = R_VER * (1 - k / N_SEG * .45), ond = Math.sin(J.t * 4 - k * .55) * .25; out.push({ x, y: sl + R * .35 + ond - dv, z, cap, R, k, sol: sl }); k++; }
      return out;
    }
    const sousV = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], pscal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    /** ton visage (portrait du jeu, en tenue du désert) posé sur la tête du cavalier quand la caméra le voit de face (ouverture, fin) */
    function visage(cam) { const el = o.querySelector(".ver-visage"), R = J._rider; if (!el) return; if (!R || !cam || !cam.e) { el.style.opacity = "0"; return; }
      const tp = add(R.o, R.U, 1.95 * 1.6), e = cam.e, f = nrm(sousV(cam.c, e)), r = nrm(croix(f, [0, 1, 0])), u = croix(r, f), v = sousV(tp, e), z = pscal(v, f), face = pscal(nrm(sousV(e, R.o)), R.F);
      if (z < 2 || face < .2) { el.style.opacity = "0"; return; }
      const W = o.clientWidth, Hh = o.clientHeight, th = Math.tan((cam.fov || 1) / 2), sx = W / 2 * (1 + pscal(v, r) / (z * th * W / Hh)), sy = Hh / 2 * (1 - pscal(v, u) / (z * th)), px = clamp(Hh / 2 / th * 2.6 / z, 34, 170);
      el.style.width = el.style.height = px.toFixed(0) + "px"; el.style.transform = "translate(" + (sx - px / 2).toFixed(1) + "px," + (sy - px * .62).toFixed(1) + "px)"; el.style.opacity = clamp((face - .2) * 3, 0, 1).toFixed(2); }
    /** le ver fantôme de ton record : le même corps lisse, en bleu lumineux, qui suit le chemin de ton meilleur tour */
    const FANT = new Maille(60000), BLEU = rgb("#F2F6FA"), BLEU2 = rgb("#9AA8B8");   /* v21.42 : argenté (les couleurs vives sont celles des amis) */
    function fantome3D() { FANT.n = 0; FANT.spec = .2; if (!J.fant || J.etat !== "course") return FANT; const F = J.fant.p, q = (J.tc || 0) / .2, i = Math.min(F.length - 2, Math.floor(q)); if (i < 0 || q >= F.length) return FANT;
      const w = q - i, fs = lerp(F[i][0], F[i + 1][0], w), fu = lerp(F[i][1], F[i + 1][1], w); if (Math.abs(fs - J.s) > 380) return FANT;
      const NR = 14, rings = [];
      for (let k = 0; k <= 24; k++) { const d = k * 1.4, a = pt(fs - d + .3, fu), b = pt(fs - d - .3, fu), T = nrm([a.x - b.x, 0, a.z - b.z]), S = [-T[2], 0, T[0]], r = R_CORPS * .82 * (1 - .55 * Math.pow(k / 24, 1.4)), y = (a.y + b.y) / 2 + r * .3 + Math.sin(J.t * 3.2 - d * .2) * .3, row = [];
        for (let j = 0; j <= NR; j++) { const an = j / NR * Math.PI * 2, n = [S[0] * Math.cos(an), Math.sin(an), S[2] * Math.cos(an)], pl = Math.exp(-Math.pow((((d % PLAQUE) / PLAQUE) - .5) / .12, 2));
          row.push({ p: [(a.x + b.x) / 2 + n[0] * r, y + n[1] * r, (a.z + b.z) / 2 + n[2] * r], n, c: mix3(BLEU, BLEU2, pl * .6), e: .55 - pl * .25 }); }
        rings.push(row); }
      for (let k = 0; k < rings.length - 1; k++) for (let j = 0; j < NR; j++) FANT.q4(rings[k][j], rings[k + 1][j], rings[k + 1][j + 1], rings[k][j + 1]);
      return FANT; }
    /** v21.42 (Théo) · les fantômes des AMIS : leur meilleur tour du mois (serveur), un ver lumineux dans leur couleur, avec leur nom au-dessus */
    const FAMI = new Maille(130000);
    AMIS.forEach(a => { const el = document.createElement("span"); el.className = "ver-fn"; el.style.setProperty("--c", a.hex); el.textContent = "👻 " + a.nom; o.appendChild(el); a.el = el; a.c1 = rgb(a.hex); a.c2 = mix3(rgb(a.hex), [0, 0, 0], .45); });
    function posAmi(a) { const F = a.F, q = (J.tc || 0) / a.dt, i = Math.min(F.length - 2, Math.floor(q)); if (i < 0) return null; const w = Math.min(1, q - i); return [lerp(F[i][0], F[i + 1][0], w), lerp(F[i][1], F[i + 1][1], w), q >= F.length - 1]; }
    function fantomesAmis3D() { FAMI.n = 0; FAMI.spec = .25; if (!AMIS.length || J.etat !== "course") return FAMI;
      for (const a of AMIS) { const P2 = posAmi(a); a.pos = null; if (!P2 || P2[2] || Math.abs(P2[0] - J.s) > 300) continue; const [fs, fu] = P2; a.pos = [fs, fu];
        const NR = 9, rings = [];
        for (let k = 0; k <= 14; k++) { const d = k * 1.9, A = pt(fs - d + .3, fu), B = pt(fs - d - .3, fu), T = nrm([A.x - B.x, 0, A.z - B.z]), S = [-T[2], 0, T[0]], r = R_CORPS * .7 * (1 - .55 * Math.pow(k / 14, 1.4)), y = (A.y + B.y) / 2 + r * .3 + Math.sin(J.t * 3 - d * .2) * .3, row = [];
          for (let j = 0; j <= NR; j++) { const an = j / NR * Math.PI * 2, n = [S[0] * Math.cos(an), Math.sin(an), S[2] * Math.cos(an)];
            row.push({ p: [(A.x + B.x) / 2 + n[0] * r, y + n[1] * r, (A.z + B.z) / 2 + n[2] * r], n, c: k % 3 ? a.c1 : a.c2, e: .5 }); }
          rings.push(row); }
        for (let k = 0; k < rings.length - 1; k++) for (let j = 0; j < NR; j++) FAMI.q4(rings[k][j], rings[k + 1][j], rings[k + 1][j + 1], rings[k][j + 1]); }
      return FAMI; }
    /** le nom de chaque ami au-dessus de son fantôme (masqué derrière la caméra ou trop loin) */
    function etiquettes(cam) { if (!AMIS.length) return; const e = cam && cam.e; let f, r, u, th, W, Hh; if (e) { f = nrm(sousV(cam.c, e)); r = nrm(croix(f, [0, 1, 0])); u = croix(r, f); th = Math.tan((cam.fov || 1) / 2); W = o.clientWidth; Hh = o.clientHeight; }
      for (const a of AMIS) { const el = a.el; if (!el) continue; if (!e || !a.pos || J.etat !== "course") { el.style.opacity = "0"; continue; }
        const q = pt(a.pos[0] - 5, a.pos[1]), v = sousV([q.x, q.y + R_CORPS * 2, q.z], e), z = pscal(v, f);
        if (z < 3 || z > 300) { el.style.opacity = "0"; continue; }
        const sx = W / 2 * (1 + pscal(v, r) / (z * th * W / Hh)), sy = Hh / 2 * (1 - pscal(v, u) / (z * th));
        el.style.opacity = clamp((300 - z) / 60, 0, 1).toFixed(2); el.style.transform = "translate(" + sx.toFixed(0) + "px," + sy.toFixed(0) + "px) translate(-50%,-100%)"; } }
    /** v21.34 (Théo) · la trace du ver dans le sable : un sillon sombre bordé de deux bourrelets de sable soulevé, qui s'effacent avec la distance */
    const TRACE = new Maille(90000), T_CREUX = rgb("#9C6A3E"), T_BORD = rgb("#F4CC98"), T_SOL = rgb("#D49A60");
    function traceSable() { TRACE.n = 0; TRACE.spec = 0; const h = J.hist; if (h.length < 3 || J.etat === "depart" && J.emerge < .3) return TRACE;
      const R0 = R_CORPS * 1.05, prof = [[-2.1, 0], [-1.45, 1.7], [-1.1, .6], [-.85, .05], [.85, .05], [1.1, .6], [1.45, 1.7], [2.1, 0]], rows = []; let dist = 0;
      for (let i = 0; i < h.length; i += 2) { const a = h[i], b = h[Math.min(h.length - 1, i + 2)], tx = a.x - b.x, tz = a.z - b.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l;
        if (i) dist += Math.hypot(a.x - h[i - 2].x, a.z - h[i - 2].z); const f = clamp(1 - dist / 230, 0, 1); if (f <= 0) break; const ecart = .85 + .25 * (1 - f);
        rows.push(prof.map(([u, y], j) => { const x = a.x + nx * u * R0 * ecart, z = a.z + nz * u * R0 * ecart, sl = O.sable(x, z), base = sl === null ? a.sol : Math.max(sl, a.sol - .4);
          const yy = base + .16 + y * f * (1.1 - J.plg * 0), c = j === 0 || j === 7 ? T_SOL : j === 1 || j === 6 ? mix3(T_BORD, T_SOL, 1 - f) : j === 2 || j === 5 ? mix3(T_BORD, T_CREUX, .4 + .4 * (1 - f) * 0) : mix3(T_CREUX, T_SOL, 1 - f);
          return { p: [x, yy, z], n: [0, 1, 0], c, e: 0 }; })); }
      for (let r = 0; r < rows.length - 1; r++) for (let j = 0; j < prof.length - 1; j++) { const A = rows[r][j], B = rows[r][j + 1], C = rows[r + 1][j + 1], D = rows[r + 1][j];
        const nn = nrm(croix([B.p[0] - A.p[0], B.p[1] - A.p[1], B.p[2] - A.p[2]], [D.p[0] - A.p[0], D.p[1] - A.p[1], D.p[2] - A.p[2]])), up = nn[1] < 0 ? [-nn[0], -nn[1], -nn[2]] : nn;
        TRACE.q4({ p: A.p, n: up, c: A.c }, { p: B.p, n: up, c: B.c }, { p: C.p, n: up, c: C.c }, { p: D.p, n: up, c: D.c }); }
      return TRACE; }
    /** le Baron flotte au-dessus du sietch (ligne d'arrivée, juste derrière le départ) : il vous regarde arriver, se balance, respire */
    const BARON3D = sculpterBaron(); BARON3D.spec = .3;
    const VIDE = { f: new Float32Array(10), n: 0 };
    /** v21.36 (Théo) · le Baron s'abîme avec les coups du groupe (pas de sang) : il descend vers le sable, penche, ses suspenseurs grésillent et fument ; vaincu, il gît dans le sable */
    function baron3D() { if (J._baron && J.tete && Math.hypot(J._baron[0] - J.tete.x, J._baron[2] - J.tete.z) > 520 && J.etat === "course") return VIDE; /* loin : rien à dessiner */
      const q = pt(L + S0 + 62, -16), q2 = pt(L + S0 - 60, 0), cap = Math.atan2(-(q2.z - q.z), q2.x - q.x), eb = J._eb || (J._eb = etatBaron()), mal = clamp(1 - eb.pv / (eb.pvMax || BARON_PV), 0, 1), mort = !!eb.battu;
      const trem = mal > .3 && !mort ? Math.sin(J.t * 23) * .25 * mal : 0, bob = mort ? 0 : Math.sin(J.t * .7) * .8 * (1 - mal * .6) + trem, e = 1.45 * (1 + .012 * Math.sin(J.t * 1.3));
      const haut = mort ? 1.2 : 15 - 9 * mal, pench = mort ? 1.15 : .28 * mal + (mal > .3 ? Math.sin(J.t * 1.7) * .04 * mal : 0);
      J._baron = [q.x, q.y + haut + bob, q.z, cap]; BARON3D.M = O.modele(q.x, q.y + haut + bob, q.z, cap + Math.sin(J.t * .23) * .12 * (1 - mal), pench, e);
      if (mal > .15 && J.dust && J.dust.length < 330 && Math.random() < (mort ? .5 : .35 + mal * .6)) {   // fumée noire et étincelles des suspenseurs abîmés
        const k = Math.floor(Math.random() * 4), a2 = k / 4 * Math.PI * 2 + .78, fx = Math.cos(cap), fz = -Math.sin(cap), lx = Math.cos(a2) * 2.4 * e, lz = Math.sin(a2) * 2.4 * e;
        const p0 = [q.x + fx * lx - fz * lz, q.y + haut + bob - .3 * e, q.z + fz * lx + fx * lz], et = Math.random() < .3;
        J.dust.push({ p: p0, v: [(Math.random() - .5) * (et ? 9 : 2), et ? 4 + Math.random() * 5 : 2 + Math.random() * 2, (Math.random() - .5) * (et ? 9 : 2)], t: 0, d: et ? .5 : 2.4, s: et ? 1 : 5 + Math.random() * 5, c: et ? [1, .75, .3] : [.12, .11, .12], a: et ? 1.8 : 1.4, leger: true }); }
      return BARON3D; }
    /** v21.51 · la hauteur minimale de la caméra en (x, z) : au-dessus du sable (CAM_SOL), à plus de « marge » mètres de la peau du ver et du cavalier */
    function hauteurSure(e, marge) {
      const sab = O.sable(e[0], e[2]); let y = (sab === null ? (J.tete ? J.tete.sol : 0) : sab) + CAM_SOL;
      const bord = (cx, cy, cz, R) => { const dx = e[0] - cx, dz = e[2] - cz, m = R + marge, h2 = dx * dx + dz * dz; if (h2 < m * m) y = Math.max(y, cy + Math.sqrt(m * m - h2)); };
      if (J._E) for (const P of J._E) bord(P.c[0], P.c[1], P.c[2], P.R.r * 1.1);
      if (J._rider) bord(J._rider.o[0], J._rider.o[1] + 1.6, J._rider.o[2], 2);
      return y;
    }
    let ap = null;
    const jeu = {
      geos: geosVer(O),
      camera(dt, asp) { J._dt = dt; majJeu(dt); majVer(); J._E = echine(J); J._asp = asp || 1; if (J.camForce) return J.camForce; /* tests seulement (captures) */ const t = J.tete, sec = J.reduit ? 0 : J.secousse, rnd = () => (Math.random() - .5) * sec;
        const pay = J._asp > 1.15, ip = pay ? 1 : 0, cc = J._cc, saut = !cc || Math.hypot(t.x - cc.x, t.z - cc.z) > 30;   // saut : premier image ou téléportation (tests)
        // v21.51 : le cap et la hauteur de la caméra sont lissés (un virage serré, un glissement, une plongée ou une remontée ne la secouent plus)
        let capC = saut ? t.cap : cc.cap; const dCap = t.cap - capC; capC += Math.atan2(Math.sin(dCap), Math.cos(dCap)) * (saut ? 1 : 1 - Math.exp(-dt * 3));
        const base0 = Math.max(t.sol, t.y), base = saut ? base0 : lerp(cc.base, base0, 1 - Math.exp(-dt * 2.2)); J._cc = { x: t.x, z: t.z, cap: capC, base };
        const fx = Math.cos(capC), fz = -Math.sin(capC), rec = CAM_REC[ip] + J.elan * 4, haut = CAM_HAUT[ip] - J.plg * 1.5, av = CAM_AV[ip];
        // le regard : loin devant, à mi-chemin entre « droit devant le ver » et « là où va la piste » (on voit venir le virage)
        const qa = pt(J.s + av, J.u * .5);
        let e = [t.x - fx * rec, base + haut, t.z - fz * rec], c = [lerp(t.x + fx * av, qa.x, .5), lerp(t.sol, qa.y, .5) + 1.5, lerp(t.z + fz * av, qa.z, .5)];
        // au-dessus du CHEMIN du ver (et pas seulement dans l'axe de la tête) : dans un virage serré, le corps reste sous la caméra au lieu de passer à côté, en grand
        const Ek = J._E && J._E[Math.min(J._E.length - 1, Math.round(rec / PAS_VER))]; if (Ek && J._E.length > 3) { e[0] = lerp(e[0], Ek.c[0], .7); e[2] = lerp(e[2], Ek.c[2], .7); }
        c[1] = Math.min(c[1], e[1] - Math.hypot(c[0] - e[0], c[2] - e[2]) * CAM_PENTE);   // une dune qui monte devant : la caméra garde le nez baissé (le ver reste en bas)
        if (J.etat === "fin" && !J.reduit) {   // l'arrivée : la caméra repasse devant, on te voit triompher
          if (J.tFin === undefined) J.tFin = J.t; const k0 = clamp((J.t - J.tFin) / 2.6, 0, 1), k = k0 * k0 * (3 - 2 * k0), a = Math.PI * .78 * k, ca = Math.cos(a), sa = Math.sin(a), bx = -fx * ca + fz * sa, bz = -fz * ca - fx * sa, dist = lerp(rec, 30, k);
          e = [t.x + bx * dist, t.sol + lerp(haut, 7, k) + Math.sin(Math.PI * k) * 8, t.z + bz * dist]; c = [lerp(c[0], t.x, k), lerp(c[1], t.sol + 6, k), lerp(c[2], t.z, k)];
          if (pay) { const f0 = [c[0] - e[0], c[2] - e[2]], l0 = Math.hypot(f0[0], f0[1]) || 1, dec = dist * .38 * k; c = [c[0] - f0[1] / l0 * dec, c[1], c[2] + f0[0] / l0 * dec]; } }   // en paysage : le ver à gauche, le panneau à droite
        if (J.etat === "depart" && !J.reduit) {   // ouverture de cinéma : la caméra commence DEVANT le ver qui jaillit (on voit la gueule et le cavalier), puis tourne pour se placer derrière
          const k0 = clamp((J.t - 1.6) / 2.6, 0, 1), k = k0 * k0 * (3 - 2 * k0), a = Math.PI * .8 * (1 - k), ca = Math.cos(a), sa = Math.sin(a), bx = -fx * ca + fz * sa, bz = -fz * ca - fx * sa, dist = lerp(38, rec, k), kc = k * k;
          e = [t.x + bx * dist, t.sol + lerp(4.5, haut + 2, k) + Math.sin(Math.PI * k) * 14, t.z + bz * dist]; c = [lerp(t.x, c[0], kc), lerp(t.sol + 5.5, c[1], kc), lerp(t.z, c[2], kc)]; }
        if (J.etat === "depart" && !J.reduit && J.t < 1.7 && J._baron) {   // ouverture : d'abord LUI, vu d'en bas, qui vous attend au-dessus du sietch
          const [bx, by, bz, bc] = J._baron, fx2 = Math.cos(bc), fz2 = -Math.sin(bc), k = clamp(J.t / 1.7, 0, 1), d = 40 - 8 * k;
          e = [bx + fx2 * d, by + 4 + 4 * k, bz + fz2 * d]; c = [bx, by + 9, bz]; }
        e = [e[0] + rnd() * 1.2, e[1] + rnd(), e[2] + rnd() * 1.2];
        // v21.51 · la caméra n'entre JAMAIS dans le ver ni sous le sable : d'abord une marge large, atteinte en douceur, puis une marge stricte, immédiate
        const leve = Math.max(0, hauteurSure(e, CAM_MARGE_DOUX) - e[1]); J._leve = lerp(J._leve || 0, leve, 1 - Math.exp(-dt * (leve > (J._leve || 0) ? 8 : 2)));
        e[1] = Math.max(e[1] + J._leve, hauteurSure(e, CAM_MARGE));
        // le point visé, ramené à 40 m sur la même ligne de visée (le plan de coupe proche de piste.js en dépend : jamais de « trou » dans le ver)
        const dv = sousV(c, e), lv = Math.hypot(dv[0], dv[1], dv[2]) || 1; c = add(e, dv, 40 / lv);
        return { e, c, fov: CAM_FOV[ip] + J.elan * .1 }; },
      get anime() { return !(J.etat === "fin" && J.tFin !== undefined && J.t - J.tFin > 4); },   // l'arrivée posée : la 3D s'endort (batterie)
      dynamique() { const m = maillageVer(J); if (m) m.spec = .42; const c = cape(J, J._rider); c.spec = .05; return [m, c, fantome3D(), fantomesAmis3D(), traceSable(), baron3D()]; },
      poussiere() { return poussiereVer(J, J._dt || .016); },
      poses(tt, cam) { const M = O.modele, out = [], t = J.tete; J._cam = cam; if (!t) return out;
        J._rider = null; const E = J._E, er = E && E[Math.round(8 / PAS_VER)];
        if (er && J.plg < .5 && (J.etat !== "depart" || J.emerge > .55)) { const o2 = add(er.c, er.N, er.R.r * .93), cap = Math.atan2(-er.T[2], er.T[0]), F = nrm([er.T[0], 0, er.T[2]]);
          J._rider = { o: o2, F, S: [-F[2], 0, F[0]], U: [0, 1, 0] }; out.push([GV.cavalier, M(o2[0], o2[1], o2[2], cap, 0, 1.6)]); }   // le cavalier, debout sur le dos du ver, derrière la tête
        visage(cam); etiquettes(cam);
        const vis = (s2) => s2 > J.s - 25 && s2 < J.s + 420;
        for (const r of J.P.rocs) if (vis(r.s)) { const q = pt(r.s, r.u); out.push([GV.roc, M(q.x, q.y - .3, q.z, r.cap, 0, r.e)]); }
        // v21.51 · l'annonce : ≈ 2 s avant un rocher, des chevrons rouges clignotent au sol sur son couloir, juste devant lui (éteintes quand on arrive dessus)
        const vA = Math.max(J.v, V3 * .6), pul = .85 + .15 * Math.sin(tt * 12);
        if (J.etat === "course") for (const r of J.P.rocs) { const d = r.s - J.s; if (r.touche || d > vA * ALERTE_T || d - r.e - 9 < 14) continue; /* éteint une fois le panneau tout près : il ne masque jamais la vue */ if (!r.annonce) r.annonce = { t: J.chrono, d }; const q = pt(r.s - r.e - 9, COULOIRS[r.voie]);
          out.push([GV.alerte, M(q.x, q.y + .2, q.z, Math.atan2(-q.tz, q.tx), 0, 1.7 * pul)]); }
        for (const q of J.P.epice) if (!q.pris && vis(q.s)) { const p = pt(q.s, q.u), b = 1 + .15 * Math.sin(tt * 6 + q.s); out.push([GV.epice, M(p.x, p.y + 1 + .3 * Math.sin(tt * 3 + q.s), p.z, tt, 0, b)]); }
        for (const b of J.P.balises) if (vis(b.s)) { const q = pt(b.s, b.u); out.push([GV.balise, M(q.x, q.y, q.z, Math.atan2(-q.tz, q.tx), 0, 1)]); }
        for (const m of J.P.marteleurs) if (vis(m.s)) { const q = pt(m.s, m.u); out.push([GV.marteleur, M(q.x, q.y + (m.pris ? 0 : Math.abs(Math.sin(tt * 5)) * .6), q.z, 0, 0, 1.4)]); }
        for (const b of J.P.bombes) if (vis(b.s)) { b.c.forEach(c => { if (!c.actif) return; const q = pt(b.s, c.u), pul = 5.5 + Math.sin(tt * 7) * .6; out.push([GV.cible, M(q.x, q.y + .05, q.z, 0, 0, pul)]); });
          const av = clamp((J.s - (b.s - 260)) / 300, 0, 1), q = pt(b.s - 40 + av * 120, Math.sin(av * 3) * 10); out.push([GV.orni, M(q.x, q.y + 26 - av * 6, q.z, Math.atan2(-q.tz, q.tx), 0, 1.3)]); }
        for (const b of J.P.boucliers) if (vis(b.s)) for (let u = -LARG - 2; u <= LARG + 2; u += 4.4) { const q = pt(b.s, u); out.push([GV.bouclier, M(q.x, q.y, q.z, Math.atan2(-q.tz, q.tx), 0, 1)]); }
        if (J.s > L + S0 - 420) { const q = pt(L + S0 - 6, 0); out.push([GV.portail, M(q.x, q.y, q.z, Math.atan2(-q.tz, q.tx), 0, 1)]); }
        return out; }
    };
    ap = Piste.monter(o.querySelector(".ver-3d"), { circuit: "silverstone", mode: "3d", camera: "helico", voitures: [], sansVoitures: true, ambiance: "aube", jeu });
    J.api = ap; if (!ap || ap.type !== "3d") { try { if (ap) ap.detruire(); } catch (e) { } J.api = null; throw new Error("pas de 3D"); }
    const tourne = o.querySelector(".ver-tourne"), debout = () => innerHeight > innerWidth * 1.05;
    J.orient = () => { if (!debout() && J.attente) { J.attente = false; tourne.classList.remove("on"); } };
    addEventListener("resize", J.orient);
    setTimeout(() => { if (JEU !== J || !debout() || J.etat !== "depart" || J.t > 1.5) return; J.attente = true; tourne.classList.add("on"); }, 350);
    tourne.querySelector("button").addEventListener("click", () => { J.attente = false; tourne.classList.remove("on"); });
  }

  /* ---------- le dessin ---------- */
  function dessiner() {
    const J = JEU, g = J.g, W = J.W, H = J.H, d = J.dpr;
    g.setTransform(d, 0, 0, d, 0, 0);
    const sec = J.reduit ? 0 : J.secousse, sx = (Math.random() - .5) * sec * 9, sy = (Math.random() - .5) * sec * 7; g.save(); g.translate(sx, sy);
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
      ".ver-fn{position:absolute;left:0;top:0;z-index:2;pointer-events:none;opacity:0;font:700 12px/1.1 system-ui,sans-serif;color:#fff;background:var(--c);padding:3px 8px;border-radius:999px;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.45);text-shadow:0 1px 2px rgba(0,0,0,.5)}" +
      ".ver-visage{position:absolute;left:0;top:0;z-index:2;pointer-events:none;opacity:0;transition:opacity .25s;filter:drop-shadow(0 3px 6px rgba(0,0,0,.55))}.ver-visage .av{width:100%;height:100%;display:block;background:none;box-shadow:none}.ver-visage .av::before{display:none}.ver-visage svg{width:100%;height:100%}" +
      ".ver-pil{width:40px;height:40px;flex:none;border-radius:50%;overflow:hidden;box-shadow:0 0 0 2px #E8B04A,0 2px 8px rgba(0,0,0,.5)}.ver-pil .av{width:100%;height:100%;display:block}.ver-pil svg{width:100%;height:100%}" +
      ".ver-ecart{display:none;padding:3px 9px;border-radius:999px;font:800 14px/1.2 system-ui,sans-serif;white-space:nowrap;background:rgba(0,0,0,.45)}.ver-ecart.on{display:inline-block}.ver-ecart.av{color:#6CF59A}.ver-ecart.ret{color:#FF8A70}" +
      ".ver-ov.fini .ver-x,.ver-ov.fini .ver-prog{visibility:hidden}@media (orientation:portrait){.ver-ov .ver-msg.gros{font-size:48px}}.ver-split{white-space:nowrap;display:block}" +
      ".ver-msg{z-index:4}.ver-msg.fin{max-height:calc(100% - 24px);overflow-y:auto;overscroll-behavior:contain}" +
      "@media (orientation:landscape) and (max-height:560px){.ver-msg.fin{left:auto;right:calc(env(safe-area-inset-right,0px) + 14px);top:calc(50% + 24px);max-height:calc(100% - 66px);transform:translateY(-50%);width:min(46vw,400px);gap:5px;padding:12px 14px;font-size:13.5px}.ver-msg.fin.on{transform:translateY(-50%)}.ver-msg.fin .ver-t{font-size:34px}}" +
      ".ver-hud{z-index:10}.ver-tourne{position:absolute;inset:0;z-index:9;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;text-align:center;background:rgba(10,7,5,.82);color:#FFF3E0;backdrop-filter:blur(3px)}.ver-tourne.on{display:flex}" +
      ".ver-tourne b{font:800 22px/1.2 system-ui,sans-serif}.ver-tourne small{font-size:14px;opacity:.85}.ver-tel{font-size:54px;display:inline-block;animation:verTel 1.8s ease-in-out infinite}" +
      ".ver-tourne button{margin-top:14px;padding:10px 18px;border-radius:999px;border:1px solid rgba(255,224,138,.5);background:transparent;color:#FFE08A;font:600 14px/1 system-ui,sans-serif;pointer-events:auto}" +
      "@keyframes verTel{0%,20%{transform:rotate(0)}50%,70%{transform:rotate(-90deg)}100%{transform:rotate(0)}}@media (prefers-reduced-motion:reduce){.ver-tel{animation:none}}" +
      ".ver-hud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 10px);left:12px;right:12px;display:flex;align-items:center;gap:10px;color:#FFF3E0;text-shadow:0 1px 3px rgba(0,0,0,.6);pointer-events:none}" +
      ".ver-chr{font:800 26px/1 system-ui,sans-serif;font-variant-numeric:tabular-nums}.ver-rec{font:600 13px system-ui,sans-serif;opacity:.85;flex:1}" +
      ".ver-x{pointer-events:auto;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(20,12,20,.45);color:#fff;font-size:16px}" +
      ".ver-prog{position:absolute;top:calc(env(safe-area-inset-top,0px) + 58px);left:12px;right:12px;height:4px;border-radius:4px;background:rgba(255,255,255,.18);pointer-events:none}.ver-prog i{display:block;height:100%;width:0;border-radius:4px;background:linear-gradient(90deg,#FFB45A,#FFE6A6)}" +
      ".ver-bas{position:absolute;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);display:flex;align-items:flex-end;justify-content:space-between;pointer-events:none}" +
      ".ver-ep{font:700 16px system-ui,sans-serif;color:#FFE6A6;text-shadow:0 1px 3px rgba(0,0,0,.6)}.ver-elan{display:flex;flex-direction:column;gap:6px}.ver-jauge{display:block;width:120px;height:8px;border-radius:8px;background:rgba(0,0,0,.4);border:1px solid rgba(255,230,170,.45);overflow:hidden}.ver-jauge i{display:block;height:100%;width:0;background:linear-gradient(90deg,#FFB040,#FFF0B0);transition:width .15s}" +
      ".ver-plonge{pointer-events:auto;width:84px;height:84px;border-radius:50%;border:2px solid rgba(255,230,170,.8);background:rgba(60,30,20,.55);color:#FFE6A6;font:800 26px/1 system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}" +
      ".ver-plonge small{font:700 11px system-ui,sans-serif;letter-spacing:.04em}.ver-plonge.sous{background:rgba(255,180,90,.55);color:#2A1408}.ver-plonge.attente{opacity:.45}" +
      ".ver-msg{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%) scale(.9);opacity:0;transition:opacity .25s,transform .25s;color:#FFF3E0;font:800 22px/1.2 system-ui,sans-serif;text-align:center;text-shadow:0 2px 8px rgba(0,0,0,.6);pointer-events:none;width:min(88vw,420px)}" +
      ".ver-msg.on{opacity:1;transform:translate(-50%,-50%) scale(1)}.ver-msg.gros{font-size:64px}" +
      ".ver-msg.fin{pointer-events:auto;display:flex;flex-direction:column;gap:8px;align-items:center;background:rgba(30,16,22,.82);border:1px solid rgba(255,210,150,.35);border-radius:18px;padding:18px 16px;font-size:15px;font-weight:600;backdrop-filter:blur(6px)}" +
      ".ver-k{font:700 12px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#FFC67E}.ver-t{font:800 46px/1 system-ui,sans-serif;font-variant-numeric:tabular-nums}.ver-msg.fin small{opacity:.8;font-weight:500}" +
      ".ver-bts{display:flex;gap:10px;margin-top:6px}.ver-bts button{min-width:110px;padding:11px 14px;border-radius:12px;border:1px solid rgba(255,230,170,.5);background:rgba(255,255,255,.08);color:#FFF3E0;font:700 15px system-ui,sans-serif}.ver-bts .ver-rejouer{background:#E8893E;border-color:#E8893E;color:#1A0E08}" +
      ".ver-bloc{margin:0 0 12px}.ver-entree{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;padding:11px 14px;border-radius:14px;cursor:pointer;background:linear-gradient(100deg,#3A1F2E,#7A3F2E 60%,#C9733E);color:#FFF1DC;font:700 14px/1.25 system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.18)}" +
      ".ver-split{font:800 40px/1 system-ui,sans-serif}.ver-split.av{color:#6CF59A}.ver-split.ret{color:#FF8A70}.ver-3d{position:absolute;inset:0}.ver-3d canvas{width:100%!important;height:100%!important}.ver-tempete{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 40%,rgba(230,160,90,.35),rgba(200,120,60,.85));transition:opacity .4s}" +
      ".ver-vit{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(ellipse at 50% 55%,rgba(255,200,80,0) 55%,rgba(255,190,70,.45))}" +
      ".ver-aide{display:block;margin-top:8px;font:600 14px/1.45 system-ui,sans-serif}.vb-proto{opacity:.7!important;font-size:11px!important}.vb-proto b{opacity:1;color:#FFC67E}.ver-baron{width:100%;margin-top:4px}.vb{display:flex;gap:10px;align-items:center;text-align:left;width:100%}.vb-img{flex:none;width:54px;height:54px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.4));animation:vb-flotte 3s ease-in-out infinite}.vb-img svg{width:100%;height:100%}" +
      "@keyframes vb-flotte{50%{transform:translateY(-3px)}}@media (prefers-reduced-motion:reduce){.vb-img{animation:none}}" +
      ".vb-c{display:flex;flex-direction:column;gap:4px;flex:1;min-width:0}.vb-c b{font:800 14px system-ui,sans-serif}.vb-c small{font:500 12px system-ui,sans-serif;opacity:.85}.vb-coup{font:700 13px system-ui,sans-serif;font-style:normal;color:#FFC67E}" +
      ".vb-bar{display:block;height:9px;border-radius:9px;background:rgba(0,0,0,.35);overflow:hidden;border:1px solid rgba(255,255,255,.15)}.vb-bar i{display:block;height:100%;background:linear-gradient(90deg,#8B1A1A,#E0402F);border-radius:9px;transition:width .8s}" +
      ".vb-entree{all:unset;box-sizing:border-box;display:block;width:100%;margin-top:8px;padding:10px 12px;border-radius:14px;cursor:pointer;background:linear-gradient(100deg,#15131A,#3A1E24);color:#F4E6E0;box-shadow:0 2px 10px rgba(0,0,0,.18)}.vb-entree:focus-visible{outline:2px solid var(--accent,#4C9AFF);outline-offset:2px}" +
      ".vb-ov{display:flex;align-items:center;justify-content:center;background:rgba(10,8,14,.72);padding:16px}.vb-fiche{width:min(100%,400px);background:#1E1820;color:#F4E6E0;border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px}" +
      ".vb-coups{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}.vb-coups .vb-ess{display:block;font:500 11px system-ui,sans-serif;opacity:.7}.vb-coups li{display:grid;grid-template-columns:1fr auto 56px;gap:8px;font:600 14px system-ui,sans-serif;padding:6px 8px;border-radius:8px;background:rgba(255,255,255,.05)}.vb-coups li.moi{background:rgba(232,137,62,.22)}.vb-coups b{text-align:right;color:#FF8A70}" +
      ".vb-note{margin:0;font:500 12px system-ui,sans-serif;opacity:.7}.vb-f{align-self:center;min-width:120px;padding:10px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;font:700 15px system-ui,sans-serif}" +
      ".ver-entree small{display:block;font-weight:500;opacity:.85;font-size:12px}.ver-entree .ver-ico{font-size:24px}.ver-entree:focus-visible{outline:2px solid var(--accent,#4C9AFF);outline-offset:2px}";
    document.head.appendChild(s);
  }

  /* ---------- le boss d'équipe (prototype : coups des autres inventés, chacun frappe avec son meilleur chrono) ---------- */
  const BARON_PV = 600, FAUX_COUPS = [["Pilote A", 77.0], ["Pilote B", 80.4], ["Pilote C", 79.1], ["Pilote D", null]];
  /** le coup d'un chrono : 5 par seconde sous 100 s, de 20 à 200 (une course normale, ~75 s : ~125 ; il faut les 5 pilotes pour 600 PV) */
  const degats = t => t > 0 ? Math.round(clamp((100 - t) * 5, 20, 200)) : 0;
  /* v21.34 · branché au serveur (Ver.js, V106) : le meilleur chrono du mois de chaque pilote ; tant que le serveur ne répond pas (pas encore mis en ligne,
     hors connexion), le prototype garde ses coups inventés et le dit */
  let SRV = null, SRV_T = 0;
  const moiNom = () => (typeof ETAT !== "undefined" && ETAT && ETAT.moi) || "Théo";
  async function chargerBaron(force) {
    if (!force && Date.now() - SRV_T < 60000) return; SRV_T = Date.now();
    try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "ver", op: "etat" }, 15000) : null; if (r && r.ok && Array.isArray(r.coups)) { SRV = r; poserEntreeVer(); } } catch (e) { }
  }
  /* ---------- v21.42 (Théo) · les fantômes des amis : le chemin du meilleur tour, 2 caractères par position (base 64 « url ») ----------
     position = [s (mètres le long du tracé), u (écart latéral, −LARG..+LARG)] toutes les dt secondes de course (sans les pénalités) ;
     s avance par pas de dt × 2,5 m (0..63 pas : jusqu'à 157 km/h, le ver va moins vite), u en 64 crans ; 600 positions au plus (serveur V108). */
  const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  function coderTrace(tr) {
    if (!Array.isArray(tr) || tr.length < 10) return null; const k = Math.ceil(tr.length / 600), dt = Math.round(.2 * k * 100) / 100; if (dt > 1) return null;
    const unite = dt * 2.5; let sr = S0, c = "";
    for (let i = 0; i < tr.length; i += k) { const [s2, u] = tr[i], d = clamp(Math.round((s2 - sr) / unite), 0, 63); sr += d * unite;
      c += B64[d] + B64[clamp(Math.round((u + LARG) / (2 * LARG) * 63), 0, 63)]; }
    return c.length >= 20 ? { dt, c } : null;
  }
  function decoderTrace(f) {
    const c = String(f && f.c || ""), dt = +f.dt; if (!(dt >= .2 && dt <= 1) || c.length < 20 || c.length % 2) return null;
    const unite = dt * 2.5, out = []; let sr = S0;
    for (let i = 0; i < c.length; i += 2) { const d = B64.indexOf(c[i]), q = B64.indexOf(c[i + 1]); if (d < 0 || q < 0) return null; sr += d * unite; out.push([sr, q / 63 * 2 * LARG - LARG]); }
    return out;
  }
  let FANT_SRV = [], FANT_T = 0;
  async function chargerFantomes() {
    if (Date.now() - FANT_T < 30000) return; FANT_T = Date.now();
    try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "ver", op: "etat", fantomes: 1 }, 15000) : null;
      if (r && r.ok && Array.isArray(r.coups)) { SRV = r; SRV_T = Date.now(); if (Array.isArray(r.fantomes)) FANT_SRV = r.fantomes; } } catch (e) { }
  }
  /** la couleur du pilote dans l'appli (sa couleur au classement) ; sinon une couleur de secours */
  function hexAmi(nom, i) { try { const c = String(couleurReelle(couleur(nom)) || "").trim(); if (/^#[0-9a-f]{6}$/i.test(c)) return c; if (/^#[0-9a-f]{3}$/i.test(c)) return "#" + c.slice(1).split("").map(x => x + x).join(""); } catch (e) { } return COUL_AMIS[(i < 0 ? 0 : i) % 5]; }
  const COUL_AMIS = ["#4C9AFF", "#2BB6A3", "#B3344F", "#F2994A", "#B4E33D"];
  /** les amis qui ont un fantôme ce mois-ci (jamais le mien : il est sur l'appareil) : [{ nom, t, dt, F, hex }] */
  function amisFantomes() {
    const moi = moiNom(), noms = (typeof D !== "undefined" && D && D.personnes || []).map(p => p.nom);
    return FANT_SRV.filter(f => f && f.nom && f.nom !== moi).map(f => { const F = decoderTrace(f), i = noms.indexOf(f.nom); return F && F.length > 5 ? { nom: f.nom, t: f.t, dt: +f.dt, F, hex: hexAmi(f.nom, i) } : null; }).filter(Boolean).slice(0, 6);
  }
  window.__VER_TRACE = { coder: coderTrace, decoder: decoderTrace, amis: () => FANT_SRV };   // tests seulement
  async function envoyerCoup(t) {
    if (window.__VER_SANS_ENVOI) return;   /* v21.42 : aperçu admin d'un mini-jeu : le tour ne part jamais au serveur */
    const J = JEU, tr = J && J.mode3d && Array.isArray(J.trace) ? coderTrace(J.trace) : null;
    try { const r = typeof posterAdmin === "function" ? await posterAdmin(Object.assign({ action: "ver", op: "coup", temps: Math.round(t * 10) / 10, mois: (J && J.moisDepart) || MOIS_K }, tr ? { trace: tr } : {}), 15000) : null;
      if (!r || !r.ok) { const b = document.querySelector(".ver-msg.fin .ver-baron"); if (b) b.insertAdjacentHTML("beforeend", '<small class="vb-pasenv">⚠️ ' + (r && r.erreur === "reseau" ? "Pas de réseau : ce tour n'est pas parti au Baron. Rejoue quand le réseau revient." : "Le serveur n'a pas reçu ce tour : rejoue pour frapper.") + "</small>"); }
      if (r && r.ok && Array.isArray(r.coups)) { SRV = r; SRV_T = Date.now(); if (JEU) JEU._eb = null; const b = document.querySelector(".ver-msg.fin .ver-baron"); if (b) b.innerHTML = window.VER_APRES(t, true); poserEntreeVer();
        try { if (typeof chargerMJ === "function") chargerMJ(true); } catch (e) { } } } catch (e) { }   /* v21.42 : la carte du mini-jeu de janvier se met à jour */
  }
  window.__VER_COUP = envoyerCoup;
  function etatBaron() {
    const moi = +lire(CLE_RECORD) || 0;
    if (SRV) { const nm = moiNom(), mm = SRV.mois === MOIS_K ? moi : 0, coups = SRV.coups.map(c => { const mien = c.nom === nm, t = mien && mm && (!c.t || mm < c.t) ? mm : c.t; return { n: c.nom, t: t || null, d: degats(t || 0), moi: mien, e: Math.floor(+c.essais) || 0 }; });   // ✋ essais du mois (serveur)
      const total = coups.reduce((a, c) => a + c.d, 0), pvMax = SRV.pvMax || BARON_PV; return { coups, total, pvMax, pv: Math.max(0, pvMax - total), battu: total >= pvMax, direct: true, mois: SRV.mois }; }
    if (verTous()) {   // v21.42 : un joueur ne voit jamais de coups inventés : les vrais pilotes, en attendant le serveur
      const nm = moiNom(), noms = (typeof D !== "undefined" && D && D.personnes || []).map(p => p.nom), coups = noms.map(n => ({ n, t: n === nm && moi ? moi : null, d: n === nm ? degats(moi) : 0, moi: n === nm }));
      const total = coups.reduce((a, c) => a + c.d, 0); return { coups, total, pvMax: BARON_PV, pv: Math.max(0, BARON_PV - total), battu: false, charge: true, mois: MOIS_K }; }
    const coups = FAUX_COUPS.map(([n, t]) => ({ n, t, d: degats(t) })).concat([{ n: "Toi", t: moi || null, d: degats(moi), moi: true }]);
    const total = coups.reduce((a, c) => a + c.d, 0); return { coups, total, pvMax: BARON_PV, pv: Math.max(0, BARON_PV - total), battu: total >= BARON_PV };
  }
  /** le trophée du monde (envoyé par le serveur avec le mini-jeu du mois ; rien d'écrit en dur ici) */
  function trophee() { try { const t = MJ && MJ.courant && MJ.courant.recompense && MJ.courant.recompense.trophee; if (t && t.nom) return "Trophée " + (t.ico || "🏆") + " « " + t.nom + " »"; } catch (e) { } return "Le trophée du monde"; }
  const MOIS_L = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const finMois = k => { const a = Math.floor(k / 100), m = k % 100; return new Date(a, m, 0).getDate() + " " + MOIS_L[m - 1]; };
  const SVG_BARON = '<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="vb-g" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#5B5560"/><stop offset="1" stop-color="#15131A"/></radialGradient>' +
    '<radialGradient id="vb-s" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#7A6CFF" stop-opacity=".55"/><stop offset="1" stop-color="#7A6CFF" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse cx="60" cy="108" rx="30" ry="9" fill="url(#vb-s)"/>' +
    '<path d="M24 76 Q20 42 60 40 Q100 42 96 76 Q94 100 60 101 Q26 100 24 76Z" fill="url(#vb-g)" stroke="#8B1A1A" stroke-width="2.5"/><path d="M34 62 Q60 54 86 62" stroke="#8B1A1A" stroke-width="3" fill="none"/>' +
    '<circle cx="60" cy="27" r="17" fill="#D9C9BE"/><path d="M50 22 l7 3 M70 22 l-7 3" stroke="#3A2626" stroke-width="2.4" stroke-linecap="round"/><circle cx="54" cy="28" r="2" fill="#C0281C"/><circle cx="66" cy="28" r="2" fill="#C0281C"/>' +
    '<path d="M53 37 Q60 34 67 37" stroke="#5A3030" stroke-width="2" fill="none"/></svg>';
  function htmlBaron(e, coupMoi, voir) {
    const part = clamp(e.pv / (e.pvMax || BARON_PV), 0, 1);
    return '<div class="vb">' + '<span class="vb-img">' + SVG_BARON + "</span><span class=\"vb-c\"><b>" + (e.battu ? "👹 Le Baron est vaincu !" : "👹 Le Baron Harkonnen") + "</b>" +
      '<span class="vb-bar" role="progressbar" aria-label="Vie du Baron" aria-valuemin="0" aria-valuemax="' + (e.pvMax || BARON_PV) + '" aria-valuenow="' + e.pv + '"><i style="width:' + (part * 100).toFixed(1) + '%"></i></span>' +
      "<small>" + (e.battu ? trophee() + " pour tout le groupe 🏆" : e.pv + " / " + (e.pvMax || BARON_PV) + " points de vie · ensemble, faites-le tomber d'ici le " + (e.mois ? finMois(e.mois) : "31 janvier")) + "</small>" +
      '<small class="vb-proto">' + (e.direct ? "En direct · le meilleur chrono du mois de chacun" : e.charge ? "Chargement des coups du groupe…" : "Prototype : coups des autres inventés") + (voir ? " · <b>› Voir les coups</b>" : "") + "</small>" + (coupMoi || "") + "</span></div>";
  }
  /** ✋ « 23 essais » (texteEssais : js/9-minijeux.js) */
  const essais = n => typeof texteEssais === "function" ? texteEssais(n) : (n > 0 ? n + " essai" + (n > 1 ? "s" : "") : "");
  function htmlCoups(e) { const avecE = e.direct && e.coups.some(c => c.e > 0);
    return '<ul class="vb-coups">' + e.coups.slice().sort((a, b) => b.d - a.d).map(c => "<li" + (c.moi ? ' class="moi"' : "") + "><span>" + (typeof esc === "function" ? esc(c.n) : c.n) + (e.direct && c.e > 0 ? '<small class="vb-ess">' + essais(c.e) + "</small>" : "") + "</span><span>" + (c.t ? fmt(c.t) : "pas encore couru") + "</span><b>" + (c.d ? "−" + c.d : "—") + "</b></li>").join("") + "</ul><p class=\"vb-note\">" + (e.direct ? "Chacun frappe avec son meilleur chrono du mois (pas la somme de ses courses)." : "Prototype : les coups des autres pilotes sont inventés. Chacun frappe avec son meilleur chrono du mois.") + "</p>" +
    (avecE ? '<p class="vb-note">✋ ' + (typeof AIDE_ESSAIS === "string" ? AIDE_ESSAIS : "essais = parties jouées ce mois-ci, comptées depuis le 2 décembre") + "</p>" : ""); }
  window.VER_APRES = function (t, dedans) {
    if (!dedans) envoyerCoup(t);   // le tour part au serveur (meilleur chrono du mois) ; la fiche se met à jour à la réponse
    const avant = window.__BARON_AVANT || 0, e = etatBaron(), coup = degats(+lire(CLE_RECORD) || 0);
    const gagne = coup - avant, h = htmlBaron(e, '<em class="vb-coup">' + "⚔️ Ton coup : " + coup + " dégâts" + (gagne > 0 && avant > 0 ? " (+" + gagne + ", record battu)" : "") + "<br><small>ton meilleur chrono du mois, pas la somme des courses" + (SRV && SRV.mois === MOIS_K && SRV.mesEssais > 0 ? " · ✋ " + essais(SRV.mesEssais) + " ce mois-ci" : "") + "</small>" + "</em>");
    return dedans ? h : '<div class="ver-baron">' + h + "</div>";
  };
  function ouvrirCoups() { styleVer(); chargerBaron(true); const e = etatBaron(), o = document.createElement("div"); o.className = "ver-ov vb-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Le Baron Harkonnen");
    o.innerHTML = '<div class="vb-fiche">' + htmlBaron(e) + htmlCoups(e) + '<button type="button" class="vb-f">Fermer</button></div>'; document.body.appendChild(o);
    o.addEventListener("click", ev => { if (ev.target === o || ev.target.closest(".vb-f")) o.remove(); }); }

  /* ---------- l'entrée : une carte en haut du Podium, pour l'ADMIN seulement (prototype secret) ---------- */
  function adminVer() { try { return typeof apercuAutorise === "function" && apercuAutorise() && !(typeof vueJoueur === "function" && vueJoueur()); } catch (e) { return false; } }
  /** v21.42 : le mois où le ver est le mini-jeu, il est ouvert à tous */
  function verTous() { try { return typeof verPourTous === "function" && verPourTous(); } catch (e) { return false; } }
  function poserEntreeVer() {
    try {
      const v = document.querySelector("#v-trophees"); if (!v) return; let el = v.querySelector(":scope > .ver-bloc");
      const tous = verTous(); if (!tous && !adminVer()) { if (el) el.remove(); return; }
      styleVer(); chargerBaron(); chargerFantomes();
      if (!el) { el = document.createElement("div"); el.className = "ver-bloc";
        el.addEventListener("click", ev => { if (ev.target.closest(".ver-entree")) ouvrirVer(); else if (ev.target.closest(".vb-entree")) ouvrirCoups(); }); }
      const h = '<button type="button" class="ver-entree"><span class="ver-ico" aria-hidden="true">🪱</span><span>Chevaucher le ver<small>' + (tous ? "🎲 Mini-jeu du mois · rejoue autant que tu veux" : "Prototype de janvier · visible par toi seul (admin)") + '</small></span></button>' +
        '<button type="button" class="vb-entree" aria-label="Le Baron Harkonnen : voir les coups du groupe">' + htmlBaron(etatBaron(), "", true) + "</button>";
      if (el._h !== h) { el.innerHTML = h; el._h = h; }
      const av = v.querySelector(":scope > .av-bloc"); if (av) { if (av.nextSibling !== el) av.after(el); } else if (v.firstChild !== el) v.prepend(el);
    } catch (e) { /* jamais bloquant */ }
  }
  if (typeof window.rendreTrophees === "function") { const f0 = window.rendreTrophees; window.rendreTrophees = function () { const r = f0.apply(this, arguments); poserEntreeVer(); return r; }; }
  window.ouvrirVer = ouvrirVer; window.fermerVer = fermerVer; window.ouvrirCoupsBaron = ouvrirCoups; window.__BARON = etatBaron; window.poserEntreeVer = poserEntreeVer;
  window.__VER = () => JEU;
  poserEntreeVer();   // tests seulement : l'état de la course
})();
