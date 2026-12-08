/* Test (08/12/2026) · 🔦 la fuite (js/28-fuite.js) sans navigateur : « toujours faisable, jamais sans fin ».
   1. le moteur : que des entiers, la même graine = la même course, deux graines = deux routes différentes (sauf les 18 premières secondes, les mêmes pour tous) ;
   2. les nouveautés arrivent une à une, vite : créatures et piles (vers 8 s), une rangée entière de créatures (15 s), les lampadaires qui clignotent puis
      s'éteignent (20 s), la première faille (30 s), les créatures par derrière (40 s) ; la course accélère, les rangées se rapprochent ;
   3. pilote « sans faute » (il voit tout tout de suite, un geste toutes les 0,1 s) : jamais une vie perdue avant 2 min 30, sur 40 courses → jamais une situation impossible ;
   4. pilote « humain parfait » (0,25 s pour voir, un geste toutes les 0,18 s) : aucune vie perdue avant 45 s sur 40 courses, mais il finit TOUJOURS par perdre
      (et le « sans faute » aussi) ;
   5. pilotes bon / moyen / débutant : durées visées (débutant 35-50 s, moyen 55-75 s, bon 90-150 s, médianes), chaque course finit, les mètres rejoués
      depuis les gestes et la graine (ce que fait le serveur) sont exactement ceux affichés ; distances (pour régler les 4 paliers de la ville à rallumer).
   Lancer : node outils-tests/tfuite-parcours.js   (RAPIDE=1 : moins de courses) */
const vm = require("vm"), fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "..", "js", "28-fuite.js"), "utf8");
const charger = () => { const sb = { console, Math, Date, Object, navigator: { webdriver: true } }; sb.window = sb; vm.createContext(sb); vm.runInContext(SRC, sb); return sb; };
const sb = charger(), M = sb.__FU_MOTEUR, ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const rapide = !!process.env.RAPIDE, med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
const moteur = SRC.slice(SRC.indexOf("/* 🔦 <<MOTEUR-FUITE"), SRC.indexOf("/* MOTEUR-FUITE>> */"));

console.log("— 1. Le moteur —");
{ const code = moteur.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").replace("const PAS = 1 / 60,", "").replace(/function coder\(L\)[\s\S]*?\n  function lireGestes/, "");
  ok(moteur.length > 5000 && !/Math\.(sin|cos|tan|exp|log|pow|atan|random|sqrt|hypot|round|floor|ceil)\b|\bDate\b|\bperformance\b|\d\.\d/.test(code), "le moteur n'utilise que des entiers (aucun sinus, racine, arrondi, nombre à virgule, hasard ni horloge) : le même calcul sur Chrome, Firefox, Safari et le serveur"); }
/** la route d'une course où l'on ne touche rien (sans jamais perdre), pendant « sec » secondes : « quoi + couloir @ arrivée » dans l'ordre */
const routeDe = (graine, sec, autre) => { const MM = autre || M, S = MM.nouvelle({ graine }), vu = {}, L = []; for (let i = 0; i < sec * 60; i++) { MM.pas(S, -1); S.vies = 3; S.fin = false; S.ev.length = 0; S.obj.forEach(o => { if (!vu[o.id]) { vu[o.id] = 1; L.push(o.k + o.l + "@" + o.ta); } }); } return L; };
{ const a = routeDe("graine-a", 60), a2 = routeDe("graine-a", 60, charger().__FU_MOTEUR), b = routeDe("graine-b", 60), deb = L => L.filter(x => +x.split("@")[1] < M.T_HASARD).join();
  ok(a.join() === a2.join(), "la même graine : exactement la même route (deux moteurs chargés à part)");
  ok(deb(a) === deb(b) && deb(a).split(",").length >= 15 && a.join() !== b.join(), "deux graines : deux routes différentes, sauf les " + Math.round(M.T_HASARD / 60) + " premières secondes, les mêmes pour tous (le temps que le jeton du serveur arrive)", { a: a.slice(15, 20), b: b.slice(15, 20) });
  const S = M.nouvelle({}); for (let i = 0; i < 60 * 11; i++) { M.pas(S, -1); S.vies = 3; S.fin = false; S.ev.length = 0; } ok(S.g === null && !S.sansGraine, "les 11 premières secondes ne tirent aucun hasard (la graine peut arriver jusque-là)"); }

