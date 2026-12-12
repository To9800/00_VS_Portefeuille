/* Versus · ⚡ LES 5 ÉVÉNEMENTS COSMIQUES de « La guerre des Failles » (Avent 2027 ; validés par Théo le 09/12/2026).
   ------------------------------------------------------------------------------------------------------------
   Les cases 4, 8, 12, 16 et 20 (FA_EVTS, cadre or et rouge) s'ouvrent comme une faille : LE JOUR MÊME (le serveur tranche, heure de Paris),
   rien à rattraper. Derrière chacune, un événement (le serveur décide de tout : app_scripts/versus/FaillesEvts.js) :
     4  🤝 Le Pacte      : choisis un allié ; si vous battez tous les deux un record des Failles le 5 : +1 chacun au Roi des Failles.
     8  👾 L'Invasion    : défi commun ; 12 records battus par le groupe le 8 → la plaque « Invasion 2027 » pour chaque pilote qui a ouvert la faille.
     12 🪞 Le Miroir     : « Le surf des failles » à l'envers (écran retourné, gauche et droite inversées), le 12 seulement ; le 1er gagne +2.
     16 🔮 La Prophétie  : parie sur le pilote qui fera le plus de dégâts au Fléau (combat du 21 au 23) ; si tu vois juste : +1 (une fois la finale jouée).
     20 👥 Ton double    : ta voiture « d'un autre monde » (livrée « Ton double 2027 », couleurs inversées et néon), pour toujours.
   · Chargé À LA DEMANDE juste après js/29-failles.js (chargerFailles, js/34-failles-entree.js) ; quelques accroches dans 29-failles.js (typeof faEvt…).
   · Aperçu admin (les joueurs : FA_JOUEURS = true depuis le 12/12/2026, seulement en décembre 2027) : tout se voit avec des données inventées, un interrupteur montre « le jour même » ou « après » ; rien n'est envoyé.
   · Objets d'écurie : déclarés dans js/3-podium.js (bloc « ⚡ Avent 2027 »), gagnés au serveur, gardés sur l'appareil (versus.faGains).
   Tests : outils-tests/tfailles-evts.js ; serveur : app_scripts/outils/tester-failles-evts.js */
"use strict";
const FA_EVT = {
  4: { id: "pacte", ico: "🤝", nom: "Le Pacte", regle: "Choisis un allié parmi les pilotes. Demain, le 5, si vous battez tous les deux votre record sur au moins un jeu des Failles, vous gagnez chacun +1 point au 👑 Roi des Failles." },
  8: { id: "invasion", ico: "👾", nom: "L'Invasion", regle: "Des intrus envahissent les Failles ! Défi commun : aujourd'hui, chaque record battu par n'importe quel pilote, sur n'importe quel jeu des Failles, repousse un intrus." },
  12: { id: "miroir", ico: "🪞", nom: "Le Miroir", regle: "Le surf des failles revient à l'envers : l'écran est retourné, ton doigt va à droite, le surfeur part à gauche. Aujourd'hui seulement." },
  16: { id: "prophetie", ico: "🔮", nom: "La Prophétie", regle: "Du 21 au 23 décembre, tout le monde affrontera le Fléau. Parie sur le pilote qui lui fera le plus de dégâts : si tu vois juste, +1 point au 👑 Roi des Failles." },
  20: { id: "double", ico: "👥", nom: "Ton double", regle: "Une faille s'ouvre sur un autre monde… et ta voiture en ressort avec son double : couleurs inversées, néon, venue d'ailleurs." }
};
const FAE_PALIER = 12, FAE_BONUS = { pacte: 1, miroir: 2, prophetie: 1 };
let FAE_SRV = null, FAE_APRES = false;   // l'état du serveur (action « faillesEvt ») ; aperçu : montrer « après » au lieu du « jour même »
/* ---------- les accroches appelées par js/29-failles.js ---------- */
function faEvtPret(n) { return !!FA_EVT[n]; }
function faEvtIco(n) { return FA_EVT[n] ? FA_EVT[n].ico : ""; }
function faEvtNom(n) { return FA_EVT[n] ? FA_EVT[n].nom : ""; }
function faEvtNoteRoi() { return " ⚡ Bonus des événements : Pacte +1, Miroir +2 au 1er, Prophétie +1."; }

