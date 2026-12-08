/* Test (08/12/2026) · 🍳 le coup de feu (js/27-coup-de-feu.js) sans navigateur : « toujours faisable, jamais sans fin ».
   1. le moteur : que des entiers, la même graine = la même partie, deux graines = deux parties différentes (sauf les 2 premières commandes, les mêmes pour tous) ;
   2. les services : la France d'abord, puis un pays différent à chaque service ; une nouveauté par service (poêle et tickets dorés au 2e, planche au 3e,
      client pressé au 4e), des plats plus longs et des commandes plus rapprochées au fil des services ; le thé fou (variante) en 2e service ;
   3. pilote « sans faute » (il voit tout tout de suite, un geste toutes les 0,1 s) : jamais une vie perdue pendant les 4 premiers services → toujours faisable ;
   4. pilote « humain parfait » (0,25 s pour voir, un geste toutes les 0,18 s) : aucune vie perdue avant 45 s, sur 30 parties (et 30 avec le thé fou),
      mais il finit TOUJOURS par perdre ;
   5. pilotes bon / moyen / débutant : durées visées (débutant 35-50 s, moyen 55-75 s, bon 90-150 s, médianes), chaque partie finit, le score rejoué
      depuis les gestes et la graine (ce que fait le serveur) est exactement le score affiché ; scores (pour régler les 4 paliers du guide).
   Lancer : node outils-tests/tcoupdefeu-parcours.js   (RAPIDE=1 : moins de parties) */
const vm = require("vm"), fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "..", "js", "27-coup-de-feu.js"), "utf8");
const charger = () => { const sb = { console, Math, Date, Object, navigator: { webdriver: true } }; sb.window = sb; vm.createContext(sb); vm.runInContext(SRC, sb); return sb; };
const sb = charger(), M = sb.__CF_MOTEUR, ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const rapide = !!process.env.RAPIDE, med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
const moteur = SRC.slice(SRC.indexOf("/* 🍳 <<MOTEUR-COUPDEFEU"), SRC.indexOf("/* MOTEUR-COUPDEFEU>> */"));

