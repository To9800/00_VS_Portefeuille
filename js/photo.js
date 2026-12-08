/* ============================================================
   Versus · 📸 LE CONCOURS PHOTO DES CARTES 3D (Théo, 05/12/2026 ; serveur : app_scripts/versus/Photo.js)
   1. 📸 Phase photos : chacun cadre sa plus belle vue sur la carte 3D et la prend en photo (une seule, remplaçable tant que le vote n'est pas
      ouvert). On voit seulement « 3 photos sur 5 », jamais les photos des autres.
   2. 🗳️ Le vote s'ouvre dès que les 5 photos sont là (« 📸 Les 5 photos sont là : à toi de voter ! »), au plus tard à la date limite des photos
      (sans les photos manquantes). Vote ANONYME : chacun classe les photos des autres (top 4 à 5 joueurs : 5 · 3 · 2 · 1 pts), jamais la sienne.
   ⚖️ Égalité en tête (Théo, 06/12) : une finale entre les seules photos à égalité ; les autres choisissent leur préférée (une voix) ; encore à égalité : ex aequo.
   3. 🏆 Le résultat se dévoile quand les 5 votes sont faits, ou à la fin de la période de vote ; il faut avoir voté pour gagner. Le gagnant :
      +2 points (Noël : dans la course au roi de Noël). Sa photo devient la carte postale du mois (vitrine › 📸 Cartes postales).
   Noël 2026 : case 13 de l'Avent. La photo se prend sur la carte du Podium (vue 📺 Visite en 3D) : une barre « 📸 Prendre la photo » s'y pose.
   Jamais un montant ; jamais un nom d'auteur avant le résultat (le serveur ne l'envoie pas).
   ============================================================ */