/* ---------- 🪞 le jeu du Miroir : le surf des failles, dessiné retourné (le doigt, lui, n'est pas retourné : gauche et droite inversées) ---------- */
if (typeof FA_DEFS !== "undefined" && FA_DEFS.surf && !FA_DEFS.miroir) {
  const S0 = FA_DEFS.surf;
  FA_DEFS.miroir = Object.assign({}, S0, { nom: "Le surf à l'envers", ico: "🪞", monde: 12, exemple: [1890, 1120, 540],
    regle: "L'écran est retourné : ton doigt va à droite, le surfeur part à gauche. Évite tout, va le plus loin possible.",
    aide: "🪞 Tout est à l'envers ! Glisse le doigt : le surfeur part du côté opposé. Évite les astéroïdes et les pics de cristal. Un seul choc et c'est fini.",
    dessin(G, c, dt) { c.save(); c.translate(320, 0); c.scale(-1, 1); try { S0.dessin(G, c, dt); } finally { c.restore(); }
      avTexte(c, "🪞 à l'envers", 262, 392, 12, "rgba(255,255,255,.8)"); } });
  if (typeof FA_BORNES !== "undefined") FA_BORNES.miroir = FA_BORNES.surf;
}

/* ---------- l'état : serveur, ou inventé en aperçu ---------- */
function faeMoi() { try { return moiVrai() || ""; } catch (e) { return ""; } }
function faePilotes() { try { return (FAE_SRV && FAE_SRV.pilotes) || D.personnes.map(p => p.nom); } catch (e) { return []; } }
/** le jour même de l'événement n ? (aperçu : selon l'interrupteur) */
function faeJourMeme(n) { return faApercu() ? !FAE_APRES : faJour() === n; }
let FAE_AP = null;   // aperçu : les choix faits dans l'aperçu (jamais envoyés)
function faeApercuEtat() {
  const moi = faeMoi() || "Théo", autres = faePilotes().filter(x => x !== moi), a = autres[0] || "Pilote A", b = autres[1] || "Pilote B";
  FAE_AP = FAE_AP || { allie: null, pari: null };
  const apres = FAE_APRES;
  return { ouvert: true, apercu: true, pilotes: faePilotes().length ? faePilotes() : [moi, "Pilote A", "Pilote B"],
    pacte: { allie: FAE_AP.allie || (apres ? a : null), choisiPar: 1, ouvert: !apres, fini: apres, reussis: apres ? [[moi, FAE_AP.allie || a]] : undefined },
    invasion: { repousses: apres ? 14 : 7, palier: FAE_PALIER, atteint: apres, fini: apres, gagne: apres },
    miroir: { classement: [{ nom: a, score: 1890 }, { nom: moi, score: 1120 }, { nom: b, score: 540 }], mien: 1120, ouvert: !apres, bonus: FAE_BONUS.miroir },
    prophetie: { pari: FAE_AP.pari || (apres ? b : null), ouvert: !apres, resultat: apres ? { meilleurs: [b], juste: (FAE_AP.pari || b) === b } : null },
    double: { gagne: true }, gains: [] };
}
function faeEtat() { return faApercu() ? faeApercuEtat() : FAE_SRV; }
async function faeCharger() {
  if (!faEnLigne()) return; let r = null; try { r = await posterAdmin({ action: "faillesEvt", op: "etat" }, 15000); } catch (e) { r = null; }
  if (r && r.ok && r.ouvert) { FAE_SRV = r; faeGarderGains(r); faeFusionner(); faeRedessiner(); }
}
/** les objets gagnés (serveur) gardés sur l'appareil, pour l'écurie (faEvtGains, js/3-podium.js) */
function faeGarderGains(r) { try { const moi = faeMoi(); if (moi && Array.isArray(r.gains)) stock.set("versus.faGains", JSON.stringify({ nom: moi, l: r.gains.filter(k => /^(plaque\.invasion27|livree\.double27)$/.test(k)) })); } catch (e) { } }
/** le classement du Miroir rejoint celui des jeux (faHtmlClassement, faRedessiner) */
function faeFusionner() { try { if (FA_SRV && FAE_SRV && FAE_SRV.miroir) FA_SRV.classements = Object.assign({}, FA_SRV.classements, { miroir: FAE_SRV.miroir.classement || [] }); } catch (e) { } }
function faeRedessiner() { document.querySelectorAll(".fae-boite").forEach(b => { if (b.redessiner) b.redessiner(); }); }
async function faeChoisir(op, v) {
  if (faApercu()) { FAE_AP = FAE_AP || {}; FAE_AP[op === "pacte" ? "allie" : "pari"] = v; faeRedessiner(); try { toast("👁️ Aperçu : rien n'est envoyé."); } catch (e) { } return; }
  if (!faEnLigne()) { try { toast("📶 Pas de réseau : réessaie dans un instant."); } catch (e) { } return; }
  let r = null; try { r = await posterAdmin(Object.assign({ action: "faillesEvt", op }, op === "pacte" ? { allie: v } : { pilote: v }), 20000); } catch (e) { r = null; }
  if (r && r.ok) { FAE_SRV = r; faeGarderGains(r); faeRedessiner(); try { toast(r.message || "C'est noté."); } catch (e) { } }
  else try { toast((r && r.message) || "📶 Pas de réseau : réessaie dans un instant."); } catch (e) { }
}

