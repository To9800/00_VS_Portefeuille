/* ============================================================
   Versus · 🎮 LE CLASSEMENT DES JEUX DE LA SAISON 2027 (v22.08, 04/12/2026 ; décisions de Théo des 02/12 et 03/12, détails tranchés par Claude le 04/12)
   Deux classements séparés, sans classement général : 🏁 Bourse (inchangé) et 🎮 Jeux (ici). Chaque mois :
   · tous les jeux du mois valent 5 · 3 · 2 · 1 (Théo, 05/12/2026 ; avant, grand jeu 10 · 6 · 4 · 2) : · 🎮 grand jeu du mois ; · 🗝️ chasse au trésor ;
     · 🎯 le petit jeu du mois (un seul, du 8 à la fin du mois ; Théo, 05/12/2026) ; la chasse ouvre le 16.
   Égalité : le plus de victoires (1res places), puis le meilleur total au grand jeu. Le mois en cours est provisoire.
   Tout est calculé par le SERVEUR (V136, JeuxSaison.js, action « jeux ») : l'appli ne fait qu'afficher (jamais un montant).
   Place : 🎮 Jeux › 🏆 Classement, en haut ; à partir de 2027, le roi de Noël part dans « 📜 Mois passés ».
   🔒 DRAPEAU : JXS_ADMIN_SEUL. Tant qu'il vaut true : en décembre 2026, l'admin seul (hors « vue joueur ») voit un EXEMPLE inventé ; dès le 1er janvier 2027, tout le monde voit le vrai (sans mise à jour).
   ============================================================ */
