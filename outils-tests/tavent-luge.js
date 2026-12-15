/* Test (15/12/2026, équilibre) · 🛝 « La descente en luge » (case du 19/12/2026) : la montée de la difficulté. Fausses données uniquement.
   Constat : la vitesse maximale arrivait dès 67 s, puis plus rien ne durcissait avant 2 à 4 min : les meilleurs tenaient plus de 5 min.
   Cible (modèle des cadeaux du traîneau) : un joueur moyen ≈ 1 min 10, très bon ≈ 2 min, quasi parfait ≈ 3 min 30, personne à l'infini.
   Contrôles :
   1. 📈 la montée (le vrai code de js/10-avent.js, dans node) : vitesse 150 → 750 px/s atteinte à 2 min (pas avant) ; obstacles qui grossissent dès
      1 min 30 (+8 px au plus) ; obstacles doublés dès 2 min (60 % au plus vers 4 min 30) ; la distance suit la vitesse (sans saut).
   2. 🔑 le serveur (versus/Avent.js, VS_AVENT_VITESSE.luge, et Failles.js pour le surf) accepte toujours la distance la plus longue possible
      pour la durée de la partie (jusqu'à 30 min), et le plafond de 200 000 m reste hors de portée d'une vraie partie (plus de 40 min).
   3. 🤖 robots (les pilotes de tavent-faisable.js, sur le vrai jeu, 8 parties chacun) : moyen 1 min - 1 min 25, très bon 1 min 45 - 2 min 30,
      quasi parfait 2 min 45 - 4 min 30 ; l'humain sans erreur s'arrête lui aussi (moins de 10 min) ; 0 erreur JS.
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tavent-luge.js   (PORT=… ; SRV=…/app_scripts/versus ; ROBOTS=0 pour sauter 3) */
const vm = require("vm"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const SRV = process.env.SRV || path.join(__dirname, "../../app_scripts/versus");
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); if (!c) ko.push(m); };
const SRC = fs.readFileSync(path.join(__dirname, "../js/10-avent.js"), "utf8");

/* ---------- 1 · la montée ---------- */
const ctx = { Math }; vm.createContext(ctx);
vm.runInContext(SRC.slice(SRC.indexOf("const AV_LUGE_T"), SRC.indexOf("function avLugeOk")) + "\nthis.F = { T: AV_LUGE_T, V: avLugeV, D: avLugeD, P: avLugeP, R: avLugeR };", ctx);
const F = ctx.F;
ok(Math.abs(F.T - 120) < 1e-9 && F.V(0) === 150 && F.V(67) < 500 && F.V(119) < 750 && F.V(120) === 750 && F.V(600) === 750,
  "vitesse : 150 px/s au départ, 485 à 67 s (avant : déjà 750), 750 px/s atteints à 2 min seulement", [F.V(0), F.V(67), F.V(119), F.V(120)]);
{ let saut = 0; for (let t = 0; t < 900; t += .05) { const dd = F.D(t + .05) - F.D(t), v = F.V(t + .025); if (Math.abs(dd / .05 - v) > 1) saut++; }
  ok(!saut, "distance : elle suit la vitesse, sans saut, de 0 à 15 min"); }
ok(F.R(89) === 0 && F.R(90) === 0 && F.R(120) > .8 && F.R(356) < 8 && F.R(357) === 8 && F.R(900) === 8, "sapins et rochers : ils grossissent dès 1 min 30, +8 px au plus (vers 6 min)", [F.R(120), F.R(356), F.R(357)]);
{ const l = SRC.split("\n").find(x => /Math\.min\(\.6, Math\.max\(0, tn - (\d+)\) \* ([\d.]+)\)/.test(x)) || "", m = l.match(/tn - (\d+)\) \* ([\d.]+)/) || [];
  const p = t => Math.min(.6, Math.max(0, t - +m[1]) * +m[2]);
  ok(+m[1] === 120 && p(120) === 0 && p(180) > .2 && p(269) < .6 && p(270) === .6, "obstacles doublés : dès 2 min, de plus en plus souvent, 60 % au plus vers 4 min 30 (avant : dès 4 min, 60 % vers 9 min)", m.slice(1)); }
ok(F.P(30) === .32 && F.P(137.5) <= .25 + 1e-9 && F.P(400) === .25, "écart entre deux obstacles : 0,32 s, puis plus serré après 2 min, jamais sous 0,25 s", [F.P(30), F.P(137.5), F.P(400)]);

/* ---------- 2 · le serveur ---------- */
{ const t = fs.readFileSync(path.join(SRV, "Avent.js"), "utf8"), sb = { Math }; vm.createContext(sb);
  vm.runInContext(t.slice(t.indexOf("const VS_AVENT_VITESSE"), t.indexOf("/* 🔢 « Compte les rennes » SANS FIN")) + "\nthis.DM = vsAventDureeMin_; this.V = VS_AVENT_VITESSE;", sb);
  const max = +(t.match(/luge: \{ jour: 19, max: (\d+)/) || [])[1];
  const tf = fs.readFileSync(path.join(SRV, "Failles.js"), "utf8"), Vf = (tf.match(/luge: \{ c: (\d+), r: (\d+) \}/) || []).slice(1).map(Number);
  let pire = 1e9; for (let d = 1; d <= 1800; d += 1) { const s = Math.floor(F.D(d + 1) / 10) + 10; pire = Math.min(pire, d - sb.DM("luge", s), d - Math.max(0, (s - Vf[0]) / Vf[1])); }
  let tMax = 0; while (F.D(tMax) / 10 < max) tMax += 1;
  ok(pire >= 0 && max === 200000 && tMax > 2400, "serveur (Avent.js et Failles.js pour le surf) : la plus longue descente possible est toujours acceptée pour sa durée, de 1 s à 30 min (marge la plus faible " + pire.toFixed(1) + " s) ; 200 000 m demanderaient " + Math.round(tMax / 60) + " min", { pire, max, tMax }); }

/* ---------- 3 · les robots, sur le vrai jeu ---------- */
if (process.env.ROBOTS !== "0") {
  const out = execFileSync("node", [path.join(__dirname, "tavent-faisable.js")], { env: Object.assign({}, process.env, { MESURE: "1", JEUX: "luge", PRS: "moyen,tresbon,quasi,parfait", SEMIS: process.env.SEMIS || "8" }), encoding: "utf8", maxBuffer: 1e7 });
  const ligne = out.split("\n").find(l => /^\s+luge/.test(l)) || "", sec = s => { const m = s.match(/(?:(\d+) min ?)?(\d+)? ?s?$/); return m ? (+(m[1] || 0)) * 60 + (+(m[2] || 0)) : NaN; };
  const med = {}; for (const pr of ["moyen", "tresbon", "quasi", "parfait"]) { const m = ligne.match(new RegExp(pr + " ((?:\\d+ min ?)?(?:\\d+ s)?(?:\\d+)?) \\[")); med[pr] = m ? sec(m[1].trim()) : NaN; }
  console.log("   " + ligne.trim());
  ok(med.moyen >= 60 && med.moyen <= 85 && med.tresbon >= 105 && med.tresbon <= 150 && med.quasi >= 165 && med.quasi <= 270 && med.parfait < 600 && !/NON|erreur JS \[.+\]/.test(out.replace(/OUI 0 erreur JS \[\]/, "")),
    "robots (vrai jeu, durée médiane) : moyen " + med.moyen + " s (cible ≈ 70), très bon " + med.tresbon + " s (≈ 120), quasi parfait " + med.quasi + " s (≈ 210), sans erreur " + med.parfait + " s : personne à l'infini ; 0 erreur JS", med);
}
console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
