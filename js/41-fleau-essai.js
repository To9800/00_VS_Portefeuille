/* Versus · 🧪 L'ESSAI DE LA FINALE CONTRE LE FLÉAU (admin seul ; Théo, 16/12/2026 : « une page d'essai de la finale »)
   ------------------------------------------------------------------------------------------------------------
   Théo joue le vrai combat (fafJeu, js/33-failles-finale.js, le moteur commun FINALE_MOTEUR) sur une partie tirée d'un tableau de graines ;
   3 robots (🐣 débutant, 🙂 moyen, 💪 fort) ont joué EXACTEMENT la même partie : leurs résultats sont déjà calculés, pour sentir si c'est
   trop dur ou trop facile.
   · Ouvert seulement par Réglages › 🛠️ Admin › Aperçus › 🌀 Décembre 2027 › « 💀 Essai de la finale » (apercuAutorise + apercuVisible("failles")) ;
     ce fichier n'est chargé qu'à ce moment-là : un joueur ne le reçoit jamais.
   · Rien n'est envoyé au serveur ni compté (ni points, ni récompenses, ni classement) ; seule lecture : la taille de la barre (op « essai » de
     « faillesFin », servie à l'admin SEUL), pour les % de l'objectif. « Mes essais » (date, durée, dégâts, ceux des robots,
     avis « Trop facile / Trop dur ») voyagent avec la mémoire partagée 🧠 (js/memoire.js, clé versus.essaiFinale) : relue à l'ouverture et
     juste avant chaque écriture, fusionnée par identifiant (date et heure + dégâts) ; en date simulée ou vue joueur, notés sur cet appareil
     seulement, partagés en revenant à aujourd'hui.
   · (relecture de sécurité, 16/12/2026 puis 17/12/2026 : le dépôt est public) aucun code de robot, aucune partie enregistrée, ni la barre, ni AUCUN %
     ici (dégâts et % ensemble redonnaient la barre par une division) : seulement le tableau FAFE_TABLE, déjà calculé par l'outil privé
     app_scripts/outils/table-essai-fleau.js. Une ligne par graine : [graine, puis pour 🐣, 🙂, 💪 : dégâts, durée (s)]. Les % viennent du serveur.
     Test : outils-tests/tfinale-fleau.js (vérifie chaque valeur avec les robots privés). */
"use strict";
/* TABLE-ESSAI-DEBUT */
const FAFE_TABLE = [
  [833952403,343,44,660,71,962,116],
  [2032827140,355,42,676,82,909,96],
  [1911355033,328,44,440,55,798,93],
  [110591730,326,41,567,67,267,28],
  [1452583639,255,30,660,70,817,96],
  [551429088,285,32,474,59,741,96],
  [218555461,215,26,539,68,596,62],
  [1981028654,328,46,506,67,767,96],
  [1275633251,324,42,520,64,954,114],
  [1639545844,171,19,521,67,285,28],
  [816841529,228,28,302,36,962,114],
  [323361578,446,60,586,70,887,104],
  [2077638967,213,28,542,66,948,116],
  [702932048,206,28,165,21,555,62],
  [109869669,220,28,580,74,812,96],
  [645677934,390,62,265,33,833,96],
  [348886971,252,37,503,64,817,94],
  [1992717932,341,52,509,67,992,116],
  [1280784465,320,46,250,31,841,108],
  [1949632746,280,32,481,59,821,96],
  [848001039,367,42,545,70,981,106],
  [1859391048,235,28,313,36,893,93],
  [1586358525,270,37,259,31,859,93],
  [811248166,253,35,676,80,989,107],
  [907633683,308,42,494,67,811,104],
  [1027164780,319,37,533,67,881,108],
  [1104999905,377,46,356,36,887,104],
  [1765744794,220,26,417,55,543,63],
  [455454559,234,30,459,55,967,111],
  [187597256,290,37,572,64,910,94],
  [1464570517,207,26,266,31,817,96],
  [643312982,222,30,531,67,998,128],
  [1444505075,298,32,675,68,863,94],
  [857068260,209,28,279,36,809,94],
  [656908537,243,30,568,73,871,106],
  [918243794,198,28,516,67,547,62],
  [115494591,432,61,261,33,865,94],
  [156702520,274,28,579,75,839,92],
  [1857148069,405,54,482,59,226,26],
  [1801040398,308,37,595,67,1089,112]
];
/* TABLE-ESSAI-FIN */
const FAFE_CLE = "versus.essaiFinale", FAFE_MAX = 10;   // 🧠 voyage avec la mémoire partagée (js/memoire.js, réglage « p ») ; les 10 derniers essais
const FAFE_ROBOTS = [["debutant", "🐣", "Débutant"], ["moyen", "🙂", "Moyen"], ["bon", "💪", "Fort"]];
const fafeMmss = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
/** une ligne du tableau → { g, rob: [{ dg, s }] } */
const fafeLigne = l => ({ g: l[0], rob: [0, 1, 2].map(i => ({ dg: l[1 + i * 2], s: l[2 + i * 2] })) });
/** la taille de la barre (pour un pilote), demandée au serveur à l'ouverture (admin seul) ; null tant qu'elle n'est pas arrivée */
let FAFE_PV = null;
/** % de la barre de l'essai (4 pilotes : toi + 3 robots) pour des dégâts */
const fafePct = dg => FAFE_PV ? dg * 100 / (FAFE_PV * 4) : 0;
/** l'essai est permis : admin en mode admin, tant que l'aperçu des Failles existe (jusqu'au 25/12/2027) */
function fafEssaiPermis() { try { return apercuAutorise() && apercuVisible("failles"); } catch (e) { return false; } }
/** la mémoire partagée marche-t-elle ici ? (en date simulée ou vue joueur : non, rien ne part) */
const fafePartage = () => { try { return typeof memActif === "function" && memActif(); } catch (e) { return false; } };
/** l'identifiant d'un essai : date et heure + dégâts */
const fafeId = x => String(x && x.j || "") + "|" + (+(x && x.dg) || 0);
/** 📝 mes essais : [{ j (date et heure), s (durée), dg, rob: [dégâts des 3 robots], rs: [leurs durées], avis: "facile" | "bien" | "dur" | "" }] */
function fafeEssais() { try { const l = JSON.parse(stock.get(FAFE_CLE) || "[]"); return Array.isArray(l) ? l.filter(x => x && typeof x === "object").slice(-FAFE_MAX) : []; } catch (e) { return []; } }
function fafeGarder(l) { try { stock.set(FAFE_CLE, JSON.stringify(l.slice(-FAFE_MAX))); } catch (e) { }
  try { if (typeof memEchanger === "function") setTimeout(() => memEchanger(), 300); } catch (e) { } }   // part tout de suite avec la mémoire 🧠 (rien d'autre)