/* ---------- le contenu de chaque événement ---------- */
const faeDate = n => n + " décembre";
function faeChips(liste, choisi, attr, off) {
  return '<div class="fae-chips" role="group">' + liste.map(nm => '<button type="button" class="fae-chip" ' + attr + '="' + esc(nm) + '" aria-pressed="' + (nm === choisi) + '"' + (off ? " disabled" : "") + ">" +
    '<i style="background:' + esc((() => { try { return couleur(nm); } catch (e) { return "#888"; } })()) + '"></i>' + esc(nm) + "</button>").join("") + "</div>";
}
const faeEtatLigne = (ico, txt, k) => '<p class="fae-etat' + (k ? " " + k : "") + '"><span aria-hidden="true">' + ico + "</span> " + txt + "</p>";
function faeHtmlPacte(E, jour) {
  const P = E.pacte || {}, moi = faeMoi() || "Théo", autres = (E.pilotes || []).filter(x => x !== moi);
  let h = "";
  if (P.fini) {
    const miens = (P.reussis || []).filter(p => p.includes(moi)).map(p => p[0] === moi ? p[1] : p[0]);
    h += miens.length ? faeEtatLigne("✅", "Pacte réussi avec <b>" + miens.map(esc).join(" et ") + "</b> : +" + miens.length + " au 👑 Roi des Failles.", "ok")
      : faeEtatLigne("💨", P.allie ? "Pacte avec <b>" + esc(P.allie) + "</b> : raté, vous n'avez pas battu tous les deux un record le 5." : "Pas de pacte cette fois.");
  } else if (jour) {
    h += faeChips(autres, P.allie, "data-fae-allie", false);
    h += P.allie ? faeEtatLigne("🤝", "Ton allié : <b>" + esc(P.allie) + "</b>. Tu peux changer jusqu'à ce soir 23 h 59.", "ok") : faeEtatLigne("👆", "Touche le nom de ton allié.");
  } else {
    h += P.allie ? faeEtatLigne("🔒", "Pacte scellé avec <b>" + esc(P.allie) + "</b>. Aujourd'hui, battez tous les deux votre record sur un jeu des Failles !", "ok") : faeEtatLigne("🔒", "Le choix s'est fermé le 4 à 23 h 59 : pas de pacte cette fois.");
  }
  if (P.choisiPar) h += '<p class="fae-mut">🤝 ' + P.choisiPar + " pilote" + (P.choisiPar > 1 ? "s t'ont" : " t'a") + " choisi comme allié" + (P.choisiPar > 1 ? "s" : "") + " : chaque pacte réussi rapporte +1.</p>";
  return h;
}
function faeHtmlInvasion(E) {
  const I = E.invasion || { repousses: 0, palier: FAE_PALIER }, n = Math.min(I.repousses || 0, I.palier), pct = Math.round(n / I.palier * 100);
  let intrus = ""; for (let i = 0; i < I.palier; i++) intrus += '<span class="fae-intrus' + (i < n ? " parti" : "") + '" aria-hidden="true">👾</span>';
  const pl = (() => { try { return typeof plaqueEmail === "function" ? plaqueEmail("invasion27", { deux: true, max: 8 }) : ""; } catch (e) { return ""; } })();
  return '<div class="fae-inv">' + intrus + '</div><div class="fa-prog"><b>👾 ' + (I.repousses || 0) + " / " + I.palier + ' repoussés</b><span class="fa-jauge"><i style="width:' + pct + '%"></i></span></div>' +
    (I.atteint ? faeEtatLigne("🎉", "Invasion repoussée ! " + (I.gagne ? "La plaque <b>« Invasion 2027 »</b> est dans ton écurie, pour toujours." : "La plaque va à chaque pilote qui a ouvert cette faille le 8."), "ok")
      : faeEtatLigne(I.fini ? "💨" : "🎯", I.fini ? "Les intrus ont tenu : le défi n'est pas réussi." : "Objectif : " + I.palier + " intrus repoussés aujourd'hui, tous ensemble. Va battre un record !")) +
    '<div class="fae-gain"><span class="fae-gain-t">🎁 La récompense, pour chacun</span><span class="' + (I.gagne ? "" : "fa-flou") + '">' + (pl || '<span class="plaque">👾 Invasion 2027</span>') + "</span></div>";   // 🎁 floue tant qu'elle n'est pas gagnée (Théo, 09/12/2026)
}
function faeHtmlProphetie(E, jour) {
  const P = E.prophetie || {}, liste = E.pilotes || [];
  let h = "";
  if (jour) { h += faeChips(liste, P.pari, "data-fae-pari", false); h += P.pari ? faeEtatLigne("🔮", "Ta prophétie : <b>" + esc(P.pari) + "</b>. Tu peux changer jusqu'à ce soir 23 h 59.", "ok") : faeEtatLigne("👆", "Touche le pilote qui fera le plus de dégâts au Fléau."); }
  else h += P.pari ? faeEtatLigne("🔒", "Ta prophétie : <b>" + esc(P.pari) + "</b>.", "ok") : faeEtatLigne("🔒", "Les paris se sont fermés le 16 à 23 h 59 : pas de prophétie cette fois.");
  if (P.resultat) h += P.resultat.juste ? faeEtatLigne("✅", "Vu juste ! " + P.resultat.meilleurs.map(esc).join(" et ") + " a fait le plus de dégâts : +1 au 👑 Roi des Failles.", "ok") : faeEtatLigne("💨", P.resultat.meilleurs.map(esc).join(" et ") + " a fait le plus de dégâts. Pas cette fois !");
  else if (!jour) h += '<p class="fae-mut">⏳ Résultat le 24, après le combat contre le Fléau.</p>';
  return h;
}
function faeHtmlDouble(E) {
  const moi = faeMoi() || ((E.pilotes || [])[0]) || "Théo", D2 = E.double || {};
  let v1 = "", v2 = "";
  try { const e = equipDe(moi); v1 = svgVoiture({ nom: moi, e }); v2 = svgVoiture({ nom: moi, e: Object.assign({}, e, { livree: "double27" }) }); } catch (er) { }
  return '<div class="fae-voit"><figure><div class="fae-v">' + v1 + '</div><figcaption>Ta voiture</figcaption></figure><figure class="dbl"><div class="fae-v' + (D2.gagne ? "" : " fa-flou") + '">' + v2 + "</div><figcaption>👥 Son double</figcaption></figure></div>" +
    (D2.gagne ? faeEtatLigne("🎁", "La livrée <b>« Ton double 2027 »</b> est à toi pour toujours : Écurie › Livrée.", "ok") : faeEtatLigne("🔒", "Elle se gagne en ouvrant cette faille le 20 décembre, le jour même."));
}

