/* ============================================================
   Versus · 🗄️ MA VITRINE (v22.07, Théo 04/12/2026 : mélange des maquettes A et B)
   Un onglet du Podium, à côté de l'Écurie : l'Écurie sert à HABILLER la voiture, la vitrine à MONTRER.
   Deux sous-onglets :
   · 👀 Ma vitrine (refaite v25.03) : « Ce que voient les autres » (ma ligne en Bourse, aux jeux, et ma fiche), puis « Ce que j'affiche » : plaque et 3 badges par famille,
     🏁 Bourse et 🎮 Jeux côte à côte, et la pièce maîtresse.
   · 🗄️ Collection : tout ce que j'ai gagné, 🏁 Bourse / 🎮 Jeux ; toucher un objet = d'où il vient, « Équiper », « Pièce maîtresse » ; 📸 les cartes postales en bas (v25.03).
   Étape 4 (Théo, 04/12) : la plaque et les badges quittent l'Écurie (ils sont ici).
   ✨ La bulle « Nouveau » : un objet tout juste gagné s'annonce une fois, partout dans l'appli, jusqu'à ce qu'on la ferme (« Équiper » l'essaie).
   Chaque choix de la vitrine s'enregistre tout de suite (garderEcurie : même envoi que l'Écurie ; serveur V135 : champs maitre et medaillon).
   🔒 UN SEUL DRAPEAU : VIT_ADMIN_SEUL. Tant qu'il vaut true, seul l'admin (hors « vue joueur ») a la vitrine, la bulle et l'Écurie sans plaque ni badges ;
   les joueurs gardent exactement l'appli d'avant.
   ============================================================ */
const VIT_ADMIN_SEUL = false;   // v22.09 (Théo, 04/12) : ouverte à tous, sans rien de 2027
function vitrineActive() { try { return ecurieOuverte() && typeof jxActif === "function" && jxActif() && (!VIT_ADMIN_SEUL || (roleAdminServeur() && !vueJoueur())); } catch (e) { return false; } }   // 3e bouton du haut : 🏁 Bourse · 🎮 Jeux · 🗄️ Vitrine (Théo, 04/12)
const VIT = { sous: "montrer", q: "", choix: false, fam: "tout", nouv: null, ouv: "" };
/** v24.35-36 (Théo, 24/12/2026 : « par défaut mettre tout à chaque fois », Collection comprise) : badges, plaque et Collection repartent sur « Tout » (avant : filtre de la Collection gardé sur l'appareil) */
function vitTout() { VIT.ouv = ""; VIT.fam = "tout"; }
const VIT_CAT = { casque: "casque", finition: "finition", fond: "fond d'avatar", livree: "livrée", trainee: "traînée", klaxon: "klaxon", plaque: "plaque", circuit: "filtre de course" };
function vitNomObjet(slot, id) { const n = ITEMS[slot] && ITEMS[slot][id]; return (VIT_CAT[slot] || slot) + " « " + (n || id) + " »"; }
function cheminVitrine() { return "Podium › 🗄️ Vitrine"; }
/** les objets gagnés que l'écurie montre (rien de caché, rien de retiré) */
function vitCollection(qui) {
  const vis = {};
  return gagnesDe(qui).filter(k => { const [s, id] = k.split("."); if (!SLOTS.some(z => z[0] === s)) return false; vis[s] = vis[s] || idsSlot(s); return vis[s].includes(id); });
}
function vitAGagner(qui) { const own = debloques(qui); let n = 0; SLOTS.forEach(([s]) => idsSlot(s).forEach(id => { if (!own.has(s + "." + id) && !estDepart(s, id) && !objetRetire(s, id)) n++; })); return n; }
/** le médaillon (le petit rond) d'une plaque : seules les plaques Épique (N3) et Légende (N4) en ont un */
function medaillonDe(id, tous) {   // 🏷️ tous = true : toute plaque émaillée (depuis le 15/12, chaque plaque a son logo dans les classements)
  try { if (!id || id === "aucune") return ""; const k = idPlaqueEmail(id), d = k && PE_DEF[k]; if (!d || (d.n < 3 && !tous)) return "";
    return (peHtml(k).match(/<svg[\s\S]*?<\/svg>/) || [""])[0]; } catch (e) { return ""; }
}
/** enregistre tout de suite un choix de la vitrine (avec la tenue enregistrée, jamais un essai de l'Écurie pas gardé) */
function garderVitrine(patch, msg) {
  const qui = quiEcurie(); if (!qui) return;
  const e = equipDe(qui); ["plaque", "plaquej"].forEach(f => { if (f in patch) { delete e[f + "Auto"]; if (!((f + "Masquee") in patch)) delete e[f + "Masquee"]; } });   // 🏁🎮 v23.76 : une plaque touchée = un vrai choix
  ECU = { nom: qui, e: Object.assign(e, patch) };
  garderEcurie(msg || "Vitrine enregistrée 🗄️");
}
/** ouvre la vitrine (depuis la bulle, l'Écurie, le Butin, la fiche) */
function ouvrirVitrine(sous, q) {
  try { document.querySelectorAll(".nv-bulle").forEach(x => x.remove()); } catch (e) { }
  jxChoisir("vitrine");
  vitTout(); VIT.sous = sous || "montrer"; VIT.q = q || ""; VIT.choix = false; VIT.nouv = null;
  ECU_NOUV = null; garder();
  if (vueActive() !== "trophees") allerA("trophees"); else rendreTrophees();
  try { window.scrollTo(0, 0); } catch (e) { }
}

