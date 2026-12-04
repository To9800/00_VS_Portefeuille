/* ---------- v22.14 (Théo, 04/12/2026) · 🏆 LES VERSUS AWARDS 2027 ----------
   Le 15 décembre 2027 : une annonce, puis un vote en 3 temps (2 minutes) :
     🗺️ la plus belle carte 2D et 🌐 la plus belle carte 3D : un petit tournoi de duels (deux cartes, on touche la préférée ; 13 cartes = 12 duels),
     🎮 le petit jeu de l'année (un parmi les 36), puis 💬 un mot libre facultatif (lu par l'admin seul, sans nom).
   Ouvert du 15 au 31 décembre 2027 (on peut revoter), anonyme ; résultats en % à partir du 1er janvier 2028 dans 🎮 Jeux › 📊 Stats.
   🎬 La galerie des cartes : chaque monde en 2D et en 3D, côte à côte, pour mettre le travail en avant.
   Les photos des cartes sont fixes (img/awards/, faites par outils-tests/photos-awards.js) : rien de lourd à charger pendant les duels.
   Pour l'instant réservé à l'admin (AW_JOUEURS = false, et pareil côté serveur : Awards.js, VS_AW_JOUEURS) ; l'aperçu admin n'envoie rien.
   Serveur : action « awards » (op « etat » : lecture ; op « voter »). Test : outils-tests/tawards.js */