console.log("— 2. Les nouveautés, une à une —");
{ const ex = sb.__FU_SIM("exact", 7, 240, "parcours-1"), R = M.lireGestes(ex.gestes), S = M.nouvelle({ graine: "parcours-1" }), Q = {}; let k = 0;
  const note = (c, t) => { if (Q[c] === undefined) Q[c] = +(t / 60).toFixed(1); };
  const ec = [], vit = [];
  while (S.t < R[R.length - 1][0] && !S.fin) { const g = k < R.length - 1 && R[k][0] === S.t + 1 ? R[k++][1] : -1; M.pas(S, g);
    for (const e of S.ev) { const a = e.split(":")[0]; if (/^(clignote|noir|faille|traque|fuit|pile)$/.test(a)) note(a, S.t); }
    S.ev.length = 0;
    for (const o of S.obj) if (M.visible(S, o)) { note("vu_" + o.k, S.t); if (o.k === "c" && S.obj.filter(q => q.k === "c" && q.ta === o.ta).length === 3) note("rangee", S.t); }
    if (S.t % 600 === 0) { vit.push(S.v); ec.push(M.ecart(S.t)); } }
  ok(Q.vu_o < 2 && Q.vu_p < 7 && Q.vu_c < 9 && Q.rangee < 16 && Q.clignote < 20 && Q.noir < 21 && Q.vu_f < 31 && Q.faille < 33 && Q.traque < 45,
    "une nouveauté à la fois, vite : 1er obstacle à " + Q.vu_o + " s, 1re pile à " + Q.vu_p + " s, 1re créature à " + Q.vu_c + " s, une rangée entière à " + Q.rangee + " s, les lampadaires clignotent à " + Q.clignote + " s et s'éteignent à " + Q.noir + " s, 1re faille à " + Q.vu_f + " s (traversée à " + Q.faille + " s), créature par derrière à " + Q.traque + " s", Q);
  ok(Q.vu_c > Q.vu_o && Q.rangee > Q.vu_c && Q.noir > Q.rangee && Q.faille > Q.noir && Q.traque > Q.faille, "dans l'ordre : obstacles, créatures, rangée, nuit, faille, créatures par derrière (jamais deux nouveautés d'un coup)", Q);
  ok(vit.every((v, i) => !i || v >= vit[i - 1]) && vit[vit.length - 1] > vit[0] * 1.8 && ec[ec.length - 1] < ec[0], "la course accélère (" + vit.map(v => (v * 60 / M.METRE).toFixed(1)).join(" → ") + " m/s) et les rangées se rapprochent (" + ec.map(x => (x / 60).toFixed(2)).join(" → ") + " s)", { vit, ec }); }

console.log("— 3. Le pilote « sans faute » : jamais une situation impossible —");
{ const NB = rapide ? 12 : 40, r = []; for (let g = 0; g < NB; g++) r.push(sb.__FU_SIM("exact", g + 1, 900, "sansfaute-" + g));
  const prem = r.map(x => x.pertes[0] || 900);
  ok(Math.min(...prem) >= 150, NB + " courses : il ne perd jamais une vie avant " + Math.round(Math.min(...prem)) + " s (médiane " + Math.round(med(prem)) + " s) : tout ce qui arrive est toujours évitable", prem.map(Math.round));
  ok(r.every(x => x.fin && x.duree < 900), "même lui finit TOUJOURS par se faire attraper : de " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s (la course ne peut pas durer sans fin)", r.map(x => Math.round(x.duree)));
  ok(r.every(x => M.rejouer(x.gestes, 1e7, x.graine).m === x.m), "ses gestes rejoués avec la graine (comme au serveur) redonnent exactement ses mètres"); }

console.log("— 4. Le pilote « humain parfait » (0,25 s pour voir, un geste toutes les 0,18 s) —");
{ const N = sb.__FU_NIVEAUX.parfait; ok(N.lat === 15 && N.pas === 11 && !N.err, "il voit chaque objet 0,25 s après qu'il apparaît à l'écran et fait un geste au plus toutes les 0,18 s, sans erreur", N); }
{ const NB = rapide ? 12 : 40, r = []; for (let g = 0; g < NB; g++) r.push(sb.__FU_SIM("parfait", g + 1, 1200, "humain-" + g));
  const prem = r.map(x => x.pertes[0] || 1200);
  ok(Math.min(...prem) >= 45, NB + " courses : aucune vie perdue avant 45 s (la première au plus tôt à " + Math.min(...prem).toFixed(1) + " s, médiane " + Math.round(med(prem)) + " s)", prem.map(Math.round));
  ok(r.every(x => x.fin && x.duree < 1200), "il finit TOUJOURS par perdre : de " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s (médiane " + Math.round(med(r.map(x => x.duree))) + " s, " + med(r.map(x => x.m)) + " m)", r.map(x => Math.round(x.duree)));
  ok(r.every(x => x.gestes.length < 120000), "ses gestes tiennent dans la limite du serveur (au plus " + Math.max(...r.map(x => x.gestes.length)) + " caractères sur 120 000)"); }

console.log("— 5. Les autres pilotes (durées visées, réglage des paliers de la ville) —");
const VISE = { debutant: [35, 50], moyen: [55, 75], bon: [90, 150] }, NB = rapide ? 25 : 41, SC = {};
for (const niv of ["debutant", "moyen", "bon"]) {
  const r = []; for (let g = 0; g < NB; g++) r.push(sb.__FU_SIM(niv, g * 7 + 1, 900));
  ok(r.every(x => x.fin), niv + " : chaque course finit (3 vies perdues), aucune sans fin");
  ok(r.every(x => M.rejouer(x.gestes, 1e8, x.graine).m === x.m), niv + " : les mètres rejoués depuis les gestes et la graine (comme le serveur) = les mètres affichés");
  const d = med(r.map(x => x.duree)); SC[niv] = med(r.map(x => x.m));
  ok(d >= VISE[niv][0] && d <= VISE[niv][1], niv + " : durée médiane " + Math.round(d) + " s (visé " + VISE[niv].join("-") + " s) ; " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s ; médiane " + SC[niv] + " m", r.map(x => Math.round(x.duree)));
}
{ const P = [250, 400, 600, 850];
  ok(SC.debutant >= P[0] && SC.debutant < P[1] && SC.moyen >= P[1] && SC.moyen < P[3] && SC.bon >= P[3], "les 4 paliers de la ville (" + P.join(" / ") + " m par pilote) : un débutant rallume le 1er quartier en une course, un moyen vise le 2e ou le 3e, un bon toute la ville en une course (médianes " + [SC.debutant, SC.moyen, SC.bon].join(" / ") + " m)", SC); }
console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
