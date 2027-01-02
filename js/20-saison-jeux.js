/* ============================================================
   Versus · 🎮 LE CLASSEMENT DES JEUX DE LA SAISON 2027 (v22.08, 04/12/2026 ; décisions de Théo des 02/12 et 03/12, détails tranchés par Claude le 04/12)
   Deux classements séparés, sans classement général : 🏁 Bourse (inchangé) et 🎮 Jeux (ici). Chaque mois :
   · tous les jeux du mois valent 5 · 3 · 2 · 1 (Théo, 05/12/2026 ; avant, grand jeu 10 · 6 · 4 · 2) : · 🎮 grand jeu du mois ; · 🗝️ chasse au trésor ;
     · 🎲 le petit jeu du mois (un seul, du 16 à la fin du mois) ; la chasse ouvre le 8 (Théo, 01/01/2027 : la fouille et le petit jeu échangés).
   Égalité : le plus de victoires (1res places), puis le meilleur total au grand jeu. Le mois en cours est provisoire.
   Tout est calculé par le SERVEUR (V136, JeuxSaison.js, action « jeux ») : l'appli ne fait qu'afficher (jamais un montant).
   Place : 🎮 Jeux › 🏆 Classement, en haut ; à partir de 2027, le roi de Noël part dans « 📜 Mois passés ».
   ✅ DRAPEAU : JXS_ADMIN_SEUL = false, ouvert à tous (Théo, 12/12/2026 : « publie tout pour tout le monde, mais que ça ne s'affiche qu'à la bonne date »).
   🗓️ La date décide seule (JXS_DEBUT) : dès le 1er janvier 2027, tout le monde voit le vrai classement ; avant, un joueur ne voit RIEN (jamais l'exemple inventé),
   l'admin seul (mode admin, « Tout afficher », hors « vue joueur ») voit un EXEMPLE inventé, et c'est écrit dessus.
   ============================================================ */