/** 🧠 relit la mémoire partagée (attend un échange déjà en cours) : un autre appareil a peut-être noté un essai depuis */
async function fafeRelire() {
  if (!fafePartage() || typeof memEchanger !== "function") return false;
  try { for (let i = 0; i < 50 && typeof MEM_EN_COURS !== "undefined" && MEM_EN_COURS; i++) await new Promise(r => setTimeout(r, 100));
    await memEchanger(true); return true; } catch (e) { return false; }
}
/** une écriture à la fois : relire, fusionner par identifiant, garder (jamais écraser la liste d'un autre appareil) */
let FAFE_FILE = Promise.resolve();
function fafeEcrire(maj) {
  FAFE_FILE = FAFE_FILE.then(async () => { await fafeRelire(); const l = maj(fafeEssais()); if (l) fafeGarder(l); }).catch(() => { });
  return FAFE_FILE;
}
/** ajoute (ou met à jour) un essai, fusionné par identifiant */
function fafeAjouter(L, x) {
  const id = fafeId(x), l = L.filter(y => fafeId(y) !== id), av = L.find(y => fafeId(y) === id);
  l.push(av ? Object.assign({}, av, x, { avis: x.avis || av.avis || "" }) : x);
  return l.sort((a, c) => String(a.j || "").localeCompare(String(c.j || ""))).slice(-FAFE_MAX);
}
function fafeQuand() { const d = new Date(typeof maintenantReel === "function" ? maintenantReel() : Date.now()), p = n => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds()); }
const fafeBattus = x => (x.rob || []).filter(r => x.dg > r).length;
function fafeHtmlMes() {
  const l = fafeEssais().slice().reverse();
  if (!l.length) return '<p class="fa-mut">Aucun essai pour l\'instant : joue une partie, puis dis si c\'était trop facile ou trop dur.</p>';
  return '<ol class="fafe-mes-l">' + l.map(x => { const j = String(x.j || ""), d = j.slice(8, 10) + "/" + j.slice(5, 7) + "/" + j.slice(0, 4) + (j.length > 10 ? " " + j.slice(11, 16) : "");
    return '<li><span class="d">' + esc(d) + '</span><span class="v">⏱️ ' + fafeMmss(+x.s || 0) + " · 💥 " + (+x.dg || 0) + " · " + fafeBattus(x) + '/3 robots battus</span><b class="a">' +
      (x.avis === "facile" ? "😴 Trop facile" : x.avis === "dur" ? "🥵 Trop dur" : x.avis === "bien" ? "👌 Bien dosé" : "— pas d'avis") + "</b></li>"; }).join("") + "</ol>";
}
/** 💀 la page d'essai (admin seul) : le vrai combat, 3 robots sur la même partie (déjà joués), l'objectif commun, le bilan, l'avis ; rien n'est envoyé ni compté */
function fafEssai() {
  if (!fafEssaiPermis() || typeof fafJeu !== "function" || typeof FAFE_TABLE === "undefined" || !FAFE_TABLE.length) return;
  fafeStyle();
  const { o, b, fermer } = fafFenetre("essai", "Essai de la finale", null);
  let cur = null, suiv = null, tic = 0, dernier = -1;
  /** une partie du tableau, jamais deux fois de suite la même */
  const nouvelle = () => { let k = Math.floor(Math.random() * FAFE_TABLE.length); if (k === dernier && FAFE_TABLE.length > 1) k = (k + 1) % FAFE_TABLE.length; dernier = k; return fafeLigne(FAFE_TABLE[k]); };
  const partage = fafePartage();
  b.innerHTML = '<button class="fa-x" type="button" aria-label="Fermer">✕</button><div class="fa-kick faf-kick">🧪 Essai admin · rien n\'est envoyé ni compté</div><h3 class="fa-h">Essai de la finale</h3>' +
    '<p class="fa-r1">Le vrai combat du Fléau. 3 robots (🐣 débutant, 🙂 moyen, 💪 fort) ont joué <b>exactement la même partie</b> que toi. À la fin, dis si c\'était trop facile ou trop dur.</p>' +
    '<div class="fafe-obj"></div><div class="fa-zone"></div><div class="fafe-bilan" hidden></div>' +
    '<h4 class="fa-h4">📝 Mes essais</h4><p class="fa-mut">' + (partage ? "Les 10 derniers, gardés avec ton compte (sur tous tes appareils)." : "Les 10 derniers, notés sur cet appareil ; partagés avec tes autres appareils en revenant à aujourd'hui.") + ' Ni point, ni récompense.</p><div class="fafe-mes">' + fafeHtmlMes() + "</div>" +
    '<button class="btn ghost fa-retour" type="button">← Retour</button>';
  const fini = () => { clearInterval(tic); fermer(); };
  b.querySelector(".fa-x").addEventListener("click", fini); b.querySelector(".fa-retour").addEventListener("click", fini);
  const majMes = () => { const m = b.querySelector(".fafe-mes"); if (m && o.isConnected) m.innerHTML = fafeHtmlMes(); };
  /** l'objectif commun de l'essai, en % de la barre : une partie chacun (toi + 3 robots) ; les robots déjà joués, toi en direct */
  function majObj(dg, x) {
    const z = b.querySelector(".fafe-obj"); if (!z) return; x = x || cur; const rob = x ? x.rob : [];
    const moi = fafePct(dg), tot = rob.reduce((s, r) => s + fafePct(r.dg), 0) + moi, pct = Math.min(100, Math.floor(tot)), w = v => Math.max(0, Math.min(100, v)).toFixed(2) + "%", f = v => (Math.round(v * 10) / 10).toLocaleString("fr-FR") + " %";
    if (!z.firstChild) z.innerHTML = '<div class="fafe-t"><b>🎯 Objectif commun de l\'essai</b><span class="fafe-p"></span></div><div class="fafe-barre" role="img"><i class="r0"></i><i class="r1"></i><i class="r2"></i><i class="moi"></i></div>' +
      '<ul class="fafe-leg">' + FAFE_ROBOTS.map((r, i) => '<li><span class="pt r' + i + '"></span>' + r[1] + " " + r[2] + ' <b class="v' + i + '"></b></li>').join("") + '<li class="moi"><span class="pt moi"></span>🦸 Toi <b class="vm"></b></li></ul>' +
      '<p class="fa-mut fafe-note">En % de la barre du Fléau : une partie chacun, 4 pilotes (toi + 3 robots).</p>';
    z.querySelector(".fafe-p").textContent = FAFE_PV ? pct + " % abattus" : "⏳ la barre arrive…";
    z.querySelector(".fafe-barre").setAttribute("aria-label", "Objectif commun de l'essai : " + pct + " % abattus");
    FAFE_ROBOTS.forEach((r, i) => { z.querySelector("i.r" + i).style.width = rob[i] ? w(fafePct(rob[i].dg)) : "0%"; z.querySelector(".v" + i).textContent = rob[i] && FAFE_PV ? f(fafePct(rob[i].dg)) : "…"; });
    z.querySelector("i.moi").style.width = w(moi); z.querySelector(".vm").textContent = (FAFE_PV ? f(moi) + " · " : "") + "💥 " + dg;
  }
  /** la fin de la partie : le bilan (durée, comparaison aux 3 robots, objectif), l'avis ; l'essai est noté dans « Mes essais » */
  function bilan() {
    clearInterval(tic); const e = o.jeu && o.jeu.etat(); if (!e || !e.S || !cur) return;
    const S = e.S, s = Math.round(S.t / 60), dg = S.dg; majObj(dg);
    const x = { j: fafeQuand(), s, dg, rob: cur.rob.map(r => r.dg), rs: cur.rob.map(r => r.s), avis: "" }, id = fafeId(x);
    fafeEcrire(L => fafeAjouter(L, x)).then(majMes);
    const tous = cur.rob.map((r, i) => ({ nom: FAFE_ROBOTS[i][1] + " " + FAFE_ROBOTS[i][2], dg: r.dg, s: r.s })).concat([{ nom: "🦸 Toi", dg, s, moi: true }]).sort((a, c) => c.dg - a.dg || (a.moi ? -1 : 1));
    const n = fafeBattus(x), mieux = cur.rob.map((r, i) => dg > r.dg ? FAFE_ROBOTS[i][2].toLowerCase() : "").filter(Boolean);
    const pct = Math.min(100, Math.floor(cur.rob.reduce((a, r) => a + fafePct(r.dg), 0) + fafePct(dg)));
    const z = b.querySelector(".fafe-bilan"); z.hidden = false;
    z.innerHTML = '<h4 class="fa-h4">🧪 Ton essai</h4><p class="fafe-gros">⏱️ ' + fafeMmss(s) + " · 💥 " + dg + " dégâts</p>" +
      '<ol class="fa-liste fafe-cl">' + tous.map((t, i) => '<li class="' + (t.moi ? "moi" : "") + '"><span class="r">' + (["🥇", "🥈", "🥉"][i] || "4e") + '</span><span class="nm">' + t.nom + "</span><b>⏱️ " + fafeMmss(t.s) + " · 💥 " + t.dg + "</b></li>").join("") + "</ol>" +
      '<p class="fae-etat">' + (n === 3 ? "💪 Tu fais mieux que les 3 robots." : n === 0 ? "Les 3 robots font mieux que toi sur cette partie." : "Tu fais mieux que " + n + " robot" + (n > 1 ? "s" : "") + " sur 3 (" + mieux.join(" et ") + ").") + "</p>" +
      (FAFE_PV ? '<p class="fa-mut">🎯 Une partie chacun (toi + 3 robots) : ' + pct + " % de la barre du Fléau.</p>" : "") +
      '<div class="fafe-avis" role="group" aria-label="Ton avis"><b>Ton ressenti ?</b><div class="fafe-avis-b"><button type="button" class="btn ghost" data-fafe-avis="facile" aria-pressed="false">😴 Trop facile</button>' +
      '<button type="button" class="btn ghost" data-fafe-avis="bien" aria-pressed="false">👌 Bien dosé</button><button type="button" class="btn ghost" data-fafe-avis="dur" aria-pressed="false">🥵 Trop dur</button></div><p class="fa-mut fafe-ok" aria-live="polite"></p></div>';
    z.querySelectorAll("[data-fafe-avis]").forEach(bt => bt.addEventListener("click", () => {
      const avis = bt.dataset.fafeAvis;
      z.querySelectorAll("[data-fafe-avis]").forEach(y => y.setAttribute("aria-pressed", String(y === bt)));
      // l'avis rangé sur l'essai retrouvé par son identifiant (date et heure + dégâts), jamais par son numéro de ligne
      fafeEcrire(L => { const y = L.find(v => fafeId(v) === id); if (y) { y.avis = avis; return L; } return fafeAjouter(L, Object.assign({}, x, { avis })); }).then(() => {
        z.querySelector(".fafe-ok").textContent = fafePartage() ? "📝 Noté dans « Mes essais » (gardé avec ton compte ; aucun point, rien d'autre n'est envoyé)." : "📝 Noté ici ; partagé avec tes autres appareils en revenant à aujourd'hui.";
        majMes(); }); }));
    majMes();
    try { z.scrollIntoView({ block: "nearest", behavior: reduit ? "auto" : "smooth" }); } catch (er) { }
    suiv = nouvelle();   // la prochaine partie (et ses robots) est déjà prête
  }
  o.jeu = fafJeu(b.querySelector(".fa-zone"), { essai: true, apres: bilan, graine: () => {
    cur = suiv || nouvelle(); suiv = null; const z = b.querySelector(".fafe-bilan"); if (z) { z.hidden = true; z.innerHTML = ""; }
    majObj(0); clearInterval(tic); let av = -1;
    tic = setInterval(() => { if (!o.isConnected) { clearInterval(tic); return; } const e = o.jeu && o.jeu.etat(); if (e && e.S && e.S.dg !== av) { av = e.S.dg; majObj(av); } }, 250);
    return cur.g; } });
  suiv = nouvelle(); majObj(0, suiv);   // la barre tout de suite (les robots ont déjà joué cette partie)
  // la taille de la barre : demandée au serveur (admin seul), jamais écrite dans ce fichier public
  if (!FAFE_PV && typeof posterAdmin === "function") posterAdmin({ action: "faillesFin", op: "essai" }, 15000).then(r => {
    if (!r || !r.ok || !(r.pvPilote > 0) || !o.isConnected) return; FAFE_PV = r.pvPilote; const e = o.jeu && o.jeu.etat(); majObj(e && e.S && e.enJeu ? e.S.dg : 0, cur || suiv); }).catch(() => { });
  // 🧠 toujours relire la mémoire partagée à l'ouverture (un autre appareil a peut-être noté un essai depuis)
  fafeRelire().then(majMes);
}
function fafeStyle() {
  if (document.getElementById("fafe-style")) return; const s = document.createElement("style"); s.id = "fafe-style";
  s.textContent = `
.fafe-obj { margin: 4px 0 10px; padding: 10px 12px; border-radius: 14px; background: color-mix(in srgb, var(--fa-ink) 6%, transparent); box-shadow: inset 0 0 0 1.5px var(--fa-rule); color: var(--fa-ink); }
.fafe-t { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; font: 800 14px/1.25 var(--f-text); }
.fafe-p { color: var(--fa-mag); }
.fafe-barre { display: flex; height: 16px; margin: 7px 0 6px; border-radius: 99px; overflow: hidden; background: color-mix(in srgb, var(--fa-ink) 12%, transparent); box-shadow: inset 0 0 0 1.5px #D7263D; }
.fafe-barre i { display: block; height: 100%; transition: width .25s linear; }
.fafe-barre .r0, .fafe-leg .pt.r0 { background: #7FB800; } .fafe-barre .r1, .fafe-leg .pt.r1 { background: #2E86DE; } .fafe-barre .r2, .fafe-leg .pt.r2 { background: #8E44AD; }
.fafe-barre .moi, .fafe-leg .pt.moi { background: #FFC94A; }
.fafe-leg { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 10px; font: 700 13px/1.25 var(--f-text); }
.fafe-leg li { display: flex; align-items: center; gap: 6px; min-width: 0; white-space: nowrap; }
.fafe-leg b { margin-left: auto; }
.fafe-leg .pt { flex: none; width: 11px; height: 11px; border-radius: 3px; }
.fafe-note { margin: 6px 0 0; font-size: 12.5px; }
.fafe-bilan { margin-top: 10px; }
.fafe-gros { margin: 0 0 8px; font: 900 19px/1.2 var(--f-text); color: var(--fa-ink); }
.fafe-cl b { font-size: 13.5px; white-space: nowrap; }
.fafe-avis { margin-top: 10px; color: var(--fa-ink); font: 800 14.5px/1.3 var(--f-text); }
.fafe-avis-b { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; margin-top: 6px; }
.fafe-avis-b .btn { min-height: 44px; color: var(--fa-ink); }
.fafe-avis-b .btn[aria-pressed="true"] { box-shadow: inset 0 0 0 2.5px #FF3DCB; background: color-mix(in srgb, #FF3DCB 14%, transparent); }
.fafe-ok { min-height: 1em; margin: 6px 0 0; font-weight: 700; }
.fafe-mes-l { list-style: none; margin: 0 0 10px; padding: 0; display: grid; gap: 6px; }
.fafe-mes-l li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px 8px; padding: 8px 10px; border-radius: 12px; background: color-mix(in srgb, var(--fa-ink) 6%, transparent); color: var(--fa-ink); font: 700 13px/1.3 var(--f-text); }
.fafe-mes-l .d { font-weight: 800; } .fafe-mes-l .v { grid-column: 1; color: var(--fa-mut); } .fafe-mes-l .a { grid-column: 2; grid-row: 1 / span 2; align-self: center; white-space: nowrap; }`;
  document.head.appendChild(s);
}
