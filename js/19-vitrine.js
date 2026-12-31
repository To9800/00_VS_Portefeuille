/* ============================================================
   Versus · 🗄️ MA VITRINE (v22.07, Théo 04/12/2026 : mélange des maquettes A et B)
   Un onglet du Podium, à côté de l'Écurie : l'Écurie sert à HABILLER la voiture, la vitrine à MONTRER.
   Deux sous-onglets :
   · 👀 Ma vitrine : la pièce maîtresse (en grand sur ma fiche), ce que les autres voient de moi (ma ligne du Classement),
     et ce que je montre : 3 badges par famille (🏁 Bourse / 🎮 Jeux, v23.78), ma plaque, le médaillon de ma plaque au Classement (montré ou caché).
   · 🗄️ Collection : tout ce que j'ai gagné, 🏁 Bourse / 🎮 Jeux ; toucher un objet = d'où il vient, « Équiper », « Pièce maîtresse ».
   Étape 4 (Théo, 04/12) : la plaque et les badges quittent l'Écurie (ils sont ici).
   ✨ La bulle « Nouveau » : un objet tout juste gagné s'annonce une fois, partout dans l'appli, jusqu'à ce qu'on la ferme (« Équiper » l'essaie).
   Chaque choix de la vitrine s'enregistre tout de suite (garderEcurie : même envoi que l'Écurie ; serveur V135 : champs maitre et medaillon).
   🔒 UN SEUL DRAPEAU : VIT_ADMIN_SEUL. Tant qu'il vaut true, seul l'admin (hors « vue joueur ») a la vitrine, la bulle et l'Écurie sans plaque ni badges ;
   les joueurs gardent exactement l'appli d'avant.
   ============================================================ */