const JXS_ADMIN_SEUL = false;   // ouvert à tous, Théo, 12/12/2026 : plus aucun réglage à changer, seule la date compte (jxsVisible)
const JXS = { r: null, t: 0, charge: false, nom: "", regles: false, vue: "jour", mois: {}, ferme: [] };   // vue : la courbe jour par jour ou mois par mois ; mois : les mois dépliés à la main
/* ⚡ v22.14 : la dernière copie du classement des jeux (le mien, sur ce téléphone) s'affiche tout de suite ; le serveur la remplace dès qu'il répond */
const JXS_COPIE = "versus.jxsCopie";
try { const c = JSON.parse(stock.get(JXS_COPIE) || "null"); if (c && c.ok && Array.isArray(c.classement)) JXS.r = c; } catch (e) { /* copie illisible : ignorée */ }
document.addEventListener("DOMContentLoaded", () => { try { if (jxsVisible() && jxsSaison()) chargerJxs(); } catch (e) { /* au premier affichage */ } });   // demandé dès l'ouverture, en même temps que le reste
const JXS_DEBUT = 20270101;
function jxsSaison() { try { return aujNum() >= JXS_DEBUT; } catch (e) { return false; } }
/* v22.85 (répétition, n° 10) : en « Le réel », l'admin voit comme un joueur (plus d'exemple inventé) ; l'exemple reste en « Tout afficher » et la simulation par date */
function jxsVisible() { try { return typeof jxActif === "function" && jxActif() && (jxsSaison() || (adminActif() && !vueJoueur() && apercuSaison())); } catch (e) { return false; } }   // v22.09 (Théo, 04/12) : tout le monde le 1er janvier 2027, tout seul ; avant, l'aperçu (exemple) pour l'admin seul, v22.11 : seulement quand le mode admin est allumé
/** 🎲 un tirage pseudo-aléatoire RÉPÉTABLE (même graine = mêmes nombres) : l'exemple inventé est le même à chaque ouverture */
function jxsAlea(g) { let a = g >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** les mêmes règles que le serveur (JeuxSaison.js) : rangs « olympiques » du classement de la saison, 5 · 3 · 2 · 1, classement (points, puis victoires, puis grand jeu) ;
 *  dans un jeu du mois, une place par pilote (grand jeu compris depuis le 16/12/2026 : à égalité, le premier arrivé) */
const JXS_BAREME = [5, 3, 2, 1];
function jxsRangs(l, val) { let r = 0; return l.map((x, k) => { if (k === 0 || val(x) !== val(l[k - 1])) r = k + 1; return { nom: x.nom, rang: r }; }); }
function jxsPoints(rangs) { const o = {}; rangs.forEach(x => { const p = JXS_BAREME[x.rang - 1] || 0; if (p) o[x.nom] = p; }); return o; }
function jxsClasser(mois, n) {
  const l = n.map(x => ({ nom: x, pts: 0, victoires: 0, grand: 0 }));
  mois.forEach(M => l.forEach(x => { x.pts += M.total[x.nom] || 0; x.victoires += M.victoires[x.nom] || 0; x.grand += M.grand ? M.grand.pts[x.nom] || 0 : 0; }));
  const cle = x => x.pts + "|" + x.victoires + "|" + x.grand;
  l.sort((a, b) => b.pts - a.pts || b.victoires - a.victoires || b.grand - a.grand || a.nom.localeCompare(b.nom));
  jxsRangs(l, cle).forEach((r, k) => { l[k].rang = r.rang; });
  l.forEach((x, k) => { x.exaequo = l.some((y, j) => j !== k && cle(y) === cle(x)); });
  return l;
}
/** 🛠️ L'EXEMPLE INVENTÉ (aperçu admin) : de vrais prénoms, de FAUX points, et c'est écrit dessus. Une saison crédible jusqu'au jour « jour » (aaaammjj),
 *  JOUR PAR JOUR (Théo, 05/12/2026 : « la courbe doit évoluer pendant le mois ») : chaque mois, 🎮 le grand jeu dès le 1er (octobre aussi depuis le 08/12/2026 : 🍬 la chaîne de la chocolaterie),
 *  🗝️ la fouille dès le 8, 🎲 le petit jeu dès le 16 ; les joueurs arrivent au fil des jours, les places provisoires bougent puis se figent le dernier jour.
 *  Même format que le serveur (mois, jours = le carnet du jour, classement). Décembre 2026 : janvier → 20 juin 2027 simulés ; en vue joueur à une date de 2027 : jusqu'à cette date. */
const JXS_EX_FIN = 20270620;
function jxsExemple(jour) {
  jour = jour || JXS_EX_FIN;
  const n = (D && D.personnes ? D.personnes.map(p => p.nom) : ["Théo", "Kévin", "Clément", "Devlin"]).slice(0, 5);
  const forme = n.map((x, i) => ({ nom: x, base: [3.2, 2.6, 2.2, 1.6, 1.2][i] || 1, pente: [-0.18, 0.12, 0.25, -0.02, 0.08][i] || 0 }));   // un leader qui s'essouffle, un 3e qui remonte : une vraie course
  const fin = Math.min(Math.floor(jour / 100), 202712), mois = [], jours = {};
  for (let m = 202701; m <= fin; m++) {
    const R = jxsAlea(m * 7 + n.length), k = m % 100 - 1, dern = new Date(Math.floor(m / 100), m % 100, 0).getDate(), enCours = m === Math.floor(jour / 100), jd = enCours ? Math.min(jour % 100, dern) : dern;
    /* un jeu du mois : qui y joue (valeur finale), le jour où il arrive, son écart provisoire (qui fond jusqu'à la fin du mois) */
    const jeu = (deb, part, type) => {
      const l = forme.filter(() => R() < part).map(f => ({ nom: f.nom, v: f.base + f.pente * k + R() * 2.4 })).sort((a, b) => b.v - a.v);
      l.forEach((x, i) => { x.a = type === "c" ? deb + Math.round((i + R()) * (dern - deb - 2) / Math.max(1, l.length)) : deb + Math.floor(R() * (dern - deb) * 0.6); x.b = (R() - 0.5) * 4; });   // 🗝️ la fouille : dans l'ordre où ils trouvent
      return { deb, type, l, ech: R() < 0.3 ? 1 : 4 };   // ech 1 : des égalités au grand jeu (départagées au premier arrivé)
    };
    const ptsJour = (G, d) => {
      if (!G || d < G.deb) return null;
      const f = Math.max(0, 1 - (d - G.deb) / Math.max(1, dern - G.deb)), l = G.l.filter(x => x.a <= d);
      if (G.type === "c") return jxsPoints(l.map((x, i) => ({ nom: x.nom, rang: i + 1 })));
      const v = l.map(x => ({ nom: x.nom, val: Math.round((x.v + x.b * f) * G.ech) })).sort((a, b) => b.val - a.val);
      return jxsPoints(v.map((x, i) => ({ nom: x.nom, rang: i + 1 })));   // 🥇 16/12/2026 : au grand jeu aussi, une place par pilote (à égalité, le premier arrivé)
    };
    const sans = typeof MJ_SANS_GRAND !== "undefined" && MJ_SANS_GRAND[m];   // 🌀 décembre 2027 : ni grand jeu ni petit jeu (les Failles, à part)
    const G = sans ? null : jeu(1, 0.92, "g"), P = sans ? null : jeu(8, 0.85, "p"), C = jeu(16, 0.7, "c");
    const totalJour = d => { const t = {}; [G, P, C].forEach(X => { const p = ptsJour(X, d); if (p) Object.keys(p).forEach(x => { t[x] = (t[x] || 0) + p[x]; }); }); return t; };
    const carnet = {}; for (let d = 1; d <= jd; d++) carnet[d] = totalJour(d); jours[m] = carnet;
    const g = ptsJour(G, jd), p = ptsJour(P, jd), c = ptsJour(C, jd), vic = {};
    [g, p, c].forEach(o => { if (o) Object.keys(o).forEach(x => { if (o[x] === JXS_BAREME[0]) vic[x] = (vic[x] || 0) + 1; }); });
    mois.push({ mois: m, fige: !enCours, grand: g ? { id: "exemple", pts: g, prov: enCours } : null,
      petits: p ? [{ cle: m + "-1", jeu: typeof semApercuJeu === "function" ? semApercuJeu(m) || "" : "", pts: p, prov: enCours }] : [],
      chasse: c ? { circuit: "exemple", pts: c, prov: enCours } : null, total: totalJour(jd), victoires: vic });
  }
  return { ok: true, exemple: true, ouvert: true, saison: 2027, aujourdhui: jour, fini: false, champions: [], classement: jxsClasser(mois, n), mois, jours };
}
async function chargerJxs() {
  if (!jxsSaison() || JXS.charge || (JXS.r && Date.now() - JXS.t < 120000) || typeof posterAdmin !== "function") return;
  JXS.charge = true;
  try { const r = await posterAdmin({ action: "jeux" }); if (r && r.ok && Array.isArray(r.classement)) { JXS.r = r; JXS.t = Date.now(); try { stock.set(JXS_COPIE, JSON.stringify(r)); } catch (e) { /* plein : tant pis */ } jxsRedessiner(); setTimeout(() => { try { if (typeof annoncerRoiFailles === "function") annoncerRoiFailles(); } catch (e) { } }, 1800);   /* 👑 le Roi des Failles 2027, une fois (js/3-podium.js) */ try { if (typeof f1Calculer === "function") f1Calculer(); } catch (e) { } setTimeout(() => { try { if (typeof annoncerLegendes === "function") annoncerLegendes(); } catch (e) { } }, 1500); } } catch (e) { /* on réessaiera */ } finally { JXS.charge = false; JXS.essai = true; }
}
/** ce que montre le bloc : { R, ex: "" | "dec" (aperçu de décembre) | "sim" (vue joueur à une date de 2027 : rien n'est demandé au serveur) } */
function jxsSource() {
  if (!jxsSaison()) return { R: jxsExemple(JXS_EX_FIN), ex: "dec" };
  let sim = false; try { sim = typeof jxSimAdmin === "function" && jxSimAdmin(); } catch (e) { }
  if (sim) return { R: jxsExemple(aujNum()), ex: "sim" };
  chargerJxs(); return { R: JXS.r, ex: "" };
}
function jxsRedessiner() { try { const z = document.querySelector("#v-trophees .jx-stats"); if (z && typeof jxOnglet === "function" && jxOnglet() === "classement") jxPatch(z, htmlJeuxOnglet()); } catch (e) { } }   // 📊 les stats 2027 viennent de la même réponse
const JXS_MOIS = ["janv.", "févr.", "mars", "avril", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
/* ---------- 📈 (Théo, 05/12/2026) LA COURSE AU CHAMPION DES JEUX : la même courbe que la course au roi de Noël (htmlCourbes, js/18-jeux.js :
   mêmes couleurs de pilote, « toi » devant, lecture au doigt, ⚡ le grand bond, ▶️ rejouer), en points cumulés de la saison.
   📆 Jour par jour (par défaut ; Théo : « elle doit évoluer PENDANT le mois ») : chaque jour, les points des mois finis + les points PROVISOIRES du mois en cours
   (le carnet du jour du serveur, action « jeux » → jours ; un jour sans ligne garde la valeur de la veille) ; le dernier jour d'un mois et aujourd'hui = les points
   du serveur (mois[].total) : le dernier point de chacun = ses points au classement. Le mois en cours est sur fond coloré, marqué « provisoire ».
   📅 Mois par mois : un point par mois. ---------- */
/** les étapes de la courbe : le départ (0 pour tous), puis chaque jour (vue « jour ») ou chaque mois (vue « mois ») ; prov = l'indice du 1er point du mois en cours */
function jxsEtapes(R, vue) {
  const noms = R.classement.map(x => x.nom), base = {}, pas = [{ m: 0, d: 0 }], S = noms.map(nom => ({ nom, v: [0] }));
  let prov = -1; noms.forEach(x => { base[x] = 0; });
  const pousse = (m, d, pts) => { pas.push({ m, d }); S.forEach(s => s.v.push(base[s.nom] + ((pts && pts[s.nom]) || 0))); };
  (R.mois || []).forEach(M => {
    const encours = !M.fige && Math.floor((R.aujourdhui || 0) / 100) === M.mois;
    if (encours && prov < 0) prov = pas.length;
    if (vue === "jour") {
      const dern = new Date(Math.floor(M.mois / 100), M.mois % 100, 0).getDate(), fin = encours ? Math.min(dern, R.aujourdhui % 100) : dern;
      const C = (R.jours && R.jours[M.mois]) || {}; let v = {};
      for (let d = 1; d <= fin; d++) { const l = C[d] || C[String(d)]; if (l && typeof l === "object") v = l; pousse(M.mois, d, d === fin ? M.total : v); }   // le dernier jour (ou aujourd'hui) : le total du serveur
    } else pousse(M.mois, 0, M.total);
    noms.forEach(x => { base[x] += (M.total && M.total[x]) || 0; });
  });
  return { pas, S, prov };
}
/** 📆 combien de jours de la saison ont eu au moins une partie (stats : act, jours joués de chacun) ; -1 si les stats ne le disent pas (alors rien n'est caché) */
function jxsJoursParties(R, ex) {
  try { const st = jxsStats(R, ex), L = Object.keys(st || {}).filter(m => st[m] && st[m].act && typeof st[m].act === "object"); if (!L.length) return -1;
    let n = 0; L.forEach(m => { let b = 0; Object.keys(st[m].act).forEach(x => { b |= Number(st[m].act[x] && st[m].act[x].j) | 0; }); for (; b; b &= b - 1) n++; }); return n; } catch (e) { return -1; }
}
function htmlJxsCourbe(R, ex) {
  const vue = JXS.vue === "mois" ? "mois" : "jour", E = jxsEtapes(R, vue), n = E.pas.length;
  const chips = '<div class="chips jxs-vues" role="group" aria-label="Comment lire la courbe">' + [["jour", "📆 Jour par jour"], ["mois", "📅 Mois par mois"]].map(v =>
    '<button type="button" class="chip" data-jxs-vue="' + v[0] + '" aria-pressed="' + (vue === v[0]) + '">' + v[1] + "</button>").join("") + "</div>";
  const tete = '<h4>📈 La course au champion des jeux <small>points cumulés de la saison, ' + (vue === "jour" ? "jour après jour" : "mois après mois") + (ex ? ' · <b class="jxs-ex">exemple inventé</b>' : "") + "</small></h4>";
  const bloc = c => '<div class="jx-bloc jx-graph jxs-g" data-jxb="jxs-g">' + tete + c + "</div>";
  const jp = vue === "jour" ? jxsJoursParties(R, ex) : -1;   // 📆 (Théo, 12/12/2026) la courbe jour par jour attend 3 jours de parties
  if (jp >= 0 && jp < 3) return bloc(chips + htmlCourbeAttente("📆 La courbe jour par jour arrive après 3 jours de parties (" + jp + " pour l'instant). En attendant : 📅 mois par mois.", true));
  if (n < 2 || E.S.every(s => !s.v.some(Boolean))) return bloc(htmlCourbeAttente("📈 La course se dessine dès les premiers points : 🎮 le grand jeu dès le 1er, 🗝️ la fouille le 8, 🎲 le petit jeu le 16.", true));
  const P = i => E.pas[i], nomL = m => MOIS_L[m % 100 - 1], maj = t => t.charAt(0).toUpperCase() + t.slice(1), estProv = i => E.prov >= 0 && i >= E.prov;
  const ticks = E.pas.map((p, i) => i > 0 && (vue === "mois" || p.d === 1) ? i : -1).filter(i => i >= 0);   // un repère au 1er de chaque mois
  const o = { min0: true, roi: true, fmt: jxPts, axe: v => String(v), ticks, prov: E.prov,
    xLong: i => JXS_MOIS[P(i).m % 100 - 1], xCourt: i => JXS_MOIS[P(i).m % 100 - 1],
    xLire: i => !i ? "Au départ" : (vue === "jour" ? "Le " + P(i).d + " " + nomL(P(i).m) : estProv(i) ? maj(nomL(P(i).m)) : "Fin " + nomL(P(i).m)) + (estProv(i) ? " (provisoire)" : ""),
    xBond: i => vue === "jour" ? "le " + P(i).d + " " + nomL(P(i).m) : "en " + nomL(P(i).m),
    aria: "Courbe des points cumulés du classement des jeux, " + (vue === "jour" ? "jour après jour" : "mois après mois") + ", de " + nomL(P(1).m) + " à " + nomL(P(n - 1).m) + (E.prov >= 0 ? " ; " + nomL(P(E.prov).m) + " provisoire" : "") + (ex ? " (exemple inventé)" : ""),
    aide: "touche la courbe pour lire " + (vue === "jour" ? "un jour" : "un mois") };
  // 🔀 combien de fois la tête a changé de mains (un seul en tête ; une égalité ne compte pas)
  let chef = "", chg = 0; for (let i = 1; i < n; i++) { const l = E.S.slice().sort((a, b) => b.v[i] - a.v[i]); if (!l[0].v[i] || (l[1] && l[1].v[i] === l[0].v[i])) continue; if (chef && l[0].nom !== chef) chg++; chef = l[0].nom; }
  const fait = chef ? '<p class="jx-gbt jxs-chg"><span aria-hidden="true">🔀</span> ' + (chg ? "La tête a changé de mains " + chg + " fois" : "<b>" + esc(chef) + "</b> mène depuis le début") + "</p>" : "";
  const mp = E.prov >= 0 ? P(E.prov).m : 0, dm = mp ? new Date(Math.floor(mp / 100), mp % 100, 0).getDate() : 0;
  const prov = mp ? '<p class="jx-gbt jxs-provl"><i class="jxs-provi" aria-hidden="true"></i><span><b>' + esc(maj(nomL(mp))) + " : provisoire</b> · les places du mois en cours (🎮 grand jeu, 🎲 petit jeu, 🗝️ fouille) bougent jusqu'au " + dm + " " + esc(nomL(mp)) + ", puis se figent</span></p>" : "";
  return bloc(chips + htmlCourbes("jxs-" + vue, E.pas.map((p, i) => i), E.S, o) + prov + fait);
}
/** 🥇 places d'après les points (le barème est le même pour tous les jeux : 5 = 1er, 3 = 2e, 2 = 3e, 1 = 4e) */
const JXS_PLACE = { 5: "🥇", 3: "🥈", 2: "🥉", 1: "4e" };
/** le détail d'un pilote : ses podiums, son meilleur mois, puis mois par mois 🎮 grand jeu · 🎲 petit jeu · 🗝️ chasse = total */
function htmlJxsDetail(R, nom) {
  const nb = { 5: 0, 3: 0, 2: 0, 1: 0 }, compte = p => { const v = p && p[nom]; if (nb[v] !== undefined) nb[v]++; };
  let best = null;
  const lignes = (R.mois || []).map(M => {
    const g = M.grand ? M.grand.pts[nom] || 0 : null;
    const pe = (M.petits || []).reduce((s, P) => s + (P.pts[nom] || 0), 0);
    const c = M.chasse ? M.chasse.pts[nom] || 0 : null, q = M.enquete ? M.enquete.pts[nom] || 0 : null, f = M.photo && M.photo.pts ? M.photo.pts[nom] || 0 : 0, o = M.orientation ? M.orientation.pts[nom] || 0 : null, t = (M.total || {})[nom] || 0, prov = !M.fige;   // 📸 f : les points du concours photo (10/12/2026 ; 14/12 : 🥇 +3, 🥈 +1), pas une place
    if (M.grand) compte(M.grand.pts); (M.petits || []).forEach(P => compte(P.pts)); if (M.chasse) compte(M.chasse.pts); if (M.enquete) compte(M.enquete.pts); if (M.orientation) compte(M.orientation.pts);
    if (t && (!best || t > best.t)) best = { m: M.mois, t };
    return '<li><span class="jxs-m">' + JXS_MOIS[M.mois % 100 - 1] + '</span><span class="jxs-d">' + (g === null ? "🎮 –" : "🎮 " + g) + " · 🎲 " + pe + " · 🗝️ " + (c === null ? "–" : c) + (q === null ? "" : " · 🔎 " + q) + (o === null ? "" : " · 🧭 " + o) + (f ? " · 📸 +" + f : "") +
      '</span><b class="jxs-t">' + jxPts(t) + "</b>" + (prov ? '<small class="jxs-prov">provisoire</small>' : "") + "</li>";
  });
  const pods = [5, 3, 2, 1].filter(v => nb[v]).map(v => JXS_PLACE[v] + " ×" + nb[v]).join(" · ");
  const som = lignes.length ? '<li class="jxs-som">' + (pods ? "<span>" + pods + "</span>" : "<span>pas encore de podium</span>") + (best ? "<span>🔥 meilleur mois : " + esc(MOIS_L[best.m % 100 - 1]) + " · " + jxPts(best.t) + "</span>" : "") + "</li>" : "";
  return '<ul class="jxs-det" aria-label="' + esc("Les points de " + nom + ", mois par mois") + '">' + som + (lignes.join("") || '<li class="jx-vide">Pas encore de mois joué.</li>') + "</ul>";
}
/** 📅 MOIS PAR MOIS (comme « Qui mène chaque jeu » à Noël) : chaque mois, le roi du mois, et au toucher les 4 premiers de chaque jeu */
function htmlJxsPodJeu(ico, titre, pts, moi, vide, tir) {
  const l = pts ? Object.keys(pts).sort((a, b) => pts[b] - pts[a] || a.localeCompare(b)) : [];
  const cases = l.slice(0, 4).map(x => '<li class="jx-pc' + (x === moi ? " moi" : "") + '" aria-label="' + esc((JXS_PLACE[pts[x]] || "") + " " + x + (x === moi ? " (toi)" : "") + ", " + jxPts(pts[x])) + '">' +
    '<span class="jx-pp" aria-hidden="true">' + (JXS_PLACE[pts[x]] || "") + '</span><span class="jx-pn" aria-hidden="true">' + esc(x) + '</span><b class="jx-ps" aria-hidden="true">' + jxPts(pts[x]) + "</b><small class=\"jx-pt\"></small></li>").join("");
  const dedans = '<span class="jx-rt"><span class="jx-rn"><span aria-hidden="true">' + ico + " </span>" + esc(titre) + "</span>" +
    (cases ? '<ol class="jx-pod" aria-label="' + esc("Les 4 premiers : " + titre) + '">' + cases + "</ol>" : '<small>' + esc(pts ? "personne n'a encore de point" : vide) + "</small>") + "</span>";
  // 🔁⏱️ (Théo, 06/12) le tiroir du jeu : seulement pour un jeu qui a des essais (grand jeu, petit jeu ; pas la fouille ni l'enquête)
  return tir && typeof htmlJeuTiroir === "function" ? htmlJeuTiroir(tir.cle, titre, dedans, tir.ess, tir.tps, moi) : '<li class="jx-mn">' + dedans + "</li>";
}
/** 🔁⏱️ les stats des jeux 2027 que montre le classement : l'exemple inventé (aperçu) ou celles du serveur (action « jeux » → stats) */
function jxsStats(R, ex) { try { return ex ? jx27StatsEx(R) : R && R.stats && typeof R.stats === "object" ? R.stats : {}; } catch (e) { return {}; } }
/** le tiroir d'un jeu du mois (t = "grand" | "petit") : { cle, ess, tps } ou null s'il n'a aucun essai */
function jxsTir(St, mois, t) { const J = St && (St.jeux || []).find(x => x.t === t); return J && Object.keys(J.ess || {}).length ? { cle: t.charAt(0) + "-" + mois, ess: J.ess || {}, tps: J.tps || {} } : null; }
/** essais et temps de chacun sur toute la saison : { ess: { nom: n }, tps: { nom: s } } */
function jxsEssTps(st) { const ess = {}, tps = {}, est = {}; Object.keys(st || {}).forEach(m => ((st[m] && st[m].jeux) || []).forEach(J => { jxAjoute(ess, J.ess); jxAjoute(tps, J.tps); Object.assign(est, J.est); })); return { ess, tps, est }; }   // est : pilotes dont une partie du temps est approchée (serveur V224)
/** 📸 (Théo, 10/12/2026) le concours photo du mois : pas une place 5·3·2·1 ; 14/12/2026 : 🥇 +3 au gagnant, 🥈 +1 au 2e (serveur : vsPhotoGains_) ; rien les mois sans concours (décembre 2027) */
function htmlJxsPhoto(M, moi, prov, jd) {
  const P = M.photo; if (!P && !(prov && jd < 8 && M.mois >= 202701 && M.mois <= 202711)) return "";
  const G = P ? Object.keys(P.pts || {}).sort((a, b) => P.pts[b] - P.pts[a] || a.localeCompare(b, "fr")) : [], med = v => v >= 3 ? "🥇" : v === 1 ? "🥈" : "🏆";
  const dedans = G.length ? '<ol class="jx-pod" aria-label="Le concours photo : les points gagnés">' + G.map(n => '<li class="jx-pc' + (n === moi ? " moi" : "") + '" aria-label="' + esc(med(P.pts[n]) + " " + n + (n === moi ? " (toi)" : "") + ", +" + P.pts[n] + " point" + (P.pts[n] > 1 ? "s" : "")) + '"><span class="jx-pp" aria-hidden="true">' + med(P.pts[n]) + '</span><span class="jx-pn" aria-hidden="true">' + esc(n) + '</span><b class="jx-ps" aria-hidden="true">+' + P.pts[n] + (P.pts[n] > 1 ? " pts" : " pt") + '</b><small class="jx-pt"></small></li>').join("") + "</ol>"
    : "<small>" + esc(!P ? "🔒 ouvre le 8" : P.prov ? "vote en cours : 🥇 +3 · 🥈 +1" : "pas de gagnant ce mois-ci") + "</small>";
  return '<li class="jx-mn jxs-photo"><span class="jx-rt"><span class="jx-rn"><span aria-hidden="true">📸 </span>Le concours photo</span>' + dedans + "</span></li>";
}
/** ⏱️ (Théo, 15/12/2026, A_FAIRE 24) sous la fouille du mois : « les temps de la fouille » ouvre le classement du trésor (ouvrirClassementTresor,
 *  js/4-grandprix.js ; touché par jxClicJouer, js/18-jeux.js) ; seulement un vrai trésor connu de l'appli (jamais l'exemple inventé) */
function jxsLienTresor(M) {
  try { const ci = M && M.chasse && M.chasse.circuit, ok = ci && ci !== "exemple" && typeof TRESORS !== "undefined" && TRESORS && Array.isArray(TRESORS.l) && TRESORS.l.some(x => x.circuit === ci);
    return ok ? '<li class="jx-mn jxs-tc"><button type="button" class="jxc-plus" data-jxs-tresor="' + esc(ci) + '">⏱️ Les temps de la fouille ›</button></li>' : ""; } catch (e) { return ""; }
}
function htmlJxsMois(R, moi, st) {
  st = st || {};
  const L = (R.mois || []).slice().reverse().map((M, i) => {
    const ouv = typeof JXS.mois[M.mois] === "boolean" ? JXS.mois[M.mois] : i === 0, prov = !M.fige, k = M.mois % 100 - 1, id = "jxs-md-" + M.mois;
    const T = M.total || {}, top = Object.keys(T).sort((a, b) => T[b] - T[a]), rois = top.filter(x => T[x] === T[top[0]]);
    const tete = '<button type="button" class="jx-al" data-jxs-mois="' + M.mois + '" aria-expanded="' + ouv + '" aria-controls="' + id + '"><span class="jx-ri" aria-hidden="true">📅</span><span class="jx-rt"><span class="jx-rn">' +
      esc(MOIS_L[k].charAt(0).toUpperCase() + MOIS_L[k].slice(1)) + (prov ? " <small>· en cours</small>" : "") + "</span><small>" + (top.length ? "👑 " + rois.map(esc).join(" & ") + " · " + jxPts(T[top[0]]) + (prov ? " pour l'instant" : "") : "personne n'a encore de point") +
      '</small></span><span class="jx-rf" aria-hidden="true">' + (ouv ? "▴" : "▾") + "</span></button>";
    if (!ouv) return '<div class="jx-bloc jx-arch" data-jxb="jxsm-' + M.mois + '">' + tete + "</div>";
    const G = typeof ADM_MJ !== "undefined" && ADM_MJ[k] && ADM_MJ[k][3] && M.grand && M.grand.id !== "exemple" ? ADM_MJ[k][2] : "";
    const P = (M.petits || [])[0], B = P && P.jeu && typeof semDef === "function" ? semDef(P.jeu) : null, jd = prov ? (R.aujourdhui || 0) % 100 : 31;
    const St = st[M.mois];
    const sans = typeof MJ_SANS_GRAND !== "undefined" && MJ_SANS_GRAND[M.mois];   // 🌀 décembre 2027 : pas de grand jeu (les Failles comptent à part)
    const ul = '<ul class="jx-ml">' + htmlJxsPodJeu("🎮", "Le grand jeu" + (G ? " · " + G : ""), M.grand ? M.grand.pts : null, moi, sans ? "pas de grand jeu en décembre : " + sans + ", à part" : "pas encore classé", M.grand ? jxsTir(St, M.mois, "grand") : null) +
      htmlJxsPodJeu(B ? B.ico || "🎲" : "🎲", "Le petit jeu" + (B && B.nom ? " · " + B.nom : ""), P ? P.pts : null, moi, prov && jd < semJour1(M.mois) && !sans ? "🔒 ouvre le " + semJour1(M.mois) : "pas de petit jeu ce mois-ci", P ? jxsTir(St, M.mois, "petit") : null) +
      htmlJxsPodJeu("🗝️", "La fouille", M.chasse ? M.chasse.pts : null, moi, (jf => prov && jd < jf ? "🔒 ouvre le " + jf : "pas de fouille ce mois-ci")(typeof jxFouilleDe === "function" && jxFouilleDe(M.mois) ? jxFouilleDe(M.mois).debut % 100 : 16)) + jxsLienTresor(M) +
      htmlJxsPodJeu("🔎", "L'enquête", M.enquete ? M.enquete.pts : null, moi, prov && jd < ENQ_JOUR ? "🔒 ouvre le " + ENQ_JOUR : "pas d'enquête classée ce mois-ci") + (M.orientation || (typeof ori27Def === "function" && ori27Def(M.mois)) ? htmlJxsPodJeu("🧭", "La course d'orientation", M.orientation ? M.orientation.pts : null, moi, prov && jd < ori27Jour(M.mois) ? "🔒 ouvre le " + ori27Jour(M.mois) : "personne n'a encore couru") : "") + htmlJxsPhoto(M, moi, prov, jd) + "</ul>";   // 🧭 chaque mois (25/12/2026)   // 🔎 05/12/2026 : 4e famille
    return '<div class="jx-bloc jx-arch ouvert" data-jxb="jxsm-' + M.mois + '">' + tete + '<div class="jx-adet" id="' + id + '">' + ul + "</div></div>";
  });
  if (!L.length) return "";
  return '<div class="jx-sh jxs-mt" data-jxb="jxs-mt"><b>📅 Mois par mois</b><small>le roi de chaque mois · touche un mois pour les 4 premiers de chaque jeu</small></div>' + L.join("");
}
function htmlSaisonJeux() {
  if (!jxsVisible()) return "";
  const { R, ex } = jxsSource();
  const quand = ex === "sim" ? new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "";
  const tete = jxTete("🎮 Saison 2027 des jeux", ex === "dec" ? "🛠️ aperçu admin · EXEMPLE INVENTÉ : janvier → juin 2027 simulés, faux points (le vrai classement démarre vide le 1er janvier)"
    : ex === "sim" ? "👁️ simulation au " + esc(quand) + " · EXEMPLE INVENTÉ : faux points, rien n'est demandé au serveur" : R && R.fini ? "résultat final" : "en direct · le mois en cours est provisoire");
  // tout le bloc de la saison dans .jxs (mis à jour bloc par bloc : data-jxp)
  const zone = h => '<div class="jxs" data-jxb="jxs-zone" data-jxp>' + h + "</div>";
  if (!R) return zone(tete + '<div class="jx-bloc jxs-cl" data-jxb="jxs"><p class="jx-vide">⏳ Chargement du classement des jeux…</p></div>');
  let moi = ""; try { moi = jxNom(); } catch (e) { }
  const MED = ["🥇", "🥈", "🥉"], tous0 = R.classement.every(x => !x.pts), ouvTous = ex === "dec";
  const st = jxsStats(R, ex), ET = jxsEssTps(st), FEU = jxFeux(ET.ess);   // 🔁⏱️ essais et temps de la saison, 🔥 le plus d'essais
  const L = R.classement.map(x => { const ouv = ouvTous ? JXS.ferme.indexOf(x.nom) < 0 : JXS.nom === x.nom;   // v22.11 (Théo) : l'aperçu admin de décembre montre tous les détails d'emblée (toucher un nom le replie)
    return '<li class="' + (x.nom === moi ? "moi" : "") + (x.pts ? "" : " zero") + '"><button type="button" class="jxs-l" data-jxs-nom="' + esc(x.nom) + '" aria-expanded="' + ouv + '">' +
      '<span class="jx-p">' + (x.pts ? MED[x.rang - 1] || x.rang + "e" : "–") + (x.exaequo && x.pts ? '<small class="jxs-eq">ex æquo</small>' : "") + '</span><span class="jx-n">' + nomJeuxLigne(x.nom, (x.nom === moi ? '<span class="sr"> (toi)</span>' : "") + (FEU.indexOf(x.nom) >= 0 ? JX_FEU : "")) + htmlEssTps(ET.ess[x.nom], ET.tps[x.nom]) +
      '</span><b class="jx-v">' + jxPts(x.pts) + '</b><small class="jx-e">' + (x.victoires ? "🏅 " + x.victoires : "") + "</small></button>" + (ouv ? htmlJxsDetail(R, x.nom) : "") + "</li>"; }).join("");
  // 🎯 « Ton rang », comme pour le roi de Noël
  const mi = R.classement.findIndex(x => x.nom === moi), me = R.classement[mi], p1 = R.classement[0];
  const rang = me && me.pts ? '<p class="jx-rang">Ton rang : <b>' + (me.rang > 1 ? me.rang + "e" : "1er") + (me.exaequo ? " ex æquo" : "") + "</b> sur " + R.classement.length + " · " + jxPts(me.pts) +
    (me.rang > 1 ? " · à " + jxPts(p1.pts - me.pts) + " du 1er" : R.classement[1] && R.classement[1].pts < me.pts ? " · " + jxPts(me.pts - R.classement[1].pts) + " d'avance" : "") + "</p>" : "";
  const regles = '<div class="jx-regles" id="jxs-regles"' + (JXS.regles ? "" : " hidden") + '><small class="jx-note">Chaque mois, tous les jeux valent 5 · 3 · 2 · 1 (1er 5 pts · 2e 3 · 3e 2 · 4e 1) : 🎮 grand jeu (à score égal : départage si la règle du jeu le dit, puis le premier à l\'avoir atteint) ; 🎲 petit jeu (dès le 16, en février le 14) ; 🗝️ chasse au trésor (dès le 8), moins d\'aide d\'abord puis le temps ; 🔎 enquête (dès le 12), le plus de bonnes réponses puis le temps ; 🧭 course d\'orientation (dès le 16, en février le 14), le meilleur temps ; pas joué = 0. 📸 Concours photo du mois (janvier → novembre) : 🥇 +3 au gagnant, 🥈 +1 au 2e (égalité en tête : une finale ; encore à égalité : +3 chacun, pas de 2e). 🏅 = une 1re place. À égalité de points : le plus de 🏅, puis le meilleur total au grand jeu.</small></div>';   // ✂️ Théo, 16/12/2026 : plus de « Un classement à part… » (déjà dans 📖 Règles : « à part du championnat »)
  return zone(tete + htmlJxsCourbe(R, !!ex) +
    '<div class="jx-bloc jxs-cl" data-jxb="jxs"><div class="jx-rh4"><h4 tabindex="-1">🎮 Le champion des jeux <small>points de la saison · touche un nom pour le détail</small></h4>' +
    '<button type="button" class="jx-q" data-jxs-regles aria-expanded="' + JXS.regles + '" aria-controls="jxs-regles" aria-label="Le barème des jeux">?</button></div>' +
    (tous0 ? '<p class="jx-vide">Personne n\'a encore de point : 🎮 le grand jeu du mois est ouvert ; 🗝️ la chasse arrive le 8, 🎲 le petit jeu le 16.</p>' : "") +
    '<ol class="jx-l jxs-ol">' + L + "</ol>" + regles + "</div>" + htmlJxsMois(R, moi, st));
}
/** les touchers de ce bloc (appelé par l'écouteur de l'onglet 🎮 Jeux) : → le sélecteur à garder sous le doigt, ou null si ce n'est pas pour nous */
function jxsClic(b) {
  { const q = typeof jxcClic === "function" ? jxcClic(b) : null; if (q) return q; }   // 🏆 (15/12/2026) l'onglet Classement compétitif (js/37-classement-jeux.js)
  { const q = typeof jx27Clic === "function" ? jx27Clic(b) : null; if (q) return q; }   // 📊 les stats des jeux 2027 (plus bas)
  if (b.dataset.jxsRegles !== undefined) { JXS.regles = !JXS.regles; return "[data-jxs-regles]"; }
  if (b.dataset.jxsNom) { const n = b.dataset.jxsNom, ouvert = b.getAttribute("aria-expanded") === "true"; JXS.nom = ouvert ? "" : n;
    JXS.ferme = ouvert ? JXS.ferme.concat(n) : JXS.ferme.filter(x => x !== n); return '[data-jxs-nom="' + b.dataset.jxsNom + '"]'; }
  if (b.dataset.jxsVue) { JXS.vue = b.dataset.jxsVue; return '[data-jxs-vue="' + b.dataset.jxsVue + '"]'; }   // 📈 jour par jour / mois par mois
  if (b.dataset.jxsMois) { JXS.mois[b.dataset.jxsMois] = b.getAttribute("aria-expanded") !== "true"; return '[data-jxs-mois="' + b.dataset.jxsMois + '"]'; }   // 📅 un mois
  return null;
}

/* ============================================================
   📊 LES STATS DES JEUX 2027 (Théo, 05/12/2026 : « les statistiques des jeux 2027, qui remplaceront les statistiques de Noël pour les jeux ;
   les mêmes, réinitialisées ou agrémentées avec les jeux de 2027, et "statistiques par jeu" »)
   · Même écran que les stats de Noël (js/18-jeux.js : ⭐ la stat du jour + les tuiles htmlTuilesJeux, mêmes 4 familles 🏅 Exploits · 🕐 Habitudes · 🎁 La bande · 🎮 Par jeu,
     une phrase entière au toucher), recalculé sur les jeux de 2027 : 🎮 le grand jeu (dès le 1er), 🗝️ la fouille (dès le 8), 🎲 le petit jeu (dès le 16).
   · Période choisie en haut : le mois en cours (par défaut), chaque mois passé (les stats s'archivent mois par mois : figées au serveur, VS_JX_S_<aaaamm>) ou 🗓️ la saison.
   · Données : l'action « jeux » du serveur (JeuxSaison.js + JeuxStats.js) : stats = { aaaamm: { jeux: essais et temps de jeu, act: jours et heures de jeu,
     rec: records du petit jeu avec leur heure, fo: trouveurs de la fouille } } + les places de chaque jeu (mois[]). Jamais un montant.
   · Bascule (sans mise à jour) : avant le 1/1/2027, 📊 Stats = Noël pour tout le monde ; l'admin (mode admin allumé, hors vue joueur) voit un EXEMPLE INVENTÉ de 2027
     (en décembre, l'admin reste sur Noël, qu'il joue : un toucher sur « 🎮 2027 · aperçu » montre l'exemple, « 🎄 Noël 2026 » y revient) ; en vue joueur à une date de 2027, l'exemple jusqu'à cette date (rien n'est demandé au serveur).
     Dès le 1/1/2027 : 📊 Stats = 2027 pour tous ; les stats de Noël 2026 se consultent dans 🏆 Classement › 📜 Mois passés.
   · Secrets : seuls les mois commencés existent (serveur) ; un jeu n'est nommé que s'il est ouvert (le petit jeu n'arrive au serveur qu'à partir de son 1er jour).
   Test : outils-tests/tstats-2027.js
   ============================================================ */
const JX27 = { p: "", vue: "noel", noel: false, nch: false };   // p : la période ("" = le mois en cours, "saison", ou "aaaamm") ; vue : décembre, admin (2027 ou noel) ; noel : les stats de Noël ouvertes dans 📜 Mois passés
/** 📊 Stats montre-t-il 2027 ? dès le 1/1/2027 pour tous ; avant, l'aperçu de l'admin (comme le classement de la saison) */
function jx27On() { try { return jxsVisible() && (jxsSaison() ? !JX27.n26 : JX27.vue === "2027"); } catch (e) { return false; } }   // n26 : en 2027, « 🎄 Noël 2026 » choisi dans 🏆 Classement (Théo, 15/12/2026)
/** le contenu de 📊 Stats (appelé par htmlJeuxOnglet, js/18-jeux.js) */
function htmlStatsJeux() {
  const ap = !jxsSaison() && jxsVisible();   // 🛠️ décembre, admin : choisir entre l'aperçu 2027 et Noël
  const bas = ap ? '<div class="chips jx27-vues" data-jxb="jx27-vues" role="group" aria-label="Quelles stats">' + [["2027", "🎮 2027 · aperçu"], ["noel", "🎄 Noël 2026"]].map(v =>
    '<button type="button" class="chip" data-jx27-vue="' + v[0] + '" aria-pressed="' + (JX27.vue === v[0]) + '">' + v[1] + "</button>").join("") + "</div>" : "";
  return bas + (jx27On() ? htmlStats2027() : htmlStatsNoel()) + (typeof htmlLienCartesPostales === "function" ? htmlLienCartesPostales() : "");   // 📸 le lien discret vers les cartes postales
}
/* ---------- les noms des jeux (jamais un jeu pas encore ouvert : on ne nomme que ce que le serveur a envoyé) ---------- */
function jx27Grand(m) { const G = typeof ADM_MJ !== "undefined" ? ADM_MJ[m % 100 - 1] : null; return { ico: G ? G[0] : "🎮", nom: "le grand jeu " + jxDuMois(m) + (G && G[3] ? " · " + G[2] : "") }; }
/** « d'un jeu », « de 4 jeux » */
function jx27De(m) { return m === 1 ? "d'un jeu" : "de " + m + " jeux"; }
/** « au grand jeu de mars », « à « Les marteleurs » » */
function jx27A(J) { return /^le /.test(J.nom) ? "au " + J.nom.slice(3) : "à " + J.nom; }
function jx27Petit(id, m) { const B = id && typeof semDef === "function" ? semDef(id) : null; return { ico: B ? B.ico : "🎲", nom: B ? "« " + B.nom + " »" : "le petit jeu " + jxDuMois(m), unite: B && B.unite ? B.unite : "points" }; }
/** le jeu « jeu » (clé des essais) du mois m, d'après les stats du mois */
function jx27Jeu(St, m, jeu) { const x = St && (St.jeux || []).find(y => y.jeu === jeu); return x && x.t === "petit" ? jx27Petit(jeu, m) : jx27Grand(m); }
const jx27Mois = m => MOIS_L[m % 100 - 1], jx27Maj = t => t.charAt(0).toUpperCase() + t.slice(1);
/** les noms à égalité : « Kévin », « Kévin et Théo » ; au-delà de 2, null (rien n'est dit) */
function jx27Qui(L) { return L.length && L.length <= 2 ? L.join(" et ") : null; }
function jx27Tete(o, f) { const L = Object.keys(o).filter(n => o[n] > 0), m = L.reduce((a, n) => Math.max(a, o[n]), 0); return { m, L: L.filter(n => o[n] === m).sort((a, b) => f ? f(a, b) : a.localeCompare(b)) }; }
/** les jours écoulés du mois m (le mois en cours : jusqu'à aujourd'hui) */
function jx27Jours(R, m) { const dern = jxDernier(m), a = Number(R.aujourdhui) || 0; return Math.floor(a / 100) === m ? Math.min(dern, a % 100) : dern; }
/** 🎲 l'EXEMPLE INVENTÉ des stats (aperçu admin) : bâti sur l'exemple du classement (jxsExemple), même graine à chaque ouverture */
function jx27StatsEx(R) {
  const o = {}, noms = R.classement.map(x => x.nom), hm = (h, m) => String(h % 24).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  (R.mois || []).forEach(M => {
    const A = jxsAlea(M.mois * 13 + 5), jd = jx27Jours(R, M.mois), k = M.mois % 100 - 1, G = typeof ADM_MJ !== "undefined" ? ADM_MJ[k] : null, ges = !!G && !G[3], P = (M.petits || [])[0], jeux = [], act = {};
    const tire = (deb, f) => { const e = {}, t = {}; noms.forEach(n => { if (A() < 0.85) { e[n] = ges && f === "g" ? 1 + Math.floor(A() * Math.max(1, jd - deb)) : 1 + Math.floor(A() * 38); t[n] = Math.round(e[n] * (40 + A() * 50)); } }); return { e, t }; };
    if (M.grand) { const x = tire(1, "g"); jeux.push(Object.assign({ t: "grand", jeu: G ? "ex-" + (k + 1) : "ex", ess: x.e, tps: ges ? {} : x.t }, ges ? { ges: 1 } : {})); }
    if (P) { const x = tire(8, "p"); jeux.push({ t: "petit", jeu: P.jeu || "marteleurs", ess: x.e, tps: x.t }); }
    noms.forEach((n, i) => { let b = 0; for (let d = 1; d <= jd; d++) if (A() < [0.8, 0.55, 0.65, 0.4, 0.3][i % 5]) b |= 1 << (d - 1);
      if (b) act[n] = { j: b, t: hm(6 + Math.floor(A() * 3), Math.floor(A() * 60)), tj: jeux.length ? jeux[Math.floor(A() * jeux.length)].jeu : "", n: hm(21 + Math.floor(A() * 5), Math.floor(A() * 60)), nj: jeux.length ? jeux[0].jeu : "" }; });
    const rec = P ? Object.keys(P.pts).sort((a, b) => P.pts[b] - P.pts[a]).map((n, i) => ({ nom: n, s: 400 - i * 60 - Math.floor(A() * 40), h: hm(i === 0 && M.mois % 2 ? 1 : 12 + Math.floor(A() * 10), Math.floor(A() * 60)), d: Math.min(jd, 8 + Math.floor(A() * Math.max(1, jd - 8))) })) : [];
    o[M.mois] = { mois: M.mois, jeux, act, rec, fo: M.chasse ? Object.keys(M.chasse.pts).length : null };
  });
  return o;
}
/** la période montrée : { per: "saison" | aaaamm, L: les mois (classement), S: leurs stats, mois: tous les mois commencés } */
function jx27Periode(R, st) {
  const tous = (R.mois || []).map(M => M.mois), dernier = tous[tous.length - 1] || 0;
  let per = JX27.p === "saison" ? "saison" : tous.indexOf(+JX27.p) >= 0 ? +JX27.p : dernier;
  const L = (R.mois || []).filter(M => per === "saison" || M.mois === per);
  return { per, L, S: L.map(M => st[M.mois] || { mois: M.mois, jeux: [], act: {}, rec: [], fo: null }), mois: tous };
}
/** les tuiles (même forme que celles de Noël : { k, ico, v, lab, txt, fam, tous, ved: { t, s } }) */
function jx27Tuiles(R, X, moi) {
  const T = [], sais = X.per === "saison", quand = sais ? "cette saison" : "en " + jx27Mois(X.per), dans = sais ? "de la saison" : jxDuMois(X.per);
  const vic = {}, pod = {}, foun = {}; let nbJeux = 0;
  X.L.forEach(M => { Object.keys(M.victoires || {}).forEach(n => { vic[n] = (vic[n] || 0) + M.victoires[n]; });
    [M.grand && M.grand.pts, ...(M.petits || []).map(P => P.pts), M.chasse && M.chasse.pts, M.enquete && M.enquete.pts, M.orientation && M.orientation.pts].forEach(p => { if (!p) return; nbJeux++; Object.keys(p).forEach(n => { if (p[n] >= 2) pod[n] = (pod[n] || 0) + 1; }); });
    if (M.chasse) Object.keys(M.chasse.pts).forEach(n => { if (M.chasse.pts[n] === 5) foun[n] = (foun[n] || 0) + 1; }); });
  const E = []; X.S.forEach(St => (St.jeux || []).forEach(J => E.push(Object.assign({ mois: St.mois }, J))));
  const ess = x => Object.keys(x.ess || {}).reduce((s, n) => s + (Number(x.ess[n]) || 0), 0), tps = {}, Jn = x => jx27Jeu(X.S.find(s => s.mois === x.mois), x.mois, x.jeu);
  E.forEach(x => Object.keys(x.tps || {}).forEach(n => { tps[n] = (tps[n] || 0) + (Number(x.tps[n]) || 0); }));
  // 🏅 Exploits
  { const t = jx27Tete(vic), q = jx27Qui(t.L); if (t.m && q) T.push({ k: "vic", ico: "🏅", v: t.m + " × 1er", lab: q, fam: "exploits", tous: true,
    txt: "🏅 Le plus de victoires " + quand + " : " + q + (t.L.length > 1 ? ", 1ers chacun " : ", 1er ") + jx27De(t.m) + " (grand jeu, petit jeu ou fouille).",
    ved: { t: q + (t.L.length > 1 ? " : 1ers chacun " : " : 1er ") + jx27De(t.m), s: "le plus de victoires " + quand + " · grand jeu, petit jeu ou fouille" } }); }
  if (nbJeux > 1) { const t = jx27Tete(pod), q = jx27Qui(t.L); if (t.m > 1 && q) T.push({ k: "podium", ico: "🎖️", v: t.m + " / " + nbJeux, lab: q, fam: "exploits", tous: true,
    txt: "🎖️ Le régulier : " + q + ", sur le podium (3 premiers) de " + t.m + " jeux sur " + nbJeux + " " + quand + ".",
    ved: { t: q + ", le régulier : " + t.m + " podiums sur " + nbJeux, s: "les 3 premiers de chaque jeu " + quand } }); }
  { let b = null; X.S.forEach(St => (St.rec || []).forEach(r => { if (/^0[0-4]:/.test(r.h || "") && (!b || St.mois > b.m || (St.mois === b.m && r.s > b.r.s))) b = { m: St.mois, r }; }));
    if (b) { const J = jx27Petit((X.S.find(s => s.mois === b.m).jeux.find(j => j.t === "petit") || {}).jeu, b.m);
      T.push({ k: "nuit", ico: "🦉", v: "à " + jxHm(b.r.h), lab: b.r.nom, fam: "exploits", tous: true,
        txt: "🦉 Record de nuit : " + b.r.nom + ", son record " + jx27A(J) + " " + J.ico + " (" + jxFr(b.r.s) + " " + J.unite + ") fait à " + jxHm(b.r.h) + ", le " + b.r.d + " " + jx27Mois(b.m) + " (heure de Paris).",
        ved: { t: "Record de nuit : " + b.r.nom + " à " + jxHm(b.r.h), s: J.ico + " " + J.nom.replace(/[«»]/g, "").trim() + " · " + jxFr(b.r.s) + " " + J.unite } }); } }
  { let a = null; E.forEach(x => { if (x.ges) return; Object.keys(x.ess || {}).forEach(n => { if (!a || x.ess[n] > a.n) a = { n: x.ess[n], nom: n, x }; }); });
    if (a && a.n > 1) { const J = Jn(a.x); T.push({ k: "acharne", ico: "✋", v: jxPl(a.n, "essai"), lab: a.nom, fam: "exploits", tous: true,
      txt: "✋ L'acharné : " + a.nom + ", " + jxPl(a.n, "essai") + " " + jx27A(J) + " " + J.ico + (sais ? " (" + jx27Mois(a.x.mois) + ")" : "") + ".",
      ved: { t: a.nom + ", l'acharné : " + jxPl(a.n, "essai"), s: J.ico + " " + jx27Maj(J.nom.replace(/[«»]/g, "").trim()) } }); } }
  { const t = jx27Tete(foun), q = jx27Qui(t.L); if (t.m && q) T.push({ k: "limier", ico: "🗝️", v: sais ? t.m + " × 1er" : "1er", lab: q, fam: "exploits", tous: true,
    txt: "🗝️ Le fin limier : " + q + (sais ? ", 1er à trouver le trésor de " + jxPl(t.m, "fouille") + " cette saison." : ", le premier à trouver le trésor " + dans + "."),
    ved: { t: q + ", le fin limier", s: sais ? "1er à trouver le trésor de " + jxPl(t.m, "fouille") : "le premier à trouver le trésor " + dans } }); }
  // 🕐 Habitudes (journée de 5 h à 5 h, heure de Paris, comme à Noël)
  const mn = h => { const m = /^(\d\d):(\d\d)/.exec(h || ""); return m ? ((+m[1] + 19) % 24) * 60 + +m[2] : null; };
  if (moi && tps[moi] > 0) T.push({ k: "t-moi", ico: "⏱️", v: jxDuree(tps[moi]), lab: "ton temps", fam: "habitudes", tous: false, txt: "⏱️ Ton temps de jeu " + quand + " : " + jxDuree(tps[moi]) + ", tous jeux de 2027 confondus." });
  { let tot = null, tard = null;
    X.S.forEach(St => Object.keys(St.act || {}).forEach(n => { const o = St.act[n], a = mn(o.t), b = mn(o.n);
      if (a !== null && (!tot || a < tot.v)) tot = { v: a, nom: n, h: o.t, J: o.tj ? jx27Jeu(St, St.mois, o.tj) : null };
      if (b !== null && (!tard || b > tard.v)) tard = { v: b, nom: n, h: o.n, J: o.nj ? jx27Jeu(St, St.mois, o.nj) : null }; }));
    const sur = x => x.J ? " (" + x.J.nom + " " + x.J.ico + ", heure de Paris)" : " (heure de Paris)";
    if (tot) T.push({ k: "tot", ico: "🌅", v: "à " + jxHm(tot.h), lab: tot.nom, fam: "habitudes", tous: true, txt: "🌅 Le lève-tôt : " + tot.nom + ", une partie à " + jxHm(tot.h) + sur(tot) + ".",
      ved: { t: tot.nom + ", le lève-tôt : une partie à " + jxHm(tot.h), s: tot.J ? tot.J.ico + " " + jx27Maj(tot.J.nom.replace(/[«»]/g, "").trim()) : "heure de Paris" } });
    if (tard && !(tot && tard.nom === tot.nom && tard.h === tot.h)) T.push({ k: "tard", ico: "🌙", v: "à " + jxHm(tard.h), lab: tard.nom, fam: "habitudes", tous: true, txt: "🌙 Le noctambule : " + tard.nom + ", une partie à " + jxHm(tard.h) + sur(tard) + ".",
      ved: { t: tard.nom + ", le noctambule : une partie à " + jxHm(tard.h), s: tard.J ? tard.J.ico + " " + jx27Maj(tard.J.nom.replace(/[«»]/g, "").trim()) : "heure de Paris" } }); }
  { const serie = {}, nb = {}, cur = {}; let tot = 0;   // 🔥 la série et 📅 l'assidu : jour par jour sur la période (une série continue d'un mois sur l'autre)
    X.S.forEach(St => { const jd = jx27Jours(R, St.mois); tot += jd;
      for (let d = 1; d <= jd; d++) new Set(Object.keys(St.act || {}).concat(Object.keys(cur))).forEach(n => { if (cur[n] === undefined) cur[n] = 0; const a = St.act[n], b = a && (Number(a.j) & (1 << (d - 1)));
        if (b) { cur[n]++; nb[n] = (nb[n] || 0) + 1; serie[n] = Math.max(serie[n] || 0, cur[n]); } else cur[n] = 0; }); });
    const s = jx27Tete(serie), qs = jx27Qui(s.L);
    if (s.m > 1 && qs) T.push({ k: "serie", ico: "🔥", v: jxPl(s.m, "jour"), lab: qs, fam: "habitudes", tous: true, txt: "🔥 La plus longue série " + quand + " : " + qs + ", " + jxPl(s.m, "jour") + " d'affilée avec au moins une partie.",
      ved: { t: qs + " : " + jxPl(s.m, "jour") + " d'affilée", s: "au moins une partie chaque jour, sans en rater un" } });
    const a = jx27Tete(nb), qa = jx27Qui(a.L);
    if (a.m && qa && tot) T.push({ k: "assidu", ico: "📅", v: a.m + " / " + tot + " j", lab: qa, fam: "habitudes", tous: true, txt: "📅 L'assidu : " + qa + ", a joué " + a.m + " jour" + (a.m > 1 ? "s" : "") + " sur " + tot + " " + quand + ".",
      ved: { t: qa + ", l'assidu : " + a.m + " jours sur " + tot, s: "au moins une partie dans la journée " + quand } }); }
  { const t = jx27Tete(tps), q = jx27Qui(t.L); if (t.m > 0 && q) T.push({ k: "t-acharne", ico: "⌛", v: jxDuree(t.m), lab: q, fam: "habitudes", tous: true, txt: "⌛ Le marathonien : " + q + ", " + jxDuree(t.m) + " de jeu " + quand + ".",
    ved: { t: q + ", le marathonien : " + jxDuree(t.m), s: "de jeu " + quand + ", tous jeux de 2027 confondus" } }); }
  // 🎁 La bande
  const parties = E.reduce((s, x) => s + ess(x), 0), joueurs = {}; E.forEach(x => Object.keys(x.ess || {}).forEach(n => { joueurs[n] = 1; }));
  T.push({ k: "parties", ico: "🎮", v: jxFr(parties), lab: "partie" + (parties > 1 ? "s" : ""), fam: "bande", tous: parties > 0, txt: "🎮 La bande a joué " + jxFr(parties) + " partie" + (parties > 1 ? "s" : "") + " " + quand + ", tous jeux de 2027 confondus.",
    ved: { t: "La bande a joué " + jxFr(parties) + " partie" + (parties > 1 ? "s" : ""), s: "tous jeux de 2027 confondus, " + quand } });
  { const tb = Object.keys(tps).reduce((s, n) => s + tps[n], 0), nb = Object.keys(tps).filter(n => tps[n] > 0).length, vous = nb > 1 ? "à vous " + nb : "en tout";
    if (tb > 0) T.push({ k: "t-bande", ico: "👥", v: jxDuree(tb), lab: vous, fam: "bande", tous: true, txt: "👥 La bande a joué " + jxDuree(tb) + " " + vous + " " + quand + ".", ved: { t: "La bande a joué " + jxDuree(tb) + " " + vous, s: "de jeu " + quand } }); }
  { const L = Object.keys(vic).filter(n => vic[n] > 0); if (L.length > 1) T.push({ k: "gagnants", ico: "🤝", v: String(L.length), lab: "gagnants", fam: "bande", tous: true,
    txt: "🤝 " + L.length + " pilotes différents ont gagné au moins un jeu " + quand + " : " + L.sort().join(", ") + ".", ved: { t: L.length + " pilotes différents ont déjà gagné", s: "au moins une 1re place " + quand } }); }
  { const f = X.S.reduce((s, St) => s + (Number(St.fo) || 0), 0); if (f > 0) T.push({ k: "tresor", ico: "🗝️", v: String(f), lab: sais ? "trouvé" + (f > 1 ? "s" : "") : "trouveur" + (f > 1 ? "s" : ""), fam: "bande", tous: true,
    txt: sais ? "🗝️ La bande a trouvé le trésor " + f + " fois cette saison (un par pilote et par fouille)." : "🗝️ " + jxPl(f, "pilote") + " " + (f > 1 ? "ont" : "a") + " trouvé le trésor " + dans + ".",
    ved: { t: sais ? "Le trésor trouvé " + f + " fois" : jxPl(f, "pilote") + " " + (f > 1 ? "ont" : "a") + " trouvé le trésor", s: "🗝️ la fouille " + (sais ? "de chaque mois" : dans) } }); }
  { let b = null; E.forEach(x => { if (x.ges) return; const L = Object.keys(x.ess || {}); if (!L.length) return; const m = ess(x) / L.length; if (!b || m > b.m) b = { m, x }; });
    if (b && b.m >= 2 && E.filter(x => !x.ges).length > 1) { const J = Jn(b.x), m = Math.round(b.m); T.push({ k: "accroche", ico: J.ico, v: jxPl(m, "partie"), lab: "par joueur", fam: "bande", tous: true,
      txt: "🔁 Le jeu qui accroche : " + J.nom + " " + J.ico + ", " + jxPl(m, "partie") + " par joueur en moyenne.", ved: { t: "Le jeu qui accroche : " + jx27Maj(J.nom.replace(/[«»]/g, "").trim()), s: J.ico + " " + jxPl(m, "partie") + " par joueur en moyenne" } }); } }
  // 🎮 Par jeu (Théo : « statistiques par jeu ») : une tuile par jeu de 2027 déjà ouvert, le plus récent d'abord (petit jeu du 16, fouille du 8, grand jeu du 1er)
  X.L.slice().reverse().forEach(M => { const St = X.S.find(s => s.mois === M.mois) || {}, court = JXS_MOIS[M.mois % 100 - 1], dm = jxDuMois(M.mois);
    const tuile = (k, J, pts, quoi, essN, prov, plus) => { const t = pts ? jx27Tete(pts) : { m: 0, L: [] }; if (t.m !== 5) return;
      const q = jx27Qui(t.L) || t.L.length + " ex æquo";
      T.push({ k: "j-" + M.mois + "-" + k, ico: J.ico, v: q, lab: sais ? court + " · " + quoi.replace(/ jeu$/, "") : quoi, fam: "jeux", tous: true,
        txt: J.ico + " " + jx27Maj(J.nom) + " : " + (prov ? (t.L.length > 1 ? "mènent pour l'instant : " : "mène pour l'instant : ") : "1er : ") + q + (plus ? " · " + plus : "") + (essN ? " · " + jxPl(essN, "essai") + " en tout" : "") + ".",
        ved: { t: q + (prov ? " mène " : " gagne ") + J.nom.replace(/^le /, "le ").replace(/[«»]/g, "").trim(), s: J.ico + " " + quoi + " " + dm } }); };
    const jG = (St.jeux || []).find(x => x.t === "grand"), jP = (St.jeux || []).find(x => x.t === "petit"), P = (M.petits || [])[0];
    if (M.orientation) tuile("o", { ico: "🧭", nom: "la course d'orientation " + dm }, M.orientation.pts, "course", 0, M.orientation.prov, St.ori ? jxPl(St.ori, "coureur") : "");   // 🧭 10/12/2026
    if (M.enquete) tuile("q", { ico: "🔎", nom: "l'enquête " + dm }, M.enquete.pts, "enquête", 0, M.enquete.prov, St.enq ? jxPl(St.enq, "enquêteur") : "");   // 🔎 05/12/2026
    if (M.chasse) tuile("f", { ico: "🗝️", nom: "la fouille " + dm }, M.chasse.pts, "fouille", 0, M.chasse.prov, St.fo ? jxPl(St.fo, "trouveur") : "");
    if (P) { const J = jx27Petit(P.jeu, M.mois), r = (St.rec || [])[0]; tuile("p", J, P.pts, "petit jeu", jP ? ess(jP) : 0, P.prov, r ? "record " + jxFr(r.s) + " " + J.unite : ""); }
    if (M.grand) tuile("g", jx27Grand(M.mois), M.grand.pts, "grand jeu", jG ? ess(jG) : 0, M.grand.prov, jG && jG.ges ? jxPl(Object.keys(jG.ess).length, "joueur") : ""); });
  const ORDRE = ["vic", "nuit", "acharne", "limier", "podium", "t-moi", "tot", "serie", "tard", "assidu", "t-acharne", "parties", "t-bande", "gagnants", "tresor", "accroche"], rg = t => { const i = ORDRE.indexOf(t.k); return i < 0 ? 99 : i; };
  return T.map((t, i) => ({ t, i })).sort((a, b) => rg(a.t) - rg(b.t) || a.i - b.i).map(x => x.t);
}
/** ⭐ la stat du jour 2027 : la même pour tout le monde ce jour-là (ne dépend que du serveur), elle tourne chaque jour dans un ordre fixe */
const JX27_TOURNE = ["vic", "nuit", "serie", "tot", "tard", "acharne", "limier", "podium", "parties", "gagnants", "assidu", "tresor", "accroche", "t-acharne", "t-bande"];
function jx27Vedette(R, T) {
  const ok = T.filter(t => t.tous && t.ved), L = JX27_TOURNE.length, d0 = (Number(R.aujourdhui) || 0) % 100;
  for (let i = 0; i < L; i++) { const t = ok.find(x => x.k === JX27_TOURNE[(d0 + i) % L]); if (t) return { k: t.k, ico: t.ico, t: t.ved.t, s: t.ved.s, cache: [t.k] }; }
  const j = ok.find(x => x.fam === "jeux"); return j ? { k: j.k, ico: j.ico, t: j.ved.t, s: j.ved.s, cache: [j.k] } : null;
}
function htmlStats2027() {
  const { R, ex } = jxsSource();
  const quand = ex === "sim" ? new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "";
  const s0 = ex === "dec" ? "🛠️ aperçu admin · EXEMPLE INVENTÉ : janvier → juin 2027 simulés, fausses parties (les vraies stats démarrent le 1er janvier)"
    : ex === "sim" ? "👁️ simulation au " + esc(quand) + " · EXEMPLE INVENTÉ : rien n'est demandé au serveur" : "en direct · seulement des parties, des heures et des places";
  const tete = jxTete("📊 Les stats des jeux 2027", s0);
  const noel = jxsSaison() && !ex ? '<button type="button" class="jx-lien" data-jxb="jx27-noel" data-jx27-noel><span>🎄 <b>Les stats de Noël 2026</b><small>dans 🏆 Classement › 📜 Mois passés</small></span><i aria-hidden="true">›</i></button>' : "";
  if (!R) return tete + htmlVedette(null, "⏳ Les stats des jeux 2027 arrivent…") + htmlTuilesJeux([], true) + noel;
  const st = ex ? jx27StatsEx(R) : R.stats && typeof R.stats === "object" ? R.stats : {}, X = jx27Periode(R, st);
  let moi = ""; try { moi = jxNom(); } catch (e) { }
  const chips = X.mois.length ? '<div class="chips jx27-per" data-jxb="jx27-per" role="group" aria-label="La période des stats">' +
    X.mois.map(m => '<button type="button" class="chip" data-jx27-p="' + m + '" aria-pressed="' + (X.per === m) + '">' + JXS_MOIS[m % 100 - 1] + "</button>").join("") +
    '<button type="button" class="chip" data-jx27-p="saison" aria-pressed="' + (X.per === "saison") + '">🗓️ Saison</button></div>' : "";
  const T = jx27Tuiles(R, X, moi), V = jx27Vedette(R, T);
  const lib = '<p class="jx27-lib" data-jxb="jx27-lib">' + (X.per === "saison" ? "🗓️ Toute la saison 2027" : "📅 " + esc(jx27Maj(jx27Mois(X.per))) + " 2027" + (Math.floor((Number(R.aujourdhui) || 0) / 100) === X.per ? " · en cours" : " · figé")) + "</p>";
  return tete + chips + lib + htmlVedette(V, "La stat du jour arrive avec les premières parties.") + htmlTuilesJeux(T.filter(t => !V || V.cache.indexOf(t.k) < 0), false, true) + noel;   // « Voir plus » dans chaque famille (2027 : jusqu'à 6 tuiles par famille)
}
/** 📜 dans Mois passés (2027) : les stats de Noël 2026, dépliées au toucher (chargées à la demande : le serveur les garde, l'appli ne les demande plus d'elle-même après décembre) */
function htmlNoelArchive() {
  try { if (!aventFige()) return ""; } catch (e) { return ""; }
  const b = '<button type="button" class="jx-al" data-jx27-noelv aria-expanded="' + JX27.noel + '"><span class="jx-ri" aria-hidden="true">📊</span><span class="jx-rt"><span class="jx-rn">Le classement de Noël 2026</span><small>points, course jour par jour, qui bat qui</small></span><span class="jx-rf" aria-hidden="true">' + (JX27.noel ? "▴" : "▾") + "</span></button>";
  if (JX27.noel) jx27ChargerNoel();
  return '<div class="jx-bloc jx-arch' + (JX27.noel ? " ouvert" : "") + '" data-jxb="jx27-noelv">' + b + (JX27.noel ? '<div class="jx-adet jx27-noel" data-jxb="jx27-noeld">' + (typeof htmlJxcNoelArchive === "function" ? htmlJxcNoelArchive() : htmlStatsNoel()) + "</div>" : "") + "</div>";
}
/** les scores de Noël, demandés une fois au serveur quand on ouvre les stats de Noël (après décembre, l'appli ne les charge plus d'elle-même) */
function jx27ChargerNoel() {
  try { if (JX27.nch || (typeof aventVu === "function" && aventVu()) || typeof SOURCE === "undefined" || SOURCE !== "api" || simulation() || typeof posterAdmin !== "function") return;
    JX27.nch = true; posterAdmin({ action: "avent", op: "etat" }).then(r => { if (r && r.ok) { recevoirAvent(r); jxMajStats(); } else JX27.nch = false; }).catch(() => { JX27.nch = false; }); } catch (e) { /* plus tard */ }
}
/** les touchers des stats 2027 (appelé par jxsClic) */
function jx27Clic(b) {
  const d = b.dataset;
  if (d.jx27P) { JX27.p = d.jx27P; JX_KPI.k = ""; return '[data-jx27-p="' + d.jx27P + '"]'; }
  if (d.jx27Vue) { JX27.vue = d.jx27Vue; JX_KPI.k = ""; return '[data-jx27-vue="' + d.jx27Vue + '"]'; }
  if (d.jx27N26 !== undefined) { JX27.n26 = d.jx27N26 === "1"; JX_KPI.k = ""; return '[data-jx27-n26="' + d.jx27N26 + '"]'; }
  if (d.jx27Noelv !== undefined) { JX27.noel = !JX27.noel; return "[data-jx27-noelv]"; }
  if (d.jx27Noel !== undefined) { const t = document.querySelector('#v-trophees .jx-tabs [data-jxo="classement"]'); jxAllerOnglet("classement", t); JX_ARCHV.on = true; JX27.noel = true;
    const z = document.querySelector("#v-trophees .jx-stats"); if (z) { jxPatch(z, htmlJeuxOnglet()); const n = z.querySelector("[data-jx27-noelv]"); if (n) { n.scrollIntoView({ block: "start" }); n.focus({ preventScroll: true }); } } jxChargerHisto(); return "[data-jx27-noelv]"; }
  return null;
}