const JXS_ADMIN_SEUL = true;
const JXS = { r: null, t: 0, charge: false, nom: "", regles: false, vue: "jour", mois: {}, ferme: [] };   // vue : la courbe jour par jour ou mois par mois ; mois : les mois dépliés à la main
/* ⚡ v22.14 : la dernière copie du classement des jeux (le mien, sur ce téléphone) s'affiche tout de suite ; le serveur la remplace dès qu'il répond */
const JXS_COPIE = "versus.jxsCopie";
try { const c = JSON.parse(stock.get(JXS_COPIE) || "null"); if (c && c.ok && Array.isArray(c.classement)) JXS.r = c; } catch (e) { /* copie illisible : ignorée */ }
document.addEventListener("DOMContentLoaded", () => { try { if (jxsVisible() && jxsSaison()) chargerJxs(); } catch (e) { /* au premier affichage */ } });   // demandé dès l'ouverture, en même temps que le reste
const JXS_DEBUT = 20270101;
function jxsSaison() { try { return aujNum() >= JXS_DEBUT; } catch (e) { return false; } }
function jxsVisible() { try { return typeof jxActif === "function" && jxActif() && (!JXS_ADMIN_SEUL || jxsSaison() || (adminActif() && !vueJoueur())); } catch (e) { return false; } }   // v22.09 (Théo, 04/12) : tout le monde le 1er janvier 2027, tout seul ; avant, l'aperçu (exemple) pour l'admin seul, v22.11 : seulement quand le mode admin est allumé
/** 🎲 un tirage pseudo-aléatoire RÉPÉTABLE (même graine = mêmes nombres) : l'exemple inventé est le même à chaque ouverture */
function jxsAlea(g) { let a = g >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** les mêmes règles que le serveur (JeuxSaison.js) : rangs « olympiques », 5 · 3 · 2 · 1, classement (points, puis victoires, puis grand jeu) */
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
 *  JOUR PAR JOUR (Théo, 05/12/2026 : « la courbe doit évoluer pendant le mois ») : chaque mois, 🎮 le grand jeu dès le 1er (pas en octobre : le ticket d'or),
 *  🎯 le petit jeu dès le 8, 🗝️ la fouille dès le 16 ; les joueurs arrivent au fil des jours, les places provisoires bougent puis se figent le dernier jour.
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
      return { deb, type, l, ech: R() < 0.3 ? 1 : 4 };   // ech 1 : des égalités au grand jeu (mêmes points)
    };
    const ptsJour = (G, d) => {
      if (!G || d < G.deb) return null;
      const f = Math.max(0, 1 - (d - G.deb) / Math.max(1, dern - G.deb)), l = G.l.filter(x => x.a <= d);
      if (G.type === "c") return jxsPoints(l.map((x, i) => ({ nom: x.nom, rang: i + 1 })));
      const v = l.map(x => ({ nom: x.nom, val: Math.round((x.v + x.b * f) * G.ech) })).sort((a, b) => b.val - a.val);
      return jxsPoints(G.type === "g" ? jxsRangs(v, x => x.val) : v.map((x, i) => ({ nom: x.nom, rang: i + 1 })));
    };
    const G = m !== 202710 ? jeu(1, 0.92, "g") : null, P = jeu(8, 0.85, "p"), C = jeu(16, 0.7, "c");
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
  try { const r = await posterAdmin({ action: "jeux" }); if (r && r.ok && Array.isArray(r.classement)) { JXS.r = r; JXS.t = Date.now(); try { stock.set(JXS_COPIE, JSON.stringify(r)); } catch (e) { /* plein : tant pis */ } jxsRedessiner(); } } catch (e) { /* on réessaiera */ } finally { JXS.charge = false; }
}
/** ce que montre le bloc : { R, ex: "" | "dec" (aperçu de décembre) | "sim" (vue joueur à une date de 2027 : rien n'est demandé au serveur) } */
function jxsSource() {
  if (!jxsSaison()) return { R: jxsExemple(JXS_EX_FIN), ex: "dec" };
  let sim = false; try { sim = typeof jxSimAdmin === "function" && jxSimAdmin(); } catch (e) { }
  if (sim) return { R: jxsExemple(aujNum()), ex: "sim" };
  chargerJxs(); return { R: JXS.r, ex: "" };
}
function jxsRedessiner() { try { const z = document.querySelector("#v-trophees .jx-stats"); if (z && typeof jxOnglet === "function" && jxOnglet() === "classement") jxPatch(z, htmlJeuxOnglet()); } catch (e) { } }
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
function htmlJxsCourbe(R, ex) {
  const vue = JXS.vue === "mois" ? "mois" : "jour", E = jxsEtapes(R, vue), n = E.pas.length;
  const chips = '<div class="chips jxs-vues" role="group" aria-label="Comment lire la courbe">' + [["jour", "📆 Jour par jour"], ["mois", "📅 Mois par mois"]].map(v =>
    '<button type="button" class="chip" data-jxs-vue="' + v[0] + '" aria-pressed="' + (vue === v[0]) + '">' + v[1] + "</button>").join("") + "</div>";
  const tete = '<h4>📈 La course au champion des jeux <small>points cumulés de la saison, ' + (vue === "jour" ? "jour après jour" : "mois après mois") + (ex ? ' · <b class="jxs-ex">exemple inventé</b>' : "") + "</small></h4>";
  const bloc = c => '<div class="jx-bloc jx-graph jxs-g" data-jxb="jxs-g">' + tete + c + "</div>";
  if (n < 2 || E.S.every(s => !s.v.some(Boolean))) return bloc(htmlCourbeAttente("📈 La course se dessine dès les premiers points : 🎮 le grand jeu dès le 1er, 🎯 le petit jeu le 8, 🗝️ la fouille le 16.", true));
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
  const prov = mp ? '<p class="jx-gbt jxs-provl"><i class="jxs-provi" aria-hidden="true"></i><span><b>' + esc(maj(nomL(mp))) + " : provisoire</b> · les places du mois en cours (🎮 grand jeu, 🎯 petit jeu, 🗝️ fouille) bougent jusqu'au " + dm + " " + esc(nomL(mp)) + ", puis se figent</span></p>" : "";
  return bloc(chips + htmlCourbes("jxs-" + vue, E.pas.map((p, i) => i), E.S, o) + prov + fait);
}
/** 🥇 places d'après les points (le barème est le même pour tous les jeux : 5 = 1er, 3 = 2e, 2 = 3e, 1 = 4e) */
const JXS_PLACE = { 5: "🥇", 3: "🥈", 2: "🥉", 1: "4e" };
/** le détail d'un pilote : ses podiums, son meilleur mois, puis mois par mois 🎮 grand jeu · 🎯 petit jeu · 🗝️ chasse = total */
function htmlJxsDetail(R, nom) {
  const nb = { 5: 0, 3: 0, 2: 0, 1: 0 }, compte = p => { const v = p && p[nom]; if (nb[v] !== undefined) nb[v]++; };
  let best = null;
  const lignes = (R.mois || []).map(M => {
    const g = M.grand ? M.grand.pts[nom] || 0 : null;
    const pe = (M.petits || []).reduce((s, P) => s + (P.pts[nom] || 0), 0);
    const c = M.chasse ? M.chasse.pts[nom] || 0 : null, t = (M.total || {})[nom] || 0, prov = !M.fige;
    if (M.grand) compte(M.grand.pts); (M.petits || []).forEach(P => compte(P.pts)); if (M.chasse) compte(M.chasse.pts);
    if (t && (!best || t > best.t)) best = { m: M.mois, t };
    return '<li><span class="jxs-m">' + JXS_MOIS[M.mois % 100 - 1] + '</span><span class="jxs-d">' + (g === null ? "🎮 –" : "🎮 " + g) + " · 🎯 " + pe + " · 🗝️ " + (c === null ? "–" : c) +
      '</span><b class="jxs-t">' + jxPts(t) + "</b>" + (prov ? '<small class="jxs-prov">provisoire</small>' : "") + "</li>";
  });
  const pods = [5, 3, 2, 1].filter(v => nb[v]).map(v => JXS_PLACE[v] + " ×" + nb[v]).join(" · ");
  const som = lignes.length ? '<li class="jxs-som">' + (pods ? "<span>" + pods + "</span>" : "<span>pas encore de podium</span>") + (best ? "<span>🔥 meilleur mois : " + esc(MOIS_L[best.m % 100 - 1]) + " · " + jxPts(best.t) + "</span>" : "") + "</li>" : "";
  return '<ul class="jxs-det" aria-label="' + esc("Les points de " + nom + ", mois par mois") + '">' + som + (lignes.join("") || '<li class="jx-vide">Pas encore de mois joué.</li>') + "</ul>";
}
/** 📅 MOIS PAR MOIS (comme « Qui mène chaque jeu » à Noël) : chaque mois, le roi du mois, et au toucher les 4 premiers de chaque jeu */
function htmlJxsPodJeu(ico, titre, pts, moi, vide) {
  const l = pts ? Object.keys(pts).sort((a, b) => pts[b] - pts[a] || a.localeCompare(b)) : [];
  const cases = l.slice(0, 4).map(x => '<li class="jx-pc' + (x === moi ? " moi" : "") + '" aria-label="' + esc((JXS_PLACE[pts[x]] || "") + " " + x + (x === moi ? " (toi)" : "") + ", " + jxPts(pts[x])) + '">' +
    '<span class="jx-pp" aria-hidden="true">' + (JXS_PLACE[pts[x]] || "") + '</span><span class="jx-pn" aria-hidden="true">' + esc(x) + '</span><b class="jx-ps" aria-hidden="true">' + jxPts(pts[x]) + "</b><small class=\"jx-pt\"></small></li>").join("");
  return '<li class="jx-mn"><span class="jx-rt"><span class="jx-rn"><span aria-hidden="true">' + ico + " </span>" + esc(titre) + "</span>" +
    (cases ? '<ol class="jx-pod" aria-label="' + esc("Les 4 premiers : " + titre) + '">' + cases + "</ol>" : '<small>' + esc(pts ? "personne n'a encore de point" : vide) + "</small>") + "</span></li>";
}
function htmlJxsMois(R, moi) {
  const L = (R.mois || []).slice().reverse().map((M, i) => {
    const ouv = typeof JXS.mois[M.mois] === "boolean" ? JXS.mois[M.mois] : i === 0, prov = !M.fige, k = M.mois % 100 - 1, id = "jxs-md-" + M.mois;
    const T = M.total || {}, top = Object.keys(T).sort((a, b) => T[b] - T[a]), rois = top.filter(x => T[x] === T[top[0]]);
    const tete = '<button type="button" class="jx-al" data-jxs-mois="' + M.mois + '" aria-expanded="' + ouv + '" aria-controls="' + id + '"><span class="jx-ri" aria-hidden="true">📅</span><span class="jx-rt"><span class="jx-rn">' +
      esc(MOIS_L[k].charAt(0).toUpperCase() + MOIS_L[k].slice(1)) + (prov ? " <small>· en cours</small>" : "") + "</span><small>" + (top.length ? "👑 " + rois.map(esc).join(" & ") + " · " + jxPts(T[top[0]]) + (prov ? " pour l'instant" : "") : "personne n'a encore de point") +
      '</small></span><span class="jx-rf" aria-hidden="true">' + (ouv ? "▴" : "▾") + "</span></button>";
    if (!ouv) return '<div class="jx-bloc jx-arch" data-jxb="jxsm-' + M.mois + '">' + tete + "</div>";
    const G = typeof ADM_MJ !== "undefined" && ADM_MJ[k] && ADM_MJ[k][3] && M.grand && M.grand.id !== "exemple" ? ADM_MJ[k][2] : "";
    const P = (M.petits || [])[0], B = P && P.jeu && typeof semDef === "function" ? semDef(P.jeu) : null, jd = prov ? (R.aujourdhui || 0) % 100 : 31;
    const ul = '<ul class="jx-ml">' + htmlJxsPodJeu("🎮", "Le grand jeu" + (G ? " · " + G : ""), M.grand ? M.grand.pts : null, moi, k === 9 ? "pas de grand jeu classé ce mois-ci (🎫 le ticket d'or)" : "pas encore classé") +
      htmlJxsPodJeu(B ? B.ico || "🎯" : "🎯", "Le petit jeu" + (B && B.nom ? " · " + B.nom : ""), P ? P.pts : null, moi, prov && jd < 8 ? "🔒 ouvre le 8" : "pas de petit jeu ce mois-ci") +
      htmlJxsPodJeu("🗝️", "La fouille", M.chasse ? M.chasse.pts : null, moi, prov && jd < 16 ? "🔒 ouvre le 16" : "pas de fouille ce mois-ci") + "</ul>";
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
  const L = R.classement.map(x => { const ouv = ouvTous ? JXS.ferme.indexOf(x.nom) < 0 : JXS.nom === x.nom;   // v22.11 (Théo) : l'aperçu admin de décembre montre tous les détails d'emblée (toucher un nom le replie)
    return '<li class="' + (x.nom === moi ? "moi" : "") + (x.pts ? "" : " zero") + '"><button type="button" class="jxs-l" data-jxs-nom="' + esc(x.nom) + '" aria-expanded="' + ouv + '">' +
      '<span class="jx-p">' + (x.pts ? MED[x.rang - 1] || x.rang + "e" : "–") + (x.exaequo && x.pts ? '<small class="jxs-eq">ex æquo</small>' : "") + '</span><span class="jx-n">' + esc(x.nom) + (x.nom === moi ? " <small>(toi)</small>" : "") +
      '</span><b class="jx-v">' + jxPts(x.pts) + '</b><small class="jx-e">' + (x.victoires ? "🏅 " + x.victoires : "") + "</small></button>" + (ouv ? htmlJxsDetail(R, x.nom) : "") + "</li>"; }).join("");
  // 🎯 « Ton rang », comme pour le roi de Noël
  const mi = R.classement.findIndex(x => x.nom === moi), me = R.classement[mi], p1 = R.classement[0];
  const rang = me && me.pts ? '<p class="jx-rang">Ton rang : <b>' + (me.rang > 1 ? me.rang + "e" : "1er") + (me.exaequo ? " ex æquo" : "") + "</b> sur " + R.classement.length + " · " + jxPts(me.pts) +
    (me.rang > 1 ? " · à " + jxPts(p1.pts - me.pts) + " du 1er" : R.classement[1] && R.classement[1].pts < me.pts ? " · " + jxPts(me.pts - R.classement[1].pts) + " d'avance" : "") + "</p>" : "";
  const regles = '<div class="jx-regles" id="jxs-regles"' + (JXS.regles ? "" : " hidden") + '><small class="jx-note">Chaque mois, tous les jeux valent 5 · 3 · 2 · 1 (1er 5 pts · 2e 3 · 3e 2 · 4e 1) : 🎮 grand jeu (à égalité, mêmes points) ; 🎯 petit jeu (du 8 à la fin du mois) ; 🗝️ chasse au trésor (dès le 16), moins d\'aide d\'abord puis le temps ; pas joué = 0. 🏅 = une 1re place. À égalité de points : le plus de 🏅, puis le meilleur total au grand jeu.</small>' +
    '<small class="jx-note">Un classement à part : il ne change rien au championnat 🏁 Bourse.</small></div>';
  return zone(tete + htmlJxsCourbe(R, !!ex) +
    '<div class="jx-bloc jxs-cl" data-jxb="jxs"><div class="jx-rh4"><h4 tabindex="-1">🎮 Le champion des jeux <small>points de la saison · touche un nom pour le détail</small></h4>' +
    '<button type="button" class="jx-q" data-jxs-regles aria-expanded="' + JXS.regles + '" aria-controls="jxs-regles" aria-label="Le barème des jeux">?</button></div>' +
    (tous0 ? '<p class="jx-vide">Personne n\'a encore de point : 🎮 le grand jeu du mois est ouvert ; 🎯 le petit jeu arrive le 8, 🗝️ la chasse le 16.</p>' : "") +
    '<ol class="jx-l jxs-ol">' + L + "</ol>" + rang + regles + "</div>" + htmlJxsMois(R, moi));
}
/** les touchers de ce bloc (appelé par l'écouteur de l'onglet 🎮 Jeux) : → le sélecteur à garder sous le doigt, ou null si ce n'est pas pour nous */
function jxsClic(b) {
  if (b.dataset.jxsRegles !== undefined) { JXS.regles = !JXS.regles; return "[data-jxs-regles]"; }
  if (b.dataset.jxsNom) { const n = b.dataset.jxsNom, ouvert = b.getAttribute("aria-expanded") === "true"; JXS.nom = ouvert ? "" : n;
    JXS.ferme = ouvert ? JXS.ferme.concat(n) : JXS.ferme.filter(x => x !== n); return '[data-jxs-nom="' + b.dataset.jxsNom + '"]'; }
  if (b.dataset.jxsVue) { JXS.vue = b.dataset.jxsVue; return '[data-jxs-vue="' + b.dataset.jxsVue + '"]'; }   // 📈 jour par jour / mois par mois
  if (b.dataset.jxsMois) { JXS.mois[b.dataset.jxsMois] = b.getAttribute("aria-expanded") !== "true"; return '[data-jxs-mois="' + b.dataset.jxsMois + '"]'; }   // 📅 un mois
  return null;
}