console.log("— 1. Le moteur —");
ok(moteur.length > 5000 && !/Math\.(sin|cos|tan|exp|log|pow|atan|random|sqrt|hypot)\b|\bDate\b|\bperformance\b/.test(moteur.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")), "le moteur n'utilise que des entiers (aucun sinus, racine, hasard ni horloge) : le même calcul sur Chrome, Firefox, Safari et le serveur");
/** les commandes d'une partie où l'on ne touche rien, pendant « sec » secondes : [plat, ingrédients] dans l'ordre d'arrivée */
const commandes = (graine, sec, autre) => { const MM = autre || M, S = MM.nouvelle({ graine }), vu = {}, L = []; for (let i = 0; i < sec * 60 && !S.fin; i++) { MM.pas(S, -1); S.ev.length = 0; S.places.forEach(c => { if (c && !vu[c.id]) { vu[c.id] = 1; L.push(c.nom + ":" + c.r.join(".")); } }); } return L; };
{ const a = commandes("graine-a", 25), a2 = commandes("graine-a", 25, charger().__CF_MOTEUR), b = commandes("graine-b", 25);
  ok(a.join() === a2.join(), "la même graine : exactement les mêmes commandes (deux moteurs chargés à part)");
  ok(a.slice(0, 2).join() === b.slice(0, 2).join() && a.join() !== b.join(), "deux graines : deux parties différentes, sauf les 2 premières commandes, les mêmes pour tous (le temps que le jeton du serveur arrive)", { a: a.slice(0, 4), b: b.slice(0, 4) });
  const S = M.nouvelle({}); for (let i = 0; i < 60 * 12; i++) { M.pas(S, -1); S.ev.length = 0; } ok(S.g === null && !S.sansGraine, "les 12 premières secondes ne tirent aucun hasard (la graine peut arriver jusque-là)"); }

console.log("— 2. Les services : un pays et une nouveauté chacun —");
const ex = sb.__CF_SIM("exact", 7, 420, 0, "parcours-1"), exv = sb.__CF_SIM("exact", 7, 420, 1, "parcours-1");
{ const S = M.nouvelle({ graine: "parcours-1" }), p = [S.pays]; let debut = {};
  // on rejoue la partie du pilote sans faute pour noter le début de chaque service, son pays, ses nouveautés
  const R = M.lireGestes(ex.gestes); let k = 0; const nouv = {}, longs = {}, pat = {};
  while (S.t < R[R.length - 1][0] && !S.fin) { const g = k < R.length - 1 && R[k][0] === S.t + 1 ? R[k++][1] : -1; M.pas(S, g);
    for (const e of S.ev) { const a = e.split(":"); if (a[0] === "service") { debut[+a[1]] = S.t / 60; p.push(+a[2]); } }
    S.ev.length = 0;
    S.places.forEach(c => { if (c && !c.vu) { c.vu = 1; const s = S.svc; (longs[s] = longs[s] || []).push(c.r.length); if (c.cuire) nouv["cuire" + s] = 1; if (c.dore) nouv["dore" + s] = 1; if (c.vip) nouv["vip" + s] = 1; if (c.r.some(i => M.aCouper(S, i))) nouv["coupe" + s] = 1;
      if (!c.vip) (pat[s] = pat[s] || []).push(c.pat / (c.r.length + (c.cuire ? 2 : 0))); } }); }
  ok(p[0] === 0 && new Set(p.slice(0, 6)).size === 6, "la France au 1er service, puis un pays différent à chaque service jusqu'au 6e (" + p.slice(0, 6).map(i => M.PAYS[i] && M.PAYS[i].id || i).join(", ") + ")", p);
  ok(debut[1] < 30 && debut[2] < 60 && debut[3] < 85 && debut[4] < 115, "les nouveautés arrivent vite : 2e service à " + Math.round(debut[1]) + " s, 3e à " + Math.round(debut[2]) + " s, 4e à " + Math.round(debut[3]) + " s, 5e à " + Math.round(debut[4]) + " s", debut);
  ok(!nouv.cuire0 && !nouv.dore0 && !nouv.coupe0 && !nouv.vip0 && nouv.cuire1 && nouv.dore1 && !nouv.coupe1 && nouv.coupe2 && !nouv.vip2 && nouv.vip3, "1er service : seulement garnir et servir ; 2e : la poêle 🔥 et les tickets dorés ⭐ ; 3e : la planche 🔪 ; 4e : le client pressé ⏱️", nouv);
  const mx = s => Math.max(...(longs[s] || [0])), mp = s => med(pat[s] || [0]);
  ok(mx(0) <= 3 && mx(4) >= 5 && mp(6) < mp(0) && mp(4) < mp(0), "les plats s'allongent (" + [0, 1, 2, 3, 4].map(mx).join(" → ") + " ingrédients au plus) et les clients sont de moins en moins patients (par ingrédient : " + [0, 2, 4, 6].map(s => (mp(s) / 60).toFixed(1) + " s").join(" → ") + ")", { longs, pat: [0, 1, 2, 3, 4, 5, 6].map(mp) }); }
{ const S = M.nouvelle({ graine: "parcours-1", variante: 1 }), p = [S.pays], R = M.lireGestes(exv.gestes); let k = 0;
  while (S.t < 60 * 60 && !S.fin) { const g = k < R.length - 1 && R[k][0] === S.t + 1 ? R[k++][1] : -1; M.pas(S, g); for (const e of S.ev) { const a = e.split(":"); if (a[0] === "service") p.push(+a[2]); } S.ev.length = 0; }
  const the = M.PAYS.findIndex(x => x.id === "the"); ok(p[0] === 0 && p[1] === the, "🫖 avec le thé fou : la France, puis le service du thé fou en 2e", p); }

console.log("— 3. Le pilote « sans faute » : toujours faisable —");
{ const NB = rapide ? 10 : 30, r = []; for (let g = 0; g < NB; g++) r.push(sb.__CF_SIM("exact", g + 1, 600, 0, "sansfaute-" + g));
  const prem = r.map(x => x.pertes[0] || 600);
  ok(Math.min(...prem) >= 90, NB + " parties : il ne perd jamais une vie avant " + Math.round(Math.min(...prem)) + " s (médiane " + Math.round(med(prem)) + " s) : au début, tout est toujours faisable", prem.map(Math.round));
  ok(r.every(x => M.rejouer(x.gestes, 1e7, 0, x.graine).pts === x.pts), "ses gestes rejoués avec la graine (comme au serveur) redonnent exactement ses points");
  ok(ex.pertes.length === 0 || ex.pertes[0] >= 90, "graine « parcours-1 » : sa 1re vie perdue à " + (ex.pertes[0] || "—") + " s, " + ex.pts + " points"); }

console.log("— 4. Le pilote « humain parfait » (0,25 s pour voir, un geste toutes les 0,18 s) —");
{ const N = sb.__CF_NIVEAUX.parfait; ok(N.lat === 15 && N.pas === 11 && !N.err, "il voit chaque commande 0,25 s après son arrivée et fait un geste au plus toutes les 0,18 s, sans erreur", N); }
for (const v of [0, 1]) {
  const NB = rapide ? 10 : 30, r = []; for (let g = 0; g < NB; g++) r.push(sb.__CF_SIM("parfait", g + 1, 1200, v, "humain-" + v + "-" + g));
  const prem = r.map(x => x.pertes[0] || 1200);
  ok(Math.min(...prem) >= 45, (v ? "🫖 thé fou, " : "") + NB + " parties : aucune vie perdue avant 45 s (la première au plus tôt à " + Math.min(...prem).toFixed(1) + " s, médiane " + Math.round(med(prem)) + " s)", prem.map(Math.round));
  ok(r.every(x => x.fin && x.duree < 1200), (v ? "🫖 " : "") + "il finit TOUJOURS par perdre : de " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s (médiane " + Math.round(med(r.map(x => x.duree))) + " s, " + med(r.map(x => x.pts)) + " points)", r.map(x => Math.round(x.duree)));
}

console.log("— 5. Les autres pilotes (durées visées, réglage des paliers du guide) —");
const VISE = { debutant: [35, 50], moyen: [55, 75], bon: [90, 150] }, NB = rapide ? 25 : 41, SC = {};
for (const niv of ["debutant", "moyen", "bon"]) {
  const r = []; for (let g = 0; g < NB; g++) r.push(sb.__CF_SIM(niv, g * 7 + 1, 900));
  ok(r.every(x => x.fin), niv + " : chaque partie finit (3 clients partis), aucune sans fin");
  ok(r.every(x => M.rejouer(x.gestes, 1e8, 0, x.graine).pts === x.pts), niv + " : le score rejoué depuis les gestes et la graine (comme le serveur) = le score affiché");
  const d = med(r.map(x => x.duree)); SC[niv] = med(r.map(x => x.pts));
  ok(d >= VISE[niv][0] && d <= VISE[niv][1], niv + " : durée médiane " + Math.round(d) + " s (visé " + VISE[niv].join("-") + " s) ; " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s ; médiane " + SC[niv] + " points", r.map(x => Math.round(x.duree)));
}
{ const P = [300, 600, 900, 1300];
  ok(SC.debutant >= P[0] && SC.debutant < P[1] && SC.moyen >= P[1] && SC.moyen < P[3] && SC.bon >= P[3], "les 4 paliers du guide (" + P.join(" / ") + " points par pilote) : un débutant apporte la 1re étoile en une partie, un moyen vise la 2e ou la 3e, un bon la toque d'or en une partie (médianes " + [SC.debutant, SC.moyen, SC.bon].join(" / ") + ")", SC); }
console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