/* ---------- la fenêtre d'un événement ---------- */
function faEvtOuvrir(n, apres) {
  const ev = FA_EVT[n]; if (!ev) return; faStyle(); faeStyle();
  document.querySelectorAll(".fa-case").forEach(x => { try { if (x.jeu) x.jeu.stop(); } catch (e) { } x.remove(); });
  const o = document.createElement("div"); o.className = "fa-case fae-case"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", ev.nom);
  const b = document.createElement("div"); b.className = "fa-boite fae-boite"; b.style.setProperty("--c", "#FFC94A"); o.appendChild(b); document.body.appendChild(o);
  const cal = document.querySelector(".fa-ov"); if (cal) cal.style.visibility = "hidden";
  { const t = document.getElementById("toast"); if (t) t.hidden = true; }
  let jeu = null;
  const fermer = () => { try { if (jeu) jeu.stop(); } catch (e) { } o.remove(); if (cal) cal.style.visibility = ""; if (apres) apres(); };
  const dessiner = () => {
    const E = faeEtat(), jour = faeJourMeme(n);
    try { if (jeu) jeu.stop(); } catch (e) { } jeu = null; o.jeu = null;
    let corps = "";
    if (!E) corps = '<p class="fae-mut">⏳ Le serveur répond…</p>';
    else if (ev.id === "pacte") corps = faeHtmlPacte(E, jour);
    else if (ev.id === "invasion") corps = faeHtmlInvasion(E);
    else if (ev.id === "prophetie") corps = faeHtmlProphetie(E, jour);
    else if (ev.id === "double") corps = faeHtmlDouble(E);
    else if (ev.id === "miroir") corps = (jour ? '<div class="fa-zone"></div>' : faeEtatLigne("🔒", "Le Miroir s'est refermé le 12 à 23 h 59.")) +
      '<h4 class="fa-h4">🏆 Classement du Miroir</h4><p class="fae-mut">À part : seul le 1er gagne +' + FAE_BONUS.miroir + ' au 👑 Roi des Failles.</p><div class="fa-clas fae-clas" data-jeu="miroir"></div>';
    b.innerHTML = '<button class="fa-x" type="button" aria-label="Fermer">✕</button>' +
      '<div class="fa-kick fae-kick">⚡ Événement cosmique · ' + faeDate(n) + '</div><h3 class="fa-h">' + ev.ico + " " + esc(ev.nom) + '</h3><p class="fa-r1">' + esc(ev.regle) + "</p>" +
      (faApercu() ? '<div class="fae-ap" role="group" aria-label="Aperçu"><span>👁️ Aperçu :</span><button type="button" data-fae-ap="0" aria-pressed="' + !FAE_APRES + '">le jour même</button><button type="button" data-fae-ap="1" aria-pressed="' + FAE_APRES + '">après</button></div>' : "") +
      '<div class="fae-corps">' + corps + "</div>" +
      (faApercu() ? '<p class="fae-mut fae-pied">👁️ Aperçu admin : données inventées, rien n\'est envoyé.</p>' : "") +
      '<button class="btn ghost fa-retour" type="button">← Les failles</button>';
    b.querySelector(".fa-x").addEventListener("click", fermer); b.querySelector(".fa-retour").addEventListener("click", fermer);
    b.querySelectorAll("[data-fae-ap]").forEach(x => x.addEventListener("click", () => { FAE_APRES = x.dataset.faeAp === "1"; dessiner(); }));
    b.querySelectorAll("[data-fae-allie]").forEach(x => x.addEventListener("click", () => faeChoisir("pacte", x.dataset.faeAllie)));
    b.querySelectorAll("[data-fae-pari]").forEach(x => x.addEventListener("click", () => faeChoisir("prophetie", x.dataset.faePari)));
    const clas = b.querySelector(".fae-clas");
    const majClas = () => { const z = b.querySelector(".fae-clas"); if (!z) return; const E2 = faeEtat(), l = (!faApercu() && FA_SRV && FA_SRV.classements && FA_SRV.classements.miroir) || (E2 && E2.miroir && E2.miroir.classement) || [];   // le classement du dernier record envoyé d'abord
      let moi = faeMoi(); z.innerHTML = l.length ? '<ol class="fa-liste">' + l.map((x, i) => '<li class="' + (x.nom === moi ? "moi" : "") + '"><span class="r">' + (["🥇", "🥈", "🥉"][i] || i + 1 + "e") + '</span><span class="nm">' + esc(x.nom) + (i === 0 ? ' <small class="fae-bonus">+' + FAE_BONUS.miroir + " 👑</small>" : "") + "</span><b>" + esc(faFmt("miroir", x.score)) + "</b></li>").join("") + "</ol>"
        : '<p class="fa-vide">Personne n\'a encore de score : le premier record sera en tête.</p>'; };
    if (clas) majClas();
    const zone = b.querySelector(".fa-zone");
    if (zone && FA_DEFS.miroir) { jeu = jeuFailles(zone, "miroir", { apercu: faApercu(), apres: () => { if (!faApercu()) setTimeout(faeCharger, 2500); majClas(); } }); o.jeu = jeu; }
  };
  b.redessiner = dessiner; dessiner();
  o.addEventListener("click", e => { if (e.target === o) { const G = jeu && jeu.etat(); if (!G || !G.enJeu) fermer(); } });
  if (!faApercu()) { faeCharger(); if (n === faJour()) setTimeout(faeCharger, 2500); }   // la faille du jour vient d'être notée (faNoterCase) : on relit après
}

