/* ==========================================================================
   👑 LA CÉRÉMONIE DU ROI DE NOËL 2026 (Théo, 16/12/2026 : « fais la petite cérémonie du 25 au matin… les trois premiers, tout le podium…
   les récompenses qui s'affichent pour le premier »)
   Une fois par joueur (clé versus.roiNoelVu, synchronisée entre ses appareils par js/memoire.js), à la première ouverture de l'appli
   du 25/12/2026 à 0 h au 31/12/2026 inclus (heure de Paris, celle du serveur dès qu'il a répondu), seulement quand le serveur a donné
   le roi (rep.gagnants, js/10-avent.js : garderRoiAvent / aventRoiNoel). Après le 31/12 : plus jamais (le roi reste écrit partout ailleurs).
   Déroulé (≈ 6 s, un toucher montre tout d'un coup, « Passer ✕ » ferme) :
     1. « Le Roi de Noël 2026 est… »  2. la couronne tombe, le nom se révèle  3. le podium des 3 premiers (points des jeux de Noël)
     4. le roi : « C'est toi ! » + ses objets + « 🏎️ Équiper maintenant » ; les autres : « Bravo X ! » et leur place.
   Jamais un montant : seulement des points de jeux. Animations réduites / réglage « Aucune » : tout s'affiche d'un coup, sans mouvement.
   Fluide : un fond fixe (dégradés), seules des transformations et des opacités bougent ; pas de flou, pas d'ombre canvas.
   Rien en date simulée ni en aperçu ; l'aperçu admin (🗓️ Échéancier, 👁️ Aperçus) joue la scène avec des données inventées, rien n'est noté.
   Test : outils-tests/troi-noel.js
   ========================================================================== */
