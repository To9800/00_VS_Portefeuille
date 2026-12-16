/* Test (08/12/2026) · ⛵ la traversée (js/29-traversee.js) sans navigateur : « toujours faisable, jamais sans fin ».
   1. le moteur : que des entiers, la même graine = la même mer, deux graines = deux mers différentes (sauf les 3 premières îles, les mêmes pour tous) ;
   2. les nouveautés, une à la fois : la tempête après l'île 2, les tourbillons après la 3e, les Sirènes après la 5e, le vent d'Éole après la 7e,
      le Cyclope après la 9e, le détroit (Charybde) après la 12e ; à quelle seconde chacune arrive ;
   3. pilote « sans faute » (il suit le chenal) : jamais une vie perdue avant 70 s, sur 30 mers → toujours faisable ;
   4. pilote « humain parfait » (0,25 s pour voir, un geste toutes les 0,18 s) : aucune vie perdue avant 45 s, sur 30 parties, mais il finit TOUJOURS par perdre ;
   5. pilotes bon / moyen / débutant : durées visées (débutant 35-50 s, moyen 55-75 s, bon 90-150 s, médianes), chaque partie finit, le score rejoué
      depuis les gestes et la graine (ce que fait le serveur) est exactement le score affiché ; les 4 paliers de l'objectif commun ;
   5 bis. la vraie montée (12/12/2026, Théo : « pas de montée en puissance ») : la mer accélère jusqu'à la 15e île, puis dès Ithaque (16/12/2026), le chenal se serre dès le détroit,
      Éole souffle aussi dans le détroit, épaves aux îles 6 et 11 seulement ; après Ithaque +7,5 px/s par île, chenal jusqu'à 68 px, Cyclope plus vif,
      puis un danger renforcé toutes les 5 îles (Éole 25e, Cyclope 30e, Charybde 35e, Poséidon 40e) ; le moyen coule vers la 16e-18e, le très bon vers la 25e-30e ;
   6. le moteur de l'appli = celui du serveur (versus/Traversee.js), octet pour octet (APP_SCRIPTS=…, sinon ../app_scripts).
   Lancer : node outils-tests/ttraversee-parcours.js   (RAPIDE=1 : moins de parties) */
const vm = require("vm"), fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "..", "js", "29-traversee.js"), "utf8");
const charger = () => { const sb = { console, Math, Date, Object, navigator: { webdriver: true } }; sb.window = sb; vm.createContext(sb); vm.runInContext(SRC, sb); return sb; };
const sb = charger(), M = sb.__TR_MOTEUR, ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const rapide = !!process.env.RAPIDE, med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
const DEB = "/* ⛵ <<MOTEUR-TRAVERSEE", FIN = "/* MOTEUR-TRAVERSEE>> */";
const bloc = s => s.indexOf(DEB) < 0 || s.indexOf(FIN) < 0 ? "" : s.slice(s.indexOf(DEB), s.indexOf(FIN) + FIN.length);
const moteur = bloc(SRC);