/* ---------- l'onglet ---------- */
function htmlVitrinePerso() {
  { const z = document.querySelector(".mvit"); if (!z) vitTout(); }   // v24.35 : on arrive (la Vitrine n'était pas là) → « Tout » (aussi en changeant d'onglet : montrerVue, js/7-bilan.js) ; un simple réaffichage garde l'onglet choisi
  const qui = quiEcurie();
  if (!qui || !D.personnes.some(p => p.nom === qui)) return '<div class="vide">Choisis ton nom dans les réglages pour monter ta vitrine.</div>';
  const e = equipDe(qui), col = vitCollection(qui);
  if (!VIT.nouv) { VIT.nouv = nouveauxEcurie(qui); VIT.nouvOrdre = VIT.nouv.slice(); }
  const sous = '<div class="ecu-fil vit-sous" role="group" aria-label="Ma vitrine">' + [["montrer", "👀 Ma vitrine"], ["collection", "🗄️ Collection"]].map(([k, l]) =>
    '<button type="button" data-vit-sous="' + k + '" aria-pressed="' + (VIT.sous === k) + '">' + l + (k === "collection" && VIT.nouv.length ? ' <i class="vit-nb">✨' + VIT.nouv.length + "</i>" : "") + "</button>").join("") + "</div>";
  return '<div class="mvit">' + sous + (VIT.sous === "collection" ? htmlVitCollection(qui, e, col) : htmlVitMontrer(qui, e, col)) + "</div>";
}
/* v25.03 (Théo, 02/01/2027 : « on ne sait pas ce qui est affiché sur le profil… bourse et jeux à côté… la visualisation de ce qu'il y a sur notre profil », maquette validée) :
   👀 Ce que voient les autres (les vraies lignes et le haut de la fiche), puis ✏️ Ce que j'affiche : deux colonnes 🏁 Bourse | 🎮 Jeux ; « Changer » déplie les choix dessous
   (VIT.ouv : plaque, plaquej, badges, badgesj), avec l'aperçu de la ligne en tête. Plus d'interrupteur du logo (« 🚫 Ne rien afficher » suffit) ; cartes postales dans 🗄️ Collection. */