let PHOTO = null, PHOTO_ERR = "", PHOTO_T = 0, PHOTO_MODE = null, PHOTO_CP = null, PHOTO_CP_T = 0;
const PHOTO_IMG = {}, PHOTO_VOTE = { id: "", l: [] };
const PH_MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
function phDate(j) { return (j % 100 === 1 ? "1er" : j % 100) + " " + PH_MOIS[Math.floor(j / 100) % 100 - 1]; }
function phMois(m) { return PH_MOIS[m % 100 - 1] + " " + Math.floor(m / 100); }
async function photoCharger(force) {
  if (!force && PHOTO && Date.now() - PHOTO_T < 15000) return PHOTO;
  const r = await posterAdmin({ action: "photo", op: "etat" }, 15000).catch(e => ({ ok: false, message: e && e.message }));   // 08/12 (Théo : « chargement infini ») : 15 s au plus, et la vraie cause gardée
  if (r && r.ok) { PHOTO = r.photo || null; PHOTO_T = Date.now(); PHOTO_ERR = ""; } else PHOTO_ERR = (r && r.message) || "";
  return PHOTO;
}
async function photoImage(id, tok) {
  const k = id + "|" + tok; if (PHOTO_IMG[k]) return PHOTO_IMG[k];
  const r = await posterAdmin({ action: "photo", op: "image", id, tok }).catch(() => null);
  if (r && r.ok && r.image) { PHOTO_IMG[k] = r.image; return r.image; }
  return null;
}
/** remplit les <img data-ph-tok> d'une zone, une par une */
function photoRemplir(z, id) {
  z.querySelectorAll("img[data-ph-tok]:not([src])").forEach(async im => { const u = await photoImage(id, im.dataset.phTok); if (u && im.isConnected) { im.src = u; im.closest(".ph-cadre") && im.closest(".ph-cadre").classList.add("ok"); } });
}
/* ---------- la case du calendrier ---------- */
function photoMonter(zone) {
  if (!zone) return null;
  const charger = () => {   // 08/12 (Théo : « chargement infini ») : jamais bloqué sur « Chargement » ; l'essai admin est là tout de suite (il n'a pas besoin du serveur)
    zone.innerHTML = '<p class="ph-att">📸 Chargement du concours…</p>' + htmlPhotoEssai();
    photoCharger(true).then(P => { if (zone.isConnected) photoRendre(zone, P); }).catch(e => {
      if (zone.isConnected) zone.innerHTML = '<p class="ph-att">📴 Le concours photo n\'a pas pu s\'afficher.</p><p class="ph-quand"><button class="btn ghost" type="button" data-ph-reessayer>🔁 Réessayer</button></p>' + htmlPhotoEssai();
      setTimeout(() => { throw e; }, 0);   // 🩺 le mouchard la voit
    });
  };
  charger();
  zone.addEventListener("click", e => { if (e.target.closest("[data-ph-reessayer]")) { charger(); return; } photoClic(e, zone); });
  return { stop() { } };
}
/** une horloge aaaammjjhhmm : « 24 décembre à 20 h » */
function phHeure(t) { const j = Math.floor(t / 10000), h = Math.floor(t / 100) % 100, m = t % 100; return phDate(j) + " à " + h + " h" + (m ? " " + String(m).padStart(2, "0") : ""); }
function photoCompteTxt(c, quoi) { return c.n + " " + quoi + (c.n > 1 ? "s" : "") + " sur " + c.sur; }
function photoRendre(zone, P) {
  if (!P) { zone.innerHTML = '<p class="ph-att">📴 Le concours photo n\'a pas pu se charger.' + (PHOTO_ERR ? " " + esc(PHOTO_ERR) : "") + '</p><p class="ph-quand"><button class="btn ghost" type="button" data-ph-reessayer>🔁 Réessayer</button></p>' + htmlPhotoEssai(); return; }
  const c = P.compte || { photos: P.nb || 0, votes: 0, sur: 5 }, regle = '<p class="ph-regle">Chaque vote donne ' + P.points[0] + " pts de vote à sa photo préférée, " + P.points[1] + " à la 2e, " + P.points[2] + " à la 3e, " + P.points[3] + " à la 4e · la photo qui a le plus de pts de vote gagne · il faut avoir voté pour gagner · ⚖️ égalité en tête : une finale entre les photos à égalité (les autres choisissent leur préférée), encore à égalité : ex aequo · 🏆 le gagnant : +" + P.bonus + " points" + (P.avent ? " dans la course au roi de Noël" : "") + ".</p>";
  let h = "";
  if (P.phase === "avant") h = '<p class="ph-t">Le concours photo ouvre le ' + phDate(P.dates.photoDe) + ".</p>";
  else if (P.phase === "photo") {
    h = '<p class="ph-t">Sur la carte 3D' + (P.carte ? " de " + esc(P.carte) : "") + ", cadre ta plus belle vue (glisse pour tourner, pince pour zoomer) et prends-la en photo. Une seule photo par personne : tu peux la refaire tant que le vote n'est pas ouvert.</p>" +
      '<p class="ph-compte" data-ph-compte>📸 <b>' + photoCompteTxt({ n: c.photos, sur: c.sur }, "photo") + "</b></p>" +
      (P.moi ? '<div class="ph-mienne"><span class="ph-cadre"><img data-ph-tok="' + esc(P.moi.tok) + '" alt="Ta photo"></span><small>✓ Ta photo est envoyée. Les autres ne la verront qu\'au vote.</small></div>' : "") +
      (P.peut ? '<div class="btn-row"><button class="btn acc" type="button" data-ph-carte>' + (P.moi ? "🔁 Refaire ma photo" : "📸 Aller prendre ma photo") + "</button></div>"
        : '<p class="ph-t">❄️ Il fallait ouvrir cette case le jour même pour participer.</p>') +
      '<p class="ph-quand">🗳️ Le vote s\'ouvre dès que les ' + c.sur + " photos sont là, au plus tard le " + phDate(P.dates.voteDe) + ".</p>" + regle;
  } else if (P.phase === "vote") {
    if (PHOTO_VOTE.id !== P.id) { PHOTO_VOTE.id = P.id; PHOTO_VOTE.l = (P.monVote || []).slice(); }
    const autres = (P.photos || []).filter(x => !x.mienne), attendu = Math.min(P.points.length, autres.length), complet = c.photos >= c.sur;
    h = '<p class="ph-banniere">' + (complet ? "📸 Les " + c.sur + " photos sont là : à toi de voter !" : "📸 Le vote est ouvert (" + photoCompteTxt({ n: c.photos, sur: c.sur }, "photo") + ")") + "</p>" +
      (P.peut ? '<p class="ph-t">Touche les photos des autres dans l\'ordre de tes préférences : ta 1re, puis ta 2e… (' + attendu + " à classer). Retouche une photo pour la retirer. Le vote est anonyme : personne ne sait qui a pris quoi avant le résultat.</p>" : '<p class="ph-t">❄️ Il fallait ouvrir cette case le jour même pour voter.</p>') +
      '<div class="ph-grille">' + (P.photos || []).map(x => { const r = PHOTO_VOTE.l.indexOf(x.tok);
        return '<button type="button" class="ph-it' + (x.mienne ? " mienne" : "") + (r >= 0 ? " choisie" : "") + '" ' + (x.mienne || !P.peut ? "disabled " : "") + 'data-ph-classer="' + esc(x.tok) + '" aria-label="' + (x.mienne ? "Ta photo (on ne vote pas pour soi)" : r >= 0 ? "Classée " + (r + 1) + "e" : "Photo à classer") + '">' +
          '<span class="ph-cadre"><img data-ph-tok="' + esc(x.tok) + '" alt=""></span>' + (x.mienne ? '<i class="ph-badge moi">ta photo</i>' : r >= 0 ? '<i class="ph-badge">' + (r + 1) + "</i>" : "") + "</button>"; }).join("") + "</div>" +
      (P.peut ? '<div class="btn-row"><button class="btn acc" type="button" data-ph-voter' + (PHOTO_VOTE.l.length === attendu && attendu ? "" : " disabled") + ">🗳️ " + (P.aVote ? "Changer mon vote" : "Valider mon vote") + "</button></div>" : "") +
      '<p class="ph-compte" data-ph-compte>🗳️ <b>' + photoCompteTxt({ n: c.votes, sur: c.sur }, "vote") + "</b>" + (P.aVote ? " · ✓ tu as voté" : "") + "</p>" +
      '<p class="ph-quand">🏆 Le vote se ferme quand les ' + c.sur + " votes sont faits, au plus tard le " + phDate(P.dates.voteA) + " à 23 h 59" + (P.dates.finaleA ? " ; en cas d'égalité en tête, finale jusqu'au " + phHeure(P.dates.finaleA) : "") + ".</p>" + regle;
  } else if (P.phase === "finale") {   // ⚖️ la finale : une voix, jamais pour les auteurs en finale
    const F = P.finale || { photos: [], compte: { n: 0, sur: 0 } }, nf = F.photos.length;
    if (PHOTO_VOTE.id !== P.id + "/f") { PHOTO_VOTE.id = P.id + "/f"; PHOTO_VOTE.l = F.monChoix ? [F.monChoix] : []; }
    h = '<p class="ph-banniere ph-finale">' + (F.enFinale ? "⚖️ Égalité ! Ta photo est en finale : les autres départagent" : "⚖️ Égalité ! Finale entre " + nf + " photos : à toi de départager") + "</p>" +
      '<p class="ph-t">' + (F.peut ? "Touche ta photo préférée parmi les " + nf + " à égalité, puis valide : une seule voix (tu peux changer d'avis jusqu'à la fin). Toujours anonyme." : F.enFinale ? "Les auteurs des photos en finale ne votent pas : on attend le choix des autres. Toujours anonyme." : "❄️ Il fallait ouvrir cette case le jour même pour voter.") + "</p>" +
      '<div class="ph-grille">' + F.photos.map(x => { const on = PHOTO_VOTE.l[0] === x.tok;
        return '<button type="button" class="ph-it' + (x.mienne ? " mienne" : "") + (on ? " choisie" : "") + '" ' + (F.peut && !x.mienne ? "" : "disabled ") + 'data-ph-finale="' + esc(x.tok) + '" aria-pressed="' + on + '" aria-label="' + (x.mienne ? "Ta photo, en finale" : on ? "Ta préférée" : "Photo de la finale") + '">' +
          '<span class="ph-cadre"><img data-ph-tok="' + esc(x.tok) + '" alt=""></span>' + (x.mienne ? '<i class="ph-badge moi">ta photo</i>' : on ? '<i class="ph-badge">❤️</i>' : "") + "</button>"; }).join("") + "</div>" +
      (F.peut ? '<div class="btn-row"><button class="btn acc" type="button" data-ph-fvoter' + (PHOTO_VOTE.l.length ? "" : " disabled") + ">⚖️ " + (F.monChoix ? "Changer mon choix" : "Valider mon choix") + "</button></div>" : "") +
      '<p class="ph-compte" data-ph-compte>⚖️ <b>' + photoCompteTxt(F.compte, "voix").replace("voixs", "voix") + "</b>" + (F.monChoix ? " · ✓ tu as choisi" : "") + "</p>" +
      '<p class="ph-quand">🏆 La finale se ferme quand tous ont choisi, au plus tard le ' + phHeure(P.dates.finaleA) + ". Le plus de voix gagne ; encore à égalité : les photos gagnent ex aequo.</p>";
  } else {
    const R = P.resultat || [], G = R.filter(x => x.gagnant), g = G[0], MED = ["🥇", "🥈", "🥉"], FV = P.finaleRes ? P.finaleRes.voix : null, ou = l => l.length > 1 ? l.slice(0, -1).join(", ") + " et " + l[l.length - 1] : l[0];
    const roi = P.avent ? " dans la course au roi de Noël" : "";
    h = '<p class="ph-banniere">' + (G.length > 1 ? "🏆 Ex aequo ! " + esc(ou(G.map(x => x.nom))) + " gagnent le concours photo : +" + P.bonus + " points chacun" + roi + " !"
        : g ? "🏆 " + esc(g.nom) + " gagne le concours photo" + (FV ? " en finale" : "") + " : +" + P.bonus + " points" + roi + " !" : "🏆 Pas de gagnant : personne n'a voté.") + "</p>" +
      '<ol class="ph-res">' + R.map((x, k) => '<li class="' + (x.gagnant ? "or" : "") + '"><span class="ph-cadre"><img data-ph-tok="' + esc(x.tok) + '" alt="La photo de ' + esc(x.nom) + '"></span><span class="ph-rl"><b>' + (x.gagnant ? "🥇" : MED[k] || k + 1 + "e") + " " + esc(x.nom) + "</b><small>" + x.pts + " pt" + (x.pts > 1 ? "s" : "") +
        (FV && x.nom in FV ? " · ⚖️ finale : " + FV[x.nom] + " voix" : "") + (x.vote ? "" : " · n'a pas voté : ne peut pas gagner") + "</small></span></li>").join("") + "</ol>" +
      (G.length > 1 ? '<p class="ph-quand">⚖️ Toujours à égalité après la finale : ' + G.length + " gagnants. 📸 Leurs photos deviennent toutes cartes postales du mois : Podium › 🗄️ Vitrine.</p>"
        : g ? '<p class="ph-quand">📸 Sa photo devient la carte postale du mois : Podium › 🗄️ Vitrine.</p>' : "");
  }
  zone.innerHTML = h + htmlPhotoEssai(); photoRemplir(zone, P.id);
}
async function photoClic(e, zone) {
  const b = e.target.closest("button"); if (!b || !zone.contains(b) || b.disabled) return;
  if (b.dataset.phCarte !== undefined) { photoAllerCarte(); return; }
  if (b.dataset.phEssai !== undefined) { photoEssaiCommencer(); return; }   // 🧪 admin : l'essai, rien n'est envoyé
  if (b.dataset.phClasser) { const t = b.dataset.phClasser, i = PHOTO_VOTE.l.indexOf(t), P = PHOTO, n = Math.min(P.points.length, (P.photos || []).filter(x => !x.mienne).length);
    if (i >= 0) PHOTO_VOTE.l.splice(i, 1); else if (PHOTO_VOTE.l.length < n) PHOTO_VOTE.l.push(t);
    photoRendre(zone, P); return; }
  if (b.dataset.phFinale) { PHOTO_VOTE.l = PHOTO_VOTE.l[0] === b.dataset.phFinale ? [] : [b.dataset.phFinale]; photoRendre(zone, PHOTO); return; }
  if (b.dataset.phFvoter !== undefined) { b.disabled = true;
    const r = await posterAdmin({ action: "photo", op: "voter", id: PHOTO.id, choix: PHOTO_VOTE.l[0] });
    if (r && r.ok) { PHOTO = r.photo; PHOTO_T = Date.now(); toast(r.message || "⚖️ Voix enregistrée."); } else { toast("⚠️ " + ((r && r.message) || "Choix impossible pour le moment.")); await photoCharger(true); }
    if (zone.isConnected) photoRendre(zone, PHOTO); return; }
  if (b.dataset.phVoter !== undefined) { b.disabled = true;
    const r = await posterAdmin({ action: "photo", op: "voter", id: PHOTO.id, ordre: PHOTO_VOTE.l.slice() });
    if (r && r.ok) { PHOTO = r.photo; PHOTO_T = Date.now(); toast(r.message || "🗳️ Vote enregistré."); } else { toast("⚠️ " + ((r && r.message) || "Vote impossible pour le moment.")); await photoCharger(true); }
    if (zone.isConnected) photoRendre(zone, PHOTO); }
}
/* ---------- la prise de vue sur la carte 3D (Podium, vue 📺 Visite) ---------- */
function photoAllerCarte(essai) {
  if (!essai) { PHOTO_ESSAI = null; photoEssaiBandeau(false); PHOTO_MODE = PHOTO ? PHOTO.id : null; if (!PHOTO_MODE) return; }
  document.querySelectorAll(".av-case").forEach(x => { try { if (x.jeu && x.jeu.stop) x.jeu.stop(); } catch (er) { } x.remove(); });
  document.querySelectorAll(".av-ov").forEach(x => { try { x.fermer ? x.fermer() : x.remove(); } catch (er) { x.remove(); } });
  try { AVENT_APERCU = false; } catch (er) { }
  try { if (typeof jxChoisir === "function") jxChoisir("bourse"); ETAT.podium = "gp"; GP_ETAPE = null; ETAT.gp2d = "0"; ETAT.gpVue3 = "visite"; garder(); } catch (er) { }
  try { if (vueActive() !== "trophees") allerA("trophees"); else rendreTrophees(); } catch (er) { }
  photoBarre();
}
function photoBarre() {
  document.querySelectorAll(".ph-barre").forEach(x => x.remove());
  const b = document.createElement("div"); b.className = "ph-barre"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Prendre la photo du concours");
  b.classList.toggle("essai", !!PHOTO_ESSAI);
  b.innerHTML = '<span>' + (PHOTO_ESSAI ? "🧪 Essai · " : "") + '📸 Cadre ta plus belle vue : glisse pour tourner, pince pour zoomer.</span><div><button class="btn acc" type="button" data-ph-prendre>📸 Prendre la photo</button><button class="btn ghost" type="button" data-ph-annuler aria-label="Annuler">✕</button></div>';
  document.body.appendChild(b);
  setTimeout(() => { const sc = document.getElementById("gp-scene"); if (sc) try { sc.scrollIntoView({ block: "start", behavior: "auto" }); window.scrollBy(0, -12); } catch (e) { } }, 400);   // la carte en haut de l'écran, la barre en bas
  b.addEventListener("click", e => { const x = e.target.closest("button"); if (!x) return; if (x.dataset.phAnnuler !== undefined) photoQuitter(); else if (x.dataset.phPrendre !== undefined) photoPrendre(); });
  const veille = setInterval(() => { if (!b.isConnected) { clearInterval(veille); return; } const sc = document.getElementById("gp-scene"); b.hidden = !(sc && sc.getClientRects().length); }, 800);
}
function photoQuitter() { PHOTO_MODE = null; PHOTO_ESSAI = null; document.querySelectorAll(".ph-barre, .ph-apercu, .ph-essai-band").forEach(x => x.remove()); }
/** la vue de la caméra, en JPEG d'environ 480 px (une cinquantaine de Ko) ; null sans 3D */
function photoCapturer() {
  const api = typeof GP_INST !== "undefined" && GP_INST && GP_INST.api; if (!api || api.type !== "3d" || typeof api.photo !== "function") return null;
  let u = api.photo(480, .8); if (u && u.length > 150000) u = api.photo(480, .6); if (u && u.length > 150000) u = api.photo(400, .55);
  return u && u.length <= 150000 ? u : null;
}
function photoPrendre() {
  const u = photoCapturer();
  if (!u) { toast("📺 La photo se prend sur la carte en 3D : choisis la vue « Visite » au-dessus de la carte, puis réessaie."); return; }
  document.querySelectorAll(".ph-apercu").forEach(x => x.remove());
  const o = document.createElement("div"); o.className = "ph-apercu"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Ta photo");
  o.innerHTML = '<div class="ph-ap-c"><b>📸 Ta photo</b><img alt="Ta photo" src="' + u + '"><small>Une seule photo par personne : tu pourras la refaire tant que le vote n’est pas ouvert.</small>' + (PHOTO_ESSAI ? '<small class="ph-essai-note">🧪 Essai : « Envoyer » ne part nulle part, la photo reste sur ton téléphone le temps de l’essai.</small>' : "") + '<div class="btn-row"><button class="btn ghost" type="button" data-ph-refaire>🔁 Refaire</button><button class="btn acc" type="button" data-ph-envoyer>✓ Envoyer cette photo</button></div></div>';
  document.body.appendChild(o);
  o.addEventListener("click", async e => { const x = e.target.closest("button"); if (!x) return;
    if (x.dataset.phRefaire !== undefined) { o.remove(); return; }
    if (x.dataset.phEnvoyer !== undefined && PHOTO_ESSAI) { photoEssaiEnvoye(u); return; }   // 🧪 essai : JAMAIS le serveur
    if (x.dataset.phEnvoyer !== undefined) { x.disabled = true; x.textContent = "Envoi…";
      const r = await posterAdmin({ action: "photo", op: "envoyer", id: PHOTO_MODE || (PHOTO && PHOTO.id), image: u });
      if (r && r.ok) { PHOTO = r.photo; PHOTO_T = Date.now(); if (PHOTO && PHOTO.moi) PHOTO_IMG[PHOTO.id + "|" + PHOTO.moi.tok] = u; photoQuitter(); toast((r.message || "📸 Photo envoyée.") + " Tu la retrouves dans la case " + (PHOTO && PHOTO.avent ? PHOTO.avent + " du calendrier" : "du concours") + "."); }
      else { x.disabled = false; x.textContent = "✓ Envoyer cette photo"; toast("⚠️ " + ((r && r.message) || "Envoi impossible pour le moment, réessaie.")); } } });
}
/* ---------- 🧪 LE MODE ESSAI DE L'ADMIN (Théo, 08/12/2026) ----------
   Le même parcours que le vrai (carte 3D, barre « 📸 Prendre la photo », aperçu « Ta photo », Refaire / Envoyer), mais RIEN ne part au serveur :
   la photo reste en mémoire ; puis ce que verrait un joueur (« 1 photo sur 5 »), un faux vote avec 4 photos d'exemple (la même carte 3D vue
   sous d'autres angles) et un résultat d'exemple. Bandeau « 🧪 Essai : rien n'est envoyé, rien ne compte » tout du long.
   Seulement pour l'admin (le serveur a dit « admin » + mode admin allumé, pas en 👁️ Vue joueur) ; possible dans toutes les phases, la vraie photo ne bouge pas. */