function faeStyle() {
  if (document.getElementById("fae-style")) return; const s = document.createElement("style"); s.id = "fae-style";
  s.textContent = `
.fae-boite { box-shadow: inset 0 0 0 1.5px var(--fa-rule), 0 0 0 3px #FFC94A, 0 0 0 6px #D7263D; }
.fae-kick { color: #D7263D; }
:root[data-theme="dark"] .fae-kick { color: #FFC94A; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .fae-kick { color: #FFC94A; } }
.fae-ap { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0 0 12px; font: 800 13px/1.2 var(--f-text); color: var(--fa-mut); }
.fae-ap button, .fae-chip { min-height: 40px; padding: 8px 14px; border: 0; border-radius: 999px; background: var(--fa-bg); color: var(--fa-ink); font: 800 14.5px/1.1 var(--f-text); box-shadow: inset 0 0 0 1.5px var(--fa-rule); cursor: pointer; }
.fae-ap button[aria-pressed="true"], .fae-chip[aria-pressed="true"] { background: #FFC94A; color: #1B1035; box-shadow: 0 0 0 2px #D7263D; }
.fae-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 4px 0 10px; }
.fae-chip { display: inline-flex; align-items: center; gap: 8px; }
.fae-chip i { width: 12px; height: 12px; border-radius: 50%; flex: none; box-shadow: 0 0 0 1.5px rgba(255,255,255,.6); }
.fae-chip:disabled { opacity: .6; cursor: default; }
.fae-etat { margin: 8px 0; padding: 10px 12px; border-radius: 14px; background: var(--fa-bg); box-shadow: inset 0 0 0 1.5px var(--fa-rule); font: 700 15px/1.4 var(--f-text); }
.fae-etat.ok { box-shadow: inset 0 0 0 2px #2FB36A; }
.fae-mut { margin: 6px 0; color: var(--fa-mut); font: 700 13.5px/1.4 var(--f-text); }
.fae-pied { margin-top: 12px; }
.fae-inv { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; margin: 6px 0 2px; font-size: 26px; text-align: center; }
.fae-intrus { transition: opacity .4s, transform .4s; }
.fae-intrus.parti { opacity: .18; transform: scale(.7) rotate(-20deg); filter: grayscale(1); }
.fae-gain { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; margin-top: 10px; }
.fae-gain-t { font: 800 13px/1.2 var(--f-text); color: var(--fa-mut); }
.fae-voit { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 6px 0; }
.fae-voit figure { margin: 0; padding: 6px; border-radius: 14px; background: var(--fa-bg); box-shadow: inset 0 0 0 1.5px var(--fa-rule); text-align: center; }
.fae-voit figure.dbl { box-shadow: inset 0 0 0 2px #FF3DCB, 0 0 14px rgba(255,61,203,.35); }
.fae-v svg { display: block; width: 100%; height: auto; }
.fae-voit figcaption { font: 800 13px/1.2 var(--f-text); color: var(--fa-mut); margin-top: 2px; }
.fae-bonus { font: 900 11px/1 var(--f-text); color: #B07A00; }
:root[data-theme="dark"] .fae-bonus { color: #FFC94A; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .fae-bonus { color: #FFC94A; } }
@media (prefers-reduced-motion: reduce) { .fae-intrus { transition: none; } }`;
  document.head.appendChild(s);
}
