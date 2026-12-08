/* Test (08/12/2026) · 🚀 la partition de l'assaut du croiseur (js/26-croiseur.js) sans navigateur : « toujours un passage, jamais sans fin ».
   1. Pilote « sans faute » (il voit tout de suite, change de cible toutes les 0,1 s) : toute la partition (2 min 39) sans perdre une vie
      → à chaque instant de la partition, il existe un passage ;
   2. pilote « humain parfait » (0,25 s pour voir, un geste toutes les 0,18 s) : toute la partition sans perdre une vie, avec de la marge (un pilote
      plus lent, 0,30 s pour voir et un geste toutes les 0,22 s, la traverse aussi), mais il finit TOUJOURS par perdre ;
   3. les lasers posés ensemble laissent toujours un couloir (vérifié sur la partition elle-même, surcharges comprises) ;
   4. la partition : une nouvelle arme toutes les 22 s (6 phases), puis la surcharge ; la même pour tous ; aucun calcul qui dépende du navigateur ;
   5. pilotes bon / moyen / débutant : durées visées (débutant 35-50 s, moyen 55-75 s, bon 90-150 s, médianes), chaque partie finit, le score rejoué
      depuis les gestes (ce que fait le serveur) est exactement le score affiché ; scores affichés (pour régler les 4 blindages).
   Lancer : node outils-tests/tcroiseur-parcours.js   (RAPIDE=1 : moins de parties) */