const VIT_ADMIN_SEUL = false;   // v22.09 (Théo, 04/12) : ouverte à tous, sans rien de 2027
function vitrineActive() { try { return ecurieOuverte() && typeof jxActif === "function" && jxActif() && (!VIT_ADMIN_SEUL || (roleAdminServeur() && !vueJoueur())); } catch (e) { return false; } }   // 3e bouton du haut : 🏁 Bourse · 🎮 Jeux · 🗄️ Vitrine (Théo, 04/12)
const VIT = { sous: "montrer", q: "", choix: false, fam: "tout", nouv: null };
/** v24.35-36 (Théo, 24/12/2026 : « par défaut mettre tout à chaque fois », Collection comprise) : badges, plaque et Collection repartent sur « Tout » (avant : filtre de la Collection gardé sur l'appareil) */
function vitTout() { VIT.bdgOng = VIT.plOng = ""; VIT.fam = "tout"; }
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
function htmlVitMontrer(qui, e, col) {
  const fam = { bourse: 0, jeux: 0 }; col.forEach(k => { const [s, id] = k.split("."); const f = familleItem(s, id); if (fam[f] !== undefined) fam[f]++; });
  const hero = '<div class="vit-hero" style="--c:' + couleur(qui) + '">' + avatar(qui, Object.assign({}, e, { vignette: true })) +
    '<div><b class="vit-nom">' + nomLivree(qui, e) + '</b><small>#' + e.numero + " · " + col.length + " objet" + (col.length > 1 ? "s" : "") + " gagné" + (col.length > 1 ? "s" : "") + "</small>" +
    '<span class="vit-chips"><span>🏁 Bourse ' + fam.bourse + "</span><span>🎮 Jeux " + fam.jeux + "</span></span></div>" +   // Théo, 12/12 : les 3 boutons sur une seule ligne, sous le portrait (toute la largeur)
    (raccAccOk() && typeof htmlChoixAccessoire === "function" && htmlChoixAccessoire(qui, e)
      ? '<span class="vit-pts"><button class="btn ghost vit-pt" type="button" data-vit-portrait>👤 Portrait</button><button class="btn ghost vit-pt" type="button" data-vit-acc>🎭 Accessoire</button><button class="btn ghost vit-pt" type="button" data-vit-ecurie>🏎️ Écurie</button></span>'   // 🎭 09/12 (Théo) : portrait, accessoire et écurie, en haut et en compact
      : '<span class="vit-pts un"><button class="btn ghost vit-pt" type="button" data-vit-portrait>👤 Modifier mon portrait</button></span>') + "</div>";   // v22.09 (Théo, 04/12) : le raccourci vers le portrait ; ✕ ou retour = on revient ici
  // ⭐ la pièce maîtresse
  let m = "";
  if (e.maitre) { const [s, id] = e.maitre.split("."); let o = { t: "" }; try { o = texteOrigineItem(qui, s, id) || o; } catch (er) { }
    m = '<div class="vit-maitre"><span class="vit-mv" aria-hidden="true">' + vignetteItem(s, id, qui, e) + '</span><span class="vit-mt"><b>' + esc(ITEMS[s][id]) + "</b><small>" + esc(VIT_CAT[s] + " · " + o.t) + '</small><small class="vit-or">En grand en haut de ta fiche, quand on touche ton nom.</small></span>' +
      '<span class="vit-mb"><button class="btn ghost" type="button" data-vit-maitre-choisir>Changer</button><button class="btn ghost" type="button" data-vit-maitre-retirer>Retirer</button></span></div>';   // v22.09 (Théo, 04/12) : « pouvoir ne mettre aucune pièce maîtresse »
  } else m = '<div class="vit-maitre vide"><span class="vit-mv" aria-hidden="true">⭐</span><span class="vit-mt"><b>Ta pièce maîtresse</b><small>' + (col.length ? "Ton plus bel objet, en grand sur ta fiche." : "Gagne un objet pour le mettre ici.") + "</small></span>" +
    (col.length ? '<button class="btn acc" type="button" data-vit-maitre-choisir>Choisir</button>' : "") + "</div>";
  // 👀 ce que les autres voient : la vraie ligne du Classement (avatar, nom en livrée, médaillon, badges)
  const ligne = '<div class="vit-ligne" aria-label="Ta ligne au Classement">' + avatar(qui, Object.assign({}, e, { vignette: true })) + '<b class="vit-ln">' + nomLivree(qui, e) + "</b>" + pastillePlaque(qui) + '<span class="vit-lb">' + badgesLigne(qui, e) + "</span></div>";
  // 🏅🎮 v23.78 (Théo, 15/12, 21 h 30) · un seul « 🏅 Mes badges », deux sous-onglets 🏁 Bourse / 🎮 Jeux (comme la plaque) : 3 badges au plus par famille,
  // « 🚫 Aucun » / « ✨ L'appli choisit » pour chacune. v24.35 (Théo, 24/12/2026 : « par défaut mettre tout à chaque fois ») : « Tout » d'office à chaque arrivée dans la Vitrine
  const bSel = ["tout", "badgesj", "badges"].includes(VIT.bdgOng) ? VIT.bdgOng : "tout";
  // v24.33 (Théo, 24/12/2026 : « ce serait bien d'avoir un tout ») · « Tout » : les deux familles l'une sous l'autre, chacune avec son titre et SES réglages (rien n'est mélangé)
  // 26/12/2026 (Théo : « le Tout ne fonctionne pas ») · une famille où l'on n'a encore RIEN ne prend plus la place des autres : ses objets d'abord, et une seule petite ligne pour l'autre
  const vitDeux = (sel, a, b, corps, vide) => sel !== "tout" || (vide(a) && vide(b)) ? corps(sel === "tout" ? b : sel) :
    vide(a) || vide(b) ? corps(vide(a) ? b : a) + '<p class="vit-aide vit-rien">' + (vide(a) ? "🏁 Bourse : rien encore, ça se gagne avec les succès de la saison." : "🎮 Jeux : rien encore, ça se gagne aux jeux du mois.") + "</p>" : '<h4 class="vit-fam">🏁 Bourse</h4>' + corps(a) + '<h4 class="vit-fam">🎮 Jeux</h4>' + corps(b);
  const corpsB = bOng => { const bFam = bOng === "badgesj" ? "jeux" : "bourse", tous = badgesChoix(qui, bFam), vus = badgesAffiches(qui, e, bFam).map(b => b.id), cB = choixBadgesDe(qui, e, bFam), auto = !Array.isArray(cB), aucun = !auto && !cB.length;
  // Théo, 12/12 : 4 badges visibles (ceux affichés d'abord), les autres sous « Voir les N autres badges »
  const btnB = b => { const on = vus.includes(b.id);
      return '<button type="button" class="vit-bdg' + (on ? " on" : "") + '" data-vit-bdg="' + esc(b.id) + '" data-vit-bchamp="' + bOng + '" aria-pressed="' + on + '"><span class="ico" aria-hidden="true">' + b.ico + "</span>" + esc(b.nom) + (on && !auto ? ' <i aria-hidden="true">📌</i>' : "") + "</button>"; };
  const triB = tous.filter(b => vus.includes(b.id)).concat(tous.filter(b => !vus.includes(b.id))), resteB = triB.slice(4);
  return tous.length ? '<div class="vit-bdgs" role="group" aria-label="' + (bFam === "jeux" ? "Badges Jeux" : "Badges Bourse") + '">' + triB.slice(0, 4).map(btnB).join("") + "</div>" +
      (resteB.length ? '<details class="vit-bdg-plus"><summary>Voir ' + (resteB.length > 1 ? "les " + resteB.length + " autres badges" : "l'autre badge") + '</summary><div class="vit-bdgs" role="group" aria-label="Autres badges">' + resteB.map(btnB).join("") + "</div></details>" : "") +
      '<div class="vit-bdg-pied"><p class="vit-aide">' + (aucun ? "Aucun badge affiché." : auto ? "L'appli choisit pour toi." : "Jusqu'à 3 badges.") + "</p>" +
      '<div class="vit-modes">' + (aucun ? "" : '<button class="btn ghost" type="button" data-vit-bdg-mode="aucun" data-vit-bchamp="' + bOng + '">🚫 Aucun</button>') + (auto ? "" : '<button class="btn ghost" type="button" data-vit-bdg-mode="auto" data-vit-bchamp="' + bOng + '">✨ L\'appli choisit</button>') + "</div></div>"
    : '<p class="vit-aide">' + (bFam === "jeux" ? "Pas encore de badge des jeux : ils se gagnent aux jeux (calendrier, grands jeux)." : "Pas encore de badge de la Bourse : ils se gagnent avec les succès de la saison.") + "</p>"; };
  const bdg = '<h3 class="s-h3 vit-bdh">🏅 Mes badges <span class="vit-plo" role="group" aria-label="Quels badges">' + [["tout", "Tout"], ["badges", "🏁 Bourse"], ["badgesj", "🎮 Jeux"]].map(([c, l]) => '<button type="button" data-vit-bdgong="' + c + '" aria-pressed="' + (bSel === c) + '">' + l + "</button>").join("") + "</span></h3>" + vitDeux(bSel, "badges", "badgesj", corpsB, c => !badgesChoix(qui, c === "badgesj" ? "jeux" : "bourse").length);
  // 🏁🎮 v23.76 (Théo, 15/12) · deux plaques : 🏁 Bourse et 🎮 Jeux, chacune parmi celles qu'on a de SA famille ; « 🚫 Ne rien afficher » sous chacune
  const own = debloques(qui);
  const blocPl = champ => { const j = champ === "plaquej", cur = e[champ + "Masquee"] ? "" : e[champ];
    const plaques = idsSlot("plaque").filter(id => own.has("plaque." + id) && id !== "aucune" && plaqueEstJeux(id) === j);   // Théo, 15/12, 20 h 45 : plus de case « — Aucune » (« 🚫 Ne rien afficher » la remplace)
    const btnP = id => { const on = cur === id;
      return '<button type="button" class="vit-pl' + (on ? " on" : "") + '" data-vit-plaque="' + esc(id) + '" data-vit-champ="' + champ + '" aria-pressed="' + on + '" aria-label="' + esc((j ? "Plaque Jeux " : "Plaque Bourse ") + ITEMS.plaque[id] + (medaillonDe(id) ? ", avec médaillon" : "") + (on && e[champ + "Auto"] ? ", mise automatiquement" : "")) + '">' + vignetteItem("plaque", id, qui, e) +
        (medaillonDe(id) ? '<i class="vit-plm" aria-hidden="true">🔘</i>' : "") + "</button>"; };
    // Théo, 12/12 : 4 plaques visibles (celle portée toujours dedans), les autres sous « Voir les N autres plaques »
    const triP = plaques.slice(), iP = triP.indexOf(cur); if (iP >= 4) { triP.splice(iP, 1); triP.splice(1, 0, cur); }
    const resteP = triP.slice(4);
    const m = !!e[champ + "Masquee"], auto = e[champ + "Auto"];
    const rien = '<button type="button" class="vit-pl vit-pl-rien' + (m ? " on" : "") + '" data-vit-masquer="' + champ + '" aria-pressed="' + m + '">🚫 Ne rien afficher</button>';   // 🏷️ v23.77 (Théo, 15/12) : « 🚫 » dans la même rangée que les plaques
    return (plaques.length ? '<div class="vit-pls">' + triP.slice(0, 4).map(btnP).join("") + rien + "</div>" +
      (auto && !m ? "" : '<div class="vit-modes"><button class="btn ghost" type="button" data-vit-plauto="' + champ + '">✨ L\'appli choisit</button></div>') +
      (resteP.length ? '<details class="vit-bdg-plus"><summary>Voir ' + (resteP.length > 1 ? "les " + resteP.length + " autres plaques" : "l'autre plaque") + '</summary><div class="vit-pls">' + resteP.map(btnP).join("") + "</div></details>" : "")
      : '<p class="vit-aide">' + (j ? "Pas encore de plaque des jeux : elles se gagnent au calendrier, aux trésors et aux grands jeux." : "Pas encore de plaque de la Bourse : elles se gagnent avec les succès et les titres de la saison.") + "</p>") +
      '<p class="vit-aide vit-pl-ou">' + (e.medaillon === false && !m ? (j ? "🎮 Logo caché : seulement sur ta fiche." : "🏁 Logo caché : seulement sur ta F1.") : j ? "🎮 À côté de ton nom dans les classements des jeux." : "🏁 Au Classement, à la course de la Bourse et sur ta F1.") + (m ? " Rien ne s'affiche, même une plaque dorée." : auto ? " ✨ L'appli a choisi ta plus belle plaque (or, puis argent, puis bronze)." : "") + "</p>"; };
  // 🔘 le médaillon : expliqué en une phrase, avec son dessin
  const ong = VIT.plOng === "plaquej" || VIT.plOng === "plaque" ? VIT.plOng : "tout", mise = c => { const x = e[c + "Masquee"] ? "" : e[c]; return x && x !== "aucune" ? x : ""; };
  const pOng = ong === "tout" ? mise("plaque") || mise("plaquej") : mise(ong), md = medaillonDe(pOng, true), on = e.medaillon !== false;   // 🏷️ v23.77 : le médaillon de la plaque de l'onglet (le réglage montré / caché vaut pour les deux)
  const med = pOng && pOng !== "aucune" ? '<div class="vit-med"><span class="vit-mdi" aria-hidden="true">' + (md || "🏷️") + '</span><span class="vit-mt"><b>Logo dans les classements</b><small>le petit rond de ' + (ong === "tout" ? "tes plaques" : "ta plaque " + (ong === "plaquej" ? "Jeux" : "Bourse")) + '</small></span>' +
      '<span class="vit-swl"><button type="button" class="vit-sw" role="switch" data-vit-medaillon aria-checked="' + on + '" aria-label="Montrer le logo de ta plaque dans les classements"><i></i></button><small>' + (on ? "Montré" : "Caché") + "</small></span></div>" : "";   // 🏷️ v23.77 : une ligne ; relecture 16/12 : « Logo dans les classements », pour toute plaque portée (rien sans plaque)
  const plaq = '<h3 class="s-h3 vit-plh">🏷️ Ma plaque <span class="vit-plo" role="group" aria-label="Quelle plaque">' + [["tout", "Tout"], ["plaque", "🏁 Bourse"], ["plaquej", "🎮 Jeux"]].map(([c, l]) => '<button type="button" data-vit-plong="' + c + '" aria-pressed="' + (ong === c) + '">' + l + "</button>").join("") + "</span></h3>" + vitDeux(ong, "plaque", "plaquej", blocPl, c => !idsSlot("plaque").some(id => own.has("plaque." + id) && id !== "aucune" && plaqueEstJeux(id) === (c === "plaquej"))) + med;   // 🏷️ v23.77 (Théo, 15/12) : un seul endroit, deux sous-onglets
  return '<p class="vit-aide vit-quoi">👆 Ta vitrine : ce que voient les autres en touchant ton nom.</p>' + hero +
    '<h3 class="s-h3">⭐ Ma pièce maîtresse</h3>' + m +
    '<h3 class="s-h3">👀 Ce que les autres voient <small>ta ligne au Classement</small></h3>' + ligne +
    bdg +
    plaq +
    (typeof htmlCartesPostales === "function" ? htmlCartesPostales() : "");   // 📸 05/12/2026 (Théo) : les photos gagnantes des concours photo · v22.69 (Théo, 10/12) : note et « Modifier mon écurie » du bas retirés, le bouton est en haut
}
function htmlVitCollection(qui, e, col) {
  const f = VIT.fam, l = col.filter(k => { const [s, id] = k.split("."); return f === "tout" || familleItem(s, id) === f; });
  const nv = new Set(VIT.nouv || []);
  const ord = new Set(VIT.nouvOrdre || []); l.sort((a, b) => (ord.has(b) ? 1 : 0) - (ord.has(a) ? 1 : 0));   // ✨ les nouveaux d'abord (l'ordre ne bouge pas quand on en touche un)
  const fil = '<div class="ecu-fil" role="group" aria-label="Montrer les objets gagnés">' + ECU_FAMILLES.map(([k, lb]) => '<button type="button" data-vit-fam="' + k + '" aria-pressed="' + (f === k) + '">' + lb + "</button>").join("") + "</div>";
  const choix = VIT.choix ? '<div class="vit-choix" role="status">⭐ Touche l\'objet à mettre en pièce maîtresse <button class="btn ghost" type="button" data-vit-choix-non>Annuler</button></div>' : "";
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
  return choix + fil + det + grille + (reste ? '<p class="info vit-note">🔒 Encore ' + reste + " objet" + (reste > 1 ? "s" : "") + " à gagner : aux jeux (🎮 Jeux › 🎖️ Butin) et à la Bourse (🏆 Trophées).</p>" : "");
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
    if (d.vitAcc !== undefined) { ouvrirChoixAccessoire(); return; }
    if (d.vitMaitreRetirer !== undefined) { garderVitrine({ maitre: "" }, "⭐ Pièce maîtresse retirée"); return; }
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
    if (d.vitPlong) { VIT.plOng = d.vitPlong; rendreTrophees(); return; }
    if (d.vitMasquer) { const ch = d.vitMasquer === "plaquej" ? "plaquej" : "plaque", on = !e[ch + "Masquee"]; garderVitrine({ [ch]: "aucune", [ch + "Masquee"]: on }, on ? "🚫 Plaque " + (ch === "plaquej" ? "Jeux" : "Bourse") + " masquée" : "Plaque " + (ch === "plaquej" ? "Jeux" : "Bourse") + " : de nouveau automatique"); return; }
    if (d.vitMedaillon !== undefined) { const on = e.medaillon === false; garderVitrine({ medaillon: on }, on ? "🔘 Logo montré dans les classements" : "🔘 Logo caché dans les classements"); return; }
    if (d.vitBdgong) { VIT.bdgOng = d.vitBdgong; rendreTrophees(); return; }   // 🏅🎮 v23.78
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
  const a = raccAccOk() && typeof htmlChoixAccessoire === "function" && htmlChoixAccessoire(nom, equipDe(nom)) ? '<button class="btn ghost vit-modif" type="button" data-racc-acc>🎭 Mon accessoire</button>' : "";   // 🎭 09/12 (Théo) : le raccourci, à côté de « Modifier ma vitrine »
  return v && a ? '<div class="vit-modifs">' + v + a + "</div>" : v + a; } catch (e) { return ""; } }
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-vit-ouvrir]"); if (!b) return; ev.preventDefault(); ouvrirVitrine("montrer"); });

/** 🎭 09/12 (Théo) · ouvre Mon portrait directement sur le choix de l'accessoire (il y était bien caché) */
function ouvrirChoixAccessoire() {
  if (typeof ouvrirPortrait !== "function") return; ouvrirPortrait();
  setTimeout(() => { const r = document.querySelector(".regles.portrait .tp-accs"); if (!r) return; r.scrollIntoView({ block: "center" }); r.classList.add("tp-eclaire"); setTimeout(() => r.classList.remove("tp-eclaire"), 1600); }, 120);
}
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-racc-acc],[data-racc-portrait]"); if (!b) return;
  if (b.hasAttribute("data-racc-acc")) ouvrirChoixAccessoire(); else if (typeof ouvrirPortrait === "function") ouvrirPortrait(); });
