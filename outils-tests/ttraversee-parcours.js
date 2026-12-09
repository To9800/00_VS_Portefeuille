/* Test (08/12/2026) · ⛵ la traversée (js/29-traversee.js) sans navigateur : « toujours faisable, jamais sans fin ».
   1. le moteur : que des entiers, la même graine = la même mer, deux graines = deux mers différentes (sauf les 3 premières îles, les mêmes pour tous) ;
   2. les nouveautés, une à la fois : la tempête après l'île 2, les tourbillons après la 3e, les Sirènes après la 5e, le vent d'Éole après la 7e,
      le Cyclope après la 9e, le détroit (Charybde) après la 12e ; à quelle seconde chacune arrive ;
   3. pilote « sans faute » (il suit le chenal) : jamais une vie perdue avant 70 s, sur 30 mers → toujours faisable ;
   4. pilote « humain parfait » (0,25 s pour voir, un geste toutes les 0,18 s) : aucune vie perdue avant 45 s, sur 30 parties, mais il finit TOUJOURS par perdre ;
   5. pilotes bon / moyen / débutant : durées visées (débutant 35-50 s, moyen 55-75 s, bon 90-150 s, médianes), chaque partie finit, le score rejoué
      depuis les gestes et la graine (ce que fait le serveur) est exactement le score affiché ; les 4 paliers de l'objectif commun ;
   5 bis. après Ithaque, la mer s'emballe (09/12/2026, « trop facile ») : voile haute +5,6 px/s par île, chenal qui rétrécit (jamais moins de 80 px),
      Cyclope plus vif, épaves aux îles 6, 11, 16 seulement, tempête plus collante voile basse ; le très bon joueur coule en général entre la 25e et la 40e, 63 = un exploit ;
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
const VISE = { debutant: [35, 50], moyen: [55, 75], bon: [90, 150] }, NB = rapide ? 25 : 41, SC = {};
for (const niv of ["debutant", "moyen", "bon"]) {
  const r = []; for (let g = 0; g < NB; g++) r.push(sb.__TR_SIM(niv, g * 7 + 1, 900));
  ok(r.every(x => x.fin), niv + " : chaque partie finit (3 vies perdues), aucune sans fin");
  ok(r.every(x => M.rejouer(x.gestes, 1e8, x.graine).pts === x.pts), niv + " : le score rejoué depuis les gestes et la graine (comme le serveur) = le score affiché");
  const d = med(r.map(x => x.duree)); SC[niv] = med(r.map(x => x.pts));
  ok(d >= VISE[niv][0] && d <= VISE[niv][1], niv + " : durée médiane " + Math.round(d) + " s (visé " + VISE[niv].join("-") + " s) ; " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s ; médiane " + SC[niv] + " îles", r.map(x => Math.round(x.duree)));
}
{ const P = [7, 12, 18, 24];
  ok(SC.debutant >= P[0] && SC.debutant < P[1] && SC.moyen >= P[1] && SC.bon >= P[3], "les 4 paliers (" + P.join(" / ") + " îles par pilote, × le nombre de pilotes) : un débutant apporte sa part de la 1re voile dorée en une partie, un moyen vise la 2e ou la 3e, un bon Ithaque (médianes " + [SC.debutant, SC.moyen, SC.bon].join(" / ") + " îles)", SC); }

console.log("— 5 bis. Après Ithaque, la mer s'emballe (retour de Théo du 09/12/2026 : « trop facile ») —");
{ const px = u => u * 60 / M.U, I = M.ITHAQUE;
  const gain = k => px(M.vHaut(k + 1) - M.vHaut(k)), avant = [...Array(5).keys()].map(i => gain(I - 5 + i)), apres = [...Array(20).keys()].map(i => gain(I + i));
  ok(Math.max(...avant) <= 4 && Math.min(...apres.map((g, i) => i % 2 ? g + gain(I + i - 1) : 99)) >= 10, "la voile haute accélère nettement après Ithaque : +" + (px(M.vHaut(I + 10) - M.vHaut(I)) / 10).toFixed(1) + " px/s par île (avant : " + Math.max(...avant).toFixed(1) + " au plus) ; " + Math.round(px(M.vHaut(I))) + " px/s à Ithaque, " + Math.round(px(M.vHaut(I + 20))) + " à la 40e", { avant, apres });
  const d = k => M.demi(k) / M.U;
  ok(d(8) === 44 && d(I) === 44 && d(I + 6) < 44 && d(I + 40) >= 40 && d(I + 40) * 2 >= 4 * (M.POUPE[1] / M.U) * 2, "le chenal libre rétrécit après Ithaque (" + d(I) * 2 + " px de large à la 20e, " + d(I + 6) * 2 + " à la 26e, jamais moins de " + d(I + 200) * 2 + " px : 4 fois la largeur du bateau, " + (M.POUPE[1] / M.U * 2) + " px)");
  // le Cyclope : écart entre deux rochers (sur la mer du pilote sans faute)
  const tirsA = (k0, k1) => { const r = []; for (let g = 0; g < 6; g++) { const S = M.nouvelle({ graine: "cy-" + g }); let der = 0;
      while (!S.fin && S.iles < k1 && S.t < 60 * 400) { M.pas(S, 1 + Math.round(M.chenal(S, S.y + S.v * 10) / M.U / 5)); S.vies = M.VIES;
        if (S.ev.includes("tir")) { if (der && S.iles >= k0) r.push(S.t - der); der = S.t; } S.ev.length = 0; } } return r; };
  const e1 = tirsA(13, 19), e2 = tirsA(30, 36);
  ok(med(e2) < med(e1) * .8 && Math.min(...e2) >= 66, "le Cyclope tire plus souvent après Ithaque : un rocher toutes les " + (med(e1) / 60).toFixed(1) + " s vers la 15e île, " + (med(e2) / 60).toFixed(1) + " s vers la 33e (jamais moins de " + (Math.min(...e2) / 60).toFixed(1) + " s, le temps de voir son ombre)", { e1: med(e1), e2: med(e2) });
  // les épaves : une toutes les 5 îles (seulement s'il manque une vie), aucune après Ithaque
  const ep = []; for (let g = 0; g < 6; g++) { const S = M.nouvelle({ graine: "ep-" + g }); S.vies = M.VIES - 1;
    while (!S.fin && S.iles < 34) { M.pas(S, 1 + Math.round(M.chenal(S, S.y + S.v * 10) / M.U / 5)); S.vies = M.VIES - 1; S.ev.length = 0;
      for (const o of S.ob) if (o.k === "planche" && !ep.some(q => q.g === g && q.y === o.y)) ep.push({ g, y: o.y, ile: M.ilesA(o.y) }); } }
  const iles = [...new Set(ep.map(q => q.ile))].sort((a, b) => a - b);
  ok(iles.join() === "6,11,16" && ep.every(q => q.ile < I), "🪵 épaves rares : après les îles " + iles.join(", ") + " seulement (toutes les 5 îles, s'il manque une vie), aucune après Ithaque", iles);
  // la tempête colle à qui traîne voile basse
  const k = 10, avantS = 280 / (px(M.vOrage(k)) - px(M.vBas(k)));   // l'ancienne règle : la tempête à 70 % de la voile haute, même voile basse (sans compter le temps de freiner)
  const S = M.nouvelle({ graine: "orage" }); while (S.iles < k) { M.pas(S, 1 + Math.round(M.chenal(S, S.y + S.v * 10) / M.U / 5)); S.vies = M.VIES; S.ev.length = 0; }
  let t = 0; S.ys = S.y - M.GAP; M.pas(S, M.G_LEVE); while (!S.ev.some(e => e === "choc:tempete") && t < 600) { M.pas(S, -1); t++; }
  ok(t / 60 < 3.6 && t / 60 > 1.5, "⛈️ voile basse, la tempête rattrape la galère en " + (t / 60).toFixed(1) + " s vers la 10e île (avant ce réglage : environ " + avantS.toFixed(1) + " s) : ralentir n'est plus gratuit", { t });
  // le très bon joueur (proche du jeu de Théo, 63 îles le 09/12 avant ce réglage) : il dépasse Ithaque mais coule en général entre la 25e et la 40e
  const NB = rapide ? 12 : 24, r = []; for (let g = 0; g < NB; g++) r.push(sb.__TR_SIM("tresbon", g * 7 + 1, 900).pts);
  ok(med(r) >= 28 && med(r) <= 40 && r.filter(x => x >= I).length >= NB * .9 && r.filter(x => x >= 63).length <= NB * .05, "très bon joueur : médiane " + med(r) + " îles (de " + Math.min(...r) + " à " + Math.max(...r) + "), Ithaque dépassée " + r.filter(x => x >= I).length + " fois sur " + NB + ", 63 îles ou plus : " + r.filter(x => x >= 63).length + " fois (un exploit)", r); }

console.log("— 6. Le même moteur que le serveur —");
{ const AS = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(AS, "versus", "Traversee.js");
  if (!fs.existsSync(f)) ok(false, "versus/Traversee.js introuvable (APP_SCRIPTS=" + AS + ")");
  else { const s = bloc(fs.readFileSync(f, "utf8")); ok(s.length > 5000 && s === moteur, "le bloc MOTEUR-TRAVERSEE de l'appli est identique, octet pour octet, à celui de versus/Traversee.js (" + moteur.length + " caractères)"); } }
console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
