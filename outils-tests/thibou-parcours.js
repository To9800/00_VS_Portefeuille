/* Test (02/12/2026, 04/12 : plus dynamique) · 🦉 le hibou postal SANS FIN (js/13-hibou.js), sans navigateur : la difficulté monte EN CONTINU et rien n'est jamais impossible.
   0. (04/12, 05/12 : « les jeux commencent trop lentement » ; 15/12/2026 : « corrige 2027 », tout 25 % plus tôt) la courbe : toutes les nuits durent
      45 s (60 s avant le 15/12), rien ne monte les 9 premières secondes, puis
      le niveau monte à chaque séquence, sans à-coup (au plus 0,7 niveau d'une séquence à la suivante) ; les pilotes automatiques : durée et 1re plume perdue ;
   1. le parcours : la 1re nuit reprend le prototype, en plus court ; chaque nuit va plus vite (×1,5 vers la 3e nuit, puis lentement jusqu'à ×3 au plus :
      même le meilleur finit par perdre), et la densité continue de monter (chauves-souris, flèches, éclairs, alternances, gardiennes), les fenêtres
      s'espacent, les trous des poutres rétrécissent ; le même parcours pour tous (deux constructions identiques) ;
   2. jamais deux contraintes incompatibles : sous chaque éclair qui peut toucher le hibou, au moins 60 de haut libres ; chaque éclair est annoncé
      assez tôt pour redescendre depuis tout en haut (0,25 s de réaction compris) ; presque toujours une fenêtre entre deux paquets de lettres ;
   3. le pilote « humain parfait » (réaction 0,25 s, un geste toutes les 0,18 s au mieux, il ne voit que ce qui est à l'écran) vole les 3 premières minutes
      sans perdre une seule plume, puis les nouveautés (15/12/2026 : la brume à 3 min, l'orage à 4 min 30, les chauves-souris en paire à 6, les flèches doubles
      à 7 min 30 ; avant : 4, 6, 8 et 10 min) le font tomber vers 4 min 30 (avant : 6 min) ; le pilote « sans faute » (sans temps de réaction, il voit à travers la brume) prouve que rien n'est impossible ;
      le score recalculé depuis le carnet de vol (ce que fait le serveur) est exactement le score ;
   4. une très longue tournée (le pilote « sans faute ») : la mémoire ne grossit pas (le parcours passé est oublié), le chemin envoyé reste sous 8 000 caractères ;
   5. si le dépôt privé est à côté (APP_SCRIPTS) : le serveur recalcule les mêmes points et trouve le chemin cohérent, pour l'humain parfait et les pilotes ;
   6. les paliers communs (pilotes automatiques bon / moyen / débutant) : une tournée chacun → palier 2, la meilleure de 3 à 4 → le trophée.
   Lancer : node outils-tests/thibou-parcours.js   (RAPIDE=1 : sans la très longue tournée ni les paliers) */
