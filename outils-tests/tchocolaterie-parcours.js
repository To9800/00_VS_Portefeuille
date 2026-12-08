/* Test (08/12/2026) · 🍬 la chaîne de la chocolaterie (js/29-chocolaterie.js) sans navigateur : « toujours faisable, jamais sans fin ».
   1. le moteur : que des entiers, la même graine = les mêmes bonbons, deux graines = deux parties différentes (sauf les premières secondes, les mêmes pour tous) ;
   2. les nouveautés arrivent une à une, vite : la 3e boîte et son aiguillage (10 s), la 4e (22 s), les commandes qui changent (vers 37 s), le bonbon doré (46 s),
      les bonbons emballés (60 s), les vagues (80 s) ; la chaîne accélère, les bonbons se rapprochent ;
   3. pilote « sans faute » (il voit tout tout de suite, un geste toutes les 0,1 s) : jamais une vie perdue avant 5 min, sur 40 parties → jamais une situation impossible ;
   4. pilote « humain parfait » (0,25 s pour voir, un geste toutes les 0,18 s) : aucune vie perdue avant 45 s sur 40 parties, mais il finit TOUJOURS par perdre
      (et le « sans faute » aussi) ;
   5. pilotes bon / moyen / débutant : durées visées (débutant 35-50 s, moyen 55-75 s, bon 90-150 s, médianes), chaque partie finit, les bonbons rejoués
      depuis les gestes et la graine (ce que fait le serveur) sont exactement ceux affichés ; scores (pour régler les 4 paliers de la vitrine) ;
   6. un joueur qui ne touche rien perd vite (moins de 20 s) : il faut jouer, mais on comprend tout de suite.
   Lancer : node outils-tests/tchocolaterie-parcours.js   (RAPIDE=1 : moins de parties) */
const vm = require("vm"), fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "..", "js", "29-chocolaterie.js"), "utf8");
const charger = () => { const sb = { console, Math, Date, Object, navigator: { webdriver: true } }; sb.window = sb; vm.createContext(sb); vm.runInContext(SRC, sb); return sb; };
const sb = charger(), M = sb.__CHO_MOTEUR, ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const rapide = !!process.env.RAPIDE, med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
const moteur = SRC.slice(SRC.indexOf("/* 🍬 <<MOTEUR-CHOCOLATERIE"), SRC.indexOf("/* MOTEUR-CHOCOLATERIE>> */"));

console.log("— 1. Le moteur —");
{ const code = moteur.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").replace("const PAS = 1 / 60,", "").replace(/function coder\(L\)[\s\S]*?\n  function lireGestes/, "");
  ok(moteur.length > 5000 && !/Math\.(sin|cos|tan|exp|log|pow|atan|random|sqrt|hypot|round|floor|ceil)\b|\bDate\b|\bperformance\b|\d\.\d/.test(code), "le moteur n'utilise que des entiers (aucun sinus, racine, arrondi, nombre à virgule, hasard ni horloge) : le même calcul sur Chrome, Firefox, Safari et le serveur"); }
/** les bonbons d'une partie où l'on ne touche rien (sans jamais perdre), pendant « sec » secondes : « id:couleur+sorte @ sortie » dans l'ordre */
const bonbonsDe = (graine, sec, autre) => { const MM = autre || M, S = MM.nouvelle({ graine }), vu = {}, L = []; for (let i = 0; i < sec * 60; i++) { MM.pas(S, -1); S.vies = 3; S.fin = false; S.ev.length = 0; S.bonbons.forEach(o => { if (!vu[o.id]) { vu[o.id] = 1; L.push(o.c + "" + o.k + "@" + S.t); } }); } return L; };
{ const a = bonbonsDe("graine-a", 90), a2 = bonbonsDe("graine-a", 90, charger().__CHO_MOTEUR), b = bonbonsDe("graine-b", 90), deb = L => L.filter(x => +x.split("@")[1] < M.T_HASARD).join();
  ok(a.join() === a2.join(), "la même graine : exactement les mêmes bonbons (deux moteurs chargés à part)");
  ok(deb(a) === deb(b) && deb(a).split(",").length >= 6 && a.join() !== b.join(), "deux graines : deux parties différentes, sauf les " + Math.round(M.T_HASARD / 60) + " premières secondes, les mêmes pour tous (le temps que le jeton du serveur arrive)", { a: a.slice(12, 18), b: b.slice(12, 18) });
  const S = M.nouvelle({}); for (let i = 0; i < 60 * 12; i++) { M.pas(S, -1); S.vies = 3; S.fin = false; S.ev.length = 0; } ok(S.g === null && !S.sansGraine, "les 12 premières secondes ne tirent aucun hasard (la graine peut arriver jusque-là)"); }