const AW_JOUEURS = false;
const AW = { annee: 2027, ouvre: 20271215, ferme: 20271231, resultats: 20280101 };
const AW_CARTES = ["abudhabi", "silverstone", "djeddah", "melbourne", "suzuka", "miami", "montreal", "bahrein", "spa", "lasvegas", "singapour", "interlagos", "monza"];
const AW_MOIS = ["janv.", "févr.", "mars", "avril", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
let AWS = { srv: null, charge: false, t: 0 }, AWV = null;   // AWS : ce que dit le serveur ; AWV : le vote en cours (gardé tant que l'appli est ouverte)

function awVisible() { return (adminActif() && !vueJoueur()) || AW_JOUEURS; }
function awOuvert() { const a = aujNum(); return a >= AW.ouvre && a <= AW.ferme; }
function awImg(c, v) { return "img/awards/" + c + "-" + v + ".webp"; }
function awNomCarte(c) { const G = GPS[c] || {}; return (G.drap ? G.drap + " " : "") + (G.ville || c); }
function awQuand(c) { const i = CAL_GP.indexOf(c); return i < 0 ? "Chauffe · déc. 2026" : AW_MOIS[i] + " 2027"; }
/** les 36 petits jeux, mois par mois : [[mois, [id, id, id]], …] */
function awJeux() { const l = []; for (let i = 0; i < 12; i++) { const m = 202701 + i, ids = [2, 3, 4].map(s => typeof semJeuApercu === "function" ? semJeuApercu(m, s) : null).filter(id => id && SEM_DEFS[id]); if (ids.length) l.push([i, ids]); } return l; }
function awNomJeu(id) { const d = (typeof SEM_DEFS !== "undefined" && SEM_DEFS[id]) || {}; return (d.ico ? d.ico + " " : "") + (d.nom || id); }

/* ---------- le tournoi : 13 cartes mélangées, deux par deux ; la carte seule passe au tour suivant ; 12 duels jusqu'à la préférée ---------- */
function awTournoi() { const l = AW_CARTES.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return awAvancer({ tour: l, i: 0, suivants: [], duels: [], champ: null }); }
function awAvancer(T) {
  for (;;) { if (T.champ) return T;
    if (T.i + 1 < T.tour.length) return T;   // un duel à jouer
    if (T.i < T.tour.length) T.suivants.push(T.tour[T.i]);   // la carte seule passe
    if (T.suivants.length === 1) { T.champ = T.suivants[0]; return T; }
    T.tour = T.suivants; T.suivants = []; T.i = 0; }
}
function awDuel(T) { return T.champ ? null : [T.tour[T.i], T.tour[T.i + 1]]; }
function awChoisir(T, w) { const [a, b] = awDuel(T); T.duels.push([a, b, w]); T.suivants.push(w); T.i += 2; return awAvancer(T); }
const AW_NDUELS = AW_CARTES.length - 1;

/* ---------- le serveur ---------- */
async function awCharger(force) {
  if (AWS.charge || (!force && AWS.srv && Date.now() - AWS.t < 60000)) return AWS.srv;
  AWS.charge = true;
  try { const r = await posterAdmin({ action: "awards", op: "etat" }); if (r && r.ok) { AWS.srv = r; AWS.t = Date.now(); } } catch (e) { /* on réessaiera */ } finally { AWS.charge = false; }
  return AWS.srv;
}

/* ---------- 🏁 la carte sur la page Course (15 → 31 décembre) et l'annonce, une fois ---------- */
function htmlAwards() {
  if (!awVisible() || !awOuvert()) return "";
  if (!AW_ESSAIS) { AW_ESSAIS = 1; setTimeout(awAnnonceUneFois, 900); }
  const fait = AWS.srv && AWS.srv.monVote;
  return '<div><h3 class="s-h3">🏆 Les Versus Awards <small>' + AW.annee + "</small></h3></div>" +
    '<div class="c-action aw-carte"><p>Vote pour <b>la plus belle carte 2D</b>, <b>la plus belle carte 3D</b> et <b>le petit jeu de l\'année</b>. 3 minutes, anonyme, jusqu\'au 31 décembre. Résultats le 1<sup>er</sup> janvier. <small>(En plus du 🗳️ Coup de la saison, plus bas.)</small></p>' +
    '<button class="btn acc" type="button" data-aw-ouvrir>' + (fait ? "✓ Revoir ou changer mon vote" : "🏆 Voter") + "</button></div>";
}
let AW_ESSAIS = 0;
function awAnnonceUneFois() {
  const k = "versus.awAnnonce." + AW.annee;
  if (!awVisible() || !awOuvert() || stock.get(k) || document.querySelector(".aw-ov")) return;
  if (document.querySelector(".revel, .tuto, .regles")) { if (AW_ESSAIS++ < 40) setTimeout(awAnnonceUneFois, 3000); return; }   // une autre fenêtre est ouverte : on attend qu'elle se ferme
  stock.set(k, "1"); ouvrirAwards({ annonce: true });
}

/* ---------- l'écran ---------- */
/** o.apercu : aperçu admin (rien n'est envoyé) ; o.annonce : ouverture par l'annonce du 15 décembre ; o.etape : « galerie » ou « res » */
function ouvrirAwards(o) {
  o = o || {}; document.querySelectorAll(".aw-ov").forEach(x => x._fermer ? x._fermer() : x.remove());
  if (!AWV || AWV.apercu !== !!o.apercu) AWV = { apercu: !!o.apercu, etape: "intro", d2: null, d3: null, j: null, m: "", pile: [] };
  if (o.etape) AWV.etape = o.etape; else if (AWV.etape === "aw_fin" || AWV.etape === "res" || AWV.etape === "galerie") AWV.etape = "intro";
  AWV.annonce = !!o.annonce;
  const ov = document.createElement("div"); ov.className = "regles aw-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Versus Awards " + AW.annee);
  ov.innerHTML = '<div class="rg-c"><div class="rg-h"><b>🏆 Versus Awards ' + AW.annee + (AWV.apercu ? ' <small class="aw-ap">aperçu</small>' : "") + '</b><button class="icon-btn rg-x" type="button" aria-label="Fermer">✕</button></div><div class="rg-corps aw-corps"></div></div>';
  document.body.appendChild(ov);
  const fermer = () => { ov.remove(); document.removeEventListener("keydown", clavier); }; ov._fermer = fermer;
  const clavier = ev => { if (ev.key === "Escape") fermer(); };
  document.addEventListener("keydown", clavier);
  ov.querySelector(".rg-x").addEventListener("click", fermer); ov.addEventListener("click", ev => { if (ev.target === ov) fermer(); });
  ov.addEventListener("click", ev => awClic(ev, ov));
  ov.addEventListener("input", ev => { if (ev.target.matches("[data-aw-mot]")) { AWV.m = ev.target.value.slice(0, 280); const n = ov.querySelector(".aw-n"); if (n) n.textContent = AWV.m.length + " / 280"; } });
  awRendre(ov);
  if (!AWV.apercu) awCharger().then(() => { if (ov.isConnected && (AWV.etape === "intro" || AWV.etape === "res")) awRendre(ov); });
}
function awRendre(ov) {
  const c = ov.querySelector(".aw-corps"), e = AWV.etape;
  c.innerHTML = e === "intro" ? awHtmlIntro() : e === "d2" || e === "d3" ? awHtmlDuel(e) : e === "fin2" || e === "fin3" ? awHtmlChamp(e === "fin2" ? "d2" : "d3") :
    e === "jeu" ? awHtmlJeu() : e === "mot" ? awHtmlMot() : e === "aw_fin" ? awHtmlMerci() : e === "galerie" ? awHtmlGalerie() : e === "res" ? awHtmlResOv() : "";
  c.scrollTop = 0;
  if (e === "d2" || e === "d3") { const T = AWV[e], d = awDuel(T); if (d && T.tour[T.i + 2]) [T.tour[T.i + 2], T.tour[T.i + 3]].filter(Boolean).forEach(x => { const i = new Image(); i.src = awImg(x, e === "d2" ? "2d" : "3d"); }); }
  const f = c.querySelector("[data-aw-focus]"); if (f) try { f.focus({ preventScroll: true }); } catch (x) { /* rien */ }
}
function awHtmlIntro() {
  const S = AWS.srv, fait = !AWV.apercu && S && S.monVote, clos = !AWV.apercu && !awOuvert();
  return '<div class="aw-intro">' + (AWV.annonce ? '<p class="aw-tag">📣 Nouveau</p>' : "") +
    "<h4>Les plus belles cartes de l'année, c'est vous qui choisissez</h4>" +
    '<ol class="aw-etapes"><li><span aria-hidden="true">🗺️</span><b>La plus belle carte 2D</b><small>12 duels rapides : touche la carte que tu préfères</small></li>' +
    '<li><span aria-hidden="true">🌐</span><b>La plus belle carte 3D</b><small>12 duels, vue d\'hélicoptère</small></li>' +
    '<li><span aria-hidden="true">🎮</span><b>Le petit jeu de l\'année</b><small>un seul parmi les 36</small></li>' +
    '<li><span aria-hidden="true">💬</span><b>Un mot, si tu veux</b><small>ce que tu as préféré en ' + AW.annee + "</small></li></ol>" +
    '<p class="info">🤫 Anonyme : personne ne voit ton vote, seulement les totaux en %. ' + (AWV.apercu ? "Aperçu admin : rien n'est envoyé." : "Tu peux revoter jusqu'au 31 décembre. Résultats le 1<sup>er</sup> janvier dans 🎮 Jeux › 📊 Stats.") +
    (S && S.participants ? " " + S.participants + (S.participants > 1 ? " pilotes ont" : " pilote a") + " déjà voté." : "") + "</p>" +
    (fait ? '<p class="aw-ok">✓ Tu as voté' + (fait.d2 && fait.d2.length ? " · carte 2D : <b>" + esc(awNomCarte(fait.d2[fait.d2.length - 1][2])) + "</b>" : "") + (fait.d3 && fait.d3.length ? " · carte 3D : <b>" + esc(awNomCarte(fait.d3[fait.d3.length - 1][2])) + "</b>" : "") + "</p>" : "") +
    (clos ? '<p class="info">Le vote est clos.</p>' : '<button class="btn acc aw-go" type="button" data-aw="go" data-aw-focus>' + (fait ? "Revoter" : "C'est parti") + " ▸</button>") +
    '<button class="btn aw-gal" type="button" data-aw="galerie">🎬 La galerie des cartes</button>' +
    (AWV.apercu ? '<button class="btn aw-gal" type="button" data-aw="res">📊 Les résultats (inventés)</button>' : "") + "</div>";
}
function awHtmlDuel(cat) {
  const T = AWV[cat], d = awDuel(T), v = cat === "d2" ? "2d" : "3d", n = T.duels.length + 1;
  return '<div class="aw-duel-t" tabindex="-1" data-aw-focus aria-label="' + (cat === "d2" ? "Carte 2D" : "Carte 3D") + ", duel " + n + " sur " + AW_NDUELS + ' : laquelle est la plus belle ?"><b>' + (cat === "d2" ? "🗺️ La plus belle carte 2D" : "🌐 La plus belle carte 3D") + "</b><small>étape " + (cat === "d2" ? 1 : 2) + " / 4 · duel " + n + " / " + AW_NDUELS + "</small></div>" +
    '<div class="aw-barre" aria-hidden="true"><i style="width:' + Math.round(100 * (n - 1) / AW_NDUELS) + '%"></i></div>' +
    '<p class="aw-q">Laquelle est la plus belle ? Touche-la.</p><div class="aw-duo">' +
    d.map(c => '<button type="button" class="aw-c" data-aw-pick="' + c + '" aria-label="' + esc(awNomCarte(c)) + '"><img src="' + awImg(c, v) + '" alt="" width="960" height="600" decoding="async"><span>' + esc(awNomCarte(c)) + "<small>" + esc(awQuand(c)) + "</small></span></button>").join('<span class="aw-vs" aria-hidden="true">VS</span>') + "</div>" +
    (AWV.pile.length ? '<button type="button" class="aw-lien" data-aw="annuler">↩︎ Revenir au duel d\'avant</button>' : "");
}
function awHtmlChamp(cat) {
  const c = AWV[cat].champ, v = cat === "d2" ? "2d" : "3d";
  return '<div class="aw-champ"><p class="aw-tag">👑 Ta préférée en ' + v.toUpperCase() + "</p>" + '<img src="' + awImg(c, v) + '" alt="" width="960" height="600"><h4>' + esc(awNomCarte(c)) + "</h4><small>" + esc(awQuand(c)) + "</small>" +
    '<button class="btn acc" type="button" data-aw="suite" data-aw-focus>' + (cat === "d2" ? "Suivant : la 3D ▸" : "Suivant : le petit jeu ▸") + "</button>" +
    '<button type="button" class="aw-lien" data-aw="annuler">↩︎ Revenir au dernier duel</button></div>';
}
function awHtmlJeu() {
  return '<div class="aw-duel-t"><b>🎮 Le petit jeu de l\'année</b><small>un seul</small></div><p class="aw-q">Celui que tu as le plus aimé :</p>' +
    awJeux().map(([i, ids]) => '<div class="aw-mois"><span>' + AW_MOIS[i] + '</span><div class="chips" role="group" aria-label="' + AW_MOIS[i] + '">' +
      ids.map(id => '<button type="button" class="chip" data-aw-jeu="' + id + '" aria-pressed="' + (AWV.j === id) + '">' + esc(awNomJeu(id)) + "</button>").join("") + "</div></div>").join("") +
    '<div class="aw-pied"><button class="btn acc" type="button" data-aw="jeuok"' + (AWV.j ? "" : " disabled") + ">" + (AWV.j ? "Valider ▸" : "Choisis un jeu") + '</button><button type="button" class="aw-lien" data-aw="sansjeu">Je ne sais pas, passer</button></div>';
}
function awHtmlMot() {
  return '<div class="aw-duel-t"><b>💬 Un mot, si tu veux</b><small>facultatif</small></div>' +
    '<p class="aw-q">Ce que tu as préféré en ' + AW.annee + ", ou une idée pour " + (AW.annee + 1) + " :</p>" +
    '<textarea class="aw-mot" data-aw-mot maxlength="280" rows="4" placeholder="Ex. : la course de Noël en 3D !" data-aw-focus>' + esc(AWV.m) + '</textarea><small class="aw-n">' + AWV.m.length + " / 280</small>" +
    '<p class="info">Lu seulement par l\'organisateur, sans ton nom.</p>' +
    '<div class="aw-pied"><button class="btn acc" type="button" data-aw="envoyer">' + (AWV.apercu ? "Terminer (aperçu : rien n'est envoyé)" : "🏆 Envoyer mon vote") + "</button></div>";
}
function awHtmlMerci() {
  return '<div class="aw-champ"><p class="aw-tag">🏆 Merci !</p><h4>' + (AWV.apercu ? "Fin de l'aperçu" : "Ton vote est enregistré") + "</h4>" + (AWV.apercu ? '<p class="info">Aperçu : rien n\'a été envoyé.</p>' : "") +
    '<div class="aw-trio">' + [["d2", "2d"], ["d3", "3d"]].map(([k, v]) => '<figure><img src="' + awImg(AWV[k].champ, v) + '" alt="" width="960" height="600"><figcaption>' + v.toUpperCase() + " · " + esc(awNomCarte(AWV[k].champ)) + "</figcaption></figure>").join("") + "</div>" +
    (AWV.j ? '<p>🎮 ' + esc(awNomJeu(AWV.j)) + "</p>" : "") +
    '<p class="info">Résultats le 1<sup>er</sup> janvier ' + (AW.annee + 1) + " dans 🎮 Jeux › 📊 Stats. Tu peux revoter jusqu'au 31 décembre.</p>" +
    '<button class="btn" type="button" data-aw="galerie">🎬 La galerie des cartes</button>' + (AWV.apercu ? '<button class="btn" type="button" data-aw="res">📊 Les résultats (inventés)</button>' : "") + '<button class="btn acc" type="button" data-aw="fermer">Fermer ✓</button></div>';
}
function awHtmlGalerie() {
  return '<div class="aw-duel-t"><b>🎬 La galerie des cartes</b><small>' + AW_CARTES.length + " mondes, en 2D et en 3D</small></div>" +
    '<button type="button" class="aw-lien" data-aw="retour" data-aw-focus>‹ Retour</button>' +
    AW_CARTES.map(c => { const G = GPS[c] || {};
      return '<section class="aw-gm"><h5>' + esc(awNomCarte(c)) + " <small>" + esc(awQuand(c)) + "</small></h5>" + (G.txt ? "<p>" + esc(G.txt) + "</p>" : "") +
        '<div class="aw-gm-i"><figure><img src="' + awImg(c, "2d") + '" alt="" loading="lazy" width="960" height="600"><figcaption>🗺️ Carte 2D</figcaption></figure><figure><img src="' + awImg(c, "3d") + '" alt="" loading="lazy" width="960" height="600"><figcaption>🌐 Carte 3D</figcaption></figure></div></section>'; }).join("");
}