const vm = require("vm"), fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "..", "js", "26-croiseur.js"), "utf8");
const charger = () => { const sb = { console, Math, Date, Object, navigator: { webdriver: true } }; sb.window = sb; vm.createContext(sb); vm.runInContext(SRC, sb); return sb; };
const sb = charger(), M = sb.__CR_MOTEUR, ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const rapide = !!process.env.RAPIDE, med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
const moteur = SRC.slice(SRC.indexOf("/* 🚀 <<MOTEUR-CROISEUR"), SRC.indexOf("/* MOTEUR-CROISEUR>> */"));
ok(moteur.length > 5000 && !/Math\.(sin|cos|tan|exp|log|pow|atan|random|sqrt)\b|\bDate\b/.test(moteur.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")), "le moteur n'utilise que des entiers (aucun sinus, racine ni hasard) : le même calcul sur Chrome, Firefox, Safari et le serveur");
const FIN = M.P.fin, BOUCLE = M.P.boucle;

console.log("— 4. La partition —");
{ const ph = M.P.L.filter(e => e.type === "phase").map(e => e.t / 60);
  ok(ph.length === 6 && ph.every((t, i) => Math.abs(t - 22 * i) < .01), "6 phases, une nouvelle arme toutes les 22 s : " + ph.map(t => t + " s").join(", "), ph);
  ok(Math.abs(FIN / 60 - 159) < .01 && Math.abs(BOUCLE / 60 - 132) < .01, "la partition dure 2 min 39 ; ensuite la surcharge rejoue le dernier bloc (depuis 132 s), de plus en plus vite", { fin: FIN / 60, boucle: BOUCLE / 60 });
  const types = n => new Set(M.P.L.filter(e => e.t < 22 * n * 60 && e.type !== "phase").map(e => e.type));
  ok(types(1).size >= 1 && !types(1).has("bombe") && types(2).has("bombe") && !types(2).has("laser") && types(3).has("laser") && !types(3).has("mine") && types(4).has("mine") && !types(4).has("essaim") && types(5).has("essaim"),
    "chaque phase apporte SON arme : éventails, puis bombes (22 s), lasers (44 s), mines (66 s), chasseurs (88 s), tout à la fois (110 s)", [...types(6)]);
  const autre = charger().__CR_MOTEUR, A = M.nouvelle(), B = autre.nouvelle(); for (let i = 0; i < 4000; i++) { M.pas(A, 180 + (i % 300 < 150 ? 60 : -60), 540); autre.pas(B, 180 + (i % 300 < 150 ? 60 : -60), 540); A.ev.length = B.ev.length = 0; }
  ok(A.pts === B.pts && A.vies === B.vies && A.x === B.x && A.y === B.y && JSON.stringify(M.bilan(A)) === JSON.stringify(M.bilan(B)), "la partie est la même pour tous (deux moteurs, mêmes gestes : exactement la même partie)"); }

console.log("— 3. Les lasers posés ensemble laissent toujours un couloir —");
{ const L = M.P.L.filter(e => e.type === "laser"), groupes = {};
  for (const e of L) (groupes[e.t] = groupes[e.t] || []).push(e);
  const pb = [];
  for (const tour of [0, 1, 2, 3, 4, 5, 6]) for (const t in groupes) {
    const G = groupes[t]; if (G.length < 2) continue; if (tour && +t < BOUCLE) continue;
    // à chaque instant du balayage, la part de l'écran couverte par les rayons (largeur + 3 px par tour) laisse au moins 40 px libres d'un seul tenant
    for (let u = 0; u <= 1.0001; u += .05) { const seg = G.map(e => { const x = e.x + (e.a - e.x) * u, w = ((e.w || 26) + 3 * tour) / 2 + 4; return [x - w, x + w]; }).sort((a, b) => a[0] - b[0]);
      let libre = Math.max(seg[0][0] - 14, 0), fin = seg[0][1]; for (const s of seg.slice(1)) { libre = Math.max(libre, s[0] - fin); fin = Math.max(fin, s[1]); } libre = Math.max(libre, 346 - fin);
      if (libre < 40) pb.push({ t: +t / 60, tour, u: +u.toFixed(2), libre: Math.round(libre) }); } }
  ok(!pb.length, "chaque paire de lasers laisse un couloir d'au moins 40 px à tout instant de son balayage, même à la 6e surcharge (" + Object.values(groupes).filter(g => g.length > 1).length + " paires)", pb.slice(0, 6));
  const H = M.P.L.filter(e => e.type === "laserh"); ok(H.length >= 6 && H.every(e => (e.tw || 80) - 5 * 6 >= 40), "chaque laser horizontal a un passage d'au moins 40 px, même à la 6e surcharge (" + H.map(e => e.tw).join(", ") + " px au départ)"); }

console.log("— 1. Le pilote « sans faute » : toujours un passage —");
{ const ex = sb.__CR_SIM("exact", 7, 420), avant = ex.pertes.filter(t => t <= FIN / 60);
  ok(!avant.length && ex.duree > FIN / 60, "toute la partition (2 min 39) sans perdre une vie : à chaque instant, il existe un passage ; il perd sa 1re vie dans la surcharge (" + ex.pertes[0] + " s) et tient " + (ex.duree / 60).toFixed(1) + " min (" + ex.pts + " points)", { pertes: ex.pertes, causes: ex.causes, duree: ex.duree });
  ok(M.rejouer(ex.gestes, 1e7).pts === ex.pts, "ses gestes rejoués (comme au serveur) redonnent exactement " + ex.pts + " points"); }

console.log("— 2. Le pilote « humain parfait » (0,25 s pour voir, un geste toutes les 0,18 s) —");
{ const N = sb.__CR_NIVEAUX.parfait; ok(N.lat === 15 && N.pas === 11, "il voit chaque danger 0,25 s après son apparition et change de geste au plus toutes les 0,18 s", N); }
for (const g of [3]) { const pa = sb.__CR_SIM("parfait", g, 900);   // (sans bruit ni erreur, il joue toujours la même partie : une seule suffit)
  ok(!pa.pertes.length || pa.pertes[0] >= 45, "graine " + g + " : aucune vie perdue avant 45 s (la première à " + (pa.pertes[0] || "—") + " s)", pa.pertes);
  ok(pa.pertes.length && pa.pertes[0] > FIN / 60 + 60, "graine " + g + " : toute la partition (2 min 39) sans perdre une vie, et encore plus d'une minute de surcharge (1re vie perdue à " + pa.pertes[0] + " s)", { pertes: pa.pertes, causes: pa.causes });
  ok(pa.fin && pa.duree < 900, "graine " + g + " : il finit TOUJOURS par perdre, la surcharge accélérant sans fin : " + (pa.duree / 60).toFixed(1) + " min, surcharge " + pa.tour + ", " + pa.pts + " points", { duree: pa.duree, tour: pa.tour }); }

{ sb.__CR_NIVEAUX.lent = Object.assign({}, sb.__CR_NIVEAUX.parfait, { lat: 18, pas: 13 }); const pl = sb.__CR_SIM("lent", 3, 900);
  ok(pl.pertes.length && pl.pertes[0] > FIN / 60, "de la marge : un « humain parfait » plus lent (0,30 s pour voir, un geste toutes les 0,22 s) traverse lui aussi toute la partition sans perte (1re vie perdue à " + pl.pertes[0] + " s)", { pertes: pl.pertes, causes: pl.causes }); }

console.log("— 5. Les autres pilotes (durées visées, réglage des blindages) —");
const VISE = { debutant: [35, 50], moyen: [55, 75], bon: [90, 150] }, NB = 25, SC = {};   // (25 parties par niveau même en RAPIDE : une médiane sur moins de parties varie trop)
for (const niv of ["debutant", "moyen", "bon"]) {
  const r = []; for (let g = 0; g < NB; g++) r.push(sb.__CR_SIM(niv, g * 7 + 1, 900));
  ok(r.every(x => x.fin), niv + " : chaque partie finit (3 boucliers perdus), aucune sans fin");
  ok(r.every(x => M.rejouer(x.gestes, 1e8).pts === x.pts), niv + " : le score rejoué depuis les gestes (comme le serveur) = le score affiché");
  const d = med(r.map(x => x.duree)); SC[niv] = med(r.map(x => x.pts));
  ok(d >= VISE[niv][0] && d <= VISE[niv][1], niv + " : durée médiane " + Math.round(d) + " s (visé " + VISE[niv].join("-") + " s) ; " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s ; médiane " + SC[niv] + " points", r.map(x => Math.round(x.duree)));
}
{ const P = [350, 650, 950, 1300];
  ok(SC.debutant < P[1] && SC.moyen >= P[1] && SC.moyen < P[3] && SC.bon >= P[3], "les 4 blindages (" + P.join(" / ") + " points par pilote) : un débutant passe le 1er en une ou deux parties, un moyen vise le 2e ou 3e, un bon le dernier en une partie (médianes " + [SC.debutant, SC.moyen, SC.bon].join(" / ") + ")", SC); }
console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
