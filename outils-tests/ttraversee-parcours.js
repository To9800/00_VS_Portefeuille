/* Test (08/12/2026) · ⛵ la traversée (js/29-traversee.js) sans navigateur : « toujours faisable, jamais sans fin ».
   1. le moteur : que des entiers, la même graine = la même mer, deux graines = deux mers différentes (sauf les 3 premières îles, les mêmes pour tous) ;
   2. les nouveautés, une à la fois : la tempête après l'île 2, les tourbillons après la 3e, les Sirènes après la 5e, le vent d'Éole après la 7e,
      le Cyclope après la 9e, le détroit (Charybde) après la 12e ; à quelle seconde chacune arrive ;
   3. pilote « sans faute » (il suit le chenal) : jamais une vie perdue avant 70 s, sur 30 mers → toujours faisable ;
   4. pilote « humain parfait » (0,25 s pour voir, un geste toutes les 0,18 s) : aucune vie perdue avant 45 s, sur 30 parties, mais il finit TOUJOURS par perdre ;
   5. pilotes bon / moyen / débutant : durées visées (débutant 35-50 s, moyen 55-75 s, bon 90-150 s, médianes), chaque partie finit, le score rejoué
      depuis les gestes et la graine (ce que fait le serveur) est exactement le score affiché ; les 4 paliers de l'objectif commun ;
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
{ const P = [8, 14, 20, 26];
  ok(SC.debutant >= P[0] && SC.debutant < P[1] && SC.moyen >= P[1] && SC.bon >= P[3], "les 4 paliers (" + P.join(" / ") + " îles par pilote, × le nombre de pilotes) : un débutant apporte sa part de la 1re voile dorée en une partie, un moyen vise la 2e ou la 3e, un bon Ithaque (médianes " + [SC.debutant, SC.moyen, SC.bon].join(" / ") + " îles)", SC); }

console.log("— 6. Le même moteur que le serveur —");
{ const AS = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(AS, "versus", "Traversee.js");
  if (!fs.existsSync(f)) ok(false, "versus/Traversee.js introuvable (APP_SCRIPTS=" + AS + ")");
  else { const s = bloc(fs.readFileSync(f, "utf8")); ok(s.length > 5000 && s === moteur, "le bloc MOTEUR-TRAVERSEE de l'appli est identique, octet pour octet, à celui de versus/Traversee.js (" + moteur.length + " caractères)"); } }
console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
