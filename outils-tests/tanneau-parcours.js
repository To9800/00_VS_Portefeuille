/* Test (02/12/2026) · 💍 l'Anneau invisible : le parcours et l'équilibrage, sans navigateur (le moteur et les pilotes automatiques de js/15-anneau.js).
   1. « humain parfait » (réaction 0,25 s, aucune erreur) : il ne perd JAMAIS une vie sur une situation impossible (danger annoncé trop tard,
      ou faisceau qui oblige à porter l'Anneau pile quand un spectre l'interdit) ; mais il finit par perdre (la difficulté monte sans plafond) ;
   2. chaque annonce laisse au moins 0,42 s, et aucun passage du faisceau ne tombe sur un spectre (120 tronçons) ;
   3. les tronçons s'enchaînent dans l'ordre (plaine, gardes, pont, marais, double regard, tempête), puis recommencent en plus dur, sans palier ;
   4. les pilotes automatiques : débutant, moyen, très bon (durées et distances), chaque marche rejouée donne exactement la même distance ;
   5. les paliers de l'objectif commun (dépôt privé à côté : APP_SCRIPTS) : une marche chacun ne suffit pas, 3 à 4 chacun donnent le trophée.
   Lancer : node outils-tests/tanneau-parcours.js */
const fs = require("fs"), path = require("path");
global.window = { __AN_TEST: true }; global.navigator = {};
new Function(fs.readFileSync(path.join(__dirname, "..", "js", "15-anneau.js"), "utf8"))();
const PIL = require("./anneau-pilotes.js"), M = window.__AN_MOTEUR.M, A = { simuler: (n, g, max) => PIL.simuler(M, n, g, max) };   // les pilotes automatiques vivent dans les tests (jamais dans le fichier livré)
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
const med = a => { const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
// 1. l'humain parfait
const P = A.simuler("parfait", 1, M.MAX_TICKS);
ok(P.imp.length === 0, "humain parfait (réaction 0,25 s) : aucune vie perdue sur une situation impossible (" + Math.round(P.s) + " s de marche)", P.imp);
ok(P.perdu.length === 3 && P.s > 150 && P.s < 300, "… mais il finit TOUJOURS par perdre ses 3 vies (05/12 : la difficulté monte de plus en plus vite), après le très bon joueur : à " + Math.floor(P.s / 60) + " min " + Math.round(P.s % 60) + " s (" + P.m + " m ; " + P.perdu.map(p => p[0] + " à " + p[2] + " m").join(", ") + ")", P.perdu);
ok(P.rejoue === P.m, "sa marche rejouée (comme au serveur) donne exactement " + P.m + " m");
// 2. annonces et contraintes
{ let lead = 1e9, lg = 1e9, conflit = 0;
  for (let i = 0; i < 120; i++) { const s = M.segment(i); s.F.forEach(f => { lead = Math.min(lead, (f.a - f.o) / M.HZ); }); s.G.forEach(g => { lg = Math.min(lg, g.lg / M.HZ); });
    if (s.P.length) { let x = s.x0; for (let n = 0; n < 5000 && x < s.x1; n++) { if (s.F.some(f => n >= f.a - 24 && n <= f.b + 24) && M.spectre(s, x)) conflit++; x += M.vitesse(x) * M.DT; } } }
  ok(lead >= 0.42 && lg >= 0.42, "toujours annoncé : l'Œil s'allume au moins " + lead.toFixed(2) + " s avant que son faisceau touche, le « ! » d'un garde au moins " + lg.toFixed(2) + " s avant son demi-tour");
  ok(conflit === 0, "jamais deux contraintes incompatibles : aucun faisceau sur un spectre du marais (0,4 s d'écart au moins, 120 tronçons)", conflit); }
// 3. l'ordre des tronçons et la difficulté qui monte
{ const t = []; for (let i = 0; i < 12; i++) t.push(M.segment(i).type);
  ok(t.join() === "plaine,gardes,pont,marais,deux,tempete,plaine,gardes,pont,marais,deux,tempete", "les séquences dans l'ordre : plaine, camp des gardes, pont de lave, marais des spectres, double regard, tempête, puis on recommence", t);
  const m = [], d = [], f = [], v = []; for (let i = 0; i < 150; i++) { const s = M.segment(i); m.push(s.monte); d.push(s.descend); f.push(s.fioles.length); v.push(M.vitesse(s.x0)); }
  ok(m.every((x, i) => !i || x > m[i - 1]) && d.every((x, i) => !i || x < d[i - 1]), "la difficulté ne cesse jamais de monter : à chaque tronçon l'ombre monte plus vite et redescend moins vite (150 tronçons, aucun palier)");
  const gardes = k => M.segment(6 * k + 1).G.length, spec = k => M.segment(6 * k + 3).P.length, fl = k => M.segment(6 * k).fioles.length + M.segment(6 * k + 2).fioles.length;
  ok(gardes(4) > gardes(0) && spec(4) > spec(0) && fl(12) < fl(0) && M.segment(30).F.length >= M.segment(0).F.length, "plus loin : plus de gardes (" + gardes(0) + " → " + gardes(4) + "), plus de spectres (" + spec(0) + " → " + spec(4) + "), moins de fioles (" + fl(0) + " → " + fl(12) + ")");
  ok(M.segment(4).tempete === false && M.segment(5).tempete === true && M.segment(2).pont && M.segment(3).P.length > 0 && M.segment(4).F.length > M.segment(0).F.length, "le pont, le marais (spectres), le double regard (plus de faisceaux) et la tempête sont bien là"); }
// 4. les pilotes automatiques
const N = { debutant: [], moyen: [], tresbon: [] }, D = { debutant: [], moyen: [], tresbon: [] }; let imp = 0, rejeu = 0;
for (const k in N) for (let g = 1; g <= 60; g++) { const r = A.simuler(k, g * 31 + 5); N[k].push(r.m); D[k].push(r.s); imp += r.imp.length; if (r.rejoue !== r.m) rejeu++; }
const lignes = Object.keys(N).map(k => k + " : " + Math.round(med(D[k])) + " s, " + med(N[k]) + " m (médianes)");
ok(imp === 0 && rejeu === 0, "180 marches des pilotes automatiques : aucune vie perdue sur une situation impossible, chaque marche rejouée donne la même distance", { imp, rejeu });
ok(med(D.debutant) >= 35 && med(D.debutant) <= 60 && med(D.moyen) >= 60 && med(D.moyen) <= 95 && med(D.tresbon) >= 115 && med(D.tresbon) <= 160 && med(D.moyen) < med(D.tresbon), "équilibrage (05/12, Théo : débutant ≈ 45 s, moyen ≈ 80 s, bon ≈ 135 s) : " + lignes.join(" ; "));
// 5. les paliers (dépôt privé)
{ const RAC = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(RAC, "versus", "Anneau.js");
  if (fs.existsSync(f)) { const pp = JSON.parse((/VS_AN_PAR_PILOTE = (\[[^\]]+\])/.exec(fs.readFileSync(f, "utf8")) || [])[1] || "null");
    const best = (a, k) => { let s = 0, n = 0; for (let i = 0; i + k <= a.length; i += k) { s += Math.max(...a.slice(i, i + k)); n++; } return s / n; };
    const groupe = k => best(N.tresbon, k) + 2 * best(N.moyen, k) + 2 * best(N.debutant, k);   // 5 pilotes : 1 très bon, 2 moyens, 2 débutants
    ok(pp && groupe(1) < pp[2] * 5 && groupe(1) >= pp[0] * 5 && groupe(4) >= pp[2] * 5, "paliers " + pp.join(" / ") + " m par pilote : une marche chacun ≈ " + Math.round(groupe(1)) + " m (pas le trophée), la meilleure de 3 ≈ " + Math.round(groupe(3)) + ", de 4 ≈ " + Math.round(groupe(4)) + " (trophée à " + pp[2] * 5 + ")"); }
  else console.log("IGNORÉ : dépôt privé introuvable, paliers non contrôlés"); }
console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