let PHOTO_ESSAI = null;   // null hors essai ; sinon { moi: image, ex: [4 images], ordre: [index classés] }
function photoEssaiPermis() { try { return apercuAutorise() && !vueJoueur(); } catch (e) { return false; } }
function htmlPhotoEssai() { return photoEssaiPermis() ? '<div class="ph-essai-z"><p>🛠️ <b>Admin</b> : essaie tout le concours comme un joueur (photo, vote, résultat). Rien n\'est envoyé, rien ne compte, ta vraie photo ne bouge pas.</p><button class="btn ghost" type="button" data-ph-essai>🧪 Essayer (rien n\'est envoyé)</button></div>' : ""; }
function photoEssaiBandeau(on) {
  document.querySelectorAll(".ph-essai-band").forEach(x => x.remove()); if (!on) return;
  const d = document.createElement("div"); d.className = "ph-essai-band"; d.setAttribute("role", "status"); d.textContent = "🧪 Essai : rien n'est envoyé, rien ne compte"; document.body.appendChild(d);
}
function photoEssaiCommencer() {
  if (!photoEssaiPermis()) return;
  PHOTO_ESSAI = { moi: null, ex: null, ordre: [] }; photoEssaiBandeau(true); photoAllerCarte(true);
}
/** une image neutre (sans 3D) : un dégradé et un dessin de Noël */
function photoEssaiNeutre(i) {
  try { const v = document.createElement("canvas"); v.width = 400; v.height = 300; const g = v.getContext("2d"), c = ["#2B4A8F", "#B4372E", "#2E7D4F", "#6A3FA0"][i % 4], gr = g.createLinearGradient(0, 0, 0, 300);
    gr.addColorStop(0, "#0B1640"); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 400, 300); g.font = "90px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(["🎄", "🛷", "⛄", "🎁"][i % 4], 200, 150);
    return v.toDataURL("image/jpeg", .8); } catch (e) { return ""; }
}
/** 4 photos d'exemple : la carte 3D sous d'autres angles (la caméra revient ensuite là où elle était) ; sans 3D, des images neutres */
function photoEssaiExemples() {
  const api = typeof GP_INST !== "undefined" && GP_INST && GP_INST.api, l = [];
  if (api && api.type === "3d" && typeof api.viser === "function" && typeof api.photo === "function" && (!api.mode || api.mode() === "helico")) {
    try { const o = api.orbite(), z = api.zoom(), c = api.cible();
      [[o + 1.7, .55], [o + 3.1, .9], [o - 1.4, .36], [o + .8, 1.2]].forEach(([orb, zm]) => { api.viser(null, zm, null, orb); const u = api.photo(400, .7); if (u) l.push(u); });
      api.viser([c.x, c.z], z, null, o); } catch (e) { }
  }
  while (l.length < 4) l.push(photoEssaiNeutre(l.length));
  return l;
}
const PHE_NOMS = ["Joueur A", "Joueur B", "Joueur C", "Joueur D"];
function photoEssaiEnvoye(u) {
  if (!PHOTO_ESSAI) return; PHOTO_ESSAI.moi = u; PHOTO_ESSAI.ordre = []; PHOTO_ESSAI.ex = photoEssaiExemples();
  document.querySelectorAll(".ph-barre, .ph-apercu").forEach(x => x.remove());
  photoEssaiEcran("envoye");
}
/** les écrans de l'essai, dans une fenêtre par-dessus l'appli (comme l'aperçu « Ta photo ») */
function photoEssaiEcran(etape) {
  const E = PHOTO_ESSAI; if (!E || !E.moi) return;
  let o = document.querySelector(".ph-essai-ov");
  if (!o) { o = document.createElement("div"); o.className = "ph-apercu ph-essai-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Essai du concours photo"); document.body.appendChild(o); o.addEventListener("click", photoEssaiClic); }
  const avant = o.dataset.etape, c0 = o.querySelector(".ph-ap-c"), st = c0 ? c0.scrollTop : 0; o.dataset.etape = etape;
  const regle = '<p class="ph-regle">Chaque vote donne 5 pts de vote à sa photo préférée, 3 à la 2e, 2 à la 3e, 1 à la 4e · la photo qui a le plus de pts de vote gagne · il faut avoir voté pour gagner · 🏆 le gagnant : +2 points dans la course au roi de Noël.</p>';
  const img = s => '<span class="ph-cadre ok"><img alt="" src="' + s + '"></span>';
  let h = "";
  if (etape === "envoye") {
    h = '<b>🧪 Ce que voit un joueur</b><small>Juste après « Envoyer », le joueur lit : « 📸 Photo envoyée. Tu la retrouves dans la case 13 du calendrier. » Puis, dans la case :</small>' +
      '<div class="ph-zone">' + '<p class="ph-t">Sur la carte 3D, cadre ta plus belle vue (glisse pour tourner, pince pour zoomer) et prends-la en photo. Une seule photo par personne : tu peux la refaire tant que le vote n\'est pas ouvert.</p>' +
      '<p class="ph-compte">📸 <b>1 photo sur 5</b></p><div class="ph-mienne">' + img(E.moi) + '<small>✓ Ta photo est envoyée. Les autres ne la verront qu\'au vote.</small></div>' +
      '<p class="ph-quand">🗳️ Le vote s\'ouvre dès que les 5 photos sont là.</p></div>' +
      '<div class="btn-row"><button class="btn ghost" type="button" data-phe-refaire>🔁 Refaire la photo</button><button class="btn acc" type="button" data-phe-suite>Suite : le vote ›</button></div>';
  } else if (etape === "vote") {
    const n = E.ordre.length, L = [0, 1, -1, 2, 3];   // -1 : ta photo, au milieu des autres
    h = '<b>🧪 Le vote (exemple)</b><div class="ph-zone"><p class="ph-banniere">📸 Les 5 photos sont là : à toi de voter !</p>' +
      '<p class="ph-t">Touche les photos des autres dans l\'ordre de tes préférences : ta 1re, puis ta 2e… (4 à classer). Retouche une photo pour la retirer. Le vote est anonyme : personne ne sait qui a pris quoi avant le résultat.</p>' +
      '<div class="ph-grille">' + L.map(k => { if (k < 0) return '<button type="button" class="ph-it mienne" disabled aria-label="Ta photo (on ne vote pas pour soi)">' + img(E.moi) + '<i class="ph-badge moi">ta photo</i></button>';
        const r = E.ordre.indexOf(k); return '<button type="button" class="ph-it' + (r >= 0 ? " choisie" : "") + '" data-phe-classer="' + k + '" aria-label="' + (r >= 0 ? "Classée " + (r + 1) + "e" : "Photo à classer") + '">' + img(E.ex[k]) + (r >= 0 ? '<i class="ph-badge">' + (r + 1) + "</i>" : "") + "</button>"; }).join("") + "</div>" +
      '<div class="btn-row"><button class="btn acc" type="button" data-phe-voter' + (n === 4 ? "" : " disabled") + ">🗳️ Valider mon vote</button></div>" +
      '<p class="ph-compte">🗳️ <b>2 votes sur 5</b></p>' + regle + "</div>";
  } else {
    const PTS = [5, 3, 2, 1], base = [9, 8, 7, 6], moi = 14, R = E.ex.map((s, k) => ({ nom: PHE_NOMS[k], src: s, pts: base[k] + (E.ordre.indexOf(k) >= 0 ? PTS[E.ordre.indexOf(k)] : 0) }));
    R.push({ nom: "Toi", src: E.moi, pts: moi, toi: true }); R.sort((a, b) => b.pts - a.pts || (b.toi ? 1 : 0) - (a.toi ? 1 : 0));
    const max = R[0].pts, G = R.filter(x => x.pts === max), MED = ["🥇", "🥈", "🥉"];
    h = '<b>🧪 Le résultat (exemple)</b><div class="ph-zone"><p class="ph-banniere">🏆 ' + (G.length > 1 ? "Ex aequo ! " + G.map(x => x.nom).join(" et ") + " gagnent le concours photo : +2 points chacun dans la course au roi de Noël !" : (G[0].toi ? "Tu gagnes" : G[0].nom + " gagne") + " le concours photo : +2 points dans la course au roi de Noël !") + "</p>" +
      '<ol class="ph-res">' + R.map((x, k) => '<li class="' + (x.pts === max ? "or" : "") + '">' + img(x.src) + '<span class="ph-rl"><b>' + (x.pts === max ? "🥇" : MED[k] || k + 1 + "e") + " " + x.nom + "</b><small>" + x.pts + " pts</small></span></li>").join("") + "</ol>" +
      '<p class="ph-quand">📸 Sa photo devient la carte postale du mois : Podium › 🗄️ Vitrine.</p></div>' +
      '<small class="ph-essai-note">🧪 Les points des 4 autres sont inventés ; ton classement y est ajouté. Rien n\'a été envoyé, ta vraie photo n\'a pas bougé.</small>' +
      '<div class="btn-row"><button class="btn ghost" type="button" data-phe-refaire>🔁 Recommencer</button><button class="btn acc" type="button" data-phe-fin>✓ Terminer l\'essai</button></div>';
  }
  o.innerHTML = '<div class="ph-ap-c">' + h + "</div>";
  const c = o.querySelector(".ph-ap-c"); if (c) c.scrollTop = avant === etape ? st : 0;   // classer une photo ne fait pas remonter la fenêtre
}
function photoEssaiClic(e) {
  const x = e.target.closest("button"), E = PHOTO_ESSAI; if (!x || x.disabled || !E) return;
  if (x.dataset.pheRefaire !== undefined) { document.querySelectorAll(".ph-essai-ov").forEach(o => o.remove()); E.moi = null; E.ordre = []; photoBarre(); return; }
  if (x.dataset.pheSuite !== undefined) { photoEssaiEcran("vote"); return; }
  if (x.dataset.pheClasser !== undefined) { const k = +x.dataset.pheClasser, i = E.ordre.indexOf(k); if (i >= 0) E.ordre.splice(i, 1); else if (E.ordre.length < 4) E.ordre.push(k); photoEssaiEcran("vote"); return; }
  if (x.dataset.pheVoter !== undefined) { if (E.ordre.length === 4) photoEssaiEcran("resultat"); return; }
  if (x.dataset.pheFin !== undefined) { photoQuitter(); toast("🧪 Essai terminé : rien n'a été envoyé."); }
}
/* ---------- 📸 les cartes postales (vitrine) ---------- */
async function photoChargerCartes() {
  if (PHOTO_CP && Date.now() - PHOTO_CP_T < 600000) return PHOTO_CP;
  const r = await posterAdmin({ action: "photo", op: "cartes" }).catch(() => null);
  if (r && r.ok) { PHOTO_CP = r.cartes || []; PHOTO_CP_T = Date.now(); }
  return PHOTO_CP;
}
/** la rubrique de la vitrine : rien tant qu'aucune carte postale n'existe */
function htmlCartesPostales() {
  if (PHOTO_CP === null) { if (typeof SOURCE !== "undefined" && SOURCE === "api") photoChargerCartes().then(l => { if (l && l.length && typeof rendreTrophees === "function" && document.querySelector(".mvit")) rendreTrophees(); }); return ""; }
  if (!PHOTO_CP.length) return "";
  return '<section class="ph-cp" id="ph-cp"><h3 class="s-h3">📸 Cartes postales <small>les photos gagnantes des concours photo</small></h3><div class="ph-cp-l">' + PHOTO_CP.map(c => '<figure class="ph-cp-it"><span class="ph-cadre"><img data-ph-cp="' + esc(c.id) + '" data-ph-tok="' + esc(c.tok) + '" alt="La carte postale de ' + esc(phMois(c.quand)) + '"></span><figcaption><b>' + esc(phMois(c.quand)) + "</b><small>📸 " + esc(c.gagnant) + (c.exaequo ? " · ex aequo" : "") + (c.carte ? " · " + esc(c.carte) : "") + "</small></figcaption></figure>").join("") + "</div></section>";
}
function photoRemplirCartes() { document.querySelectorAll("img[data-ph-cp]:not([src])").forEach(async im => { const u = await photoImage(im.dataset.phCp, im.dataset.phTok); if (u && im.isConnected) im.src = u; }); }
/** le lien discret, en bas des stats du mois */
function htmlLienCartesPostales() { if (PHOTO_CP === null && typeof SOURCE !== "undefined" && SOURCE === "api") photoChargerCartes().then(l => { if (l && l.length && typeof rendreTrophees === "function" && vueActive() === "trophees") rendreTrophees(); });
  return PHOTO_CP && PHOTO_CP.length ? '<p class="ph-lien"><button type="button" class="lien" data-ph-cartes>📸 Les cartes postales des concours photo ›</button></p>' : ""; }
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-ph-cartes]"); if (!b) return;
  if (typeof ouvrirVitrine === "function") { ouvrirVitrine("montrer"); setTimeout(() => { const s = document.getElementById("ph-cp"); if (s) s.scrollIntoView({ block: "start", behavior: typeof reduit !== "undefined" && reduit ? "auto" : "smooth" }); }, 120); } });
new MutationObserver(() => { if (document.querySelector("img[data-ph-cp]:not([src])")) photoRemplirCartes(); }).observe(document.documentElement, { childList: true, subtree: true });