function vitLigne(qui, e, jeux) {   // exactement les fonctions des classements : ce qu'on voit ici est ce que voient les autres
  return '<div class="vit-ligne">' + avatar(qui, Object.assign({}, e, { vignette: true })) + '<b class="vit-ln">' + nomLivree(qui, e) + "</b>" +
    (jeux ? pastillePlaqueJeux(qui) + badgesJeuxLigne(qui, e) : pastillePlaque(qui) + '<span class="vit-lb">' + badgesLigne(qui, e) + "</span>") + "</div>";
}
function vitPlaqueMise(e, champ) { const x = e[champ + "Masquee"] ? "" : e[champ]; return x && x !== "aucune" && ITEMS.plaque[x] ? x : ""; }
function vitPlaques(own, champ) { return idsSlot("plaque").filter(id => own.has("plaque." + id) && id !== "aucune" && plaqueEstJeux(id) === (champ === "plaquej")); }
function htmlVitMontrer(qui, e, col) {
  const own = debloques(qui), FAM = { plaque: "🏁 Bourse", plaquej: "🎮 Jeux", badges: "🏁 Bourse", badgesj: "🎮 Jeux" };
  const pl = { plaque: vitPlaqueMise(e, "plaque"), plaquej: vitPlaqueMise(e, "plaquej") }, bd = { badges: badgesAffiches(qui, e, "bourse"), badgesj: badgesAffiches(qui, e, "jeux") };
  const maitre = e.maitre ? e.maitre.split(".") : null, vg = (s, id) => vignetteItem(s, id, qui, e);
  // 👀 ce que voient les autres
  const fiche = '<div class="vit-fi">' + avatar(qui, Object.assign({}, e, { vignette: true })) + '<div class="vit-ft"><b class="vit-ln">' + nomLivree(qui, e) + "</b>" +
    [pl.plaque, pl.plaquej].filter(Boolean).map(id => '<span class="vit-fp">' + vg("plaque", id) + "</span>").join("") + (bd.badges.length + bd.badgesj.length ? '<span class="vit-fb">' + bd.badges.concat(bd.badgesj).map(b => b.html).join("") + "</span>" : "") + "</div>" +
    (maitre ? '<span class="vit-fm" title="Pièce maîtresse"><span class="vit-fmv">' + vg(maitre[0], maitre[1]) + "</span></span>" : "") + "</div>";
  const vu = '<div class="vit-vu"><small>🏁 Bourse</small>' + vitLigne(qui, e, false) + "<small>🎮 Jeux</small>" + vitLigne(qui, e, true) + "<small>👆 Ta fiche</small>" + fiche + "</div>";
  // ✏️ ce que j'affiche : une case par famille
  const cell = (ch, corps) => { const on = VIT.ouv === ch;
    return '<button type="button" class="vit-c' + (on ? " on" : "") + '" data-vit-ouv="' + ch + '" aria-expanded="' + on + '" aria-label="' + esc((/^plaque/.test(ch) ? "Plaque " : "Badges ") + FAM[ch].slice(-6).trim()) + '">' + corps + '<i class="vit-cm" aria-hidden="true">' + (on ? "▴" : "▾") + "</i></button>"; };
  const rien = x => '<span class="vit-cr">' + x + "</span>";
  const cPl = ch => { const n = vitPlaques(own, ch).length; return cell(ch, pl[ch] ? '<span class="vit-cv">' + vg("plaque", pl[ch]) + "</span>" : rien(n ? "🚫 Rien" : "Aucune")); };
  const cBd = ch => { const n = badgesChoix(qui, ch === "badgesj" ? "jeux" : "bourse").length, v = bd[ch];
    return cell(ch, v.length ? '<span class="vit-cb">' + v.map(b => '<span class="ico" aria-hidden="true">' + b.ico + "</span>").join("") + "</span>" : rien(n ? "🚫 Rien" : "Aucun")); };
  // le panneau des choix, sous la rangée
  const panneau = (ch, corps) => '<div class="vit-pan' + (/j$/.test(ch) ? " dr" : "") + '" id="vit-pan" role="group" aria-label="' + esc((/^plaque/.test(ch) ? "Choisir ma plaque " : "Choisir mes badges ") + FAM[ch].slice(-6).trim()) + '">' + vitLigne(qui, e, /j$/.test(ch)) + corps + "</div>";
  const mode = (on, attr, txt) => '<button type="button" class="vit-mo' + (on ? " on" : "") + '" ' + attr + ' aria-pressed="' + on + '">' + txt + "</button>";
  const panPl = ch => { const l = vitPlaques(own, ch), j = ch === "plaquej", m = !!e[ch + "Masquee"], auto = !m && (!!e[ch + "Auto"] || !pl[ch]);
    if (!l.length) return '<p class="vit-aide">' + (j ? "🎮 Elles se gagnent au calendrier, aux trésors et aux grands jeux." : "🏁 Elles se gagnent avec les succès et les titres de la saison.") + "</p>";
    return '<div class="vit-modes">' + mode(auto, 'data-vit-plauto="' + ch + '"', "✨ L'appli choisit") + mode(m, 'data-vit-masquer="' + ch + '"', "🚫 Ne rien afficher") + "</div>" +
      '<div class="vit-pls">' + l.map(id => { const on = pl[ch] === id; return '<button type="button" class="vit-pl' + (on ? " on" : "") + '" data-vit-plaque="' + esc(id) + '" data-vit-champ="' + ch + '" aria-pressed="' + on + '" aria-label="' + esc((j ? "Plaque Jeux " : "Plaque Bourse ") + ITEMS.plaque[id] + (on && auto ? ", mise automatiquement" : "")) + '">' + vg("plaque", id) + "</button>"; }).join("") + "</div>"; };
  const panBd = ch => { const f = ch === "badgesj" ? "jeux" : "bourse", tous = badgesChoix(qui, f), vus = bd[ch].map(b => b.id), c = choixBadgesDe(qui, e, f), auto = !Array.isArray(c), aucun = !auto && !c.length;
    if (!tous.length) return '<p class="vit-aide">' + (f === "jeux" ? "🎮 Ils se gagnent aux jeux : calendrier et grands jeux." : "🏁 Ils se gagnent avec les succès de la saison.") + "</p>";
    return '<div class="vit-modes">' + mode(auto, 'data-vit-bdg-mode="auto" data-vit-bchamp="' + ch + '"', "✨ L'appli choisit") + mode(aucun, 'data-vit-bdg-mode="aucun" data-vit-bchamp="' + ch + '"', "🚫 Ne rien afficher") + "</div>" +
      '<div class="vit-bdgs">' + tous.map(b => { const on = vus.includes(b.id); return '<button type="button" class="vit-bdg' + (on ? " on" : "") + '" data-vit-bdg="' + esc(b.id) + '" data-vit-bchamp="' + ch + '" aria-pressed="' + on + '"><span class="ico" aria-hidden="true">' + b.ico + "</span>" + esc(b.nom) + "</button>"; }).join("") + "</div>" + (tous.length > 1 ? '<p class="vit-aide">3 badges au plus.</p>' : ""); };
  const rangee = (titre, a, b, c, pan) => '<span class="vit-k">' + titre + "</span>" + c(a) + c(b) + (VIT.ouv === a || VIT.ouv === b ? panneau(VIT.ouv, pan(VIT.ouv)) : "");
  const acc = raccAccOk() && typeof htmlChoixAccessoire === "function" && htmlChoixAccessoire(qui, e), on = VIT.ouv === "acc";
  const cA = typeof accessoireChoisi === "function" ? accessoireChoisi(e.accessoire, qui) : "", mA = accessoireDuMois(), kA = cA || (e.finition === "houx" ? "houx" : mA), nA = kA === "aucun" || !kA ? "Aucun" : ACC_NOMS[kA] || "Du mois";
  const chap = acc ? '<span class="vit-k">Chapeau</span><button type="button" class="vit-c large' + (on ? " on" : "") + '" data-vit-ouv="acc" aria-expanded="' + on + '"><span class="vit-mt">' + esc(nA) + '</span><i class="vit-cm" aria-hidden="true">' + (on ? "▴" : "▾") + "</i></button>" +
    (on ? '<div class="vit-pan vit-chap" id="vit-pan" role="group" aria-label="Choisir mon chapeau">' + acc.replace(/data-acc-choix=/g, "data-vit-chapeau=") + "</div>" : "") : "";
  const mz = '<span class="vit-k">Pièce maîtresse</span><button type="button" class="vit-c large" data-vit-maitre-choisir' + (col.length ? "" : " disabled") + ">" + (maitre ? '<span class="vit-mz">' + vg(maitre[0], maitre[1]) + "</span>" : "") + '<span class="vit-mt">' +
    (maitre ? esc(ITEMS[maitre[0]][maitre[1]]) : col.length ? "Choisir mon plus bel objet" : "Gagne d'abord un objet") + "</span>" + (col.length ? '<i class="vit-cm" aria-hidden="true">›</i>' : "") + "</button>";
  return '<h3 class="s-h3">👀 Ce que voient les autres</h3>' + vu + '<h3 class="s-h3">✏️ Ce que j\'affiche</h3>' +
    '<div class="vit-t"><span class="vit-th"></span><span class="vit-th">🏁 Bourse</span><span class="vit-th">🎮 Jeux</span>' + rangee("Plaque", "plaque", "plaquej", cPl, panPl) + rangee("Badges", "badges", "badgesj", cBd, panBd) + chap + mz + "</div>" +
    '<div class="vit-pts"><button class="btn ghost vit-pt" type="button" data-vit-portrait>👤 Portrait</button><button class="btn ghost vit-pt" type="button" data-vit-ecurie>🏎️ Écurie</button></div>';
}
function htmlVitCollection(qui, e, col) {
  const f = VIT.fam, l = col.filter(k => { const [s, id] = k.split("."); return f === "tout" || familleItem(s, id) === f; });
  const nv = new Set(VIT.nouv || []);
  const ord = new Set(VIT.nouvOrdre || []); l.sort((a, b) => (ord.has(b) ? 1 : 0) - (ord.has(a) ? 1 : 0));   // ✨ les nouveaux d'abord (l'ordre ne bouge pas quand on en touche un)
  const fil = '<div class="ecu-fil" role="group" aria-label="Montrer les objets gagnés">' + ECU_FAMILLES.map(([k, lb]) => '<button type="button" data-vit-fam="' + k + '" aria-pressed="' + (f === k) + '">' + lb + "</button>").join("") + "</div>";
  const choix = VIT.choix ? '<div class="vit-choix" role="status">⭐ Touche l\'objet à mettre en pièce maîtresse <span class="vit-mb">' + (e.maitre ? '<button class="btn ghost" type="button" data-vit-maitre-retirer>🚫 Aucune</button>' : "") + '<button class="btn ghost" type="button" data-vit-choix-non>Annuler</button></span></div>' : "";
  const grille = l.length ? '<div class="vit-grille">' + l.map(k => { const [s, id] = k.split("."), on = VIT.q === k;
      return '<button type="button" class="vit-it' + (on ? " on" : "") + (e.maitre === k ? " maitre" : "") + '" data-vit-q="' + esc(k) + '" aria-expanded="' + on + '" aria-label="' + esc(vitNomObjet(s, id) + (nv.has(k) ? ", nouveau" : "") + (e.maitre === k ? ", ta pièce maîtresse" : "")) + '">' + vignetteItem(s, id, qui, e) +
        (nv.has(k) ? '<i class="vit-nv" aria-hidden="true">✨</i>' : "") + (e.maitre === k ? '<i class="vit-st" aria-hidden="true">⭐</i>' : "") + (f === "tout" && familleItem(s, id) === "jeux" ? '<i class="it-fam" aria-hidden="true">🎮</i>' : "") + "</button>"; }).join("") + "</div>"
    : '<p class="ecu-fil-vide">' + (f === "jeux" ? "Pas encore d'objet gagné aux jeux : ils arrivent avec les jeux du calendrier et les grands jeux de 2027." : f === "bourse" ? "Pas encore d'objet gagné à la Bourse : ils arrivent avec les succès de 2027." : "Pas encore d'objet gagné : les premiers arrivent avec les jeux de Noël.") + "</p>";
  let det = "";
  if (VIT.q && col.includes(VIT.q) && !VIT.choix) { const [s, id] = VIT.q.split("."); let o = { t: "", p: "" }; try { o = texteOrigineItem(qui, s, id) || o; } catch (er) { }
    const ch = s === "plaque" ? champPlaque(id) : s, porte = e[ch] === id && !e[ch + "Masquee"], maitre = e.maitre === VIT.q;   // 🏁🎮 v23.76
    det = '<div class="vit-det" id="vit-det"><span class="vit-mv" aria-hidden="true">' + vignetteItem(s, id, qui, e) + '</span><span class="vit-mt"><b>' + esc(ITEMS[s][id]) + "</b><small>" + esc(VIT_CAT[s] + " · " + o.t) + "</small>" + (o.p ? "<small>" + esc(o.p) + "</small>" : "") + "</span>" +
      '<div class="vit-det-b">' + (porte ? '<span class="vit-porte">✓ ' + (s === "plaque" ? (ch === "plaquej" ? "Ta plaque Jeux" : "Ta plaque Bourse") : "Porté") + "</span>" : '<button class="btn acc" type="button" data-vit-equiper="' + esc(VIT.q) + '">' + (s === "plaque" ? "🏷️ Mettre" : "🏎️ Équiper") + "</button>") +
      (maitre ? '<span class="vit-porte">⭐ Ta pièce maîtresse</span>' : '<button class="btn ghost" type="button" data-vit-maitre="' + esc(VIT.q) + '">⭐ Pièce maîtresse</button>') + "</div></div>";
  }
  const reste = vitAGagner(qui);
  return choix + fil + det + grille + (reste ? '<p class="info vit-note">🔒 Encore ' + reste + " objet" + (reste > 1 ? "s" : "") + " à gagner : aux jeux (🎮 Jeux › 🎖️ Butin) et à la Bourse (🏆 Trophées).</p>" : "") +
    (!VIT.choix && f !== "bourse" && typeof htmlCartesPostales === "function" ? htmlCartesPostales() : "");   // 📸 v25.03 (Théo) : les cartes postales sont des souvenirs, avec la collection
}
function brancherVitrinePerso(v) {
  const z = v.querySelector(".mvit"); if (!z || z.dataset.br) return; z.dataset.br = "1";
  const qui = quiEcurie();
  if (VIT.sous === "collection" && VIT.nouv && VIT.nouv.length) marquerVus(qui, VIT.nouv);   // vus : la bulle et les ✨ ne reviennent plus (ils restent affichés tant qu'on est là)
  z.addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b || !z.contains(b)) return;
    const d = b.dataset, e = equipDe(qui);
    if (d.vitSous) { VIT.sous = d.vitSous; VIT.q = ""; VIT.choix = false; rendreTrophees(); return; }
    if (d.vitFam) { VIT.fam = d.vitFam; VIT.q = ""; rendreTrophees(); return; }
    if (d.vitMaitreChoisir !== undefined) { VIT.sous = "collection"; VIT.choix = true; VIT.q = ""; rendreTrophees(); return; }
    if (d.vitEcurie !== undefined) { jxChoisir("bourse"); ETAT.podium = "ecurie"; garder(); rendreTrophees(); try { const t = document.querySelector("#v-trophees"); if (t) t.scrollIntoView({ block: "start" }); else scrollTo(0, 0); } catch (x) { } return; }   // 🏎️ → 🏁 Bourse › Écurie
    if (d.vitPortrait !== undefined) { if (typeof ouvrirPortrait === "function") ouvrirPortrait(); return; }
    if (d.vitChapeau !== undefined) { garderVitrine({ accessoire: d.vitChapeau }, "🎩 Chapeau enregistré"); return; }   // v25.03 (Théo) : un toucher, c'est mis
    if (d.vitMaitreRetirer !== undefined) { VIT.choix = false; VIT.sous = "montrer"; garderVitrine({ maitre: "" }, "⭐ Pièce maîtresse retirée"); return; }
    if (d.vitChoixNon !== undefined) { VIT.choix = false; VIT.sous = "montrer"; rendreTrophees(); return; }
    if (d.vitQ) {
      if (VIT.nouv) VIT.nouv = VIT.nouv.filter(k => k !== d.vitQ);   // v24.76 (Théo, 01/01/2027) : objet touché = plus de ✨, ni sur lui ni dans le compteur de « Collection »
      if (VIT.choix) { VIT.choix = false; VIT.sous = "montrer"; VIT.q = ""; garderVitrine({ maitre: d.vitQ }, "⭐ Pièce maîtresse enregistrée"); return; }
      VIT.q = VIT.q === d.vitQ ? "" : d.vitQ; rendreTrophees();
      if (VIT.q) setTimeout(() => { const x = document.querySelector("#vit-det"); if (x) x.scrollIntoView({ block: "nearest", behavior: reduit ? "auto" : "smooth" }); }, 30);
      return;
    }
    if (d.vitMaitre) { garderVitrine({ maitre: d.vitMaitre }, "⭐ Pièce maîtresse enregistrée"); return; }
    if (d.vitEquiper) { const [s, id] = d.vitEquiper.split("."); if (s === "plaque") { garderVitrine({ [champPlaque(id)]: id }, plaqueEstJeux(id) ? "🎮 Plaque Jeux enregistrée" : "🏁 Plaque Bourse enregistrée"); return; } equiperMaintenant(s, id); return; }
    if (d.vitPlaque) { const ch = d.vitChamp === "plaquej" ? "plaquej" : "plaque"; if (e[ch] !== d.vitPlaque || e[ch + "Auto"] || e[ch + "Masquee"]) garderVitrine({ [ch]: d.vitPlaque }, ch === "plaquej" ? "🎮 Plaque Jeux enregistrée" : "🏁 Plaque Bourse enregistrée"); return; }   // toucher la plaque mise toute seule = la choisir pour de bon
    if (d.vitPlauto) { const ch = d.vitPlauto === "plaquej" ? "plaquej" : "plaque"; garderVitrine({ [ch]: "aucune", [ch + "Masquee"]: false }, "✨ L'appli choisit ta plaque " + (ch === "plaquej" ? "Jeux" : "Bourse")); return; }
    if (d.vitOuv) { VIT.ouv = VIT.ouv === d.vitOuv ? "" : d.vitOuv; rendreTrophees(); if (VIT.ouv) setTimeout(() => { const x = document.querySelector("#vit-pan"); if (x) x.scrollIntoView({ block: "nearest", behavior: reduit ? "auto" : "smooth" }); }, 30); return; }
    if (d.vitMasquer) { const ch = d.vitMasquer === "plaquej" ? "plaquej" : "plaque", on = true; if (e[ch + "Masquee"]) return; garderVitrine({ [ch]: "aucune", [ch + "Masquee"]: on }, on ? "🚫 Plaque " + (ch === "plaquej" ? "Jeux" : "Bourse") + " masquée" : "Plaque " + (ch === "plaquej" ? "Jeux" : "Bourse") + " : de nouveau automatique"); return; }
    if (d.vitBdgMode) { const ch = d.vitBchamp === "badgesj" ? "badgesj" : "badges"; garderVitrine({ [ch]: d.vitBdgMode === "aucun" ? [] : null }, ch === "badgesj" ? "🎮 Badges Jeux enregistrés" : "🏁 Badges Bourse enregistrés"); return; }
    if (d.vitBdg) {
      const ch = d.vitBchamp === "badgesj" ? "badgesj" : "badges", cur = badgesAffiches(qui, e, ch === "badgesj" ? "jeux" : "bourse").map(x => x.id), id = d.vitBdg, cE = choixBadgesDe(qui, e, ch === "badgesj" ? "jeux" : "bourse");
      if (Array.isArray(cE) && cE.includes("ticket") && !cur.includes("ticket") && typeof TICKETS !== "undefined" && !TICKETS) cur.splice(Math.min(cE.indexOf("ticket"), cur.length), 0, "ticket");   // 🎫 tickets pas encore chargés (octobre 2027) : le Ticket d'or épinglé n'est jamais perdu
      let n = cur.includes(id) ? cur.filter(x => x !== id) : cur.concat(id);
      if (n.length > 3) { toast("🏅 3 badges au plus : retire d'abord un badge 📌."); return; }
      garderVitrine({ [ch]: n }, ch === "badgesj" ? "🎮 Badges Jeux enregistrés" : "🏁 Badges Bourse enregistrés"); return;
    }
  });
}