console.log("— 2. Les nouveautés, une à une —");
{ const ex = sb.__CHO_SIM("exact", 7, 240, "parcours-1"), R = M.lireGestes(ex.gestes), S = M.nouvelle({ graine: "parcours-1" }), Q = {}; let k = 0;
  const note = (c, t) => { if (Q[c] === undefined) Q[c] = +(t / 60).toFixed(1); };
  const ec = [], vit = [];
  while (S.t < R[R.length - 1][0] && !S.fin) { const g = k < R.length - 1 && R[k][0] === S.t + 1 ? R[k++][1] : -1; M.pas(S, g);
    for (const e of S.ev) { const a = e.split(":");
      if (a[0] === "boite") note(a[1] === "3" ? "menthe" : "citron", S.t); else if (a[0] === "livree" && a[2] === "1") note("commande", S.t); else if (a[0] === "sort") note(a[1], S.t); else if (a[0] === "vague") note("vague", S.t); else if (a[0] === "range" && Q.range === undefined) note("range", S.t); }
    S.ev.length = 0;
    if (S.t % 600 === 0) { vit.push(S.v); ec.push(M.ecart(S.t)); } }
  ok(Q.range < 6 && Q.menthe <= 10.1 && Q.citron <= 22.1 && Q.commande < 45 && Q.dore < 50 && Q.emballe < 64 && Q.vague < 82,
    "une nouveauté à la fois, vite : 1er bonbon rangé à " + Q.range + " s, 3e boîte (menthe) et 2e aiguillage à " + Q.menthe + " s, 4e boîte (citron) et 3e aiguillage à " + Q.citron + " s, 1re nouvelle commande à " + Q.commande + " s, 1er bonbon doré à " + Q.dore + " s, 1er emballé à " + Q.emballe + " s, 1re vague à " + Q.vague + " s", Q);
  ok(Q.citron > Q.menthe && Q.commande > Q.citron && Q.dore > Q.commande && Q.emballe > Q.dore && Q.vague > Q.emballe, "dans l'ordre : 3e boîte, 4e boîte, commandes, doré, emballé, vagues (jamais deux nouveautés d'un coup)", Q);
  ok(vit.every((v, i) => !i || v >= vit[i - 1]) && vit[vit.length - 1] > vit[0] * 1.8 && ec[ec.length - 1] < ec[0] / 2, "la chaîne accélère (" + vit.map(v => (v * 60 / 16).toFixed(0)).join(" → ") + " px/s) et les bonbons se rapprochent (" + ec.map(x => (x / 60).toFixed(2)).join(" → ") + " s entre deux)", { vit, ec }); }