"use strict";
const RN_VU = "versus.roiNoelVu", RN_DEBUT = 20261225, RN_FIN = 20261231;
let RN_ESSAIS = 0, RN_MINU = 0;
/** la cérémonie est-elle à montrer maintenant à ce joueur ? (le roi connu du serveur, du 25 au 31/12/2026, jamais vue) */
function roiNoelAVoir() {
  try {
    if (typeof D === "undefined" || !D || SOURCE !== "api" || simulation() || (typeof aventApercu === "function" && aventApercu())) return false;
    const n = aventNum(); if (n < RN_DEBUT || n > RN_FIN || stock.get(RN_VU)) return false;
    return !!aventRoiNoel();
  } catch (e) { return false; }
}
/** le jour de la cérémonie, avant la réponse du serveur : les fenêtres du démarrage (nouvelles règles…) attendent un peu qu'il ait dit qui est le roi */
function roiNoelAttendu() {
  try {
    if (typeof D === "undefined" || !D || SOURCE !== "api" || simulation() || (typeof aventApercu === "function" && aventApercu())) return false;
    const n = aventNum(); if (n < RN_DEBUT || n > RN_FIN || stock.get(RN_VU)) return false;
    if (navigator.webdriver && stock.get("versus.roiNoelTest") !== "1") return false;
    return (!!aventRoiNoel() && !!aventVu()) || (!AVENT_SRV && !AVENT_ECHEC);   // n'attendre que si la cérémonie peut vraiment s'ouvrir (liste du serveur là, ou Avent pas encore répondu)
  } catch (e) { return false; }
}
/** le podium final : la liste du serveur (la même qui a désigné le roi), sinon le calcul de l'appli ; le roi toujours en tête */
function roiNoelPodium() {
  const roi = aventRoiNoel(); let l = [];
  try { const S = aventVu(); if (S && Array.isArray(S.roi)) l = S.roi.filter(x => x && typeof x.nom === "string" && Number(x.pts) > 0).map(x => ({ nom: x.nom, pts: Math.floor(Number(x.pts)) || 0, or: Math.floor(Number(x.or)) || 0 })); } catch (e) { l = []; }
  if (!l.length) try { l = courseRoiAvent().filter(x => x.jeux && x.pts > 0).map(x => ({ nom: x.nom, pts: x.pts, or: x.or || 0 })); } catch (e) { l = []; }
  if (roi) { const k = l.findIndex(x => x.nom === roi); if (k > 0) l.unshift(l.splice(k, 1)[0]); else if (k < 0) l.unshift({ nom: roi, pts: 0, or: aventEtoiles(roi) }); }
  return l;
}
/** à l'ouverture (réponse du serveur de l'Avent, ou passage sur le Classement/Podium) : la cérémonie, une seule fois, sans jamais passer sous une autre fenêtre */
function annoncerRoiNoel() {
  try {
    if (RN_MINU || !roiNoelAVoir()) return;
    if (navigator.webdriver && stock.get("versus.roiNoelTest") !== "1") return;   // les robots de test ne l'ont que s'ils la demandent (comme le calendrier qui s'ouvre seul)
    if (!aventVu()) return;   // la liste du serveur n'est pas encore là : sa réponse rappellera (recevoirAvent)
    const occupe = (typeof ereEnCours === "function" && ereEnCours()) || document.querySelector(".revel, .tuto, .regles, .nvs, .av-ov, .av-case, .sem-ov, .mj-ov, .vn-ov, .aw-ov, .enq-ov, .af3d, .ba, .ere-voile, .gp-plein, .fa-ov, .fa-case, .rn-cer");
    if (occupe) { if (RN_ESSAIS++ < 90) RN_MINU = setTimeout(() => { RN_MINU = 0; annoncerRoiNoel(); }, 2000); return; }
    stock.set(RN_VU, "2026");   // vu une fois = vu partout
    document.querySelectorAll(".nv-bulle").forEach(x => x.remove());   // la cérémonie montre déjà les objets gagnés
    ouvrirCeremonieRoiNoel({ roi: aventRoiNoel(), podium: roiNoelPodium(), moi: moiVrai() || "" });
  } catch (e) { /* jamais bloquant */ }
}
/** les objets du roi ne s'annoncent pas une 2e fois par la bulle « ✨ Nouveau » */
function rnObjetsVus(qui) {
  try { if (!qui || typeof nvBulleVus !== "function" || typeof GAINS_ROI === "undefined") return; const o = nvBulleVus(), l = Array.isArray(o[qui]) ? o[qui] : [];
    GAINS_ROI.forEach(g => { const k = g.join("."); if (!l.includes(k)) l.push(k); }); o[qui] = l.slice(-300); stock.set("versus.nvBulle", JSON.stringify(o)); } catch (e) { }
}
const RN_MED = ["🥇", "🥈", "🥉"];
const rnPts = p => p > 0 ? p + " pt" + (p > 1 ? "s" : "") : "";
const rnPlace = i => i ? i + 1 + "e" : "1er";
/** un pilote du podium : médaille, tête, nom, points, et sa marche */
function rnMarche(x, i) {
  let t = ""; try { t = avatar(x.nom, Object.assign({}, equipDe(x.nom), { vignette: true })); } catch (e) { t = ""; }
  return '<li class="rn-m rn-m' + (i + 1) + '" style="--i:' + i + '"><span class="rn-md" aria-hidden="true">' + RN_MED[i] + '</span><span class="rn-mt" aria-hidden="true">' + t + "</span>" +
    '<b class="rn-mn">' + esc(x.nom) + "</b>" + (x.pts ? '<small class="rn-mp">' + rnPts(x.pts) + "</small>" : "") + '<span class="rn-mb" aria-hidden="true">' + (i + 1) + "</span></li>";
}
/** la scène. g = { roi, podium: [{ nom, pts, or }], moi } ; o.apercu : exemple, rien n'est noté */
function ouvrirCeremonieRoiNoel(g, o) {
  o = o || {}; rnStyle();
  document.querySelectorAll(".rn-cer").forEach(x => x.remove());
  const roi = g.roi, moi = g.moi || "", toi = !!roi && roi === moi, P = (g.podium || []).slice(), top = P.slice(0, 3), i = P.findIndex(x => x.nom === moi), R = P[0] || { nom: roi, pts: 0 };
  const calme = reduit || document.documentElement.classList.contains("anim-aucune");
  let tete = "", couronne = "";
  try { const e = Object.assign({}, equipDe(roi), { vignette: true }); tete = avatar(roi, Object.assign({}, e, { finition: e.finition === "houx" ? "aucune" : e.finition })); couronne = avatar(roi, Object.assign({}, e, { finition: "houx", pilote: "tete", accessoire: "", skin: null })); } catch (e) { }
  const et = Math.max(0, Number(R.or) || 0);
  // l'ordre à l'écran : 2e, 1er, 3e (le 1er au milieu, plus haut)
  const ordre = top.length === 3 ? [1, 0, 2] : top.length === 2 ? [1, 0] : [0];
  const pod = top.length > 1 ? '<ol class="rn-pod" aria-label="Le podium">' + ordre.map(k => rnMarche(top[k], k)).join("") + "</ol>" : "";
  let fin;
  if (toi) {
    fin = '<p class="rn-hourra">🎉 C\'est toi !</p>' + (typeof htmlGainsRoiNoel === "function" ? htmlGainsRoiNoel(roi, true) : "") +
      '<p class="rn-gain">🎁 À toi pour toujours : la couronne de houx d\'or, la livrée et la plaque « Roi de Noël 2026 ».</p>';
  } else {
    const ta = i < 0 || !(P[i].pts > 0) ? "Tu n'as pas de points aux jeux de Noël cette fois." : i < 3 ? "Toi : " + RN_MED[i] + " " + rnPlace(i) + ", sur le podium !" : "Toi : " + rnPlace(i) + " sur " + P.length + " · " + rnPts(P[i].pts);
    fin = '<p class="rn-bravo">Bravo <b>' + esc(roi) + "</b> !</p>" + '<p class="rn-toi">' + esc(ta) + "</p>" +
      '<p class="rn-gain">🎁 Le roi gagne pour toujours la couronne de houx d\'or, la livrée et la plaque « Roi de Noël 2026 ».</p>';
  }
  const equiper = toi && typeof btnEquiper === "function" ? btnEquiper("livree", "roinoel") : "";
  const ov = document.createElement("div");
  ov.className = "revel rn-cer" + (toi ? " rn-moi" : "") + (calme ? " rn-calme rn-tout" : "");
  ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Le Roi de Noël 2026 est " + roi + (toi ? " : c'est toi !" : ""));
  ov.innerHTML = '<span class="rn-neige" aria-hidden="true"></span>' +
    '<button type="button" class="rn-x" data-rn="x" aria-label="Passer la cérémonie">Passer ✕</button>' +
    '<div class="rn-c">' + (o.apercu ? '<small class="rn-ap">👁️ Aperçu admin · exemple inventé, rien n\'est noté</small>' : "") +
    '<span class="rn-k rn-e1">🎄 Les jeux de Noël 2026</span>' +
    '<p class="rn-t rn-e1">Le Roi de Noël 2026 est…</p>' +
    '<div class="rn-roi"><span class="rn-rayons" aria-hidden="true"></span>' +
      '<span class="rn-tete" aria-hidden="true"><span class="rn-av0">' + tete + '</span><span class="rn-av1">' + couronne + '</span><span class="rn-cour">👑</span></span>' +
      '<b class="rn-nom" style="--c:' + (typeof couleur === "function" ? couleur(roi) : "#F7CF55") + '">' + esc(roi) + "</b>" +
      '<small class="rn-pts">' + [rnPts(R.pts), et ? "⭐ " + et + " jeu" + (et > 1 ? "x" : "") + " gagné" + (et > 1 ? "s" : "") : ""].filter(Boolean).join(" · ") + "</small></div>" +
    pod + '<div class="rn-fin">' + fin +
    '<div class="btn-row">' + equiper + (o.apercu ? '<button class="btn ghost" type="button" data-rn="autre">' + (toi ? "Voir la version d'un autre pilote" : "Voir la version « C'est toi ! »") + "</button>" : "") +
      '<button class="btn ' + (equiper ? "ghost" : "acc") + '" type="button" data-rn="ok">' + (toi ? "Génial !" : "Bravo !") + "</button></div></div></div>";
  hoteFenetre().appendChild(ov); document.documentElement.classList.add("fige");
  const minus = [];
  const fermer = () => { minus.forEach(clearTimeout); ov.remove(); if (!document.querySelector(".regles, .revel")) document.documentElement.classList.remove("fige"); if (toi && !o.apercu) rnObjetsVus(moi); if (!o.apercu) { try { if (typeof rendreVue === "function") rendreVue(vueActive()); } catch (e) { } if (typeof verifierRevelation === "function") setTimeout(() => { try { verifierRevelation(); } catch (e) { } }, 700); } };   // les fenêtres qui attendaient (nouvelles règles…) passent ensuite
  const fete = () => { if (ov.dataset.fete || !ov.isConnected) return; ov.dataset.fete = "1"; if (toi && !calme) try { confettis("trophees"); } catch (e) { } };
  const tout = () => { if (ov.classList.contains("rn-tout")) return; ov.classList.add("rn-tout"); fete(); const b = ov.querySelector('[data-rn="ok"]'); if (b) try { b.focus({ preventScroll: true }); } catch (e) { } };
  ov.addEventListener("click", e => { if (!e.target.closest("button")) tout(); });
  ov.addEventListener("keydown", e => { if (e.key === "Escape") fermer(); });
  ov.querySelector('[data-rn="x"]').addEventListener("click", fermer);
  ov.querySelector('[data-rn="ok"]').addEventListener("click", fermer);
  const a = ov.querySelector('[data-rn="autre"]'); if (a) a.addEventListener("click", () => { fermer(); apercuCeremonieRoiNoel(!toi); });
  if (o.apercu) ov.querySelectorAll("[data-equiper]").forEach(b => { b.dataset.branche = "1"; b.addEventListener("click", ev => { ev.stopPropagation(); try { toast("👁️ Aperçu : rien n'est équipé."); } catch (er) { } }); });
  else if (typeof brancherEquiper === "function") brancherEquiper(ov, fermer);
  if (calme) { fete(); try { ov.querySelector('[data-rn="ok"]').focus({ preventScroll: true }); } catch (e) { } }
  else {
    try { ov.querySelector('[data-rn="x"]').focus({ preventScroll: true }); } catch (e) { }
    minus.push(setTimeout(() => { if (ov.isConnected && window.SONS && SONS.jingle) try { SONS.jingle("defaut", "accord"); } catch (er) { } }, 2300));   // la couronne se pose (son déjà connu de l'appli, coupé par 🔇)
    minus.push(setTimeout(() => { if (ov.isConnected) tout(); }, 5600));   // la fin du déroulé : les boutons prennent la main
  }
  return ov;
}
/** 🛠️ aperçu admin : roi et podium inventés à partir des pilotes de l'appli (un autre pilote, ou toi) ; rien n'est noté ni envoyé */
function apercuCeremonieRoiNoel(toi) {
  if (typeof apercuAutorise === "function" && !apercuAutorise()) return;
  const moi = moiVrai() || "Théo", noms = ((D && D.personnes) || []).map(p => p.nom), autres = noms.filter(n => n !== moi);
  while (autres.length < 4) autres.push("Pilote " + "ABCD"[autres.length]);
  const ord = toi ? [moi, autres[0], autres[1], autres[2]] : [autres[0], autres[1], autres[2], moi].concat(autres.slice(3, 4));
  const PTS = [38, 31, 24, 17, 9];
  ouvrirCeremonieRoiNoel({ roi: ord[0], moi, podium: ord.map((nom, k) => ({ nom, pts: PTS[k], or: [5, 3, 2, 1, 0][k] })) }, { apercu: true });
}
/* ---------- l'habillage (une feuille, posée à la première cérémonie) ---------- */
function rnStyle() {
  if (document.getElementById("rn-style")) return;
  const st = document.createElement("style"); st.id = "rn-style";
  st.textContent = `
.revel.rn-cer { backdrop-filter: none; -webkit-backdrop-filter: none; }
.rn-cer { position: fixed; inset: 0; z-index: 97; display: flex; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 16px 14px 20px; color: #F4F5F8; cursor: pointer;
  background: radial-gradient(120% 70% at 50% 28%, #1F5A43 0%, #0E2E26 46%, #071512 78%, #050C0C 100%); }
.rn-cer::before { content: ""; position: fixed; inset: 0; pointer-events: none; background: radial-gradient(60% 30% at 50% 100%, rgba(231,76,60,.22), transparent 70%), radial-gradient(40% 22% at 10% 0%, rgba(247,207,85,.14), transparent 70%), radial-gradient(40% 22% at 90% 0%, rgba(247,207,85,.14), transparent 70%); }
.rn-neige { position: fixed; left: 0; right: 0; top: -100%; height: 200%; pointer-events: none; opacity: .55;
  background-image: radial-gradient(2px 2px at 12% 8%, #fff 50%, transparent 52%), radial-gradient(2.5px 2.5px at 34% 22%, #fff 50%, transparent 52%), radial-gradient(1.6px 1.6px at 58% 12%, #fff 50%, transparent 52%), radial-gradient(2px 2px at 81% 31%, #fff 50%, transparent 52%), radial-gradient(1.6px 1.6px at 22% 41%, #fff 50%, transparent 52%), radial-gradient(2.4px 2.4px at 69% 46%, #fff 50%, transparent 52%), radial-gradient(1.8px 1.8px at 91% 9%, #fff 50%, transparent 52%), radial-gradient(1.8px 1.8px at 46% 37%, #fff 50%, transparent 52%);
  background-size: 100% 50%; animation: rnNeige 14s linear infinite; }
@keyframes rnNeige { to { transform: translateY(50%); } }
.rn-x { position: fixed; top: max(10px, env(safe-area-inset-top)); right: 10px; z-index: 2; min-height: 40px; padding: 0 14px; border-radius: 999px; border: 1px solid rgba(255,255,255,.35); background: rgba(0,0,0,.35); color: #fff; font: 700 14px/1 var(--f-body, system-ui); cursor: pointer; }
.rn-x:focus-visible, .rn-cer .btn:focus-visible { outline: 3px solid #FFE08A; outline-offset: 2px; }
.rn-c { position: relative; margin: auto; width: 100%; max-width: 420px; display: grid; justify-items: center; gap: 6px; text-align: center; padding-top: 34px; cursor: default; }
.rn-ap { font-size: 12px; padding: 3px 10px; border-radius: 999px; background: rgba(255,255,255,.12); }
.rn-k { font: 800 12px/1.2 var(--f-body, system-ui); letter-spacing: .12em; text-transform: uppercase; color: #FFE08A; }
.rn-t { margin: 0; font: italic 800 24px/1.15 var(--f-display, system-ui); text-transform: uppercase; letter-spacing: .03em; }
.rn-roi { position: relative; display: grid; justify-items: center; gap: 2px; padding: 4px 0 2px; }
.rn-rayons { position: absolute; left: 50%; top: 62px; width: 280px; height: 280px; margin: -140px 0 0 -140px; border-radius: 50%; pointer-events: none;
  background: repeating-conic-gradient(from 0deg, rgba(247,207,85,.30) 0deg 7deg, transparent 7deg 22deg); -webkit-mask: radial-gradient(circle, #000 18%, transparent 68%); mask: radial-gradient(circle, #000 18%, transparent 68%); }
.rn-tete { position: relative; display: grid; width: 120px; height: 132px; place-items: end center; }
.rn-tete > span { grid-area: 1 / 1; display: grid; place-items: center; }
.rn-tete .av { width: 112px; height: 112px; box-shadow: 0 0 0 3px #F7CF55, 0 8px 26px rgba(0,0,0,.45); }
.rn-cour { align-self: start; font-size: 46px; line-height: 1; }
.rn-nom { font: italic 800 38px/1.05 var(--f-display, system-ui); text-transform: uppercase; letter-spacing: .03em; color: #FFE08A; text-shadow: 0 2px 0 rgba(0,0,0,.35), 0 0 22px rgba(247,207,85,.45); overflow-wrap: anywhere; }
.rn-pts { font-size: 14px; font-weight: 700; color: rgba(244,245,248,.9); }
.rn-pod { list-style: none; margin: 8px 0 0; padding: 0; display: flex; align-items: flex-end; justify-content: center; gap: 8px; width: 100%; }
.rn-m { flex: 1 1 0; min-width: 0; max-width: 118px; display: grid; justify-items: center; gap: 1px; }
.rn-md { font-size: 22px; line-height: 1; }
.rn-mt .av { width: 40px; height: 40px; }
.rn-mn { max-width: 100%; font-size: 14px; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rn-mp { font-size: 12.5px; font-weight: 700; color: rgba(244,245,248,.88); font-variant-numeric: tabular-nums; }
.rn-mb { width: 100%; display: grid; place-items: center; margin-top: 4px; border-radius: 10px 10px 3px 3px; font: italic 800 22px/1 var(--f-display, system-ui); color: rgba(0,0,0,.55); transform-origin: 50% 100%; }
.rn-m1 .rn-mb { height: 62px; background: linear-gradient(#FFE08A, #D9A521); }
.rn-m2 .rn-mb { height: 44px; background: linear-gradient(#F1F3F7, #A9B0BC); }
.rn-m3 .rn-mb { height: 32px; background: linear-gradient(#F0B98A, #B9733C); }
.rn-fin { display: grid; justify-items: center; gap: 6px; width: 100%; margin-top: 6px; }
.rn-hourra { margin: 0; font: italic 800 30px/1 var(--f-display, system-ui); text-transform: uppercase; letter-spacing: .04em; color: #FFE08A; }
.rn-bravo { margin: 0; font: italic 800 24px/1.1 var(--f-display, system-ui); text-transform: uppercase; }
.rn-bravo b { color: #FFE08A; }
.rn-toi { margin: 0; padding: 5px 12px; border-radius: 999px; background: rgba(255,255,255,.12); font-size: 14.5px; font-weight: 700; }
.rn-gain { margin: 0; max-width: 34ch; font-size: 13px; line-height: 1.35; color: rgba(244,245,248,.85); }
.rn-cer .av-rf-l { margin: 2px auto; flex-wrap: nowrap; gap: 8px; width: 100%; max-width: 380px; align-items: flex-end; }
.rn-cer .av-rf-o, .rn-cer .av-rf-o.av-rf-v { order: 0; flex: 1 1 0; min-width: 0; }
.rn-cer .av-rf-o.av-rf-v { flex-grow: 1.3; }
.rn-cer .av-rf-i { max-width: 100%; }
.rn-cer .av-rf-i > svg { width: 100%; max-width: 132px; height: auto; }
.rn-cer .av-rf-o small { color: rgba(244,245,248,.92); white-space: normal; text-align: center; line-height: 1.2; }
.rn-cer .btn-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 6px; }
.rn-cer .btn { min-height: 44px; }
.rn-cer .btn.ghost { background: rgba(255,255,255,.1); color: #fff; border: 1px solid rgba(255,255,255,.45); }
/* le déroulé : seules l'opacité et les transformations bougent */
@keyframes rnVient { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes rnPop { 0% { opacity: 0; transform: scale(.4); } 70% { opacity: 1; transform: scale(1.08); } 100% { opacity: 1; transform: none; } }
@keyframes rnTombe { 0% { opacity: 0; transform: translateY(-120px) rotate(-18deg); } 70% { opacity: 1; transform: translateY(6px) rotate(4deg); } 100% { opacity: 1; transform: none; } }
@keyframes rnFond { to { opacity: 0; } }
@keyframes rnApparait { from { opacity: 0; } to { opacity: 1; } }
@keyframes rnMonte { from { transform: scaleY(0); } to { transform: none; } }
@keyframes rnTourne { to { transform: rotate(360deg); } }
.rn-cer:not(.rn-calme) .rn-e1 { animation: rnVient .5s ease-out .15s both; }
.rn-cer:not(.rn-calme) .rn-t { animation-delay: .45s; }
.rn-cer:not(.rn-calme) .rn-rayons { opacity: 0; animation: rnApparait .6s ease-out 2.2s forwards, rnTourne 24s linear 2.2s infinite; }
.rn-cer:not(.rn-calme) .rn-av0 { opacity: 0; animation: rnApparait .4s ease-out 1.3s forwards, rnFond .25s linear 2.25s forwards; }
.rn-cer:not(.rn-calme) .rn-av1 { opacity: 0; animation: rnApparait .25s linear 2.25s forwards; }
.rn-cer:not(.rn-calme) .rn-cour { animation: rnTombe .8s cubic-bezier(.3,1.3,.5,1) 1.5s both, rnFond .3s linear 2.3s forwards; }
.rn-cer:not(.rn-calme) .rn-nom { animation: rnPop .6s cubic-bezier(.3,1.6,.5,1) 2.25s both; }
.rn-cer:not(.rn-calme) .rn-pts { animation: rnVient .4s ease-out 2.6s both; }
.rn-cer:not(.rn-calme) .rn-m { animation: rnVient .45s ease-out both; animation-delay: calc(3.5s - var(--i) * .35s); }
.rn-cer:not(.rn-calme) .rn-mb { animation: rnMonte .45s ease-out both; animation-delay: calc(3.5s - var(--i) * .35s); }
.rn-cer:not(.rn-calme) .rn-fin { animation: rnVient .5s ease-out 4.4s both; }
.rn-cer:not(.rn-calme) .rn-hourra { animation: rnPop .7s cubic-bezier(.3,1.6,.5,1) 4.5s both; }
.rn-cer.rn-tout:not(.rn-calme) :is(.rn-e1, .rn-t, .rn-av1, .rn-nom, .rn-pts, .rn-m, .rn-mb, .rn-fin, .rn-hourra) { animation: none; opacity: 1; transform: none; }
.rn-cer.rn-tout:not(.rn-calme) :is(.rn-av0, .rn-cour) { animation: none; opacity: 0; }
.rn-cer.rn-tout:not(.rn-calme) .rn-rayons { opacity: 1; animation: rnTourne 24s linear infinite; }
.rn-cer.rn-calme .rn-neige { animation: none; }
.rn-cer.rn-calme :is(.rn-av0, .rn-cour) { opacity: 0; }
.rn-cer.rn-tout { cursor: default; }
@media (max-height: 700px) { .rn-tete { width: 96px; height: 106px; } .rn-tete .av { width: 88px; height: 88px; } .rn-cour { font-size: 36px; } .rn-nom { font-size: 32px; } .rn-rayons { top: 50px; width: 220px; height: 220px; margin: -110px 0 0 -110px; } .rn-m1 .rn-mb { height: 46px; } .rn-m2 .rn-mb { height: 32px; } .rn-m3 .rn-mb { height: 24px; } .rn-t { font-size: 21px; } }
@media (max-width: 370px) { .rn-nom { font-size: 32px; } .rn-mn { font-size: 13px; } }
`;
  document.head.appendChild(st);
}
