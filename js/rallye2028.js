/* Le Grand Rallye 2028 — Sous-application Podium 2028 (Admin seul, lecture seule) */
(function () {
  "use strict";

  const BOARD_W = 430;
  const BOARD_H = 764;
  const GOT_POINTS = [
    { p: 0, x: 215, y: 690 },
    { p: 8, x: 256, y: 616 },
    { p: 19, x: 328, y: 522 },
    { p: 35, x: 212, y: 426 },
    { p: 52, x: 294, y: 316 },
    { p: 68, x: 232, y: 236 },
    { p: 83, x: 312, y: 176 },
    { p: 96, x: 274, y: 128 },
    { p: 100, x: 274, y: 112 },
  ];

  const SPACES = [
    { id: "start", progress: 4, kind: "start", shortTag: "DÉPART", label: "Départ · Winterfell", desc: "Les 5 voitures partent de Winterfell selon l'ordre du classement." },
    { id: "ev1", progress: 19, kind: "event", shortTag: "RAVIT.", label: "Auberge du Carrefour", desc: "Active la carte Turbo posée pour accorder +4 % sur La Route du Nord." },
    { id: "t1", progress: 35, kind: "trial1", shortTag: "ÉPR. 1", autoDay: 8, label: "Case Épreuve 1 · Bois des Dieux", desc: "Dès la 1re F1 sur la case (ou auto le 8), l'épreuve Forge de Verredragon s'ouvre dans Jeux." },
    { id: "surp", progress: 52, kind: "surprise", shortTag: "ALÉA", label: "Pont sur la Nera gelée", desc: "Tire un événement Mario Party du Nord : courant favorable, verglas ou cor de la Garde." },
    { id: "t2", progress: 68, kind: "trial2", shortTag: "ÉPR. 2", autoDay: 16, label: "Case Épreuve 2 · La Route Royale", desc: "Dès la 1re F1 sur la case (ou auto le 16), l'épreuve Balistes de Châteaunoir s'ouvre dans Jeux." },
    { id: "boost", progress: 83, kind: "boost", shortTag: "CRIT. ×2", label: "Feu Grégeois · Relais critique", desc: "Arme un critique ×2 pour la prochaine épreuve ou déclenche une salve directe de -140 PV." },
    { id: "boss", progress: 96, kind: "boss", shortTag: "BOSS", label: "Le Mur · Boss Commun", desc: "Sprint boursier J29–J30 devant Châteaunoir et cérémonie collective." },
  ];

  const SURPRISES = [
    { label: "Vent du Loup Blanc", detail: "Courant favorable sur la plaine : +5 % d'avance.", progressDelta: 5, bossDamage: 0 },
    { label: "Cor de la Garde de Nuit", detail: "Charge coordonnée des 5 maisons : -110 PV au Roi de la Nuit.", progressDelta: 0, bossDamage: 110 },
    { label: "Verglas de la Nera", detail: "Plaque de glace : -3 % d'allure, mais -40 PV sur Viserion.", progressDelta: -3, bossDamage: 40 },
    { label: "Cache d'Obsidienne", detail: "Ravitaillement sous la neige : +3 % sur la route et -70 PV au Boss.", progressDelta: 3, bossDamage: 70 },
  ];

  const TRIALS = {
    trial1: {
      id: "trial1",
      title: "Épreuve 1 · Forge de Verredragon",
      subtitle: "Débloquée au 35 % ou automatiquement le 8 janvier",
      instruction: "Frappez exactement lorsque l'anneau d'or converge sur le noyau d'obsidienne (3 salves).",
      verb: "Frapper",
      accent: "#5EEAD4",
    },
    trial2: {
      id: "trial2",
      title: "Épreuve 2 · Balistes de Châteaunoir",
      subtitle: "Débloquée au 68 % ou automatiquement le 16 janvier",
      instruction: "Tirez au moment exact où Viserion traverse la zone de visée verte (3 tirs).",
      verb: "Tirer",
      accent: "#38BDF8",
    },
  };

  const FALLBACK_PILOTS = [
    { id: "theo", nom: "Théo", number: "01", color: "#4C9AFF", rate: 1.06, market: 4.8, card: "Turbo", baseDmg: 240 },
    { id: "kevin", nom: "Kévin", number: "07", color: "#2FD1C0", rate: 0.94, market: 5.4, card: "Aspiration", baseDmg: 215 },
    { id: "clement", nom: "Clément", number: "14", color: "#B3344F", rate: 0.87, market: 2.1, card: "Pneus pluie", baseDmg: 195 },
    { id: "devlin", nom: "Devlin", number: "23", color: "#FF8A3D", rate: 0.99, market: 3.3, card: "Pari", baseDmg: 205 },
    { id: "nicolas", nom: "Nicolas", number: "44", color: "#B4E33D", rate: 0.78, market: -0.6, card: "Turbo", baseDmg: 150 },
  ];

  const state = {
    subTab: "bourse",
    day: 12,
    autoPlay: false,
    autoTimer: null,
    theoBoost: 4,
    theoBonusDamage: 0,
    wildfireArmed: false,
    completedSpaces: {},
    completedTrials: {},
    selectedSpaceId: "t1",
    selectedPilotIdx: 0,
    lastSurprise: null,
    toast: null,
    toastTimer: null,
    bossHit: null,
    logs: [{ day: 1, text: "Départ de Winterfell · Aperçu Admin 2028 prêt." }],
    openedTrialId: null,
    ceremonyOpen: false,
    miniGame: {
      raf: null,
      round: 1,
      score: 0,
      phase: "ready",
      pulse: 0,
      dir: 1,
      visorPos: 0.15,
      visorDir: 1,
      feedback: "",
      totalDamage: 0,
    },
  };

  function safeEsc(s) {
    if (typeof esc === "function") return esc(String(s == null ? "" : s));
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function resolvePilots() {
    try {
      const list = window.D && Array.isArray(window.D.personnes) && window.D.personnes.length > 0
        ? window.D.personnes.slice(0, 6)
        : null;
      if (!list) return FALLBACK_PILOTS;
      return list.map(function (p, idx) {
        const nom = p.nom || FALLBACK_PILOTS[idx % FALLBACK_PILOTS.length].nom;
        const fb = FALLBACK_PILOTS.find(function (f) { return f.nom.toLowerCase() === nom.toLowerCase(); }) || FALLBACK_PILOTS[idx % FALLBACK_PILOTS.length];
        let col = fb.color;
        let num = fb.number;
        try {
          if (typeof couleur === "function") col = couleur(nom) || col;
        } catch {}
        try {
          if (typeof equipDe === "function") {
            const eq = equipDe(nom);
            if (eq && eq.numero != null && String(eq.numero).trim()) {
              num = String(eq.numero).padStart(2, "0");
            }
          }
        } catch {}
        let realPerf = fb.market;
        try {
          const hist = (window.D && (window.D.hist || window.D.mois)) || null;
          if (Array.isArray(hist) && hist.length > 0) {
            const last = hist[hist.length - 1];
            const val = (last && last.perf && last.perf[nom] != null) ? last.perf[nom] : (last ? last[nom] : undefined);
            if (typeof val === "number" && isFinite(val)) realPerf = val;
          }
        } catch {}
        return {
          id: fb.id + "_" + idx,
          nom: nom,
          number: num,
          color: col,
          rate: fb.rate,
          market: realPerf,
          card: fb.card,
          baseDmg: fb.baseDmg,
          isFirst: idx === 0,
        };
      });
    } catch {
      return FALLBACK_PILOTS;
    }
  }

  function catmullRom(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
  }

  function samplePath(progress) {
    const clamped = Math.max(0, Math.min(100, progress));
    let segIdx = 0;
    for (let i = 0; i < GOT_POINTS.length - 1; i++) {
      if (clamped >= GOT_POINTS[i].p && clamped <= GOT_POINTS[i + 1].p) {
        segIdx = i;
        break;
      }
    }
    const a = GOT_POINTS[Math.max(0, segIdx - 1)];
    const b = GOT_POINTS[segIdx];
    const c = GOT_POINTS[Math.min(GOT_POINTS.length - 1, segIdx + 1)];
    const d = GOT_POINTS[Math.min(GOT_POINTS.length - 1, segIdx + 2)];
    const span = Math.max(0.001, c.p - b.p);
    const localT = Math.max(0, Math.min(1, (clamped - b.p) / span));
    const x = catmullRom(a.x, b.x, c.x, d.x, localT);
    const y = catmullRom(a.y, b.y, c.y, d.y, localT);
    const dt = 0.03;
    const dx = catmullRom(a.x, b.x, c.x, d.x, Math.min(1, localT + dt)) - catmullRom(a.x, b.x, c.x, d.x, Math.max(0, localT - dt));
    const dy = catmullRom(a.y, b.y, c.y, d.y, Math.min(1, localT + dt)) - catmullRom(a.y, b.y, c.y, d.y, Math.max(0, localT - dt));
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    return { x: x, y: y, angleDeg: angleDeg };
  }

  function buildRoadPath(maxProgress) {
    const steps = 64;
    const limit = Math.max(4, Math.min(96, maxProgress));
    const out = [];
    for (let i = 0; i <= steps; i++) {
      const pt = samplePath((i / steps) * limit);
      out.push((i === 0 ? "M" : "L") + pt.x.toFixed(1) + " " + pt.y.toFixed(1));
    }
    return out.join(" ");
  }

  /* ---------- 🌨️ La carte vivante (07/12/2026, Théo : « plus de vie, plus de vivant ») ----------
     Une couche décorative SOUS la route, les cases et les voitures (elle ne passe jamais devant ce qu'on touche, pointer-events:none) :
     neige sur 2 profondeurs + une rafale de temps en temps, aurore qui ondule et change de teinte, feux des campements et torches du château qui vacillent,
     fumée, reflets sur la Nera gelée, feuilles rouges de l'arbre-cœur, lueur froide et yeux bleus au Mur, souffle de givre ; la route « respire ».
     Uniquement des animations CSS transform/opacity (aucun timer, aucun requestAnimationFrame) : elles s'arrêtent d'elles-mêmes quand la vue
     est cachée ou l'onglet en arrière-plan. Les positions sont celles du décor peint (image 768×1376, posée en « cover » : x×0,56 ; y×0,56−3,2).
     « Réduire les animations » (système, ou html.reduit / html.calme) : tout figé, mais beau.
     Le plateau est redessiné à chaque geste : --t (secondes depuis l'ouverture) recale les animations pour qu'elles ne repartent pas à zéro. */
  const VIE_T0 = Date.now();
  const VIE = {
    torches: [[117.6, 604.3], [246.4, 573.5], [306.8, 608.2], [175.2, 678.8], [263.2, 678.8], [242.4, 614.4], [224, 640.7], [295, 646.3]],
    feux: [[56, 323], [372.3, 202.8], [347.7, 465]],
    fumees: [[56, 318, 0], [56, 318, 2.6], [372.3, 198, 1.2], [372.3, 198, 3.9], [347.7, 460, 0.6], [347.7, 460, 3.2], [168, 575, 1.9]],
    reflets: [[33.6, 260, 0], [112, 237.6, 1.3], [184.8, 251.5, 2.6], [235, 268.4, 0.7], [336, 279.5, 2], [392, 265.6, 3.1], [84, 276.8, 1.8], [212.8, 232, 3.7], [300, 262, 0.3]],
    feuilles: [[138, 318, 0, 7.5], [162, 300, 2.4, 8.5], [188, 326, 4.6, 7], [150, 340, 1.4, 9], [200, 306, 6, 8]],
    mur: { x: 284, y: 134, yeux: [282.5, 97] },
  };
  /** n unités du plateau (430 de large) en cqw : la couche suit exactement la taille de la carte */
  function vu(n) { return (n / 4.3).toFixed(3) + "cqw"; }
  function vieCalme() {
    try {
      const h = document.documentElement.classList;
      return (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || h.contains("reduit") || h.contains("calme");
    } catch { return false; }
  }
  function vieBox(cls, x, y, w, h, d, extra) {
    return '<i class="' + cls + ' r28-a" style="left:' + vu(x - w / 2) + ";top:" + vu(y - h / 2) + ";width:" + vu(w) + ";height:" + vu(h) + (d != null ? ";--d:" + (-d).toFixed(2) + "s" : "") + (extra || "") + '"></i>';
  }
  function vieCss() {
    const nf = function (pts, r, c) { return pts.map(function (p) { return "radial-gradient(circle at " + p[0] + "% " + p[1] + "%," + c + " 0 " + r + ",transparent calc(" + r + " + .5px))"; }).join(","); };
    const loin = nf([[8, 12], [31, 40], [57, 9], [79, 33], [18, 71], [44, 58], [69, 82], [92, 64], [5, 93], [52, 31], [27, 88], [84, 5], [63, 50], [39, 20]], "1px", "rgba(255,255,255,.75)");
    const pres = nf([[14, 20], [62, 8], [38, 52], [86, 44], [22, 86], [71, 74], [50, 92], [93, 15]], "2.2px", "rgba(255,255,255,.95)");
    return [
      ".r28-board-shell{container-type:inline-size}",
      ".r28-vie{position:absolute;inset:0;overflow:hidden;pointer-events:none}",
      ".r28-vie i{position:absolute;display:block;pointer-events:none;will-change:transform,opacity}",
      ".r28-a{animation-delay:calc(var(--d,0s) - var(--t,0s))!important}",
      /* aurore : 3 voiles qui ondulent ; le vert et le violet se relaient (la teinte change lentement) */
      ".r28-aur{border-radius:50%;opacity:.55}",
      ".r28-aur-v{background:radial-gradient(ellipse at 50% 55%,rgba(110,255,170,.7),rgba(60,230,170,.25) 45%,transparent 70%);animation:r28Aur 11s ease-in-out infinite alternate}",
      ".r28-aur-m{background:radial-gradient(ellipse at 50% 50%,rgba(200,110,255,.65),rgba(150,80,255,.22) 45%,transparent 70%);animation:r28AurB 13s ease-in-out infinite alternate}",
      ".r28-aur-c{background:radial-gradient(ellipse at 50% 50%,rgba(120,220,255,.45),transparent 68%);animation:r28Aur 9s ease-in-out infinite alternate-reverse}",
      "@keyframes r28Aur{0%{transform:translateX(-4cqw) scaleY(.8) skewX(-12deg);opacity:.3}50%{opacity:.9}100%{transform:translateX(5cqw) scaleY(1.25) skewX(10deg);opacity:.4}}",
      "@keyframes r28AurB{0%{transform:translateX(4cqw) scaleY(1.2) skewX(8deg);opacity:.75}50%{opacity:.15}100%{transform:translateX(-5cqw) scaleY(.85) skewX(-10deg);opacity:.7}}",
      /* lueur froide du Mur, yeux bleus, souffle de givre */
      ".r28-halo{border-radius:50%;background:radial-gradient(circle,rgba(120,220,255,.85) 0 22%,rgba(40,120,255,.5) 38%,rgba(12,30,90,.32) 56%,transparent 71%);opacity:.8;animation:r28Halo 4.2s ease-in-out infinite}",
      "@keyframes r28Halo{0%,100%{transform:scale(.85);opacity:.55}50%{transform:scale(1.12);opacity:1}}",
      ".r28-oeil{border-radius:50%;background:radial-gradient(ellipse,#ffffff 0 16%,#7ff0ff 30%,rgba(30,150,255,.7) 46%,rgba(6,18,50,.55) 62%,transparent 74%);opacity:.75;animation:r28Yeux 7s ease-in-out infinite}",
      "@keyframes r28Yeux{0%,30%{opacity:0;transform:scaleY(.15)}38%{opacity:1;transform:scaleY(1)}72%{opacity:1;transform:scaleY(1)}75%{opacity:.25;transform:scaleY(.1)}78%{opacity:1;transform:scaleY(1)}92%,100%{opacity:0;transform:scaleY(.15)}}",
      ".r28-givre{border-radius:50% 50% 45% 45%;transform-origin:50% 0;background:radial-gradient(ellipse at 50% 12%,rgba(200,245,255,.95),rgba(90,190,255,.55) 38%,rgba(60,140,255,.18) 58%,transparent 72%);opacity:0;animation:r28Givre 9s ease-out infinite}",
      "@keyframes r28Givre{0%,64%{opacity:0;transform:rotate(14deg) scale(.2,.15)}70%{opacity:.85;transform:rotate(14deg) scale(.6,.5)}92%{opacity:0;transform:rotate(18deg) scale(1.25,1.3)}100%{opacity:0;transform:rotate(18deg) scale(1.25,1.3)}}",
      /* feux et torches */
      ".r28-feu{border-radius:50%;background:radial-gradient(circle,rgba(255,236,170,.95) 0 14%,rgba(255,160,50,.6) 32%,rgba(255,110,30,.22) 55%,transparent 72%);opacity:.9;animation:r28Feu 1.3s ease-in-out infinite alternate}",
      "@keyframes r28Feu{0%{opacity:.6;transform:scale(.86)}35%{opacity:1;transform:scale(1.1)}60%{opacity:.72;transform:scale(.95)}100%{opacity:.98;transform:scale(1.14)}}",
      ".r28-fumee{border-radius:50%;background:radial-gradient(circle,rgba(225,232,242,.55),rgba(200,210,225,.2) 50%,transparent 70%);opacity:.3;transform:translate(0,-4cqw) scale(1)}",
      ".r28-vie .r28-fumee{animation:r28Fumee 5.2s ease-out infinite}",
      "@keyframes r28Fumee{0%{opacity:0;transform:translate(0,0) scale(.35)}18%{opacity:.6}100%{opacity:0;transform:translate(2.5cqw,-10cqw) scale(1.7)}}",
      /* reflets sur la Nera gelée */
      ".r28-reflet{background:radial-gradient(circle,#fff 0 12%,rgba(190,240,255,.8) 20%,transparent 42%),linear-gradient(90deg,transparent 46%,rgba(255,255,255,.95) 50%,transparent 54%),linear-gradient(0deg,transparent 46%,rgba(255,255,255,.95) 50%,transparent 54%);opacity:.7;transform:scale(.8);animation:r28Reflet 4.4s ease-in-out infinite}",
      "@keyframes r28Reflet{0%,50%,100%{opacity:0;transform:scale(.2) rotate(0)}66%{opacity:1;transform:scale(1.2) rotate(30deg)}84%{opacity:.3;transform:scale(.55) rotate(70deg)}}",
      /* feuilles rouges de l'arbre-cœur */
      ".r28-feuille{border-radius:0 100% 0 100%;background:linear-gradient(135deg,#d0303f,#7d1020);opacity:.9;transform:translate(0,7cqw) rotate(30deg)}",
      ".r28-vie .r28-feuille{animation:r28Feuille 8s linear infinite}",
      "@keyframes r28Feuille{0%{opacity:0;transform:translate(0,0) rotate(0)}8%{opacity:.95}30%{transform:translate(2.2cqw,4cqw) rotate(110deg)}55%{transform:translate(-1.6cqw,8.5cqw) rotate(200deg)}80%{opacity:.9;transform:translate(1.4cqw,13cqw) rotate(300deg)}100%{opacity:0;transform:translate(-.5cqw,16.5cqw) rotate(380deg)}}",
      /* neige : 2 profondeurs (motifs répétés, un seul calque chacun) ; une rafale pousse la neige proche de temps en temps */
      ".r28-neige{left:-40cqw!important;top:-46cqw!important;width:calc(100% + 40cqw)!important;height:calc(100% + 46cqw)!important;background-repeat:repeat}",
      ".r28-neige-l{background-image:" + loin + ";background-size:40cqw 46cqw;opacity:.75;animation:r28NeigeL 16s linear infinite}",
      ".r28-neige-p{background-image:" + pres + ";background-size:40cqw 46cqw;animation:r28NeigeP 8.5s linear infinite}",
      ".r28-vie .r28-rafale{inset:0;animation:r28Rafale 12s ease-in-out infinite}",
      "@keyframes r28NeigeL{from{transform:translate(0,0)}to{transform:translate(40cqw,46cqw)}}",
      "@keyframes r28NeigeP{from{transform:translate(40cqw,0)}to{transform:translate(0,46cqw)}}",
      "@keyframes r28Rafale{0%,70%,100%{transform:translateX(0)}82%{transform:translateX(-14cqw)}}",
      /* la route respire : une lueur part du départ et remonte vers le Mur (déplacement précalculé le long du tracé, transform seulement) */
      ".r28-comete{left:0;top:0;width:" + vu(34) + ";height:" + vu(9) + ";border-radius:50%;background:radial-gradient(ellipse at 70% 50%,#fff 0 12%,rgba(170,245,255,.85) 30%,rgba(94,234,212,.35) 55%,transparent 72%);opacity:0;animation:r28Route 6.5s linear infinite}",
      ".r28-comete+.r28-comete{width:" + vu(22) + ";opacity:0}",
      cssComete(),
      /* voitures : ombre posée sur la neige, léger rebond */
      ".r28-rebond{animation:r28Rebond .9s ease-in-out infinite alternate}",
      "@keyframes r28Rebond{from{transform:translateY(0)}to{transform:translateY(-1.6px)}}",
      /* figé (réduire les animations) : chaque élément garde sa pose de base, déjà jolie */
      ".r28-calme .r28-a,.r28-calme .r28-rebond{animation:none!important}",
      ".r28-calme .r28-comete,.r28-calme .r28-givre{display:none}",
    ].join("\n");
  }
  /** la comète de la route : 40 étapes le long du tracé (calculées une fois), du départ au pied du Mur */
  function cssComete() {
    const N = 40, L1 = arcDe(94), k = [];
    k.push("0%{opacity:0;transform:" + cometePose(0) + "}");
    for (let i = 0; i <= N; i++) {
      const pc = 4 + (i / N) * 78;
      k.push(pc.toFixed(2) + "%{" + (i === 2 ? "opacity:.95;" : i === N - 3 ? "opacity:.9;" : "") + "transform:" + cometePose((i / N) * L1) + "}");
    }
    k.push("90%,100%{opacity:0;transform:" + cometePose(L1) + "}");
    return "@keyframes r28Route{" + k.join("") + "}";
  }
  function cometePose(L) {
    const pt = samplePath(progresDe(L));
    return "translate(" + vu(pt.x - 17) + "," + vu(pt.y - 4.5) + ") rotate(" + (pt.angleDeg - 90).toFixed(1) + "deg)";
  }
  function renderVie() {
    const h = [];
    h.push(vieBox("r28-aur r28-aur-m", 110, 40, 300, 110, 3));
    h.push(vieBox("r28-aur r28-aur-v", 320, 46, 320, 120, 0));
    h.push(vieBox("r28-halo", VIE.mur.x, VIE.mur.y, 104, 104, 0));
    h.push(vieBox("r28-oeil", VIE.mur.yeux[0] - 7, VIE.mur.yeux[1], 12, 8, 0));
    h.push(vieBox("r28-oeil", VIE.mur.yeux[0] + 7, VIE.mur.yeux[1], 12, 8, 0));
    h.push(vieBox("r28-givre", VIE.mur.x + 4, VIE.mur.y + 34, 70, 90, 0));
    VIE.reflets.forEach(function (r) { h.push(vieBox("r28-reflet", r[0], r[1], 13, 13, r[2])); });
    VIE.feuilles.forEach(function (f) { h.push(vieBox("r28-feuille", f[0], f[1], 4.5, 4.5, f[2], ";animation-duration:" + f[3] + "s")); });
    VIE.fumees.forEach(function (f) { h.push(vieBox("r28-fumee", f[0], f[1], 16, 16, f[2])); });
    VIE.feux.forEach(function (f, i) { h.push(vieBox("r28-feu", f[0], f[1], 30, 30, i * 0.37, ";animation-duration:" + (1.1 + i * 0.23).toFixed(2) + "s")); });
    VIE.torches.forEach(function (f, i) { h.push(vieBox("r28-feu", f[0], f[1], 20, 20, i * 0.29, ";animation-duration:" + (0.8 + (i % 4) * 0.17).toFixed(2) + "s")); });
    h.push('<i class="r28-neige r28-neige-l r28-a"></i>');
    h.push('<i class="r28-rafale r28-a"><i class="r28-neige r28-neige-p r28-a"></i></i>');
    return '<div class="r28-vie" aria-hidden="true">' + h.join("") + "</div>";
  }

  /* longueur de la route (pour écarter les voitures le long du tracé) */
  let ARC = null;
  function arcTable() {
    if (ARC) return ARC;
    const pts = [];
    let L = 0, prev = samplePath(0);
    for (let i = 0; i <= 400; i++) {
      const p = i / 4;
      const s = samplePath(p);
      L += Math.hypot(s.x - prev.x, s.y - prev.y);
      pts.push({ p: p, L: L });
      prev = s;
    }
    ARC = pts;
    return pts;
  }
  function arcDe(p) {
    const t = arcTable(), i = Math.max(0, Math.min(t.length - 1, Math.round(p * 4)));
    return t[i].L;
  }
  function progresDe(L) {
    const t = arcTable();
    if (L <= 0) return 0;
    for (let i = 1; i < t.length; i++) {
      if (t[i].L >= L) { const a = t[i - 1], b = t[i]; return a.p + (b.p - a.p) * ((L - a.L) / Math.max(0.001, b.L - a.L)); }
    }
    return 100;
  }
  /** les voitures au même endroit s'écartent en éventail le long de la route (jamais l'une sur l'autre) ; renvoie {x, y, angleDeg} par pilote */
  function placerVoitures(pilots) {
    const ECART = 16, LAT = 8.5;
    const maxL = arcDe(96) - 31;   // on s'arrête au pied du Mur : la case du Boss reste visible et touchable
    const items = pilots.map(function (p, idx) { const L = Math.min(maxL, arcDe(p.progress)); return { idx: idx, L: L, L0: L, lat: 0 }; });
    items.sort(function (a, b) { return b.L0 - a.L0 || a.idx - b.idx; });
    for (let it = 0; it < 40; it++) {
      for (let i = 1; i < items.length; i++) {
        const a = items[i - 1], b = items[i], gap = a.L - b.L;
        if (gap < ECART) { const m = (ECART - gap) / 2; a.L += m; b.L -= m; }
      }
      items.forEach(function (o) { o.L = Math.max(0, Math.min(maxL, o.L)); });
    }
    for (let i = 1; i < items.length; i++) items[i].L = Math.min(items[i].L, items[i - 1].L - ECART);   // tassées contre le Mur : la file recule
    for (let i = items.length - 2; i >= 0; i--) items[i].L = Math.max(items[i].L, items[i + 1].L + ECART);   // tassées au départ : la file avance
    // en quinconce (éventail) dans chaque groupe de voitures trop proches pour rouler l'une derrière l'autre (une voiture = 28 de long)
    let g = 0;
    items.forEach(function (o, i) {
      const colle = i > 0 && items[i - 1].L - o.L < 30;
      const suivante = i < items.length - 1 && o.L - items[i + 1].L < 30;
      g = colle ? g + 1 : 0;
      o.lat = colle || suivante ? (g % 2 ? LAT : -LAT) : 0;
    });
    const out = [];
    items.forEach(function (o) {
      const pt = samplePath(progresDe(o.L));
      const rad = (pt.angleDeg * Math.PI) / 180;
      out[o.idx] = { x: pt.x + Math.cos(rad) * o.lat, y: pt.y + Math.sin(rad) * o.lat, angleDeg: pt.angleDeg };
    });
    return out;
  }
  /** le pilote de la personne qui regarde (dessiné par-dessus les autres) */
  function indexJoueur(pilots) {
    let nom = null;
    try { if (typeof moiVrai === "function") nom = moiVrai(); } catch {}
    const i = nom ? pilots.findIndex(function (p) { return String(p.nom).toLowerCase() === String(nom).toLowerCase(); }) : -1;
    return i >= 0 ? i : 0;
  }

  function computePilots() {
    const raw = resolvePilots();
    return raw.map(function (p, idx) {
      const lifeDays = Math.min(state.day, 28);
      const lifeBase = (lifeDays / 28) * 76 * p.rate;
      const boost = idx === 0 ? state.theoBoost : 0;
      let sprint = 0;
      if (state.day > 28) {
        const ratio = Math.min(1, (state.day - 28) / 2);
        const target = 84 + Math.max(-4, Math.min(14, p.market * 2.1));
        sprint = (target - Math.min(86, lifeBase + boost)) * ratio;
      }
      const progress = Math.max(4, Math.min(97, lifeBase + boost + sprint));
      const scale = Math.min(1, state.day / 26);
      const damage = Math.round(p.baseDmg * scale) + (idx === 0 ? state.theoBonusDamage : 0);
      return {
        id: p.id,
        nom: p.nom,
        number: p.number,
        color: p.color,
        rate: p.rate,
        market: p.market,
        card: p.card,
        baseDmg: p.baseDmg,
        idx: idx,
        progress: progress,
        damage: damage,
      };
    });
  }

  function injectStyles() {
    if (document.getElementById("r28-styles")) return;
    const style = document.createElement("style");
    style.id = "r28-styles";
    style.textContent = [
      ".r28-wrap{max-width:1120px;margin:0 auto;padding:10px 12px 28px;color:var(--ink,#eef1f6);font-family:var(--f-text,system-ui,sans-serif)}",
      ".r28-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border:1px solid var(--rule,rgba(255,255,255,.1));border-radius:14px;background:var(--panel,#151921);margin-bottom:12px}",
      ".r28-kicker{font-size:11px;font-weight:700;letter-spacing:.04em;color:#5eead4;text-transform:uppercase}",
      ".r28-title{margin:2px 0 0;font-family:var(--f-display,inherit);font-size:20px;font-weight:800;line-height:1.15}",
      ".r28-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:5px;border-radius:12px;border:1px solid var(--rule,rgba(255,255,255,.1));background:var(--panel-2,#1b2029);margin-bottom:14px}",
      ".r28-tab{min-height:44px;border:none;border-radius:9px;background:transparent;color:var(--ink-2,#9aa3b2);font-weight:700;font-size:13px;cursor:pointer;white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 10px;transition:background .15s,color .15s}",
      ".r28-tab.on{background:var(--panel,#151921);color:var(--ink,#fff);box-shadow:0 1px 4px rgba(0,0,0,.22)}",
      ".r28-grid{display:grid;grid-template-columns:1fr;gap:14px}",
      "@media(min-width:960px){.r28-grid{grid-template-columns:410px minmax(0,1fr);align-items:start}}",
      ".r28-board-shell{position:relative;width:100%;max-width:420px;margin:0 auto;aspect-ratio:430/764;border-radius:16px;overflow:hidden;border:1px solid var(--rule,rgba(255,255,255,.12));background:linear-gradient(180deg,#08101c,#10243e 55%,#142336);box-shadow:0 18px 40px rgba(0,0,0,.35)}",
      ".r28-board-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}",
      ".r28-board-svg{position:absolute;inset:0;width:100%;height:100%}",
      ".r28-board-hud{position:absolute;left:10px;right:10px;top:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:12px;background:rgba(13,16,21,.88);border:1px solid rgba(255,255,255,.14);color:#edf0f4;font-size:12px;z-index:3}",
      ".r28-toast{position:absolute;left:12px;right:12px;bottom:14px;padding:9px 12px;border-radius:10px;background:rgba(13,16,21,.92);border:1px solid #5eead4;color:#fff;font-size:12px;font-weight:700;text-align:center;z-index:4}",
      ".r28-card{border:1px solid var(--rule,rgba(255,255,255,.1));border-radius:14px;background:var(--panel,#151921);padding:14px;margin-bottom:12px}",
      ".r28-btn{min-height:44px;border-radius:10px;border:1px solid var(--rule,rgba(255,255,255,.15));background:var(--panel-2,#1e2430);color:var(--ink,#edf0f4);font-size:13px;font-weight:700;padding:8px 14px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:7px;white-space:nowrap}",
      ".r28-btn:disabled{opacity:.42;cursor:not-allowed}",
      ".r28-btn-gold{background:#f5c542;border-color:#f5c542;color:#0d1015}",
      ".r28-btn-cyan{background:#5eead4;border-color:#5eead4;color:#0d1015}",
      ".r28-btn-violet{background:#9b87ff;border-color:#9b87ff;color:#0d1015}",
      ".r28-num{font-family:var(--f-num,ui-monospace,monospace);font-variant-numeric:tabular-nums}",
      ".r28-hpbar{height:8px;width:100%;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:6px}",
      ".r28-hpfill{height:100%;border-radius:999px;transition:width .25s ease}",
      ".r28-pilot-row{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:48px;padding:8px 10px;border:none;border-top:1px solid var(--rule,rgba(255,255,255,.08));background:transparent;color:inherit;text-align:left;cursor:pointer}",
      ".r28-pilot-row.on{background:var(--panel-2,rgba(255,255,255,.06))}",
      ".r28-car-box{padding:10px 12px;border-radius:12px;border:1px solid var(--rule,rgba(255,255,255,.1));background:#0d1015;color:#edf0f4;overflow:hidden}",
      ".r28-car-box svg{width:100%;max-width:340px;height:auto;display:block;margin:0 auto}",
      ".r28-plaque-box svg{width:38px;height:38px;display:block}",
      ".r28-modal-bg{position:fixed;inset:0;z-index:120;background:rgba(7,10,16,.78);display:flex;align-items:center;justify-content:center;padding:16px}",
      ".r28-modal{width:100%;max-width:480px;max-height:88vh;overflow-y:auto;border-radius:16px;border:1px solid var(--rule,rgba(255,255,255,.16));background:var(--panel,#151921);color:var(--ink,#fff);padding:18px}",
      ".r28-canvas{width:100%;max-width:380px;height:210px;display:block;margin:10px auto;border-radius:12px;background:#090d14;border:1px solid rgba(94,234,212,.25);touch-action:manipulation}",
      vieCss()
    ].join("\n");
    document.head.appendChild(style);
  }

  function pushToast(text, bossDmg) {
    state.toast = text;
    state.logs = [{ day: state.day, text: text }].concat(state.logs).slice(0, 5);
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      state.toast = null;
      rendre();
    }, 3200);
    if (bossDmg && bossDmg > 0) {
      state.bossHit = "-" + bossDmg + " PV";
      setTimeout(function () {
        state.bossHit = null;
        rendre();
      }, 2200);
    }
  }

  function toggleAutoPlay() {
    if (state.autoPlay) {
      state.autoPlay = false;
      clearInterval(state.autoTimer);
      state.autoTimer = null;
      rendre();
      return;
    }
    state.autoPlay = true;
    state.autoTimer = setInterval(function () {
      const vue = document.getElementById("v-podium2028");
      if (state.day >= 30 || !vue || vue.hidden) {   // vue 2028 quittée : la simulation s'arrête (aucun timer ne tourne derrière)
        state.autoPlay = false;
        clearInterval(state.autoTimer);
        state.autoTimer = null;
      } else {
        state.day += 1;
      }
      rendre();
    }, 650);
    rendre();
  }

  function stopMiniGameLoop() {
    if (state.miniGame.raf) {
      cancelAnimationFrame(state.miniGame.raf);
      state.miniGame.raf = null;
    }
  }

  function openTrialInJeux(trialId) {
    stopMiniGameLoop();
    state.subTab = "jeux";
    state.openedTrialId = trialId;
    state.miniGame.phase = "ready";
    state.miniGame.round = 1;
    state.miniGame.score = 0;
    state.miniGame.feedback = "";
    state.miniGame.totalDamage = 0;
    rendre();
  }

  function renderBoardSvg(pilots, bossHp, trial1Unlocked, trial2Unlocked) {
    const roadFull = buildRoadPath(96);
    const maxProg = pilots.reduce(function (m, p) { return Math.max(m, p.progress); }, 4);
    const roadDone = buildRoadPath(maxProg);

    const spacesHtml = SPACES.map(function (sp) {
      const pt = samplePath(sp.progress);
      const isSel = state.selectedSpaceId === sp.id;
      const isT1 = sp.kind === "trial1";
      const isT2 = sp.kind === "trial2";
      const locked = (isT1 && !trial1Unlocked) || (isT2 && !trial2Unlocked);
      const done = Boolean(state.completedSpaces[sp.id]) || Boolean(isT1 && state.completedTrials.trial1) || Boolean(isT2 && state.completedTrials.trial2);
      let fill = "#1e293b";
      let stroke = "#94a3b8";
      if (sp.kind === "start") { fill = "#0f766e"; stroke = "#5eead4"; }
      else if (sp.kind === "event") { fill = "#1d4ed8"; stroke = "#60a5fa"; }
      else if (isT1 || isT2) { fill = locked ? "#1f2937" : "#b45309"; stroke = locked ? "#64748b" : "#f5c542"; }
      else if (sp.kind === "surprise") { fill = "#5b21b6"; stroke = "#c4b5fd"; }
      else if (sp.kind === "boost") { fill = "#065f46"; stroke = "#34d399"; }
      else if (sp.kind === "boss") { fill = bossHp <= 0 ? "#065f46" : "#7f1d1d"; stroke = bossHp <= 0 ? "#34d399" : "#fbbf24"; }

      return (
        '<g data-r28-space="' + sp.id + '" style="cursor:pointer">' +
          '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + (isSel ? 22 : 16) + '" fill="' + fill + '" stroke="' + (isSel ? "#ffffff" : stroke) + '" stroke-width="' + (isSel ? 3 : 2) + '" opacity="' + (locked ? 0.65 : 1) + '"/>' +
          '<text x="' + pt.x.toFixed(1) + '" y="' + (pt.y + 4).toFixed(1) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#ffffff">' + (done ? "✓" : safeEsc(sp.shortTag)) + '</text>' +
        '</g>'
      );
    }).join("");

    const places = placerVoitures(pilots);
    const moi = indexJoueur(pilots);
    const ordre = pilots.map(function (p, idx) { return idx; }).filter(function (i) { return i !== moi; }).concat([moi]);   // le joueur par-dessus
    const carsHtml = ordre.map(function (idx) {
      const p = pilots[idx];
      const pt = places[idx];
      const isSel = idx === state.selectedPilotIdx;
      return (
        '<g data-r28-pilot="' + idx + '" transform="translate(' + pt.x.toFixed(1) + ',' + pt.y.toFixed(1) + ') rotate(' + pt.angleDeg.toFixed(1) + ')" style="cursor:pointer">' +
          '<ellipse cx="1.5" cy="2.5" rx="10" ry="15.5" fill="rgba(8,14,28,.38)"/>' +
          (idx === moi ? '<ellipse cx="0" cy="0" rx="13" ry="18" fill="none" stroke="' + safeEsc(p.color) + '" stroke-width="2" opacity=".55"/>' : '') +
          (isSel ? '<circle cx="0" cy="0" r="19" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="3 2"/>' : '') +
          '<g class="r28-rebond r28-a" style="--d:' + (-(idx * 0.37)).toFixed(2) + 's">' +
            '<rect x="-7" y="-14" width="14" height="28" rx="4" fill="' + safeEsc(p.color) + '" stroke="#0b0f17" stroke-width="1.5"/>' +
            '<rect x="-10" y="-12" width="20" height="4" rx="1.5" fill="#111827"/>' +
            '<rect x="-9" y="10" width="18" height="4" rx="1.5" fill="#111827"/>' +
            '<circle cx="0" cy="-1" r="4" fill="#ffffff"/>' +
            '<text x="0" y="2.2" text-anchor="middle" font-size="6.5" font-weight="900" fill="#0d1015">' + safeEsc(p.number) + '</text>' +
          '</g>' +
        '</g>'
      );
    }).join("");

    return (
      '<svg class="r28-board-svg" viewBox="0 0 ' + BOARD_W + ' ' + BOARD_H + '" preserveAspectRatio="xMidYMid slice">' +
        '<path d="' + roadFull + '" fill="none" stroke="rgba(15,23,42,0.85)" stroke-width="26" stroke-linecap="round"/>' +
        '<path d="' + roadFull + '" fill="none" stroke="rgba(148,163,184,0.45)" stroke-width="20" stroke-linecap="round"/>' +
        '<path d="' + roadDone + '" fill="none" stroke="#5eead4" stroke-width="6" stroke-linecap="round" opacity="0.9"/>' +
        '<path d="' + roadFull + '" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-dasharray="7 8" stroke-linecap="round"/>' +
      '</svg>' +
      // la lueur qui remonte la route : entre la route et les cases (jamais devant ce qu'on touche)
      '<div class="r28-vie" aria-hidden="true"><i class="r28-comete r28-a"></i><i class="r28-comete r28-a" style="--d:.22s"></i></div>' +
      '<svg class="r28-board-svg" viewBox="0 0 ' + BOARD_W + ' ' + BOARD_H + '" preserveAspectRatio="xMidYMid slice">' +
        spacesHtml +
        carsHtml +
      '</svg>'
    );
  }

  function renderSelectedSpacePanel(pilots, bossHp, trial1Unlocked, trial2Unlocked) {
    const sp = SPACES.find(function (s) { return s.id === state.selectedSpaceId; }) || SPACES[2];
    const unlocked = sp.kind === "trial1" ? trial1Unlocked : sp.kind === "trial2" ? trial2Unlocked : true;
    let actionHtml = "";

    if (sp.kind === "start") {
      actionHtml = '<button class="r28-btn" data-r28-action="reset">Rejouer depuis J1</button>';
    } else if (sp.kind === "event") {
      const done = Boolean(state.completedSpaces.ev1);
      actionHtml = '<button class="r28-btn r28-btn-cyan" data-r28-action="carrefour" ' + (done ? "disabled" : "") + '>' + (done ? "Carte activée (+4 %)" : "Activer la carte (+4 %)") + '</button>';
    } else if (sp.kind === "surprise") {
      actionHtml = '<button class="r28-btn r28-btn-violet" data-r28-action="surprise">' + (state.lastSurprise ? "Relancer le dé d'aléa" : "Tirer le dé d'aléa") + '</button>';
    } else if (sp.kind === "boost") {
      actionHtml = '<button class="r28-btn r28-btn-cyan" data-r28-action="wildfire" ' + (state.wildfireArmed || bossHp <= 0 ? "disabled" : "") + '>' + (state.wildfireArmed ? "Critique ×2 armé" : "Enflammer Feu Grégeois") + '</button>';
    } else if (sp.kind === "trial1" || sp.kind === "trial2") {
      actionHtml = '<button class="r28-btn r28-btn-gold" data-r28-open-trial="' + sp.kind + '" ' + (unlocked ? "" : "disabled") + '>' + (unlocked ? "Ouvrir dans l'onglet Jeux →" : "Débloqué auto le J" + sp.autoDay) + '</button>';
    } else if (sp.kind === "boss") {
      actionHtml = '<button class="r28-btn r28-btn-gold" data-r28-action="ceremony">Ouvrir la cérémonie</button>';
    }

    const surpriseBox = (state.lastSurprise && sp.kind === "surprise")
      ? '<div style="margin-bottom:10px;padding:8px 10px;border-radius:10px;border:1px solid rgba(155,135,255,.45);background:rgba(155,135,255,.12);font-size:12px"><strong>' + safeEsc(state.lastSurprise.label) + '</strong> — ' + safeEsc(state.lastSurprise.detail) + '</div>'
      : '';

    return (
      '<div class="r28-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
          '<span style="font-size:11px;font-weight:700;color:#5eead4">' + safeEsc(sp.shortTag) + ' · <span class="r28-num">' + sp.progress + '%</span></span>' +
          (sp.autoDay ? '<span class="r28-num" style="font-size:11px;opacity:.75">Auto J' + sp.autoDay + '</span>' : '') +
        '</div>' +
        '<h3 style="margin:4px 0 6px;font-size:16px;font-weight:800">' + safeEsc(sp.label) + '</h3>' +
        '<p style="margin:0 0 10px;font-size:12px;opacity:.82;line-height:1.45">' + safeEsc(sp.desc) + '</p>' +
        surpriseBox +
        actionHtml +
      '</div>'
    );
  }

  function renderBourseTab(pilots, bossHp, trial1Unlocked, trial2Unlocked) {
    const bossPct = Math.round((bossHp / 1200) * 100);
    return (
      '<div class="r28-grid">' +
        '<div>' +
          '<div class="r28-board-shell' + (vieCalme() ? " r28-calme" : "") + '" style="--t:' + ((Date.now() - VIE_T0) / 1000).toFixed(2) + 's">' +
            '<img class="r28-board-bg" src="img/cartes/got-rallye-2028.jpg" alt="La Route du Nord 2028" onerror="this.style.display=\'none\'"/>' +
            renderVie() +
            '<div class="r28-board-hud">' +
              '<div style="display:flex;align-items:center;gap:8px;min-width:0">' +
                '<img src="img/cartes/got-boss-2028.jpg" alt="Roi de la Nuit" style="width:28px;height:28px;border-radius:999px;object-fit:cover;border:1px solid rgba(255,255,255,.25)" onerror="this.style.display=\'none\'"/>' +
                '<div style="min-width:0">' +
                  '<div style="font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Roi de la Nuit ' + (state.wildfireArmed ? "· ×2" : "") + '</div>' +
                  '<div class="r28-num" style="font-size:11px;color:#f5c542">' + bossHp + ' / 1200 PV (' + bossPct + '%)</div>' +
                '</div>' +
              '</div>' +
              '<span class="r28-num" style="font-weight:800;color:#5eead4">J' + state.day + '/30</span>' +
            '</div>' +
            renderBoardSvg(pilots, bossHp, trial1Unlocked, trial2Unlocked) +
            (state.bossHit ? '<div style="position:absolute;top:64px;right:14px;z-index:5;padding:4px 9px;border-radius:8px;background:#f5c542;color:#0d1015;font-weight:900;font-size:12px" class="r28-num">' + safeEsc(state.bossHit) + '</div>' : '') +
            (state.toast ? '<div class="r28-toast">' + safeEsc(state.toast) + '</div>' : '') +
          '</div>' +
          '<p style="text-align:center;font-size:11px;opacity:.7;margin:8px 0 0">Touchez une case sur la carte — les épreuves débloquées ouvrent directement l\'onglet Jeux.</p>' +
        '</div>' +
        '<div>' +
          renderSelectedSpacePanel(pilots, bossHp, trial1Unlocked, trial2Unlocked) +
          '<div class="r28-card">' +
            '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">' +
              '<div>' +
                '<strong style="font-size:14px">Double moteur · J1 à J30</strong>' +
                '<div style="font-size:11px;opacity:.75">J1–J28 vie du mois · J29–J30 sprint boursier réel</div>' +
              '</div>' +
              '<div style="display:flex;gap:6px">' +
                '<button class="r28-btn r28-btn-violet" data-r28-action="autoplay">' + (state.autoPlay ? "Pause" : "Simuler") + '</button>' +
                '<button class="r28-btn" data-r28-action="reset">J1</button>' +
              '</div>' +
            '</div>' +
            '<input id="r28-day-range" type="range" min="1" max="30" value="' + state.day + '" style="width:100%;accent-color:#5eead4;cursor:pointer;min-height:32px"/>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">' +
              '<button class="r28-btn" data-r28-action="boost3">+3 % activité</button>' +
              '<button class="r28-btn r28-btn-gold" data-r28-open-trial="trial1" ' + (trial1Unlocked ? "" : "disabled") + '>' + (trial1Unlocked ? "Épreuve 1 → Jeux" : "Épr. 1 (J8)") + '</button>' +
              '<button class="r28-btn r28-btn-gold" data-r28-open-trial="trial2" ' + (trial2Unlocked ? "" : "disabled") + '>' + (trial2Unlocked ? "Épreuve 2 → Jeux" : "Épr. 2 (J16)") + '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderJeuxTab(pilots, bossHp, trial1Unlocked, trial2Unlocked) {
    const bossPct = Math.round((bossHp / 1200) * 100);
    const phase = bossHp <= 0 ? "Vaincu · Récompense collective débloquée" : bossHp <= 600 ? "Phase 2 · Bouclier brisé (< 50 % PV)" : "Phase 1 · Assaut devant Châteaunoir";
    const activeTrial = state.openedTrialId ? TRIALS[state.openedTrialId] : null;
    const hunters = pilots.slice().sort(function (a, b) { return b.damage - a.damage; });

    let activeTrialCard = "";
    if (activeTrial) {
      let actionBtn = "";
      if (state.miniGame.phase === "ready") {
        actionBtn = '<button class="r28-btn r28-btn-cyan" data-r28-action="start-trial">Démarrer l\'épreuve</button>';
      } else if (state.miniGame.phase === "playing") {
        actionBtn = '<button class="r28-btn r28-btn-gold" data-r28-action="strike-trial">' + safeEsc(activeTrial.verb) + ' (ou Espace)</button>';
      } else {
        actionBtn = '<button class="r28-btn r28-btn-gold" data-r28-action="finish-trial">Valider -' + state.miniGame.totalDamage + ' PV</button>';
      }

      activeTrialCard =
        '<div class="r28-card" style="border-color:' + activeTrial.accent + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
            '<div>' +
              '<div style="font-size:11px;font-weight:700;color:' + activeTrial.accent + '">' + (state.wildfireArmed ? "MULTIPLICATEUR FEU GRÉGEOIS ×2 ACTIF" : safeEsc(activeTrial.subtitle)) + '</div>' +
              '<h3 style="margin:2px 0 4px;font-size:17px;font-weight:800">' + safeEsc(activeTrial.title) + '</h3>' +
            '</div>' +
            '<button class="r28-btn" data-r28-action="close-trial">Fermer</button>' +
          '</div>' +
          '<p style="margin:0 0 8px;font-size:12px;opacity:.82">' + safeEsc(activeTrial.instruction) + '</p>' +
          '<canvas id="r28-trial-canvas" class="r28-canvas" width="380" height="210"></canvas>' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">' +
            '<span id="r28-trial-status" class="r28-num" style="font-size:12px;font-weight:700">' + (state.miniGame.phase === "done" ? "Total : -" + state.miniGame.totalDamage + " PV au Boss !" : "Salve " + state.miniGame.round + "/3 · Score " + state.miniGame.score) + '</span>' +
            actionBtn +
          '</div>' +
        '</div>';
    }

    const trialCards = ["trial1", "trial2"].map(function (tid, idx) {
      const t = TRIALS[tid];
      const unlocked = idx === 0 ? trial1Unlocked : trial2Unlocked;
      const done = Boolean(state.completedTrials[tid]);
      return (
        '<div class="r28-card" style="margin-bottom:0">' +
          '<div style="font-size:11px;font-weight:700;color:' + t.accent + '">' + (done ? "Complétée" : unlocked ? "Épreuve ouverte" : "Verrouillée") + '</div>' +
          '<h4 style="margin:3px 0 4px;font-size:15px;font-weight:800">' + safeEsc(t.title) + '</h4>' +
          '<p style="margin:0 0 10px;font-size:12px;opacity:.78">' + safeEsc(t.subtitle) + '</p>' +
          '<button class="r28-btn ' + (unlocked ? "r28-btn-gold" : "") + '" data-r28-open-trial="' + tid + '" ' + (unlocked ? "" : "disabled") + '>' + (unlocked ? (done ? "Rejouer l'épreuve" : "Jouer maintenant") : "S'ouvre au J" + (idx === 0 ? 8 : 16)) + '</button>' +
        '</div>'
      );
    }).join("");

    const hunterRows = hunters.map(function (p, i) {
      return (
        '<div class="r28-pilot-row" style="cursor:default">' +
          '<span><strong>#' + (i + 1) + '</strong> · #' + safeEsc(p.number) + ' ' + safeEsc(p.nom) + '</span>' +
          '<span class="r28-num" style="color:#9b87ff;font-weight:800">-' + p.damage + ' PV</span>' +
        '</div>'
      );
    }).join("");

    return (
      '<div>' +
        '<div class="r28-card">' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">' +
            '<div style="display:flex;align-items:center;gap:12px">' +
              '<img src="img/cartes/got-boss-2028.jpg" alt="Roi de la Nuit" style="width:52px;height:52px;border-radius:999px;object-fit:cover;border:1px solid rgba(255,255,255,.2)" onerror="this.style.display=\'none\'"/>' +
              '<div>' +
                '<div style="font-size:11px;font-weight:700;color:#5eead4">' + safeEsc(phase) + '</div>' +
                '<h3 style="margin:2px 0 0;font-size:17px;font-weight:800">Roi de la Nuit &amp; Viserion</h3>' +
                '<div class="r28-num" style="font-size:12px;opacity:.8">' + bossHp + ' / 1200 PV (' + bossPct + '%) · Récompense : Plaque Verredragon</div>' +
              '</div>' +
            '</div>' +
            '<button class="r28-btn r28-btn-gold" data-r28-action="ceremony">Cérémonie fin de mois</button>' +
          '</div>' +
          '<div class="r28-hpbar"><div class="r28-hpfill" style="width:' + bossPct + '%;background:' + (bossPct > 50 ? "#5eead4" : bossPct > 0 ? "#f5c542" : "#34d399") + '"></div></div>' +
        '</div>' +
        activeTrialCard +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-bottom:12px">' + trialCards + '</div>' +
        '<div class="r28-card">' +
          '<strong style="font-size:13px">Chasseurs du mois · Dégâts cumulés</strong>' +
          '<div style="margin-top:8px">' + hunterRows + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderVitrineTab(pilots) {
    const sel = pilots[state.selectedPilotIdx] || pilots[0];
    let carSvg = "";
    let plaqueHtml = "";
    try {
      if (typeof equipDe === "function" && typeof svgVoiture === "function") {
        const eq = equipDe(sel.nom);
        carSvg = svgVoiture({ nom: sel.nom, e: eq, drapeau: true, roule: true, reflet: true });
      }
    } catch {}
    try {
      if (typeof plaqueDe === "function") {
        plaqueHtml = plaqueDe(sel.nom) || "";
      }
    } catch {}

    if (!carSvg) {
      carSvg =
        '<svg viewBox="0 0 260 72">' +
          '<rect x="30" y="24" width="190" height="24" rx="10" fill="' + safeEsc(sel.color) + '"/>' +
          '<rect x="18" y="16" width="16" height="40" rx="3" fill="#1e293b"/>' +
          '<rect x="218" y="18" width="14" height="36" rx="3" fill="#1e293b"/>' +
          '<circle cx="72" cy="54" r="12" fill="#0f172a" stroke="#64748b" stroke-width="3"/>' +
          '<circle cx="188" cy="54" r="12" fill="#0f172a" stroke="#64748b" stroke-width="3"/>' +
          '<text x="125" y="40" text-anchor="middle" fill="#fff" font-size="13" font-weight="800">#' + safeEsc(sel.number) + ' ' + safeEsc(sel.nom) + '</text>' +
        '</svg>';
    }

    const sorted = pilots.slice().sort(function (a, b) { return state.day >= 29 ? b.market - a.market : b.progress - a.progress; });
    const rowsHtml = sorted.map(function (p, rank) {
      return (
        '<button class="r28-pilot-row ' + (p.idx === sel.idx ? "on" : "") + '" data-r28-pilot="' + p.idx + '">' +
          '<span><strong class="r28-num">P' + (rank + 1) + '</strong> · <span style="display:inline-block;width:9px;height:9px;border-radius:99px;background:' + safeEsc(p.color) + ';margin:0 4px"></span><strong>#' + safeEsc(p.number) + ' ' + safeEsc(p.nom) + '</strong></span>' +
          '<span class="r28-num" style="font-size:12px">' + Math.round(p.progress) + '% · -' + p.damage + ' PV · ' + (p.market >= 0 ? "+" : "") + p.market.toFixed(1) + '%</span>' +
        '</button>'
      );
    }).join("");

    return (
      '<div>' +
        '<div class="r28-card">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px">' +
            '<div style="display:flex;align-items:center;gap:10px">' +
              (plaqueHtml ? '<div class="r28-plaque-box">' + plaqueHtml + '</div>' : '') +
              '<div>' +
                '<div style="font-size:11px;opacity:.75">Lecture seule 00_VS_Portefeuille · Livrée &amp; plaque réelles</div>' +
                '<h3 style="margin:2px 0 0;font-size:18px;font-weight:800">#' + safeEsc(sel.number) + ' ' + safeEsc(sel.nom) + '</h3>' +
              '</div>' +
            '</div>' +
            '<div style="display:flex;gap:14px" class="r28-num">' +
              '<span>Route <strong style="color:#5eead4">' + Math.round(sel.progress) + '%</strong></span>' +
              '<span>Boss <strong style="color:#9b87ff">-' + sel.damage + ' PV</strong></span>' +
              '<span>Bourse <strong style="color:' + (sel.market >= 0 ? "#34d399" : "#fb7185") + '">' + (sel.market >= 0 ? "+" : "") + sel.market.toFixed(1) + '%</strong></span>' +
            '</div>' +
          '</div>' +
          '<div class="r28-car-box">' + carSvg + '</div>' +
        '</div>' +
        '<div class="r28-card" style="padding:0;overflow:hidden">' +
          '<div style="padding:12px 14px;font-weight:800;font-size:14px">Peloton 2028 (' + (state.day >= 29 ? "Sprint boursier" : "Avancée mensuelle") + ')</div>' +
          rowsHtml +
        '</div>' +
      '</div>'
    );
  }

  function renderCeremonyModal(pilots, bossHp) {
    if (!state.ceremonyOpen) return "";
    const sorted = pilots.slice().sort(function (a, b) { return b.market - a.market; });
    const hunters = pilots.slice().sort(function (a, b) { return b.damage - a.damage; });
    const points = [6, 4, 2, 0, 0];
    const rowsHtml = sorted.map(function (p, i) {
      return (
        '<div class="r28-pilot-row" style="cursor:default">' +
          '<span><strong>P' + (i + 1) + '</strong> · ' + safeEsc(p.nom) + ' (' + (p.market >= 0 ? "+" : "") + p.market.toFixed(1) + '%)</span>' +
          '<span class="r28-num" style="color:#f5c542;font-weight:800">+' + (points[i] || 0) + ' pts</span>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="r28-modal-bg" data-r28-action="close-ceremony">' +
        '<div class="r28-modal" onclick="event.stopPropagation()">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">' +
            '<div>' +
              '<div style="font-size:11px;font-weight:700;color:#f5c542">CÉRÉMONIE DE FIN DE MOIS · JANVIER 2028</div>' +
              '<h3 style="margin:2px 0 0;font-size:19px;font-weight:800">Le Mur · Bilan Game of Thrones</h3>' +
            '</div>' +
            '<button class="r28-btn" data-r28-action="close-ceremony">Fermer</button>' +
          '</div>' +
          '<div class="r28-card" style="background:var(--panel-2,#1b2029)">' +
            '<div style="font-size:12px;font-weight:700;color:' + (bossHp <= 0 ? "#34d399" : "#f5c542") + '">' + (bossHp <= 0 ? "Roi de la Nuit vaincu · Plaque Verredragon débloquée !" : "Boss restant : " + bossHp + " / 1200 PV") + '</div>' +
            '<div style="font-size:12px;margin-top:4px">Chasseur du mois : <strong>' + safeEsc(hunters[0].nom) + '</strong> (<span class="r28-num">-' + hunters[0].damage + ' PV</span>)</div>' +
          '</div>' +
          '<div>' + rowsHtml + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function startTrialCanvasLoop(trialId) {
    stopMiniGameLoop();
    const canvas = document.getElementById("r28-trial-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function tick() {
      if (state.subTab !== "jeux" || state.openedTrialId !== trialId) {
        stopMiniGameLoop();
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#090d14";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (trialId === "trial1") {
        if (state.miniGame.phase === "playing") {
          state.miniGame.pulse += 0.024 * state.miniGame.dir;
          if (state.miniGame.pulse >= 1) { state.miniGame.pulse = 1; state.miniGame.dir = -1; }
          if (state.miniGame.pulse <= 0) { state.miniGame.pulse = 0; state.miniGame.dir = 1; }
        }
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        ctx.strokeStyle = "#f5c542";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, 34, 0, Math.PI * 2);
        ctx.stroke();

        const r = 16 + state.miniGame.pulse * 64;
        ctx.strokeStyle = Math.abs(r - 34) < 10 ? "#34d399" : "#5eead4";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        if (state.miniGame.phase === "playing") {
          state.miniGame.visorPos += 0.022 * state.miniGame.visorDir;
          if (state.miniGame.visorPos >= 0.92) state.miniGame.visorDir = -1;
          if (state.miniGame.visorPos <= 0.08) state.miniGame.visorDir = 1;
        }
        const zoneX = canvas.width * 0.5;
        ctx.fillStyle = "rgba(52,211,153,0.22)";
        ctx.fillRect(zoneX - 28, 30, 56, 150);
        ctx.strokeStyle = "#34d399";
        ctx.strokeRect(zoneX - 28, 30, 56, 150);

        const vx = state.miniGame.visorPos * canvas.width;
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(vx, 105, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      if (state.miniGame.feedback) {
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(state.miniGame.feedback, canvas.width / 2, 194);
      }
      state.miniGame.raf = requestAnimationFrame(tick);
    }

    state.miniGame.raf = requestAnimationFrame(tick);
  }

  function handleStrikeTrial() {
    if (state.miniGame.phase !== "playing" || !state.openedTrialId) return;
    let accuracy = 0;
    if (state.openedTrialId === "trial1") {
      const r = 16 + state.miniGame.pulse * 64;
      accuracy = Math.max(0, 1 - Math.abs(r - 34) / 42);
    } else {
      accuracy = Math.max(0, 1 - Math.abs(state.miniGame.visorPos - 0.5) / 0.35);
    }
    const pts = Math.round(30 + accuracy * 70);
    state.miniGame.score += pts;
    state.miniGame.feedback = accuracy > 0.72 ? "Coup parfait +" + pts : "Touché +" + pts;
    if (state.miniGame.round >= 3) {
      const mult = state.wildfireArmed ? 2 : 1;
      state.miniGame.totalDamage = Math.round(state.miniGame.score * 0.55) * mult;
      state.miniGame.phase = "done";
      rendre();
    } else {
      state.miniGame.round += 1;
      const st = document.getElementById("r28-trial-status");
      if (st) st.textContent = "Salve " + state.miniGame.round + "/3 · Score " + state.miniGame.score;
    }
  }

  function bindEvents(root) {
    root.querySelectorAll("[data-r28-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        stopMiniGameLoop();
        state.subTab = btn.getAttribute("data-r28-tab") || "bourse";
        rendre();
      });
    });

    root.querySelectorAll("[data-r28-space]").forEach(function (el) {
      el.addEventListener("click", function () {
        const spId = el.getAttribute("data-r28-space");
        state.selectedSpaceId = spId;
        const pilots = computePilots();
        const maxCar = pilots.reduce(function (m, p) { return Math.max(m, p.progress); }, 0);
        const t1 = maxCar >= 35 || state.day >= 8;
        const t2 = maxCar >= 68 || state.day >= 16;
        if (spId === "t1" && t1) {
          openTrialInJeux("trial1");
          return;
        }
        if (spId === "t2" && t2) {
          openTrialInJeux("trial2");
          return;
        }
        rendre();
      });
    });

    root.querySelectorAll("[data-r28-pilot]").forEach(function (el) {
      el.addEventListener("click", function () {
        state.selectedPilotIdx = Number(el.getAttribute("data-r28-pilot")) || 0;
        rendre();
      });
    });

    root.querySelectorAll("[data-r28-open-trial]").forEach(function (el) {
      el.addEventListener("click", function () {
        const tid = el.getAttribute("data-r28-open-trial");
        if (tid === "trial1" || tid === "trial2") openTrialInJeux(tid);
      });
    });

    const slider = document.getElementById("r28-day-range");
    if (slider) {
      slider.addEventListener("input", function (e) {
        if (state.autoPlay) toggleAutoPlay();
        state.day = Number(e.target.value) || 1;
        rendre();
      });
    }

    root.querySelectorAll("[data-r28-action]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const act = btn.getAttribute("data-r28-action");
        if (act === "autoplay") toggleAutoPlay();
        else if (act === "reset") {
          state.autoPlay = false;
          if (state.autoTimer) clearInterval(state.autoTimer);
          state.day = 1;
          state.theoBoost = 0;
          state.theoBonusDamage = 0;
          state.wildfireArmed = false;
          state.completedSpaces = {};
          state.completedTrials = {};
          state.lastSurprise = null;
          state.selectedSpaceId = "start";
          pushToast("Étape réinitialisée à Winterfell (J1).");
          rendre();
        } else if (act === "boost3") {
          state.theoBoost = Math.min(20, state.theoBoost + 3);
          pushToast("+3 % d'activité pour le leader");
          rendre();
        } else if (act === "carrefour") {
          state.completedSpaces.ev1 = true;
          state.theoBoost = Math.min(20, state.theoBoost + 4);
          pushToast("Auberge du Carrefour · +4 % activé");
          rendre();
        } else if (act === "surprise") {
          const out = SURPRISES[Math.floor(Math.random() * SURPRISES.length)];
          state.lastSurprise = out;
          state.completedSpaces.surp = true;
          if (out.progressDelta) state.theoBoost = Math.max(-4, Math.min(22, state.theoBoost + out.progressDelta));
          if (out.bossDamage) state.theoBonusDamage += out.bossDamage;
          pushToast("Aléa · " + out.label, out.bossDamage);
          rendre();
        } else if (act === "wildfire") {
          state.completedSpaces.boost = true;
          if (state.completedTrials.trial1 && state.completedTrials.trial2) {
            state.theoBonusDamage += 140;
            pushToast("Feu Grégeois · Salve directe -140 PV !", 140);
          } else {
            state.wildfireArmed = true;
            pushToast("Feu Grégeois armé · Prochaine épreuve ×2 !");
          }
          rendre();
        } else if (act === "ceremony") {
          state.ceremonyOpen = true;
          rendre();
        } else if (act === "close-ceremony") {
          state.ceremonyOpen = false;
          rendre();
        } else if (act === "close-trial") {
          stopMiniGameLoop();
          state.openedTrialId = null;
          rendre();
        } else if (act === "start-trial") {
          state.miniGame.phase = "playing";
          state.miniGame.round = 1;
          state.miniGame.score = 0;
          state.miniGame.feedback = "";
          rendre();
        } else if (act === "strike-trial") {
          handleStrikeTrial();
        } else if (act === "finish-trial") {
          const dmg = state.miniGame.totalDamage || 90;
          if (state.openedTrialId) state.completedTrials[state.openedTrialId] = true;
          state.theoBonusDamage += dmg;
          state.theoBoost = Math.min(20, state.theoBoost + 4);
          state.wildfireArmed = false;
          pushToast("Épreuve validée · -" + dmg + " PV au Boss !", dmg);
          stopMiniGameLoop();
          state.openedTrialId = null;
          rendre();
        }
      });
    });

    if (state.subTab === "jeux" && state.openedTrialId) {
      startTrialCanvasLoop(state.openedTrialId);
    }
  }

  function rendre() {
    if (typeof apercuAutorise === "function" && !apercuAutorise()) return;
    const root = document.getElementById("v-podium2028");
    if (!root) return;
    injectStyles();

    const pilots = computePilots();
    const totalDmg = pilots.reduce(function (s, p) { return s + p.damage; }, 0);
    const bossHp = Math.max(0, 1200 - totalDmg);
    const maxCar = pilots.reduce(function (m, p) { return Math.max(m, p.progress); }, 0);
    const trial1Unlocked = maxCar >= 35 || state.day >= 8;
    const trial2Unlocked = maxCar >= 68 || state.day >= 16;

    const bodyHtml =
      state.subTab === "bourse"
        ? renderBourseTab(pilots, bossHp, trial1Unlocked, trial2Unlocked)
        : state.subTab === "jeux"
        ? renderJeuxTab(pilots, bossHp, trial1Unlocked, trial2Unlocked)
        : renderVitrineTab(pilots);

    root.innerHTML =
      '<div class="r28-wrap">' +
        '<div class="r28-head">' +
          '<div>' +
            '<div class="r28-kicker">Mode Admin · Podium 2028 (Lecture seule)</div>' +
            '<h2 class="r28-title">Janvier · Game of Thrones — La Route du Nord</h2>' +
          '</div>' +
          '<span class="r28-num" style="font-size:12px;font-weight:800;color:#f5c542">v22.25 · Jour ' + state.day + '/30</span>' +
        '</div>' +
        '<div class="r28-tabs" role="tablist">' +
          '<button type="button" class="r28-tab ' + (state.subTab === "bourse" ? "on" : "") + '" data-r28-tab="bourse">🏁 Bourse</button>' +
          '<button type="button" class="r28-tab ' + (state.subTab === "jeux" ? "on" : "") + '" data-r28-tab="jeux">🎮 Jeux</button>' +
          '<button type="button" class="r28-tab ' + (state.subTab === "vitrine" ? "on" : "") + '" data-r28-tab="vitrine">🗄️ Vitrine</button>' +
        '</div>' +
        bodyHtml +
        renderCeremonyModal(pilots, bossHp) +
      '</div>';

    bindEvents(root);
  }

  window.addEventListener("keydown", function (e) {
    if (e.code === "Space" && state.subTab === "jeux" && state.openedTrialId && state.miniGame.phase === "playing") {
      e.preventDefault();
      handleStrikeTrial();
    }
  });

  window.Rallye2028 = { rendre: rendre };
})();