/* ---------- ⭐ la pièce maîtresse sur la fiche (sous l'en-tête) ---------- */
function htmlMaitreFiche(nom) {
  try { if (!vitrineActive()) return ""; const e = equipDe(nom); if (!e.maitre) return ""; const [s, id] = e.maitre.split(".");
    if (!ITEMS[s] || !ITEMS[s][id] || objetMystere(s, id)) return "";
    let o = { t: "" }; try { o = texteOrigineItem(nom, s, id) || o; } catch (er) { }
    return '<div class="vit-maitre f-maitre"><span class="vit-mv" aria-hidden="true">' + vignetteItem(s, id, nom, e) + '</span><span class="vit-mt"><small class="vit-or">⭐ Pièce maîtresse</small><b>' + esc(ITEMS[s][id]) + "</b><small>" + esc(VIT_CAT[s] + " · " + o.t) + "</small></span></div>";
  } catch (e) { return ""; }
}

/* ---------- ✨ la bulle « Nouveau » : un objet tout juste gagné s'annonce une fois, et reste jusqu'à ce qu'on la ferme ---------- */
function nvBulleVus() { try { const o = JSON.parse(stock.get("versus.nvBulle") || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
function annoncerNouveauxObjets() {
  try {
    if (typeof f1Apres === "function" && f1Apres(annoncerNouveauxObjets)) return;   // 📬 après la file du 1er
    if (!vitrineActive() || simulation() || apercuSaison()) return;
    if (typeof roiNoelAVoir === "function" && roiNoelAVoir()) return;   // 👑 la cérémonie du Roi de Noël passe d'abord (elle montre déjà ses objets ; js/43-roi-noel.js)
    const qui = quiEcurie(); if (!qui || document.querySelector(".nv-bulle")) return;
    try { if (VUE_AFFICHEE === "trophees" && jxMode() === "vitrine") return; } catch (e) { }   // v22.09 : déjà dans la Vitrine, pas de bulle par-dessus
    if (document.querySelector(".revel, .regles, .nvs, .av-ov, .av-case, .af3d, .tuto")) return;   // une autre fenêtre : au prochain affichage
    const o = nvBulleVus(), vus = new Set(Array.isArray(o[qui]) ? o[qui] : []), l = nouveauxEcurie(qui).filter(k => !vus.has(k)); if (!l.length) return;
    o[qui] = [...vus].concat(l).slice(-300); stock.set("versus.nvBulle", JSON.stringify(o));   // annoncé une seule fois
    const [s, id] = l[0].split("."), un = l.length === 1, e = equipDe(qui);
    let org = ""; try { org = (texteOrigineItem(qui, s, id) || {}).t || ""; } catch (er) { }
    const b = document.createElement("div"); b.className = "nv-bulle"; b.setAttribute("role", "status");
    b.innerHTML = '<span class="nv-v" aria-hidden="true">' + (un ? vignetteItem(s, id, qui, e) : "🎁") + '</span><span class="nv-t"><b>✨ ' + (un ? "Nouveau : " + esc(vitNomObjet(s, id)) : l.length + " nouveaux objets") + "</b><small>" + esc(un ? org : (N => N.map(([a, x]) => x + (N.filter(y => y[1] === x).length > 1 ? " (" + String(VIT_CAT[a] || a).toLowerCase() + ")" : "")).join(", "))(l.map(k => { const [a, c] = k.split("."); return [a, ITEMS[a][c]]; }))) + "</small></span>" +
      '<button class="btn acc" type="button" data-nv="ok">' + (un ? (s === "plaque" ? "Mettre" : "Équiper") : "Voir") + '</button><button class="nv-x" type="button" data-nv="x" aria-label="Fermer">✕</button>';
    document.body.appendChild(b);
    b.querySelector('[data-nv="x"]').addEventListener("click", () => b.remove());
    b.querySelector('[data-nv="ok"]').addEventListener("click", () => { b.remove();
      if (!un) { ouvrirVitrine("collection"); return; }
      if (s === "plaque") { ouvrirVitrine("montrer"); garderVitrine({ [champPlaque(id)]: id }, plaqueEstJeux(id) ? "🎮 Plaque Jeux enregistrée" : "🏁 Plaque Bourse enregistrée"); return; }
      equiperMaintenant(s, id); });
  } catch (e) { /* jamais bloquant */ }
}

/* ---------- depuis sa propre fiche : « ✏️ Modifier ma vitrine » ---------- */
let RACC_ACC_JOUEURS = true;    // 🎭 09/12 · les raccourcis « Accessoire » / « Écurie » en haut : validé par Théo le 09/12 : pour tout le monde
/** vraiAdmin : Théo, même quand le mode admin est coupé sur son téléphone (estAdmin est alors faux : c'est pour ça qu'il ne voyait pas le bouton) */
function raccAccOk() { try { return RACC_ACC_JOUEURS || (typeof vraiAdmin === "function" && vraiAdmin() && !(typeof vueJoueur === "function" && vueJoueur())); } catch (e) { return false; } }
function htmlBoutonMaVitrine(nom) { try { if (nom !== quiEcurie()) return "";
  const v = vitrineActive() ? '<button class="btn ghost vit-modif" type="button" data-vit-ouvrir>✏️ Modifier ma vitrine</button>' : "";
  const a = raccAccOk() && typeof htmlChoixAccessoire === "function" && htmlChoixAccessoire(nom, equipDe(nom)) ? '<button class="btn ghost vit-modif" type="button" data-racc-acc>🎩 Mon chapeau</button>' : "";   // 🎭 09/12 (Théo) : le raccourci, à côté de « Modifier ma vitrine »
  return v && a ? '<div class="vit-modifs">' + v + a + "</div>" : v + a; } catch (e) { return ""; } }
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-vit-ouvrir]"); if (!b) return; ev.preventDefault(); ouvrirVitrine("montrer"); });

/** 🎭 09/12 (Théo) · ouvre Mon portrait directement sur le choix de l'accessoire (il y était bien caché) */
function ouvrirChoixAccessoire() {   // v25.03 : les chapeaux se changent dans la vitrine
  ouvrirVitrine("montrer"); VIT.ouv = "acc"; rendreTrophees();
  setTimeout(() => { const x = document.querySelector("#vit-pan"); if (x) x.scrollIntoView({ block: "center" }); }, 120);
}
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-racc-acc],[data-racc-portrait]"); if (!b) return;
  if (b.hasAttribute("data-racc-acc")) ouvrirChoixAccessoire(); else if (typeof ouvrirPortrait === "function") ouvrirPortrait(); });