console.log("— 3. Le pilote « sans faute » : jamais une situation impossible —");
{ const NB = rapide ? 12 : 40, r = []; for (let g = 0; g < NB; g++) r.push(sb.__CHO_SIM("exact", g + 1, 1200, "sansfaute-" + g));
  const prem = r.map(x => x.pertes[0] || 1200);
  ok(Math.min(...prem) >= 300, NB + " parties : il ne perd jamais une vie avant " + Math.round(Math.min(...prem)) + " s (médiane " + Math.round(med(prem)) + " s) : chaque bonbon peut toujours aller dans sa boîte", prem.map(Math.round));
  ok(r.every(x => x.fin && x.duree < 1200), "même lui finit TOUJOURS par se tromper : de " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s (la partie ne peut pas durer sans fin)", r.map(x => Math.round(x.duree)));
  ok(r.every(x => M.rejouer(x.gestes, 1e7, x.graine).n === x.n), "ses gestes rejoués avec la graine (comme au serveur) redonnent exactement ses bonbons"); }

console.log("— 4. Le pilote « humain parfait » (0,25 s pour voir, un geste toutes les 0,18 s) —");
{ const N = sb.__CHO_NIVEAUX.parfait; ok(N.lat === 15 && N.pas === 11 && !N.err, "il voit chaque bonbon 0,25 s après qu'il se montre (dans le hublot, ou déballé) et fait un geste au plus toutes les 0,18 s, sans erreur", N); }
{ const NB = rapide ? 12 : 40, r = []; for (let g = 0; g < NB; g++) r.push(sb.__CHO_SIM("parfait", g + 1, 1200, "humain-" + g));
  const prem = r.map(x => x.pertes[0] || 1200);
  ok(Math.min(...prem) >= 45, NB + " parties : aucune vie perdue avant 45 s (la première au plus tôt à " + Math.min(...prem).toFixed(1) + " s, médiane " + Math.round(med(prem)) + " s)", prem.map(Math.round));
  ok(r.every(x => x.fin && x.duree < 1200), "il finit TOUJOURS par perdre : de " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s (médiane " + Math.round(med(r.map(x => x.duree))) + " s, " + med(r.map(x => x.n)) + " bonbons)", r.map(x => Math.round(x.duree)));
  ok(r.every(x => x.gestes.length < 120000), "ses gestes tiennent dans la limite du serveur (au plus " + Math.max(...r.map(x => x.gestes.length)) + " caractères sur 120 000)"); }

console.log("— 5. Les autres pilotes (durées visées, réglage des paliers de la vitrine) —");
const VISE = { debutant: [35, 50], moyen: [55, 75], bon: [90, 150] }, NB = rapide ? 25 : 41, SC = {};
for (const niv of ["debutant", "moyen", "bon"]) {
  const r = []; for (let g = 0; g < NB; g++) r.push(sb.__CHO_SIM(niv, g * 7 + 1, 900));
  ok(r.every(x => x.fin), niv + " : chaque partie finit (3 vies perdues), aucune sans fin");
  ok(r.every(x => M.rejouer(x.gestes, 1e8, x.graine).n === x.n), niv + " : les bonbons rejoués depuis les gestes et la graine (comme le serveur) = les bonbons affichés");
  const d = med(r.map(x => x.duree)); SC[niv] = med(r.map(x => x.n));
  ok(d >= VISE[niv][0] && d <= VISE[niv][1], niv + " : durée médiane " + Math.round(d) + " s (visé " + VISE[niv].join("-") + " s) ; " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s ; médiane " + SC[niv] + " bonbons", r.map(x => Math.round(x.duree)));
}
{ const P = [35, 60, 95, 140];
  ok(SC.debutant >= P[0] && SC.debutant < P[1] && SC.moyen >= P[1] && SC.moyen < P[3] && SC.bon >= P[3], "les 4 paliers de la vitrine (" + P.join(" / ") + " bonbons par pilote) : un débutant remplit la 1re étagère en une partie, un moyen vise la 2e ou la 3e, un bon toute la vitrine en une partie (médianes " + [SC.debutant, SC.moyen, SC.bon].join(" / ") + " bonbons)", SC); }

console.log("— 6. Le joueur qui ne touche rien —");
{ const r = []; for (let g = 0; g < 10; g++) { const S = M.nouvelle({ graine: "rien-" + g }); while (!S.fin && S.t < 60 * 120) { M.pas(S, -1); S.ev.length = 0; } r.push(S.t / 60); }
  ok(r.every(x => x < 20), "sans toucher : 3 mauvaises boîtes en moins de 20 s (" + r.map(x => x.toFixed(0)).join(", ") + " s) ; la 1re erreur avant 10 s est offerte, la bulle explique le geste", r); }
console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