const vm = require("vm"), fs = require("fs"), path = require("path");
const charger = () => { const sb = { console, Math, Date, Float32Array, Uint8Array, __HIB_TEST: true }; sb.window = sb; vm.createContext(sb); vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", "13-hibou.js"), "utf8"), sb); return sb; };
const sb = charger(), E = sb.__HIB_MOTEUR, ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
const rapide = !!process.env.RAPIDE, f2 = x => Math.round(x * 100) / 100;

// 1. le parcours, nuit après nuit
const P = E.nouveauP(), N = [];
// 0. la courbe de difficulté (04/12)
{ const L = []; for (let k = 0; k < 12; k++) E.segsNuit(k).forEach(s => L.push({ T: E.debutNuit(k) + s.t0, lam: s.lam, fv: s.fv, k: s.k }));
  ok(E.NUIT1 === 45 && E.NUIT === 45 && E.dureeNuit(0) === 45 && E.dureeNuit(1) === 45 && E.debutNuit(2) === 90 && E.nuitDe(44.9) === 0 && E.nuitDe(45) === 1 && E.nuitDe(89.9) === 1 && E.nuitDe(90) === 2 && E.segsNuit(0)[6].t0 === 38.25 && E.segsNuit(3)[6].t0 === 38.25, "toutes les nuits durent 45 s (15/12/2026 ; avant : 60 s, et 60 s puis 90 s avant le 05/12) : 2e nuit à 45 s, 3e à 90 s ; pleine lune à 38,25 s de chaque nuit (comme le serveur, règles 2)");
  /* 16/12/2026 (Théo, réglage des durées : le moyen volait 170 s) : un niveau toutes les 2,5 s (avant 11,25 s), la vitesse monte 2 fois plus vite au-delà du 4e niveau :
     chaque séquence est nettement plus rapide que la précédente (au plus +30 %), jusqu'à ×3 dès la 2e nuit ; ensuite ce sont les nouveautés (la brume à 3 min…) qui durcissent */
  const sautV = Math.max(...L.map((x, i) => i ? x.fv / L[i - 1].fv : 1));
  ok(L[0].lam === 0 && E.montee(9) === 0 && E.montee(10) > 0 && L.every((x, i) => !i || ((x.lam > L[i - 1].lam || x.T <= 9) && x.lam - L[i - 1].lam <= 3.01 && x.fv >= L[i - 1].fv)) && sautV <= 1.3, "la difficulté monte à CHAQUE séquence, sans à-coup brutal (au plus " + Math.max(...L.map((x, i) => i ? x.lam - L[i - 1].lam : 0)).toFixed(2) + " niveaux et +" + Math.round((sautV - 1) * 100) + " % de vitesse d'une séquence à l'autre), rien les 9 premières secondes", L.slice(0, 9).map(x => x.k + " " + x.lam.toFixed(2) + " ×" + x.fv.toFixed(2)));
  ok(E.montee(30) > 8 && E.montee(60) > 20 && E.segsNuit(1)[4].fv === 3, "elle monte bien plus vite qu'avant (16/12 : un niveau toutes les 2,5 s ; 15/12 : 11,25 s ; 05/12 : 15 s) : niveau " + E.montee(30).toFixed(1) + " à 30 s, " + E.montee(60).toFixed(1) + " à 1 min (le 15/12 : 4,5), vitesse ×3 au vieux chêne de la 2e nuit"); }
if (!rapide) { const D = { moyen: [], debutant: [] }, P1 = { moyen: [], debutant: [] }; for (const niv in D) for (let g = 1; g <= 10; g++) { const r = E.simuler(niv, g * 13 + 5, 1800), c = r.S.journal.filter(j => j[0] === "choc"); D[niv].push(r.t); P1[niv].push(c.length ? c[0][1] : r.t); }
  const md = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
  console.log("   pilotes : moyen " + Math.round(md(D.moyen)) + " s (1re plume perdue à " + Math.round(md(P1.moyen)) + " s), débutant " + Math.round(md(D.debutant)) + " s (1re plume à " + Math.round(md(P1.debutant)) + " s) ; le 04/12 : moyen ≈ 307 s, débutant ≈ 105 s");
  ok(md(D.moyen) >= 55 && md(D.moyen) <= 90 && md(P1.debutant) >= 15 && md(D.debutant) >= 30 && md(D.debutant) <= 55, "16/12 : plus court, sans être injuste au début : le moyen vole " + Math.round(md(D.moyen)) + " s (visé ≈ 75 ; le 15/12 : 170, le 04/12 : 307), le débutant perd sa 1re plume à " + Math.round(md(P1.debutant)) + " s (après le début calme) et vole " + Math.round(md(D.debutant)) + " s (visé 35-50 ; le 15/12 : 68)"); }

for (let k = 0; k < 40; k++) { const n0 = P.O.length, e0 = P.E.length; E.ajouterNuit(P, k); const O = P.O.slice(n0), T = P.T[k], niv = E.segsNuit(k)[0].N;
  N.push({ k, v: niv.fv, fen: O.filter(o => o.k === "fenetre" || o.k === "tour").length + T.filter(o => o.k === "fenetre").length, dangers: O.filter(o => o.k === "chauve" || o.k === "fleche" || o.k === "lustre").length,
    eclairs: P.E.length - e0, trou: niv.gw, poutres: T.filter(o => o.k === "poutre").length, O, E: P.E.slice(e0), T }); }
const moy = (a, b, f) => N.slice(a, b).reduce((s, x) => s + f(x), 0) / (b - a);
console.log("   nuit | vitesse | dangers | éclairs | fenêtres | trou des poutres");
[0, 1, 2, 3, 4, 6, 9, 14, 19, 29, 39].forEach(k => { const x = N[k]; console.log("   " + String(k + 1).padStart(4) + " |  ×" + x.v.toFixed(2) + "  |   " + String(x.dangers).padStart(3) + "   |   " + String(x.eclairs).padStart(3) + "   |   " + String(x.fen).padStart(3) + "    |   " + x.trou.toFixed(0)); });
ok(N[0].v === 1 && N.every((x, i) => !i || x.v > N[i - 1].v || x.v === 3) && Math.max(...N.map(x => x.v)) <= 3 && N[2].v >= 1.5, "la vitesse monte à chaque nuit (×1 → ×" + f2(N[2].v) + " à la 3e, ×" + f2(N[6].v) + " à la 7e), jusqu'à ×3 au plus (05/12 : au-delà de ×1,5, même le meilleur finit par perdre)", N.map(x => f2(x.v)).slice(0, 10));
const NV = i => E.segsNuit(i)[0].N;
ok(N.every((x, i) => !i || (NV(i).fd <= NV(i - 1).fd && NV(i).pT >= NV(i - 1).pT && NV(i).gw <= NV(i - 1).gw)) && [1, 2, 3].every(i => NV(i).fd < NV(i - 1).fd && NV(i).gw < NV(i - 1).gw) && NV(3).fd < .59, "la densité, la part de fenêtres remplacées par des dangers et le rétrécissement des poutres montent nuit après nuit et sont au plus haut dès la 4e nuit (16/12 ; ensuite, les nouveautés)");
ok(moy(0, 1, x => x.dangers) * 2 < moy(10, 20, x => x.dangers) && moy(10, 20, x => x.dangers) <= 1.1 * moy(25, 40, x => x.dangers), "de plus en plus de dangers (08/12 : avec les paires de chauves-souris et les flèches doubles dès la 11e nuit, puis ça ne baisse plus) : " + f2(moy(0, 1, x => x.dangers)) + " la 1re nuit, " + f2(moy(10, 20, x => x.dangers)) + " vers la 15e nuit, " + f2(moy(25, 40, x => x.dangers)) + " au-delà");
ok(moy(0, 1, x => x.eclairs) < moy(10, 40, x => x.eclairs), "de plus en plus d'éclairs : " + N[0].eclairs + " la 1re nuit, " + f2(moy(10, 40, x => x.eclairs)) + " ensuite");
const espace = x => (E.camX(E.debutNuit(x.k + 1)) - E.camX(E.debutNuit(x.k))) / x.fen;
ok(moy(0, 2, espace) * 1.3 < moy(10, 40, espace) && moy(10, 40, x => x.fen) <= 1.2 * moy(1, 3, x => x.fen), "les fenêtres s'espacent : une tous les " + Math.round(moy(0, 2, espace)) + " de parcours au début, tous les " + Math.round(moy(10, 40, espace)) + " ensuite (et guère plus nombreuses par nuit, 20 % au plus avec les nuits de 45 s : " + f2(moy(1, 3, x => x.fen)) + " → " + f2(moy(10, 40, x => x.fen)) + ")");
const autre = charger().__HIB_MOTEUR, P2 = autre.nouveauP(); for (let k = 0; k < 12; k++) autre.ajouterNuit(P2, k);
ok(JSON.stringify(P2.O.map(o => [o.k, Math.round(o.x), Math.round(o.y || o.h || 0)])) === JSON.stringify(P.O.filter(o => o.x <= P2.O[P2.O.length - 1].x).map(o => [o.k, Math.round(o.x), Math.round(o.y || o.h || 0)])), "le même parcours pour tous, nuit après nuit (une graine fixe par nuit)");
const p0 = E.parcours(), pN = E.segsNuit(1);
ok(p0.O.filter(o => o.k === "courant").length === 1 && p0.E.length >= 3 && p0.A.length === 1 && N[1].O.filter(o => o.k === "courant").length === 1 && N[1].O.filter(o => o.k === "chene").length === 1,
  "la 1re nuit reprend le prototype en plus court (15/12 : nuits de 45 s, 1 courant d'air, 1 vieux chêne, " + p0.E.length + " éclairs ; 2 et 2 dans les nuits de 60 s) ; les suivantes aussi", { c: p0.O.filter(o => o.k === "courant").length, e: p0.E.length, a: p0.A.length });
{ let piege = 0; for (const x of N) { const Q = x.O.filter(o => o.k === "fleche"); for (const f of Q) for (const o of x.O) { if (o.x >= f.x || f.x - o.x > 150 * 1.5 * 1.2) continue; const y = o.k === "lettre" ? o.y - 18 : o.k === "fenetre" ? o.y : o.k === "tour" ? o.fen.y : null;
    if (y !== null && f.h > 40 && f.x - o.x < 1.2 * 125 * x.v && y - 82 < f.h - 1e-6) piege++; } }
  ok(piege === 0, "jamais une fenêtre ni des lettres juste sous une flèche du toit qui arrive moins de 1,2 s après (40 nuits)", piege); }

// 2. jamais deux contraintes incompatibles
const descente = y => { let t = 0, yy = 22, vy = 0; while (yy < y && t < 5) { vy = Math.min(300, vy + 620 / 60); yy += vy / 60; t += 1 / 60; } return t; };
let menaces = 0; const mauvais = [];
for (const x of N) for (const e of x.E) {
  const xs0 = e.x - E.camX(e.ts) - E.HX, xs1 = e.x - E.camX(e.ts + .25) - E.HX; if (Math.min(xs0, xs1) > 56 || Math.max(xs0, xs1) < -56) continue; menaces++;
  if (e.ts - e.ta + 1e-6 < .25 + descente(e.y + 14 + 12)) mauvais.push("nuit " + (x.k + 1) + " : éclair annoncé trop tard");
  let libres = [[e.y + 14 + 6, 640 - 16 - 6]];
  for (const o of x.O) { if (o.k !== "chauve" || Math.abs(o.x - e.x) > 26 + 30 + 30) continue; const h1 = o.y - o.amp - 20, h2 = o.y + o.amp + 20, nv = [];
    for (const [a, b] of libres) { if (h2 <= a || h1 >= b) nv.push([a, b]); else { if (h1 > a) nv.push([a, h1]); if (h2 < b) nv.push([h2, b]); } } libres = nv; }
  if (!libres.some(([a, b]) => b - a >= 60)) mauvais.push("nuit " + (x.k + 1) + " : plus de place sous un éclair"); }
ok(menaces > 40 && !mauvais.length, "sous chacun des " + menaces + " éclairs qui peuvent toucher le hibou (40 nuits) : au moins 60 de haut libres, et l'annonce laisse le temps de redescendre depuis tout en haut (0,25 s de réaction comprise)", mauvais.slice(0, 5));
const sansFenetre = N.map(x => { const O = x.O.filter(o => (o.k === "lettre" && !o.boucle) || o.k === "tour" || o.k === "fenetre"); let groupes = 0, sans = 0, ouvert = false, der = -1e9;
  for (const o of O) { if (o.k === "lettre") { if (o.x - der > 120) { if (ouvert) sans++; groupes++; ouvert = true; } der = o.x; } else ouvert = false; } return { sans, groupes }; });
ok(sansFenetre.every(x => x.sans <= .3 * x.groupes), "le plus souvent une fenêtre entre deux paquets de lettres (au plus 3 paquets sur 10 sans fenêtre avant le suivant, comme la 1re nuit : " + sansFenetre[0].sans + " sur " + sansFenetre[0].groupes + ")", sansFenetre.map(x => x.sans + "/" + x.groupes).join(" "));
ok(N.every(x => x.T.filter(o => o.k === "poutre").every((o, i, a) => !i || o.h - a[i - 1].h >= 185 * .9 - 1) && x.trou >= 105), "la tour : des poutres jamais plus rapprochées que 166, un trou jamais plus étroit que 105 (le hibou y passe à l'aise)");

// 3. le pilote « humain parfait » (08/12, Théo : « oui pour les chouettes ») : les 4 premières minutes (inchangées) sans perdre une plume ;
//    puis les nouveautés (la brume à 4 min…) le font tomber vers 6 minutes (avant : 11). Le pilote « sans faute » (aucun temps de réaction,
//    il voit à travers la brume) prouve que rien n'est impossible : dehors, il ne perd AUCUNE plume pendant 12 minutes (toutes les nouveautés).
const t0 = Date.now(), S = E.nouvelleS(), hp = E.pilote("humain"); let pas = 0;
while (!S.fini && S.t < 1800) { E.etape(S, E.PAS, hp(S)); S.ev.length = 0; pas++; }
const fin = S.t, pts = S.livrees, chocs = S.journal.filter(j => j[0] === "choc").map(j => [Math.round(j[1]), j[2]]), c1 = chocs.length ? chocs[0][0] : fin;
console.log("   humain parfait : " + pts + " points, " + S.lettres + " lettres livrées, " + (S.nuit + 1) + " nuits, " + Math.round(fin) + " s de vol, 1re plume perdue à " + c1 + " s, calcul " + ((Date.now() - t0) / 1000).toFixed(1) + " s");
ok(c1 >= 180, "les 3 premières minutes (rien n'y change) : l'humain parfait ne perd AUCUNE plume (la 1re à " + c1 + " s, après l'arrivée de la brume)", chocs);
ok(S.fini && S.pourquoi === "plumes" && fin >= 225 && fin <= 330, "15/12 : même l'humain parfait finit par perdre, vers 4 min 30 (" + Math.round(fin) + " s ; avant le 15/12 : ≈ 352 s, avant le 08/12 : ≈ 651 s)", chocs);
{ const V = []; for (const react of [.22, .28]) for (const marge of [24, 36]) { const r = E.simuler({ humain: true, react, marge }, 1, 1800); V.push(Math.round(r.t)); }
  ok(V.every(t => t >= 200 && t <= 400), "ses variantes (réaction 0,22 à 0,28 s, prudence 24 à 36) tombent aussi entre 3 min 20 et 6 min 40 : " + V.join(", ") + " s", V); }
const liv = E.coderLiv(S.liv), ch = E.coderChocs(S.chocT);
ok(E.rejouerTournee(liv, ch) === pts && E.rejouerTournee(liv.slice(0, -1) + "Z", ch) === -1, "le score recalculé depuis le carnet de vol (comme le serveur) = " + pts + " ; un gain trafiqué est rejeté");
const tr = E.coderTrace(S.trace); ok(tr && tr.dt === .25 && tr.c.length <= 8000 && tr.c.length / 2 * tr.dt >= fin - 1, "son chemin (" + Math.round(fin) + " s) : " + tr.c.length + " caractères, une position par " + tr.dt + " s", tr && tr.c.length);
const rythme = pts / fin; ok(rythme < 2.7 / 1.5, "son rythme : " + f2(rythme) + " point par seconde, loin du maximum accepté par le serveur (2,7)");
{ const NV = [4, 6, 8, 10].map(k => { const P = E.nouveauP(); for (let j = 0; j <= k; j++) E.ajouterNuit(P, j); const O = P.O.filter(o => o.x >= E.camX(E.debutNuit(k)));
    const duos = O.filter(o => o.k === "chauve" && o.duo).length / 2, doubles = O.filter(o => o.k === "fleche" && o.double).length;
    return { k, duos, doubles, eclairs: P.E.filter(e => e.ts >= E.debutNuit(k) && e.ts < E.debutNuit(k + 1)).length }; });
  const av = (() => { const P = E.nouveauP(); for (let j = 0; j <= 3; j++) E.ajouterNuit(P, j); return P.E.filter(e => e.ts >= E.debutNuit(3)).length; })();
  ok(E.NOUV.map(n => n.nuit).join() === "4,6,8,10" && E.debutNuit(4) === 180 && E.vue(179) === E.LW + 20 && E.vue(190) === 330 && E.vue(240) < 300 && E.vue(900) === 235,
    "une nouveauté toutes les 2 nuits après 3 minutes (nuits " + E.NOUV.map(n => n.nuit + 1).join(", ") + ", à 3 min, 4 min 30, 6 min et 7 min 30) : 🌫️ la brume (on voit jusqu'à 330 sur 360 à 3 min 10, " + Math.round(E.vue(240)) + " à 4 min, 235 au plus près)", E.NOUV.map(n => n.cle));
  ok(NV[1].eclairs > 1.5 * av && NV[2].duos >= 4 && NV[3].doubles >= 2 && NV[0].duos === 0, "⚡ l'orage s'étend (nuit 7 : " + NV[1].eclairs + " éclairs, nuit 4 : " + av + ") ; 🦇 chauves-souris en paire (nuit 9 : " + NV[2].duos + ") ; 🏹 flèches doubles (nuit 11 : " + NV[3].doubles + ")", NV); }
{
  ok(E.NOUV.every(n => n.nuit >= 4) && E.vue(180) === E.LW + 20 && [0, 1, 2, 3].every(k => !E.nouvDe(k)), "les 3 premières minutes ne changent pas : ni brume, ni nouveauté avant la 5e nuit"); }
{ const sf = { humain: true, react: 0, clair: true }, R = E.simuler(sf, 1, 720), dehors = R.S.journal.filter(j => j[0] === "choc" && !/poutre|fond de la tour/.test(j[2]));
  console.log("   pilote « sans faute » : " + Math.round(R.t) + " s, chocs : " + JSON.stringify(R.S.journal.filter(j => j[0] === "choc").map(j => [Math.round(j[1]), j[2]])));
  ok(R.t >= 719 && dehors.length === 0, "rien n'est impossible : le pilote « sans faute » (aucun temps de réaction, il voit à travers la brume) vole 12 minutes et ne perd AUCUNE plume dehors, avec toutes les nouveautés (la tour n'a pas changé)", dehors); }

// 4. une très longue tournée (le pilote « sans faute », 20 minutes) : la mémoire ne grossit pas, le chemin envoyé reste sous 8 000 caractères
if (!rapide) { const L = E.nouvelleS(), pl = E.pilote({ humain: true, react: 0, clair: true }); let maxO = 0, maxE = 0, maxT = 0;
  while (!L.fini && L.t < 1200) { E.etape(L, E.PAS, pl(L)); L.ev.length = 0; maxO = Math.max(maxO, L.P.O.length); maxE = Math.max(maxE, L.P.E.length); maxT = Math.max(maxT, Object.keys(L.P.T).length); }
  const trL = E.coderTrace(L.trace);
  console.log("   pilote « sans faute », 20 minutes : " + L.livrees + " points, " + (L.nuit + 1) + " nuits, " + L.chocs + " plume(s) perdue(s)" + (L.fini ? " (fini : " + L.pourquoi + ")" : ""));
  ok(L.t >= 600, "une très longue tournée (" + Math.round(L.t) + " s) pour contrôler la mémoire", L.t);
  ok(maxO < 1200 && maxE < 60 && maxT <= 3, "la mémoire ne grossit pas : au plus " + maxO + " objets, " + maxE + " éclairs et " + maxT + " tours gardés à la fois (le parcours passé est oublié)", { maxO, maxE, maxT });
  ok(trL.c.length <= 8000 && (trL.dt === .25 || trL.dt === .5) && E.rejouerTournee(E.coderLiv(L.liv), E.coderChocs(L.chocT)) === L.livrees, "le chemin de toute la tournée reste court (une position par " + trL.dt + " s, " + trL.c.length + " caractères) ; le carnet tombe juste (" + L.livrees + ")"); }

// 5. le serveur (dépôt privé à côté) : mêmes points, chemin cohérent
{ const RAC = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(RAC, "versus", "Hibou.js");
  if (fs.existsSync(f)) { const srv = {}; vm.createContext(srv); vm.runInContext(fs.readFileSync(f, "utf8") + "\nthis.R = vsHibRejouer_; this.Co = vsHibCoherent_; this.Tr = vsHibTrace_; this.MAX = VS_HIB_MAX; this.LIV = VS_HIB_LIV_NUIT; this.RY = VS_HIB_RYTHME; this.G = typeof vsHibRegles_ === 'function' ? vsHibRegles_ : null;", srv);
    const essais = [["humain", 1, 600]].concat(["bon", "moyen", "debutant"].map((n, i) => [n, 3 + i, 1800])), res = [];
    for (const [niv, g, tm] of essais) { const RG = srv.G ? srv.G(2) : undefined, r = E.simuler(niv, g, tm), R = srv.R(r.liv, r.ch, RG), T = srv.Tr(r.trace); res.push({ niv, pts: r.lettres, srv: R && R.pts, coh: T ? srv.Co(T, RG) : "illisible", nuit: R && R.parNuit, d: T && T.c.length / 2 * T.dt }); }
    ok(!!srv.G && res.every(x => x.srv === x.pts && x.coh === "" && x.nuit <= srv.LIV && x.pts <= srv.RY * x.d), "le serveur (règles 2 : nuits de 45 s, ce que l'appli envoie) recalcule exactement les mêmes points et trouve le chemin cohérent (humain parfait, bon, moyen, débutant)", res);
    if (srv.G) { const r = E.simuler("bon", 3, 1800), R1 = srv.R(r.liv, r.ch, srv.G(1)); ok(!R1 || R1.pts !== r.lettres || r.t < 39, "contrôle : avec les anciennes règles (nuits de 60 s), le même carnet ne tombe plus juste (la pleine lune n'est pas au même moment)", { pts: r.lettres, ancien: R1 && R1.pts }); }
    ok(srv.MAX >= 10 * pts, "le plafond absolu du serveur (" + srv.MAX + ") vaut au moins 10 fois ce que fait l'humain parfait (" + pts + ")"); }
  else console.log("IGNORÉ : dépôt privé introuvable, serveur non comparé"); }

// 6. les paliers communs (pilotes automatiques ; le serveur : VS_HIB_PAR_PILOTE par pilote, ×5 ; 05/12 : 45 / 85 / 108, soit 225 / 425 / 540 à cinq)
if (!rapide) { const R = {}, n = 24; for (const niv of ["bon", "moyen", "debutant"]) { R[niv] = []; for (let g = 1; g <= n; g++) R[niv].push(E.simuler(niv, g * 13 + 5, 1800).lettres); }
  const mDe = (L, k) => { let s = 0, c = 0; for (let i = 0; i + k <= L.length; i += k) { s += Math.max(...L.slice(i, i + k)); c++; } return Math.round(s / c); };
  const fS = path.join(process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), "versus", "Hibou.js"), pp = fs.existsSync(fS) ? JSON.parse((/VS_HIB_PAR_PILOTE = (\[[^\]]+\])/.exec(fs.readFileSync(fS, "utf8")) || [])[1] || "null") : [45, 85, 108];
  const groupe = k => mDe(R.bon, k) + 2 * mDe(R.moyen, k) + 2 * mDe(R.debutant, k), PAL = pp.map(p => p * 5);
  console.log("   paliers (1 bon, 2 moyens, 2 débutants) : une tournée chacun " + groupe(1) + ", la meilleure de 2 : " + groupe(2) + ", de 3 : " + groupe(3) + ", de 4 : " + groupe(4) + ", de 6 : " + groupe(6));
  /* règle B (15/12/2026) : parts plus basses, le frein est le plafond (1,25 × la part par pilote) : le bon seul ne compte que pour 1,25 part */
  const cap = Math.floor(pp[2] * 1.25), bonSeul = Math.min(mDe(R.bon, 4), cap);
  ok(groupe(1) >= PAL[0] && groupe(4) >= PAL[2] && bonSeul < PAL[2], "une tournée chacun : au moins le 1er palier ; la meilleure de 4 tournées chacun : le trophée (" + PAL.join(" / ") + ") ; le bon seul ne compte que " + bonSeul + " (plafond 1,25 × la part)"); }
console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