console.log("— 1. Le moteur —");
ok(moteur.length > 5000 && !/Math\.(sin|cos|tan|exp|log|pow|atan|random|sqrt|hypot)\b|\bDate\b|\bperformance\b|\/ *\d+\.\d|\d\.\d/.test(moteur.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").replace(/'[^'\n]*'/g, "''")), "le moteur n'utilise que des entiers (aucun sinus, racine, hasard, horloge ni nombre à virgule) : le même calcul sur Chrome, Firefox, Safari et le serveur");
/** la mer d'une partie où l'on ne touche rien : la liste des obstacles rencontrés (type:x:y) jusqu'à l'île n */
const mer = (graine, n, autre) => { const MM = autre || M, S = MM.nouvelle({ graine }); S.vies = 99; const vu = {}, L = [];
  for (let i = 0; i < 60 * 400 && !S.fin && S.iles < n; i++) { MM.pas(S, i % 2 ? MM.G_LEVE : 1 + ((i >> 6) % 73)); S.ev.length = 0;
    S.ob.forEach(o => { const c = o.k + ":" + o.x + ":" + o.y; if (!vu[c]) { vu[c] = 1; L.push(c + "@" + o.y); } }); } return L; };
{ const a = mer("graine-a", 8), a2 = mer("graine-a", 8, charger().__TR_MOTEUR), b = mer("graine-b", 8), avant = L => L.filter(c => +c.split("@")[1] < M.ileY(M.FIXE) - 120 * M.U);
  ok(a.length > 20 && a.join() === a2.join(), "la même graine : exactement la même mer (deux moteurs chargés à part, " + a.length + " obstacles)");
  ok(avant(a).length > 10 && avant(a).join() === avant(b).join() && a.join() !== b.join(), "deux graines : deux mers différentes, sauf le début (jusqu'à l'approche de la " + M.FIXE + "e île), le même pour tous (le temps que le jeton du serveur arrive)", { a: a.slice(0, 3), b: b.slice(0, 3) });
  const S = M.nouvelle({}); for (let i = 0; i < 60 * 8; i++) { M.pas(S, -1); S.ev.length = 0; } ok(!S.sansGraine && S.vies === M.VIES, "les 8 premières secondes sans toucher : aucun hasard tiré, aucune vie perdue (la graine peut arriver jusque-là)", { sg: S.sansGraine, v: S.vies }); }

console.log("— 2. Les nouveautés, une à la fois —");
const ORDRE = [["orage", M.K_ORAGE, "⛈️ la tempête"], ["tourb", M.K_TOURB, "🌀 les tourbillons"], ["sirene", M.K_SIRENE, "🎶 les Sirènes"], ["vent", M.K_VENT, "💨 le vent d'Éole"], ["cyclope", M.K_CYCLO, "👁️ le Cyclope"], ["detroit", M.K_DETROIT, "🌊 le détroit"]];
const quand = (r, niv) => { const S = M.nouvelle({ graine: r.graine }), R = M.lireGestes(r.gestes), q = {}, ty = {}; let k = 0;
  while (!S.fin && S.t < R[R.length - 1][0]) { const g = k < R.length - 1 && R[k][0] === S.t + 1 ? R[k++][1] : -1; M.pas(S, g);
    for (const e of S.ev) { const a = e.split(":"); if (a[0] === "nouveau") q[a[1]] = { s: S.t / 60, ile: S.iles }; } S.ev.length = 0;
    S.ob.forEach(o => { const k = M.ilesA(o.y); if (ty[o.k] === undefined || k < ty[o.k]) ty[o.k] = k; }); if (S.sir && ty.sir === undefined) ty.sir = S.iles; if (S.tirs.length && ty.tir === undefined) ty.tir = S.iles; }
  return { q, ty }; };
{ const ex = sb.__TR_SIM("exact", 1, 300, "parcours-1"), Q = quand(ex);
  ok(ORDRE.every(([id, n]) => Q.q[id] && Q.q[id].ile === n), "chaque nouveauté arrive à son île : " + ORDRE.map(([id, n, t]) => t + " après l'île " + n).join(", "), Q.q);
  ok(ORDRE.every(([id], i) => !i || Q.q[id].s > Q.q[ORDRE[i - 1][0]].s + 4), "une seule à la fois : au moins 4 s entre deux nouveautés (" + ORDRE.map(([id, , t]) => t + " à " + Math.round(Q.q[id].s) + " s").join(", ") + ", pilote sans faute)", Q.q);
  ok(Q.q.orage.s <= 25 && Q.q.cyclope.s <= 90, "ça démarre vite : la tempête dès " + Math.round(Q.q.orage.s) + " s, le Cyclope à " + Math.round(Q.q.cyclope.s) + " s", Q.q);
  ok(Q.ty.tourb >= M.K_TOURB && (Q.ty.tir === undefined || Q.ty.tir >= M.K_CYCLO), "rien avant son heure : pas de tourbillon avant l'île " + M.K_TOURB + " (le 1er est en mer après l'île " + Q.ty.tourb + "), pas de rocher du Cyclope avant l'île " + M.K_CYCLO + " (1er à l'île " + Q.ty.tir + ")", Q.ty);
  const r = [], NB = rapide ? 8 : 20; for (let g = 0; g < NB; g++) r.push(quand(sb.__TR_SIM("moyen", g * 7 + 1, 600)));
  const s1 = med(r.map(x => x.q.orage ? x.q.orage.s : 999)), s2 = med(r.map(x => x.q.tourb ? x.q.tourb.s : 999));
  ok(s1 <= 30 && s2 <= 40, "pour un joueur moyen : la tempête vers " + Math.round(s1) + " s, les tourbillons vers " + Math.round(s2) + " s (jamais 30 s où il ne se passe rien)", [s1, s2]); }

console.log("— 3. Le pilote « sans faute » : toujours faisable —");
{ const NB = rapide ? 10 : 30, r = []; for (let g = 0; g < NB; g++) r.push(sb.__TR_SIM("exact", g + 1, 240, "sansfaute-" + g));
  const prem = r.map(x => x.pertes[0] || 240);
  ok(Math.min(...prem) >= 70, NB + " mers : il ne perd jamais une vie avant " + Math.round(Math.min(...prem)) + " s (médiane " + Math.round(med(prem)) + " s, " + med(r.map(x => x.pts)) + " îles en 4 min) : il y a toujours un passage", prem.map(Math.round));
  ok(r.every(x => M.rejouer(x.gestes, 1e7, x.graine).pts === x.pts), "ses gestes rejoués avec la graine (comme au serveur) redonnent exactement ses îles"); }

console.log("— 4. Le pilote « humain parfait » (0,25 s pour voir, un geste toutes les 0,18 s) —");
{ const N = sb.__TR_NIVEAUX.parfait; ok(N.lat === 15 && N.pas === 11 && !N.err, "il voit chaque obstacle 0,25 s après son arrivée et fait un geste au plus toutes les 0,18 s, sans erreur", N); }
{ const NB = rapide ? 10 : 30, r = []; for (let g = 0; g < NB; g++) r.push(sb.__TR_SIM("parfait", g + 1, 1200, "humain-" + g));
  const prem = r.map(x => x.pertes[0] || 1200);
  ok(Math.min(...prem) >= 45, NB + " parties : aucune vie perdue avant 45 s (la première au plus tôt à " + Math.min(...prem).toFixed(1) + " s, médiane " + Math.round(med(prem)) + " s)", prem.map(Math.round));
  ok(r.every(x => x.fin && x.duree < 1200), "il finit TOUJOURS par perdre : de " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s (médiane " + Math.round(med(r.map(x => x.duree))) + " s, " + med(r.map(x => x.pts)) + " îles)", r.map(x => Math.round(x.duree))); }

console.log("— 5. Les autres pilotes (durées visées, paliers de l'objectif commun) —");
const VISE = { debutant: [35, 50], moyen: [55, 75], bon: [90, 150] } /* 16/12/2026 (Théo) : bon 90 s au moins */ /* (12/12) bon : 75 s au moins (la mer s'emballe plus tôt : ~23 îles en ~80 s) */, NB = rapide ? 25 : 41, SC = {};
for (const niv of ["debutant", "moyen", "bon"]) {
  const r = []; for (let g = 0; g < NB; g++) r.push(sb.__TR_SIM(niv, g * 7 + 1, 900));
  ok(r.every(x => x.fin), niv + " : chaque partie finit (3 vies perdues), aucune sans fin");
  ok(r.every(x => M.rejouer(x.gestes, 1e8, x.graine).pts === x.pts), niv + " : le score rejoué depuis les gestes et la graine (comme le serveur) = le score affiché");
  const d = med(r.map(x => x.duree)); SC[niv] = med(r.map(x => x.pts));
  ok(d >= VISE[niv][0] && d <= VISE[niv][1], niv + " : durée médiane " + Math.round(d) + " s (visé " + VISE[niv].join("-") + " s) ; " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s ; médiane " + SC[niv] + " îles", r.map(x => Math.round(x.duree)));
}
{ const AS = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), fS = path.join(AS, "versus", "Traversee.js");
  const P = fs.existsSync(fS) ? JSON.parse((/VS_TR_PAR_PILOTE = (\[[^\]]+\])/.exec(fs.readFileSync(fS, "utf8")) || [])[1] || "[6, 10, 14, 17]") : [6, 10, 14, 17];
  /* règle B (15/12/2026) : parts plus basses, le frein est le plafond (1,25 × la part, pas avant le 8 ; 15/12 : en 8 jours) */
  ok(SC.debutant >= P[0] && SC.moyen >= P[1] && SC.bon >= P[3], "les 4 paliers (" + P.join(" / ") + " îles par pilote, × le nombre de pilotes ; part comptée plafonnée à 1,25 fois, pas avant le 8) : un débutant apporte au moins sa part de la 1re voile dorée en une partie, un moyen au moins celle de la 2e, un bon celle d'Ithaque (médianes " + [SC.debutant, SC.moyen, SC.bon].join(" / ") + " îles)", SC); }

console.log("— 5 bis. La vraie montée : la mer accélère jusqu'à la 15e île, puis dès Ithaque, puis s'emballe (retours de Théo des 09, 12 et 16/12/2026) —");
{ const px = u => u * 60 / M.U, I = M.ITHAQUE;
  const gain = k => px(M.vHaut(k + 1) - M.vHaut(k)), avant = [...Array(5).keys()].map(i => gain(I - 5 + i)), apres = [...Array(20).keys()].map(i => gain(I + i));
  const v = k => Math.round(px(M.vHaut(k)));
  /* 16/12/2026 (Théo, réglage des durées : un bon joueur ne tenait que ≈ 80 s) : l'accélération de la 15e île est décalée à Ithaque (palier de 255 px/s de la 15e à la 20e) */
  ok(avant.every(g => g === 0) && px(M.vHaut(15) - M.vHaut(10)) / 5 <= 8 && px(M.vHaut(26) - M.vHaut(I)) / 6 >= 10 && px(M.vHaut(I + 10) - M.vHaut(I)) / 10 >= 7 && Math.min(...apres.map((g, i) => i % 2 ? g + gain(I + i - 1) : 99)) >= 14,
    "la mer accélère jusqu'à la 15e île (+" + (px(M.vHaut(15) - M.vHaut(10)) / 5).toFixed(1) + " px/s par île), garde sa vitesse jusqu'à Ithaque (16/12), puis accélère nettement (+" + (px(M.vHaut(26) - M.vHaut(I)) / 6).toFixed(1) + " px/s par île jusqu'à la 26e) et s'emballe : " + v(15) + " px/s à la 15e, " + v(I) + " à Ithaque, " + v(25) + " à la 25e, " + v(30) + " à la 30e", { avant, apres });
  const d = k => M.demi(k) / M.U;
  ok(d(8) === 44 && d(12) === 44 && d(I) < 44 && d(I + 3) < d(I) && d(I + 200) >= 34 && d(I + 200) * 2 >= 3.5 * (M.POUPE[1] / M.U) * 2, "le chenal libre se serre dès le détroit (" + d(12) * 2 + " px de large à la 12e, " + d(I) * 2 + " à Ithaque, " + d(25) * 2 + " à la 25e, jamais moins de " + d(I + 200) * 2 + " px : plus de 3,5 fois la largeur du bateau, " + (M.POUPE[1] / M.U * 2) + " px)");
  // le Cyclope : écart entre deux rochers (sur la mer du pilote sans faute)
  const tirsA = (k0, k1) => { const r = []; for (let g = 0; g < 6; g++) { const S = M.nouvelle({ graine: "cy-" + g }); let der = 0;
      while (!S.fin && S.iles < k1 && S.t < 60 * 400) { M.pas(S, 1 + Math.round(M.chenal(S, S.y + S.v * 10) / M.U / 5)); S.vies = M.VIES;
        if (S.ev.includes("tir")) { if (der && S.iles >= k0) r.push(S.t - der); der = S.t; } S.ev.length = 0; } } return r; };
  const e1 = tirsA(13, 19), e0 = tirsA(22, 28), e2 = tirsA(30, 36);
  ok(med(e0) < med(e1) * .85 && med(e2) < med(e0) * .8 && Math.min(...e2) >= M.CY_MIN, "le Cyclope tire de plus en plus souvent : un rocher toutes les " + (med(e1) / 60).toFixed(1) + " s vers la 15e île, " + (med(e0) / 60).toFixed(1) + " s vers la 25e, " + (med(e2) / 60).toFixed(1) + " s une fois enragé (33e), jamais moins de " + (Math.min(...e2) / 60).toFixed(1) + " s (chaque ombre se voit 1,1 s avant)", { e1: med(e1), e0: med(e0), e2: med(e2) });
  // les épaves : une toutes les 5 îles (seulement s'il manque une vie), aucune après Ithaque
  const ep = []; for (let g = 0; g < 6; g++) { const S = M.nouvelle({ graine: "ep-" + g }); S.vies = M.VIES - 1;
    while (!S.fin && S.iles < 34) { M.pas(S, 1 + Math.round(M.chenal(S, S.y + S.v * 10) / M.U / 5)); S.vies = M.VIES - 1; S.ev.length = 0;
      for (const o of S.ob) if (o.k === "planche" && !ep.some(q => q.g === g && q.y === o.y)) ep.push({ g, y: o.y, ile: M.ilesA(o.y) }); } }
  const iles = [...new Set(ep.map(q => q.ile))].sort((a, b) => a - b);
  ok(iles.join() === "6,11", "🪵 épaves rares : après les îles " + iles.join(" et ") + " seulement (s'il manque une vie), aucune ensuite", iles);
  // la tempête colle à qui traîne voile basse
  const k = 10, avantS = 280 / (px(M.vOrage(k)) - px(M.vBas(k)));   // l'ancienne règle : la tempête à 70 % de la voile haute, même voile basse (sans compter le temps de freiner)
  const S = M.nouvelle({ graine: "orage" }); while (S.iles < k) { M.pas(S, 1 + Math.round(M.chenal(S, S.y + S.v * 10) / M.U / 5)); S.vies = M.VIES; S.ev.length = 0; }
  let t = 0; S.ys = S.y - M.GAP; M.pas(S, M.G_LEVE); while (!S.ev.some(e => e === "choc:tempete") && t < 600) { M.pas(S, -1); t++; }
  ok(t / 60 < 3.6 && t / 60 > 1.5, "⛈️ voile basse, la tempête rattrape la galère en " + (t / 60).toFixed(1) + " s vers la 10e île (avant ce réglage : environ " + avantS.toFixed(1) + " s) : ralentir n'est plus gratuit", { t });
  // 💨 le détroit : Éole y souffle aussi (avant le 12/12, les Sirènes de chaque île l'en empêchaient : plus aucun coup de vent après la 11e île)
  const souffle = {}; for (let g = 0; g < 6; g++) { const S = M.nouvelle({ graine: "vt-" + g });
    while (!S.fin && S.iles < 34 && S.t < 60 * 400) { M.pas(S, 1 + Math.round(M.chenal(S, S.y + S.v * 10) / M.U / 5)); S.vies = M.VIES; if (S.ev.some(e => /^vent:/.test(e))) souffle[S.iles] = 1; S.ev.length = 0; } }
  const sv = Object.keys(souffle).map(Number);
  { const S = M.nouvelle({ graine: "pousse" }); S.t = 10; S.vent = { t0: 0, t1: 1e9, dir: 1, f: 50 }; S.plans[0] = { sir: { y0: -1e6, y1: 1e6, cote: 1, f: 34 }, vents: [] };
    const d1 = M.derive(S); S.plans[0].sir.cote = -1; const d2 = M.derive(S);
    ok(d1 === M.POUSSE_MAX && d1 * 10 <= M.LAT * 7 && d2 === 50 - 34, "Sirènes et vent du même côté : la poussée est plafonnée à " + d1 / M.U + " px par pas (la galère en corrige " + M.LAT / M.U + ") ; de côtés opposés, ils s'annulent en partie (" + d2 / M.U + ")", { d1, d2 }); }
  ok(sv.filter(k => k >= M.K_DETROIT && k < I).length >= 3 && sv.filter(k => k >= M.K_EOLE2).length >= 3, "💨 Éole souffle aussi dans le détroit (après les îles " + sv.filter(k => k >= M.K_DETROIT && k < I).join(", ") + ") et une île sur deux après la 25e", sv);
  // un danger renforcé toutes les 5 îles après Ithaque, chacun avec sa bulle
  { const S = M.nouvelle({ graine: "caps" }), q = {}; while (!S.fin && S.iles < 50 && S.t < 60 * 600) { M.pas(S, 1 + Math.round(M.chenal(S, S.y + S.v * 10) / M.U / 5)); S.vies = M.VIES;
      for (const e of S.ev) { const a = e.split(":"); if (a[0] === "nouveau" && S.iles > I) q[a[1] + "@" + S.iles] = 1; } S.ev.length = 0; }
    const L = Object.keys(q);
    ok(L.join() === "eole2@25,cyclope2@30,charybde2@35,orage2@40,vague@45,vague@50", "après Ithaque, un danger se renforce toutes les 5 îles : " + L.join(", "), L); }
  // 🌀 Charybde déchaînée (35e) : plus de tourbillons, qui attirent plus fort ; ⛈️ Poséidon (40e) : la tempête colle
  ok(M.P_TOURB2 > M.P_TOURB && px(M.vOrage(40)) > px(M.vOrage(39)) + 20, "Charybde attire plus fort après la 35e (" + M.P_TOURB2 / M.U + " px par pas au lieu de " + M.P_TOURB / M.U + "), la tempête colle après la 40e (" + Math.round(px(M.vOrage(40))) + " px/s contre " + Math.round(px(M.vOrage(39))) + ")");
  // le moyen et le très bon joueur (Théo : 33 îles le 12/12 avant ce réglage, « j'aurais pu éviter ») : le moyen coule vers la 12e-18e, le très bon vers la 25e-30e
  const NB = rapide ? 12 : 24, r = []; for (let g = 0; g < NB; g++) r.push(sb.__TR_SIM("tresbon", g * 7 + 1, 900).pts);
  ok(SC.moyen >= 12 && SC.moyen <= 20, "joueur moyen : médiane " + SC.moyen + " îles (visé 12 à 20 ; 16/12 : la mer ne s'emballe plus avant Ithaque)", SC.moyen);
  ok(med(r) >= 25 && med(r) <= 30 && r.filter(x => x >= I).length >= NB * .75 && r.filter(x => x >= 40).length === 0, "très bon joueur : médiane " + med(r) + " îles (de " + Math.min(...r) + " à " + Math.max(...r) + ", visé 25 à 30), Ithaque dépassée " + r.filter(x => x >= I).length + " fois sur " + NB + ", 40 îles ou plus : jamais", r); }

console.log("— 6. Le même moteur que le serveur —");
{ const AS = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(AS, "versus", "Traversee.js");
  if (!fs.existsSync(f)) ok(false, "versus/Traversee.js introuvable (APP_SCRIPTS=" + AS + ")");
  else { const s = bloc(fs.readFileSync(f, "utf8")); ok(s.length > 5000 && s === moteur, "le bloc MOTEUR-TRAVERSEE de l'appli est identique, octet pour octet, à celui de versus/Traversee.js (" + moteur.length + " caractères)"); } }
console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