/* ---------- les résultats : en % de duels gagnés, et le nombre de fois « championne » (la préférée d'un votant) ---------- */
function awResInventes() {
  const h = s => { let x = 7; for (const ch of s) x = (x * 31 + ch.charCodeAt(0)) % 9973; return x; };
  const cat = v => AW_CARTES.map(c => ({ c, pct: 20 + h(c + v) % 75, champ: h(v + c) % 3 })).sort((a, b) => b.champ - a.champ || b.pct - a.pct);
  const J = awJeux().flatMap(x => x[1]).slice(0, 36).map(j => ({ j, w: h(j) % 9 })).filter(x => x.w > 6).slice(0, 4), t = J.reduce((s, x) => s + x.w, 0) || 1;
  return { participants: 5, d2: cat("2d"), d3: cat("3d"), jeux: J.map(x => ({ j: x.j, pct: Math.round(100 * x.w / t) })), invente: true };
}
function htmlAwRes(r, mots) {
  if (!r || !r.participants) return '<p class="info">Personne n\'a voté.</p>';
  const MED = ["🥇", "🥈", "🥉"], cat = (k, v, t) => { const l = r[k] || []; if (!l.length) return "";
    return '<div class="aw-rs"><h5>' + t + "</h5>" + '<div class="aw-pod">' + l.slice(0, 3).map((x, i) => '<figure class="p' + (i + 1) + '"><img src="' + awImg(x.c, v) + '" alt="" loading="lazy" width="960" height="600"><figcaption><b>' + MED[i] + " " + esc(awNomCarte(x.c)) + "</b><small>" + (x.champ ? "👑 préférée de " + x.champ + " pilote" + (x.champ > 1 ? "s" : "") + " · " : "") + x.pct + " % de duels gagnés</small></figcaption></figure>").join("") + "</div>" +
      (l.length > 3 ? "<details><summary>Tout le classement</summary><ol class=\"aw-l\" start=\"4\">" + l.slice(3).map(x => "<li><span>" + esc(awNomCarte(x.c)) + '</span><i style="--p:' + x.pct + '%"></i><b>' + x.pct + " %</b></li>").join("") + "</ol></details>" : "") + "</div>"; };
  return '<p class="info">' + r.participants + " pilote" + (r.participants > 1 ? "s ont" : " a") + " voté ; chacun a fait 12 duels par catégorie. 👑 = la préférée d'un pilote." + (r.invente ? " <b>Résultats inventés (aperçu).</b>" : "") + "</p>" +
    cat("d2", "2d", "🗺️ La plus belle carte 2D") + cat("d3", "3d", "🌐 La plus belle carte 3D") +
    ((r.jeux || []).length ? '<div class="aw-rs"><h5>🎮 Le petit jeu de l\'année</h5><ol class="aw-l">' + r.jeux.map((x, i) => "<li><span>" + (MED[i] || "") + " " + esc(awNomJeu(x.j)) + '</span><i style="--p:' + x.pct + '%"></i><b>' + x.pct + " %</b></li>").join("") + "</ol></div>" : "") +
    (mots && mots.length ? '<div class="aw-rs"><h5>💬 Vos mots <small>admin seul, sans nom</small></h5><ul class="aw-mots">' + mots.map(m => "<li>« " + esc(m) + " »</li>").join("") + "</ul></div>" : "");
}
function awHtmlResOv() {
  const r = AWV.apercu ? awResInventes() : AWS.srv && AWS.srv.res;
  return '<div class="aw-duel-t"><b>📊 Les résultats</b><small>Versus Awards ' + AW.annee + '</small></div><button type="button" class="aw-lien" data-aw="retour" data-aw-focus>‹ Retour</button>' +
    (r ? htmlAwRes(r, AWV.apercu ? ["La course de Noël en 3D, incroyable !", "Le petit jeu des hiboux, j'y ai passé des heures."] : AWS.srv.mots) : '<p class="info">Les résultats arrivent le 1<sup>er</sup> janvier.</p>');
}
/** 📊 dans 🎮 Jeux › Stats, à partir du 1er janvier 2028 */
function htmlAwardsStats() {
  if (!awVisible() || aujNum() < AW.resultats) return "";
  const S = AWS.srv; if (!S) awCharger().then(s => { const el = document.getElementById("aw-stats"); if (el && s) el.innerHTML = awStatsCorps(s); });
  return '<section class="jx-bloc aw-stats" id="aw-stats">' + (S ? awStatsCorps(S) : '<h4>🏆 Versus Awards ' + AW.annee + '</h4><p class="info">Chargement…</p>') + "</section>";
}
function awStatsCorps(S) { return "<h4>🏆 Versus Awards " + AW.annee + "</h4>" + (S.res ? htmlAwRes(S.res, S.mots) : '<p class="info">Résultats indisponibles pour l\'instant.</p>') + '<button class="btn" type="button" data-aw-galerie>🎬 La galerie des cartes</button>'; }

/* ---------- les gestes ---------- */
function awClic(ev, ov) {
  const b = ev.target.closest("[data-aw], [data-aw-pick], [data-aw-jeu]"); if (!b || !ov.contains(b)) return;
  const a = b.dataset.aw, sauver = () => AWV.pile.push(JSON.stringify({ etape: AWV.etape, d2: AWV.d2, d3: AWV.d3 }));
  if (b.dataset.awPick) { const cat = AWV.etape; if (cat !== "d2" && cat !== "d3" || ov.querySelector(".aw-c.pris")) return;   // un seul choix à la fois (double toucher rapide)
    sauver(); b.classList.add("pris"); ov.querySelectorAll(".aw-c").forEach(x => { if (x !== b) x.classList.add("perdu"); });
    setTimeout(() => { awChoisir(AWV[cat], b.dataset.awPick); if (AWV[cat].champ) AWV.etape = cat === "d2" ? "fin2" : "fin3"; awRendre(ov); }, ANIM ? 280 : 0); return; }
  if (b.dataset.awJeu) { AWV.j = b.dataset.awJeu; ov.querySelectorAll("[data-aw-jeu]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));   // sans tout redessiner : la puce choisie reste à sa place
    const ok = ov.querySelector('[data-aw="jeuok"]'); if (ok) { ok.disabled = false; ok.textContent = "Valider ▸"; } return; }
  if (a === "go") { AWV.d2 = awTournoi(); AWV.d3 = awTournoi(); AWV.pile = []; AWV.etape = "d2"; }
  else if (a === "annuler") { const p = AWV.pile.pop(); if (p) { const x = JSON.parse(p); AWV.etape = x.etape; AWV.d2 = x.d2; AWV.d3 = x.d3; } }
  else if (a === "suite") { sauver(); AWV.etape = AWV.etape === "fin2" ? "d3" : "jeu"; }
  else if (a === "jeuok" || a === "sansjeu") { if (a === "sansjeu") AWV.j = null; AWV.etape = "mot"; }
  else if (a === "galerie") { AWV.retour = AWV.etape; AWV.etape = "galerie"; }
  else if (a === "res") { AWV.retour = AWV.etape; AWV.etape = "res"; }
  else if (a === "retour") AWV.etape = AWV.retour || "intro";
  else if (a === "envoyer") { awEnvoyer(ov, b); return; }
  else if (a === "fermer") { ov.querySelector(".rg-x").click(); return; }
  awRendre(ov);
}
async function awEnvoyer(ov, b) {
  if (AWV.apercu) { AWV.etape = "aw_fin"; awRendre(ov); return; }
  b.disabled = true; b.textContent = "Envoi…";
  const r = await posterAdmin({ action: "awards", op: "voter", d2: AWV.d2.duels, d3: AWV.d3.duels, j: AWV.j, m: AWV.m });
  if (r && r.ok) { if (r.awards) { AWS.srv = r.awards; AWS.t = Date.now(); } toast(r.message || "Vote enregistré."); AWV.etape = "aw_fin"; if (ov.isConnected) awRendre(ov); rendreTrophees(); }
  else { toast((r && r.message) || "Envoi impossible : réessaie."); b.disabled = false; b.textContent = "🏆 Envoyer mon vote"; }
}
document.addEventListener("click", ev => {
  if (ev.target.closest("[data-aw-ouvrir]")) ouvrirAwards();
  else if (ev.target.closest("[data-aw-galerie]")) ouvrirAwards({ etape: "galerie" });
});
