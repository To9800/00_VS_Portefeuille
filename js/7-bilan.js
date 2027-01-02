/* Versus · bilan de l'année, réglages, onglet Moi, saisie du relevé (extrait d'index.html, V14.2). Les fichiers js/ se chargent dans l'ordre de leur numéro. */
"use strict";
/* ============================================================
   BILAN DE L'ANNÉE (façon « Wrapped »)
   Disponible pour chaque année dont le relevé de décembre est complet.
   Calculé sur le portefeuille total, rien n'est stocké.
   ============================================================ */
function anneesBilan() {
  const ks = moisVerdict(0);
  return [...new Set(ks.map(k => Math.floor(k / 100)))].filter(y => ks.includes(y * 100 + 12) && verdictMois(0, y * 100 + 12).complet);
}
/** la bannière du Classement (bilan de l'année, sinon le récap du mois). Montrée aussi dans Moi de v24.78 à v24.80, retirée (Théo, 01/01/2027 : « il vaut mieux le laisser dans l'onglet classement ») : Moi a son propre 📒 récap. */
function banniereBilan() {
  const fin = finGlobale(D, 0); if (!fin || (typeof moisSousRideau === "function" && moisSousRideau())) return "";   // v21.44 : bilan et récap attendent la course
  const now = new Date(), y = now.getFullYear() - 1;
  if (now.getMonth() !== 0 || now.getDate() > 15 || !anneesBilan().includes(y)) return banniereRecap();
  if (Number(stock.get("versus.bilanVu") || 0) >= y) return banniereRecap();   // v24.83 (Théo) : une fois ouvert, il rejoint les bilans (Mois › Bilans › Annuel), sur tous les appareils (js/memoire.js)
  return '<div class="bilan-pret"><div><b>🎁 Le bilan ' + y + " est prêt</b><small>Podium, champions, records, duels. Ensuite, il sera rangé dans Mois › Bilans.</small></div>" +
    '<button class="wr-btn" type="button" data-bilan="' + y + '" style="background:var(--accent);color:#fff">Ouvrir</button></div>';
}
/* ---------- Premier millionnaire : badge unique, le goal ultime du groupe ---------- */
/** v21.86 · le premier millionnaire grandiose (MILLION_GRANDIOSE, js/3-podium.js) : vrai pour SON nom seulement */
function estMillionGrandiose(nom) { return !!((premierMillionVrai() || {}).nom === nom && typeof MILLION_GRANDIOSE !== "undefined" && MILLION_GRANDIOSE && typeof couronneLegende === "function"); }
/** 👑 à côté du nom du premier millionnaire : la couronne A dessinée en miniature (16 px), qui scintille (v21.86) ; l'emoji d'avant sans MILLION_GRANDIOSE */
function couronne(nom) {
  if (!((premierMillionVrai() || {}).nom === nom)) return "";
  if (!estMillionGrandiose(nom)) return '<span class="couronne" title="Premier millionnaire">👑</span>';
  return '<span class="couronne cour-leg" title="Premier millionnaire" role="img" aria-label="Premier millionnaire"><svg viewBox="-6 -8 112 90" aria-hidden="true">' + couronneLegende("cn" + (++LEG_UID), "A") + "</svg></span>";
}
function texteMillion() {
  const pm = premierMillionVrai();
  return pm ? "👑 " + pm.nom + " est le premier millionnaire du groupe (" + isoFr(pm.date) + "). Ce badge est unique : personne d'autre ne l'aura."
    : "👑 Premier millionnaire : badge secret et unique. Le premier à 1 000 000 € de patrimoine financier le garde pour toujours. Personne ne voit où en sont les autres.";
}
function bandeauMillion() {
  const pm = premierMillionVrai();
  return '<button class="million-strip' + (pm ? " pris" : "") + '" type="button" id="info-million-t"><span class="mc">👑</span><span><b>Premier millionnaire</b><small>' +
    (pm ? esc(pm.nom) + " · depuis le " + esc(isoFr(pm.date)) + " · badge unique" : "badge secret · à prendre · le premier à 1 000 000 € le garde pour toujours") + "</small></span></button>";
}
/* ---------- Bilans (onglet Mois) : récaps du mois pour tous, bilans de l'année pour tous ---------- */
function moisRecap() { const kr = typeof moisSousRideau === "function" ? moisSousRideau() : 0; return moisVerdict(0).filter(k => { const v = verdictMois(0, k); return v && v.complet && !(kr && k >= kr); }).slice().reverse().slice(0, 12); }
function blocBilans() {
  const onglet = ETAT.bilans === "annuel" ? "annuel" : "mensuel";
  const mensuel = onglet === "mensuel", ms = mensuel ? moisRecap() : [], ys = mensuel ? [] : anneesBilan(), vu = Number(stock.get("versus.recapVu") || 0);   // 🎞️ (16/12/2026) chaque onglet ne calcule que ce qu'il montre (2050 : rapide)
  let corps;
  const plus = (id, ouvert, n) => '<button class="lien voir-plus" type="button" id="' + id + '">' + (ouvert ? "Voir moins" : "Voir plus (" + n + ")") + "</button>";
  if (onglet === "mensuel") {
    const visibles = ETAT.recapsTous ? ms : ms.slice(0, 2);
    corps = ms.length ? '<div class="bilans">' + visibles.map((k, j) => '<button class="bilan-b" type="button" data-recap="' + k + '">' + (j === 0 && k > vu ? '<span class="nouveau">nouveau</span>' : "📅 ") + esc(moisLong(k)) + "</button>").join("") + "</div>" +
      (ms.length > 2 ? plus("recaps-tous", ETAT.recapsTous, ms.length - 2) : "") : '<p class="info">Le premier récap arrive quand tous les relevés d\'un mois sont saisis.</p>';
  } else {
    // 🎞️ (16/12/2026) « Ton année » (js/40-ton-annee.js) à côté du bilan de la même année : places, points, trophées, jamais un montant
    const ta = typeof anneesTonAnnee === "function" ? anneesTonAnnee() : [], annees = [...new Set(ys.concat(ta))].sort((a, b) => b - a), vis = ETAT.bilansTous ? annees : annees.slice(0, 2);
    corps = annees.length ? '<div class="bilans">' + vis.map(y => (ys.includes(y) ? '<button class="bilan-b" type="button" data-bilan="' + y + '">🎁 Bilan ' + y + "</button>" : "") +
      (ta.includes(y) ? '<button class="bilan-b" type="button" data-ton-annee="' + y + '">🎞️ Ton année ' + y + "</button>" : "")).join("") + "</div>" +
      (annees.length > 2 ? plus("bilans-tous", ETAT.bilansTous, annees.length - 2) : "") : '<p class="info">Le premier bilan de l\'année arrive avec le relevé de décembre.</p>';
  }
  return '<section class="bilans-bloc"><div class="bilans-h"><h2 class="sec">Bilans</h2><div class="seg" role="group" aria-label="Bilans"><button type="button" data-bil="mensuel" aria-pressed="' + (onglet === "mensuel") + '">Mensuel</button><button type="button" data-bil="annuel" aria-pressed="' + (onglet === "annuel") + '">Annuel</button></div></div>' + corps + "</section>";
}
function brancherBilans(v0) {
  const v = v0.querySelector(".bilans-bloc") || v0, re = () => rendreVue(vueActive());
  v.querySelectorAll("[data-bil]").forEach(b => b.addEventListener("click", () => { ETAT.bilans = b.dataset.bil; garder(); re(); }));
  v.querySelectorAll("[data-recap]").forEach(b => b.addEventListener("click", () => ouvrirRecap(+b.dataset.recap)));
  const rt = v.querySelector("#recaps-tous"); if (rt) rt.addEventListener("click", () => { ETAT.recapsTous = !ETAT.recapsTous; garder(); re(); });
  const bt = v.querySelector("#bilans-tous"); if (bt) bt.addEventListener("click", () => { ETAT.bilansTous = !ETAT.bilansTous; garder(); re(); });
  v.querySelectorAll("[data-bilan]").forEach(b => b.addEventListener("click", () => ouvrirBilan(+b.dataset.bilan)));
  v.querySelectorAll("[data-ton-annee]").forEach(b => b.addEventListener("click", () => ouvrirTonAnnee(+b.dataset.tonAnnee, { revoir: true })));
}
/* Performance du mois d'une ligne partagée : cours de fin de mois contre celui du mois précédent, sinon la variation sur 1 mois envoyée avec */
function lignesDe(nom, k) {
  return null;   // v16.77 : le détail des lignes de bourse reste privé (Théo) : plus jamais affiché dans le Versus
  const L = (D.lignes || {})[nom] || {}, cur = L[k], prev = L[cleMoins(k, 1)];
  if (!cur) return null;
  const tot = cur.lignes.reduce((a, l) => a + (l.valeur || 0), 0) || 1;
  return { date: cur.date, lignes: cur.lignes.map(l => {
    const p = prev && prev.lignes.find(x => x.code === l.code && x.env === l.env);
    const r = p && p.cours > 0 && l.cours > 0 ? l.cours / p.cours - 1 : ok(l.m1) ? l.m1 : null;
    return Object.assign({ r, poids: (l.valeur || 0) / tot }, l);
  }).sort((a, b) => b.valeur - a.valeur) };
}
function ouvrirRecap(k) {
  const v = verdictMois(0, k); if (!v) return;
  stock.set("versus.recapVu", String(Math.max(k, Number(stock.get("versus.recapVu") || 0))));
  const nb = v.du.length, iR = v.iR, nomI = D.marche.indices[ETAT.i1];
  const L = [], cls = x => sens(x) === "flat" ? "" : sens(x);
  // 1. ouverture
  L.push({ c: "#9B87FF", h: '<div class="wr-k">Récap du mois · ' + nb + ' joueurs</div><div class="wr-big titre">' + esc(MOIS_L[k % 100 - 1]) + "<br>" + Math.floor(k / 100) + '</div><p class="wr-p">' + (ok(iR) ? esc(nomI) + " a fait <b>" + pct(iR) + "</b> ce mois-ci. " : "") + "Voyons qui a fait mieux.</p>" });
  // 2. podium
  L.push({ c: couleur(v.du[0].nom), h: '<div class="wr-k">Le podium du mois</div><div class="wr-l">' + v.du.map((x, j) => '<div class="wr-r"><span class="rk">' + (j + 1) + '</span><b style="color:' + couleur(x.nom) + '">' + esc(x.nom) + '</b><span class="wr-n ' + cls(x.r) + '">' + pct(x.r) + "</span></div>").join("") +
    (ok(iR) ? '<div class="wr-r fant"><span class="rk">·</span><b>' + esc(nomI) + '</b><span class="wr-n">' + pct(iR) + "</span></div>" : "") + "</div>" });
  // 3. chacun son mois, avec ses lignes
  const toutes = [];
  v.du.forEach((x, j) => {
    const p = D.personnes.find(q => q.nom === x.nom), s = serie(p, 0), cur = s.find(z => z.k === k) || {};
    const rg = rangs(0, debAnnee(k), k)[x.nom];
    const li = lignesDe(x.nom, k);
    if (li) li.lignes.forEach(l => toutes.push(Object.assign({ qui: x.nom }, l)));
    const lignes = li ? '<div class="wr-l">' + li.lignes.slice(0, 8).map(l => '<div class="wr-r"><span class="rk" style="font-size:12px">' + F0.format(l.poids * 100) + ' %</span><b style="font-size:16px">' + esc(l.code) + "<small>" + esc(l.nom || l.env) + '</small></b><span class="wr-n ' + cls(l.r) + '">' + (ok(l.r) ? pct(l.r) : "—") + "</span></div>").join("") + "</div>" +
      (li.lignes.length > 8 ? '<p class="wr-aide">+ ' + (li.lignes.length - 8) + " autres lignes</p>" : "") + '<p class="wr-aide">Lignes au ' + esc(isoFr(li.date)) + " · % = poids dans son portefeuille</p>"
      : '<p class="wr-aide">Lignes non partagées ce mois-ci.</p>';
    L.push({ c: couleur(x.nom), h: '<div class="wr-k">' + (j + 1) + (j ? "e" : "er") + " du mois" + (rg ? " · " + rg + (rg > 1 ? "e" : "er") + " sur l'année" : "") + '</div><div class="wr-mid" style="color:' + couleur(x.nom) + '">' + esc(x.nom) + '</div><div class="wr-big ' + cls(x.r) + '">' + pct(x.r) + "</div>" +
      '<p class="wr-p">' + (estPrive(x.nom) ? (ok(iR) ? (x.r > iR ? "Devant" : "Derrière") + " " + esc(nomI) + "." : "") : "Portefeuille : <b>" + eur(cur.val) + "</b>" + (cur.verse ? " · versé ce mois-ci : <b>" + eur(cur.verse) + "</b>" : "") + (ok(iR) ? " · " + (x.r > iR ? "devant" : "derrière") + " " + esc(nomI) : "") + ".") + "</p>" + lignes });
  });
  // 4. lignes stars (seulement si des lignes sont partagées)
  const avecR = toutes.filter(l => ok(l.r));
  if (avecR.length >= 2) {
    const tri = avecR.slice().sort((a, b) => b.r - a.r), top = tri[0], flop = tri[tri.length - 1];
    const parCode = Object.create(null); toutes.forEach(l => { (parCode[l.code] = parCode[l.code] || new Set()).add(l.qui); });   // sans prototype : un code « __proto__ » ne casse rien
    const commune = Object.entries(parCode).sort((a, b) => b[1].size - a[1].size)[0];
    L.push({ c: "#F5C542", h: '<div class="wr-k">Les lignes du mois</div><div class="wr-g">' +
      '<div class="wr-c"><span>⭐ Ligne star</span><b class="up">' + esc(top.code) + '</b><em>' + pct(top.r) + " · chez " + esc(top.qui) + "</em></div>" +
      '<div class="wr-c"><span>🥶 Ligne glacée</span><b class="down">' + esc(flop.code) + '</b><em>' + pct(flop.r) + " · chez " + esc(flop.qui) + "</em></div>" +
      (commune && commune[1].size > 1 ? '<div class="wr-c" style="grid-column:1/-1"><span>🤝 La plus partagée</span><b>' + esc(commune[0]) + "</b><em>détenue par " + [...commune[1]].map(esc).join(", ") + "</em></div>" : "") +
      "</div>" });
  }
  L.push({ c: "#9B87FF", h: '<div class="wr-k">À suivre</div><div class="wr-mid">Rendez-vous fin ' + esc(MOIS_L[cleMoins(k, -1) % 100 - 1]) + '</div><p class="wr-p">Chaque récap reste dans l\'onglet Mois › Bilans.</p><button class="wr-btn" type="button" data-wr-fermer>Fermer</button>' });
  ouvrirDiapos("Récap · " + moisLong(k), L);
}
/* Bandeaux sur le Classement : récap du mois (jusqu'au 5 du mois suivant, tant qu'il n'est pas ouvert) et bilan annuel (1er-15 janvier) */
function banniereRecap() {
  const k = moisRecap()[0]; if (!k) return "";
  const now = new Date(), limite = new Date(Math.floor(cleMoins(k, -1) / 100), cleMoins(k, -1) % 100 - 1, 6);
  if (now >= limite || Number(stock.get("versus.recapVu") || 0) >= k) return "";
  return '<button class="bandeau-bilan" type="button" data-aller-recap="' + k + '"><span>📅 Le récap ' + esc(deMois(MOIS_L[k % 100 - 1])) + " est dispo</span><b>Mois ›</b></button>";
}
function bilanAnnee(y) {
  const env = 0, deb = (y - 1) * 100 + 12, f = y * 100 + 12, i1 = ETAT.i1;
  const st = D.personnes.map(p => stats(D, p, env, deb, f, i1, null)).filter(s => s.n > 0).sort((a, b) => b.twr - a.twr);
  const idx = statsIndice(D, i1, deb, f);
  const mois = moisVerdict(env).filter(k => k > deb && k <= f);
  const champ = {}, enTete = {}, records = {};
  st.forEach(s => { champ[s.nom] = 0; enTete[s.nom] = 0; records[s.nom] = { n: 0, de: null, a: null }; });
  let meilleur = null, pire = null, serre = null, ecart = null, prec = null, courant = 0, debut = null;
  mois.forEach(k => {
    const du = rendementsDuMois(env, k).filter(x => x.nom in champ).sort((a, b) => b.r - a.r);
    if (du.length < 2) return;
    const gagnant = du[0].r - du[1].r > 1e-9 ? du[0].nom : null;
    if (gagnant) champ[gagnant]++;
    if (gagnant && gagnant === prec) courant++; else { courant = gagnant ? 1 : 0; debut = k; }
    if (gagnant && courant > records[gagnant].n) records[gagnant] = { n: courant, de: debut, a: k };
    prec = gagnant;
    du.forEach(x => { if (!meilleur || x.r > meilleur.r) meilleur = Object.assign({ k }, x); if (!pire || x.r < pire.r) pire = Object.assign({ k }, x); });
    const g = du[0].r - du[du.length - 1].r;
    if (!serre || g < serre.g) serre = { k, g };
    if (!ecart || g > ecart.g) ecart = { k, g, haut: du[0], bas: du[du.length - 1] };
    const r = rangs(env, deb, k); const l = Object.keys(r).find(n => r[n] === 1); if (l && l in enTete) enTete[l]++;
  });
  return { y, deb, f, st, idx, mois, champ, enTete, records, meilleur, pire, serre, ecart, i1nom: D.marche.indices[i1] };
}

function diapos(b) {
  const moi = b.st.find(s => s.nom === ETAT.moi);
  const C = n => couleur(n), nb = b.st.length;
  const cls = v => sens(v) === "flat" ? "" : sens(v);
  const L = [];
  // 1. ouverture
  L.push({ c: "#9B87FF", h: '<div class="wr-k">Versus · ' + nb + " joueurs · " + b.mois.length + ' mois</div><div class="wr-big">Le bilan<br>' + b.y + '</div><p class="wr-p">Une année de relevés, de victoires et de vannes. Touche à droite pour avancer, à gauche pour revenir.</p>' });
  // 2. podium
  const v = b.st[0];
  L.push({ c: C(v.nom), h: '<div class="wr-k">Le vainqueur de ' + b.y + '</div><div class="wr-big" style="color:' + C(v.nom) + '">' + esc(v.nom) + '</div><div class="wr-l">' +
    b.st.map((s, i) => '<div class="wr-r"><span class="rk">' + (i + 1) + '</span><b style="color:' + C(s.nom) + '">' + esc(s.nom) + "<small>" + s.n + " mois" + (s.i1 ? " · " + pts(s.twr - s.i1.twr) + " vs " + esc(b.i1nom) : "") + '</small></b><span class="wr-n ' + cls(s.twr) + '">' + pct(s.twr) + "</span></div>").join("") +
    (b.idx ? '<div class="wr-r fant"><span class="rk">·</span><b>' + esc(b.idx.nom) + '<small>indice de référence</small></b><span class="wr-n">' + pct(b.idx.twr) + "</span></div>" : "") + "</div>" });
  // 3. ton année
  if (moi) {
    const rang = b.st.indexOf(moi) + 1;
    L.push({ c: C(moi.nom), h: '<div class="wr-k">Ton année, ' + esc(moi.nom) + '</div><div class="wr-big ' + cls(moi.twr) + '">' + pct(moi.twr) + '</div><p class="wr-p">' + (rang === 1 ? "<b>Tu termines premier.</b> Rien à ajouter." : "Tu termines <b>" + rangTxt(rang) + "</b> sur " + nb + ", à " + pts(moi.twr - b.st[0].twr).replace(/^[−-]/, "") + " de " + esc(b.st[0].nom) + ".") + '</p><div class="wr-g">' +
      '<div class="wr-c"><span>Meilleur mois</span><b class="' + cls(moi.meilleur.r) + '">' + pct(moi.meilleur.r) + "</b><em>" + esc(moisLong(moi.meilleur.k)) + "</em></div>" +
      '<div class="wr-c"><span>Pire mois</span><b class="' + cls(moi.pire.r) + '">' + pct(moi.pire.r) + "</b><em>" + esc(moisLong(moi.pire.k)) + "</em></div>" +
      '<div class="wr-c"><span>Mois positifs</span><b>' + Math.round(moi.positifs * moi.n) + " / " + moi.n + "</b><em>" + (moi.i1 ? esc(b.i1nom) + " battu " + Math.round(moi.i1.battus * moi.i1.n) + " fois" : "") + "</em></div>" +
      '<div class="wr-c"><span>Plus-value de l\'année</span><b class="' + cls(moi.pvPeriode) + '">' + eur(moi.pvPeriode, 0, true) + "</b><em>" + eur(moi.versePeriode) + " versés</em></div>" +
      "</div>" });
  }
  // 4. champions du mois
  const ch = b.st.map(s => s.nom).sort((a, x) => b.champ[x] - b.champ[a] || b.enTete[x] - b.enTete[a]);
  const rec = ch.map(n => Object.assign({ nom: n }, b.records[n])).sort((a, x) => x.n - a.n)[0];
  L.push({ c: "#F5C542", h: '<div class="wr-k">🏆 Champions du mois</div><div class="wr-mid">Qui a raflé le plus de mois ?</div><div class="wr-l">' +
    ch.map(n => '<div class="wr-r"><span class="rk">★</span><b style="color:' + C(n) + '">' + esc(n) + "<small>" + b.enTete[n] + " mois en tête du classement de l'année</small></b><span class=\"wr-n\">" + b.champ[n] + "</span></div>").join("") + "</div>" +
    (rec && rec.n >= 2 ? '<p class="wr-p">Plus longue série : <b style="color:' + C(rec.nom) + '">' + esc(rec.nom) + "</b>, " + rec.n + " mois d'affilée (" + esc(moisCourt(rec.de)) + " → " + esc(moisCourt(rec.a)) + ").</p>" : "") });
  // 5. les moments
  L.push({ c: "#2FD1C0", h: '<div class="wr-k">Les moments de ' + b.y + '</div><div class="wr-g">' +
    (b.meilleur ? '<div class="wr-c"><span>🚀 Plus gros mois</span><b class="up">' + pct(b.meilleur.r) + '</b><em style="color:' + C(b.meilleur.nom) + '">' + esc(b.meilleur.nom) + "</em><em>" + esc(moisLong(b.meilleur.k)) + "</em></div>" : "") +
    (b.pire ? '<div class="wr-c"><span>🥶 Pire chute</span><b class="' + cls(b.pire.r) + '">' + pct(b.pire.r) + '</b><em style="color:' + C(b.pire.nom) + '">' + esc(b.pire.nom) + "</em><em>" + esc(moisLong(b.pire.k)) + "</em></div>" : "") +
    (b.serre ? '<div class="wr-c"><span>🤏 Mois le plus serré</span><b>' + pts(b.serre.g).replace(/^\+/, "") + "</b><em>entre le 1er et le dernier</em><em>" + esc(moisLong(b.serre.k)) + "</em></div>" : "") +
    (b.ecart ? '<div class="wr-c"><span>💥 Plus grand écart</span><b>' + pts(b.ecart.g).replace(/^\+/, "") + "</b><em>" + esc(b.ecart.haut.nom) + " / " + esc(b.ecart.bas.nom) + "</em><em>" + esc(moisLong(b.ecart.k)) + "</em></div>" : "") +
    "</div>" });
  // 7. les duels
  const qui = moi ? moi.nom : b.st[0].nom;
  const duels = b.st.filter(s => s.nom !== qui).map(s => duel(0, qui, s.nom, b.deb, b.f)).filter(d => d && d.n);
  if (duels.length) L.push({ c: C(qui), h: '<div class="wr-k">⚔️ Les duels de ' + esc(qui) + '</div><div class="wr-mid">Mois gagnés en face à face</div><div class="wr-l">' +
    duels.map(d => '<div class="wr-r"><span class="rk">vs</span><b style="color:' + C(d.b) + '">' + esc(d.b) + "<small>" + (d.wa > d.wb ? "gagné" : d.wa < d.wb ? "perdu" : "égalité") + (d.nuls ? " · " + d.nuls + " nul" + (d.nuls > 1 ? "s" : "") : "") + '</small></b><span class="wr-n">' + d.wa + " – " + d.wb + "</span></div>").join("") + "</div>" });
  // 8. face au marché
  if (b.idx) {
    const bat = b.st.filter(s => s.i1 && s.twr > s.i1.twr);
    L.push({ c: "#6B7380", h: '<div class="wr-k">📈 Face au marché</div><div class="wr-mid">' + esc(b.i1nom) + " : " + pct(b.idx.twr) + '</div><p class="wr-p">' +
      (bat.length ? "<b>" + bat.map(s => '<span style="color:' + C(s.nom) + '">' + esc(s.nom) + "</span>").join(", ") + "</b> " + (bat.length > 1 ? "ont" : "a") + " battu l'indice sur l'année, à mois égaux." : "Personne n'a battu l'indice cette année. Le marché gagne la manche.") +
      "</p><p class=\"wr-p\">Un ETF " + esc(b.i1nom) + " acheté en janvier et oublié aurait fait " + pct(b.idx.twr) + ". C'est la barre à franchir.</p>" });
  }
  // 9. fin
  L.push({ c: "#9B87FF", h: '<div class="wr-k">Fin du bilan ' + b.y + ' · rendez-vous en</div><div class="wr-big">' + (b.y + 1) + '</div><p class="wr-p">Une année, c\'est encore court : la chance y pèse lourd. C\'est sur plusieurs années que les classements deviennent parlants.</p>' +
    '<button class="wr-btn" type="button" data-wr-fermer>Fermer</button>' });
  return L;
}


function ouvrirBilan(y) {
  const b = bilanAnnee(y);
  if (!b.st.length) { toast("Pas assez de relevés pour le bilan " + y + "."); return; }
  if (Number(stock.get("versus.bilanVu") || 0) < y) stock.set("versus.bilanVu", String(y));
  { const c = document.querySelector("#v-classement .bilan-pret"); if (c && c.querySelector('[data-bilan="' + y + '"]')) { c.remove(); ETAT.bilans = "annuel"; garder(); } }
  ouvrirDiapos("Versus · " + y, diapos(b));
}
/* Diaporama plein écran (bilans annuels, récaps du mois, bilan privé) : toucher à droite = suivant, à gauche = précédent */
function ouvrirDiapos(titre, L) {
  if (!L || !L.length) return;
  let i = 0;
  const o = document.createElement("div");
  o.className = "wr"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", titre); o.tabIndex = -1;
  o.innerHTML = '<div class="wr-top"><div class="wr-bars">' + L.map(() => "<i></i>").join("") + '</div><div class="wr-tete"><span>' + esc(titre) + '</span><button class="wr-x" type="button" aria-label="Fermer">✕</button></div></div><div class="wr-s" aria-live="polite"></div>';
  document.body.appendChild(o);
  const scene = o.querySelector(".wr-s"), barres = o.querySelectorAll(".wr-bars i");
  const fermer = () => { o.remove(); document.removeEventListener("keydown", clavier); };
  const montrer = n => {
    i = Math.max(0, Math.min(L.length - 1, n));
    o.style.setProperty("--c", couleurReelle(L[i].c));
    scene.innerHTML = L[i].h; scene.scrollTop = 0;
    barres.forEach((x, j) => x.classList.toggle("fait", j <= i));
    if (ANIM) { scene.classList.remove("entre"); void scene.offsetWidth; scene.classList.add("entre"); }
    compterChiffresWr(scene);
    const fm = scene.querySelector("[data-wr-fermer]"); if (fm) fm.addEventListener("click", e => { e.stopPropagation(); fermer(); });
    if (i === L.length - 1 && ANIM) confettis();
  };
  const clavier = e => { if (e.key === "Escape") fermer(); else if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); montrer(i + 1); } else if (e.key === "ArrowLeft") montrer(i - 1); };
  document.addEventListener("keydown", clavier);
  o.querySelector(".wr-x").addEventListener("click", e => { e.stopPropagation(); fermer(); });
  o.addEventListener("click", e => {
    if (e.target.closest("button")) return;
    const r = o.getBoundingClientRect();
    montrer(e.clientX - r.left < r.width / 3 ? i - 1 : i + 1);
  });
  let x0 = null;
  o.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  o.addEventListener("touchend", e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) { e.preventDefault(); montrer(dx < 0 ? i + 1 : i - 1); } });
  montrer(0); o.focus();
}
/* Grand chiffre qui défile sur la diapo « Ton année » */
function compterChiffresWr(scene) {
  const el = scene.querySelector(".wr-big.up, .wr-big.down");
  if (!ANIM || !el) return;
  const fin = parseFloat(el.textContent.replace(MOINS, "-").replace(/[^\d,.-]/g, "").replace(",", "."));
  if (!isFinite(fin)) return;
  const t0 = performance.now();
  const pas = t => { const x = Math.min(1, Math.max(0, t - t0) / 900); el.textContent = pct(fin / 100 * adoucir(x)); if (x < 1) requestAnimationFrame(pas); };
  requestAnimationFrame(pas);
}


/* ---------- Vue Mois ---------- */
function teinte(r, max) {
  if (!ok(r)) return "";
  const a = Math.min(1, Math.abs(r) / max) * .55 + .08;
  return "background:color-mix(in srgb, var(" + (r >= 0 ? "--up" : "--down") + ") " + Math.round(a * 100) + "%, var(--panel))";
}
function rendreMois() {
  const env = ETAT.env, i1 = ETAT.i1, i2s = i2Actif(), i2 = i2s >= 0 ? i2s : i1;
  const fin = typeof finVisible === "function" ? finVisible(finGlobale(D, env)) : finGlobale(D, env);   // v21.44 : le mois pas encore couru reste caché
  const v = $("#v-mois");
  if (!fin) { v.innerHTML = filtres(true) + '<div class="vide">Aucun relevé pour cette enveloppe.</div>'; brancherFiltres("mois"); return; }
  const deb = debutPeriode(D, typeof perEff === "function" ? perEff(fin) : ETAT.per, fin) || 0;
  const ks = [...new Set(D.personnes.flatMap(p => serieJeu(p, env).filter(x => typeof x.r === "number" && x.k <= fin && x.k > deb).map(x => x.k)))].sort((a, b) => a - b).reverse();
  // v20.25 : le mois d'ouverture d'un compte (avant le premier mois complet) est grisé, hors jeu, et ne peut pas être « meilleur du mois »
  const lignes = D.personnes.map(p => { const s = serie(p, env); return { nom: p.nom, r: ks.map(k => rJeu(p, env, k)),
    ouv: ks.map(k => { const x = s.find(y => y.k === k); return !!(x && typeof x.r === "number" && rJeu(p, env, k) === null); }) }; });
  const ri = n => { const m = {}; D.marche.mois.forEach(l => m[l[0]] = l[n + 1]); return ks.map(k => ok(m[k]) ? m[k] : null); };
  const max = Math.max(.04, ...lignes.flatMap(l => l.r).filter(ok).map(Math.abs));
  const meilleurs = ks.map((k, j) => { let b = null; lignes.forEach(l => { if (ok(l.r[j]) && (b === null || l.r[j] > b.r)) b = { nom: l.nom, r: l.r[j] }; }); const ex = b && lignes.filter(l => ok(l.r[j]) && Math.abs(l.r[j] - b.r) < 1e-9).length > 1;
    return b && !ex && lignes.filter(l => ok(l.r[j])).length > 1 ? b.nom : null; });
  const cell = (r, star) => ok(r) ? '<td class="' + (star ? "star" : "") + '" style="' + teinte(r, max) + '">' + pct(r) + "</td>" : '<td class="vide">·</td>';
  const pal = palmares(D, env, i1, i2, fin);   // v21.44 : s'arrête au même mois que le reste (course pas encore vue)
  const gagnees = {}; D.personnes.forEach(p => gagnees[p.nom] = 0); pal.forEach(l => { if (l.vainqueur) gagnees[l.vainqueur]++; });

  v.innerHTML = filtres(true) +   // v18.5 (Théo) : bilans et récaps tout en bas (on les revoit quand on veut)
    (typeof noteRideau === "function" ? noteRideau() : "") + (typeof noteD27 === "function" ? noteD27(fin) : "") + '<div class="periode">' + esc(textePeriode(deb || null, fin, ks.length)) + "</div>" +
    palmaresMois(env, deb, fin, ks) +
    htmlHistoires(env, deb, fin, ks) +   // v21.47 (Théo) : les histoires de la saison (records, duels)
    blocDuel(env, deb, fin) +
    '<div><h2 class="sec">Mois par mois <small>★ meilleur · récent à gauche</small></h2></div>' +
    '<div class="scroll-x"><table class="grille"><thead><tr><th></th>' + ks.map(k => "<th>" + esc(moisCourt(k)) + "</th>").join("") + "</tr></thead><tbody>" +
    lignes.map(l => '<tr><td class="nom"><i style="background:' + couleur(l.nom) + '"></i>' + esc(l.nom) + "</td>" + l.r.map((r, j) => l.ouv[j] ? '<td class="vide ouv" title="Mois d\'ouverture du compte : hors jeu (on entre au premier mois complet)">—</td>' : cell(r, meilleurs[j] === l.nom)).join("") + "</tr>").join("") +
    (i2s >= 0 ? [i1, i2s] : [i1]).map(n => '<tr class="indice"><td class="nom"><i style="background:var(--idx)"></i>' + esc(D.marche.indices[n]) + "</td>" + ri(n).map((r, j) => moisProvisoire(ks[j]) && ok(r) ? cell(r, false).replace("<td class=\"", "<td title=\"Provisoire : le mois n'est pas fini\" class=\"idx-prov-c ") : cell(r, false)).join("") + "</tr>").join("") +
    "</tbody></table></div>" +
    '<div class="leg-grille"><span><i style="' + teinte(max, max) + '"></i>hausse</span><span><i style="' + teinte(-max, max) + '"></i>baisse</span><span><i style="box-shadow:inset 0 0 0 2px var(--gold)"></i>meilleur du mois entre vous</span></div>' +
    '<div><h2 class="sec">Palmarès annuel <small>années civiles · figé</small></h2><div class="scroll-x"><table class="tab"><thead><tr><th>Année</th>' +
    D.personnes.map(p => "<th>" + esc(p.nom) + "</th>").join("") + "<th>" + esc(D.marche.indices[i1]) + "</th>" + (i2s >= 0 ? "<th>" + esc(D.marche.indices[i2s]) + "</th>" : "") + "<th>Vainqueur</th></tr></thead><tbody>" +
    pal.map(l => "<tr><td>" + l.annee + '<br><small class="muted" style="font-weight:400;font-size:11px">' + l.mois + " mois" + (l.enCours ? " · en cours" : l.mois < 12 ? " · partiel" : "") + "</small></td>" +
      D.personnes.map(p => '<td class="' + sens(l.personnes[p.nom]) + '">' + (p.nom in l.personnes ? pct(l.personnes[p.nom]) : "—") + "</td>").join("") +
      '<td class="muted">' + pct(l.i1) + "</td>" + (i2s >= 0 ? '<td class="muted">' + pct(l.i2) + "</td>" : "") + "<td>" + (l.vainqueur ? '<span class="pastille" style="background:' + couleur(l.vainqueur) + '"></span>' + esc(l.vainqueur) : "—") + "</td></tr>").join("") +
    "<tr><td>Années gagnées</td>" + D.personnes.map(p => "<td>" + gagnees[p.nom] + "</td>").join("") + "<td></td>" + (i2s >= 0 ? "<td></td>" : "") + "<td></td></tr>" +
    "</tbody></table></div></div>" + blocBilans();
  brancherFiltres("mois");
  brancherBilans(v);
  v.querySelectorAll("[data-bilan]").forEach(b => { if (!b.closest(".bilans-bloc")) b.addEventListener("click", () => ouvrirBilan(+b.dataset.bilan)); });
  ["d1", "d2"].forEach(c => { const el = $("#f-" + c); if (el) el.addEventListener("change", e => { ETAT[c] = e.target.value; garder(); rendreMois(); }); });
}

/** Victoires : qui gagne le plus de mois sur la période (bande de mois, séries, mois en tête) */
/* ---------- v21.47 (Théo, 01/12 · « les histoires de la saison ») : le MUR DES RECORDS et les DUELS SERRÉS ----------
   Sur la période choisie (et jamais au-delà du mois dont la course n'est pas encore regardée : fin = finVisible). Seulement des % et des places.
   (17/12/2026) plus d'annonce « nouveau » : un record qui change montre simplement sa nouvelle date. */
function recordsSaison(env, deb, fin, ks) {
  const ksA = (ks || []).slice().sort((a, b) => a - b); if (ksA.length < 2) return null;
  const iMois = {}; D.marche.mois.forEach(l => iMois[l[0]] = l[ETAT.i1 + 1]);
  const R = D.personnes.map(p => ({ nom: p.nom, r: ksA.map(k => rJeu(p, env, k)) }));
  const rec = [], best = (ico, nom, cle, val, txt, quand) => rec.push({ ico, nom, cle, val, txt, quand });
  // 🚀 plus gros mois · 🎯 plus grande avance sur l'indice
  let gm = null, av = null;
  R.forEach(x => x.r.forEach((r, j) => { if (r === null) return; if (!gm || r > gm.r) gm = { nom: x.nom, r, k: ksA[j] }; const i = iMois[ksA[j]]; if (ok(i) && (!av || r - i > av.d)) av = { nom: x.nom, d: r - i, k: ksA[j] }; }));
  if (gm) best("🚀", "Plus gros mois", "gros", gm.nom + "|" + gm.k, gm.nom + " · " + pct(gm.r), moisLong(gm.k));
  if (av && av.d > 0) best("🎯", "Plus grosse avance sur le " + D.marche.indices[ETAT.i1], "avance", av.nom + "|" + av.k, av.nom + " · " + pts(av.d), moisLong(av.k));
  // 🔥 plus longue série de mois positifs · 🛡️ plus longue série sans finir dernier · 🏆 plus de victoires d'affilée
  const serie = test => { let b = null; R.forEach(x => { let c = 0, m = 0, kf = null; x.r.forEach((r, j) => { if (r !== null && test(x, r, j)) { c++; if (c > m) { m = c; kf = ksA[j]; } } else c = 0; }); if (m > 1 && (!b || m > b.n)) b = { nom: x.nom, n: m, k: kf }; }); return b; };
  const pos = serie((x, r) => r > 0); if (pos) best("🔥", "Plus longue série de mois positifs", "positifs", pos.nom + "|" + pos.n, pos.nom + " · " + pos.n + " mois", "jusqu'à " + moisLong(pos.k));
  const dernier = j => { const l = R.map(x => x.r[j]).filter(r => r !== null); return l.length > 2 ? Math.min(...l) : null; };
  const nd = serie((x, r, j) => { const d = dernier(j); return d !== null && r - d > 1e-9; }); if (nd) best("🛡️", "Plus longue série sans finir dernier", "pasdernier", nd.nom + "|" + nd.n, nd.nom + " · " + nd.n + " mois", "jusqu'à " + moisLong(nd.k));
  const v = victoires(env, fin, deb); let vb = null; Object.keys(v).forEach(n => { if (v[n].record > 1 && (!vb || v[n].record > vb.n)) vb = { nom: n, n: v[n].record }; });
  if (vb) best("🏆", "Plus de victoires d'affilée", "victoires", vb.nom + "|" + vb.n, vb.nom + " · " + vb.n + " mois", "meilleur mois entre vous");
  // ⤴️ plus belle remontée en un mois (places gagnées au classement cumulé de la période)
  let rm = null; for (let j = 1; j < ksA.length; j++) { const a = rangs(env, deb, ksA[j - 1]), b = rangs(env, deb, ksA[j]); Object.keys(b).forEach(n => { if (a[n] && a[n] - b[n] > 0 && (!rm || a[n] - b[n] > rm.g)) rm = { nom: n, g: a[n] - b[n], k: ksA[j] }; }); }
  if (rm) best("⤴️", "Plus belle remontée en un mois", "remontee", rm.nom + "|" + rm.k, rm.nom + " · +" + rm.g + " place" + (rm.g > 1 ? "s" : ""), moisLong(rm.k));
  // ⚔️ duels serrés : deux pilotes à moins de 0,5 point d'écart plusieurs mois de suite (jusqu'au dernier mois)
  const duels = []; for (let a = 0; a < R.length; a++) for (let b = a + 1; b < R.length; b++) { let n = 0; for (let j = ksA.length - 1; j >= 0; j--) { const x = R[a].r[j], y = R[b].r[j]; if (x !== null && y !== null && Math.abs(x - y) < .005) n++; else break; } if (n >= 3) duels.push({ a: R[a].nom, b: R[b].nom, n }); }
  duels.sort((x, y) => y.n - x.n);
  return { rec, duels: duels.slice(0, 2) };
}
/** 🧱 v23.75 (Théo, 15/12/2026 : « réinitialise à partir de janvier 2027, comme ça tout le monde est au même niveau, on part de 0 tous les 5 ») :
 *  dès le 1/1/2027, le mur des records compte TOUJOURS depuis janvier 2027 (quelle que soit la période choisie) ; avant, il suit la période comme avant */
const RECORDS_DEPUIS = 202701;
function recordsDepuis2027() { try { return typeof aujNum === "function" && aujNum() >= RECORDS_DEPUIS * 100 + 1; } catch (e) { return false; } }
function htmlHistoires(env, deb, fin, ks) {
  const r27 = recordsDepuis2027();
  if (r27) { deb = RECORDS_DEPUIS - 89; ks = [...new Set(D.personnes.flatMap(p => serieJeu(p, env).filter(x => typeof x.r === "number" && x.k <= fin && x.k >= RECORDS_DEPUIS).map(x => x.k)))].sort((a, b) => b - a); }
  const titre = '<div><h2 class="sec">Mur des records <small>' + (r27 ? "depuis janvier 2027 · " : "") + "% et places seulement</small></h2></div>";
  let H; try { H = recordsSaison(env, deb, fin, ks); } catch (e) { return ""; }
  if (!H || !H.rec.length) return r27 ? titre + '<p class="note">🧱 Tout le monde repart de zéro le 1<sup>er</sup> janvier 2027 : les premiers records tombent dès le 2<sup>e</sup> mois de course.</p>' : "";
  // 🧱 (Théo, 17/12/2026 : « ça met des nouveaux partout… pas besoin de mettre nouveau ») : plus d'étiquette « nouveau » ni d'annonce ; seule la date du record change
  return titre + '<div class="recs">' +
    H.rec.map(r => '<div class="rec"><span class="rec-i" aria-hidden="true">' + r.ico + '</span><span class="rec-t"><small>' + esc(r.nom) + "</small><b>" + esc(r.txt) + "</b><em>" + esc(r.quand) + "</em></span></div>").join("") + "</div>" +
    (H.duels.length ? '<div class="duels-s">' + H.duels.map(d => '<p class="duel-s">⚔️ <b>Duel ' + esc(d.a) + " – " + esc(d.b) + "</b> : " + d.n + " mois de suite à moins de 0,5 pt d'écart.</p>").join("") + "</div>" : "");
}
function palmaresMois(env, deb, fin, ksDesc) {
  const v = victoires(env, fin, deb), ks = (ksDesc || []).slice().reverse();
  const gagnant = {};
  ks.forEach(k => { const du = rendementsDuMois(env, k).sort((a, b) => b.r - a.r); if (du.length > 1 && du[0].r - du[1].r > 1e-9) gagnant[k] = du[0].nom; });
  const tri = D.personnes.map(p => Object.assign({ nom: p.nom }, v[p.nom])).filter(x => x.mois).sort((a, b) => b.victoires - a.victoires || b.enTete - a.enTete);
  if (!tri.length) return "";
  const total = tri.reduce((a, x) => a + x.victoires, 0), nuls = ks.filter(k => !gagnant[k] && rendementsDuMois(env, k).length > 1).length;
  const part = total ? '<div class="vic-part" aria-hidden="true">' + tri.filter(x => x.victoires).map(x => '<i style="flex:' + x.victoires + ";background:" + couleur(x.nom) + '"><span>' + esc(x.nom) + " " + x.victoires + "</span></i>").join("") + "</div>" : "";
  const lignes = tri.map((x, i) => {
    const bande = ks.map(k => { const a = aRendement(D.personnes.find(p => p.nom === x.nom), env, k); return '<i class="' + (gagnant[k] === x.nom ? "g" : a ? "j" : "a") + '" title="' + esc(moisLong(k)) + '"' + (gagnant[k] === x.nom ? ' style="background:' + couleur(x.nom) + '"' : "") + "></i>"; }).join("");
    const puces = [x.serie >= 2 ? "🔥 " + x.serie + " d'affilée" : null, x.record >= 2 ? "record " + x.record : null, x.enTete ? "🥇 " + x.enTete + " mois en tête" : null, "🎯 bat l'indice " + pct(x.mois ? x.battu / x.mois : null, 0, false)].filter(Boolean);
    return '<div class="vic-l' + (i === 0 && x.victoires ? " tete" : "") + '" style="--c:' + couleur(x.nom) + '"><span class="vic-n">' + x.victoires + "<small>/" + x.mois + "</small></span>" +
      '<div class="vic-c"><b>' + esc(x.nom) + couronne(x.nom) + '</b><div class="vic-b">' + bande + '</div><div class="vic-s">' + puces.map(t => "<span>" + esc(t) + "</span>").join("") + "</div></div></div>";
  }).join("");
  return '<div><h2 class="sec">Victoires <small>meilleur mois entre vous</small></h2></div><div class="vic">' + part + lignes + "</div>" +
    '<p class="info">Chaque case = un mois de la période, en couleur quand tu l\'as gagné' + (nuls ? " (" + nuls + " mois sans vainqueur, ex aequo)" : "") + ". Mois en tête : fins de mois où tu menais le classement de l'année. 🎯 : part de tes mois au-dessus de " + esc(D.marche.indices[ETAT.i1]) + ".</p>";
}

/* ---------- Vue Fiche ---------- */
const FICHE_OUVERTS = new Set();   // lot69 : rubriques dépliées pendant la visite seulement (tout revient replié à la réouverture, règle de Théo)
function rendreFiche() {
  try { if (vueActive() === "fiche") stock.set("versus.ficheVue", "1"); } catch (e) { /* rien */ }   // Théo, 26/11 : une fiche vraiment ouverte (par n'importe quel chemin)
  const p = D.personnes.find(x => x.nom === ETAT.fiche) || D.personnes[0];
  const env = ETAT.env, i1 = ETAT.i1;
  const sAll = serie(p, env);
  const finP = (sAll.filter(x => x.val !== null && x.val !== undefined).pop() || {}).k;
  const v = $("#v-fiche");
  try { const tb = document.querySelector(".tabbar"); if (tb && tb.offsetHeight) document.documentElement.style.setProperty("--tb-h", tb.offsetHeight + "px"); } catch (e) { }
  const chips = (typeof FICHE_RETOUR !== "undefined" && FICHE_RETOUR ? '<button class="btn ghost fiche-retour" type="button" id="fiche-retour">‹ Retour au Podium</button>' : "") +   // v20.71 · v24.13 (Théo, 18/12) : plus de rangée de noms en haut, seulement la barre du bas
    /* v24.12 (Théo, 18/12 : « une barre de noms compacte en bas, comme les périodes ») : les mêmes noms, sur une ligne, collés au-dessus de la barre du bas (au pouce) */
    '<div class="fiche-bas" role="group" aria-label="Changer de vitrine">' + D.personnes.map(x => '<button type="button" data-fiche="' + esc(x.nom) + '" aria-pressed="' + (x.nom === p.nom) + '"><i style="background:' + couleur(x.nom) + '"></i>' + esc(x.nom) + "</button>").join("") + "</div>";
  // Théo, 26/11 · la vitrine d'un pilote, de haut en bas : en-tête (avatar, nom, numéro, plaque, badges épinglés), trophées, SA F1 (3D),
  // puis « 📈 Ses chiffres » (tous ses % de bourse et ses stats) dans une section REPLIÉE par défaut
  const haut = chips + (typeof enteteFiche === "function" ? enteteFiche(p.nom) : "") + (typeof ficheMillion === "function" ? ficheMillion(p.nom) : "") + (typeof vitrineFiche === "function" ? vitrineFiche(p.nom) : "") + (typeof htmlVoitureFiche === "function" ? htmlVoitureFiche(p.nom) : "");
  const chiffres = corps => '<details class="pts-det f-pli f-chiffres" data-fpli="chiffres"' + (FICHE_OUVERTS.has("chiffres") ? " open" : "") + "><summary>📈 " + (p.nom === moiPilote() ? "Tes" : "Ses") + " chiffres <small>performance, stats, mois par mois</small></summary>" + corps + "</details>";
  if (!finP) {
    v.innerHTML = haut + chiffres(filtres(true, true, false) + '<div class="vide">Pas encore de relevé pour ' + esc(p.nom) + " dans " + esc(ENVELOPPES[env]) + ".</div>");
  } else {
    const deb = debutPeriode(D, typeof perEff === "function" ? perEff(finP) : ETAT.per, finP);
    const s = stats(D, p, env, deb, finP, i1, null);
    const tuile = (lab, val, cls, sub) => '<div><span class="lab">' + lab + '</span><span class="val ' + (cls || "") + '">' + val + '</span><span class="sub">' + (sub || "&nbsp;") + "</span></div>";
    const pli = (id, titre, petit, corps) => '<details class="pts-det f-pli" data-fpli="' + id + '"' + (FICHE_OUVERTS.has(id) ? " open" : "") + "><summary>" + titre + " <small>" + petit + "</small></summary>" + corps + "</details>";   // lot69 : fermé par défaut
    // toutes enveloppes, même période
    const envs = ENVELOPPES.slice(0, 3).map((nom, e) => ({ nom, s: stats(D, p, e, deb, finP, i1, null) })).filter(x => ok(x.s.valeur) && x.s.valeur > 0);
    const totalV = (envs.find(x => x.nom === "Portefeuille") || {}).s;
    // grille annuelle
    const annees = [...new Set(sAll.filter(x => typeof x.r === "number").map(x => Math.floor(x.k / 100)))].sort().reverse();
    const max = Math.max(.04, ...sAll.filter(x => typeof x.r === "number").map(x => Math.abs(x.r)));

    v.innerHTML = haut + chiffres(filtres(true) +
      '<div class="periode">' + esc(textePeriode(deb, finP, s.n)) + (s.debutK && deb && s.debutK > cleMoins(deb, -1) ? " · enveloppe ouverte plus tard" : "") + "</div>" +
      '<div class="hero"><span class="eyebrow">' + esc(ENVELOPPES[env]) + " · " + esc(p.nom) + '</span><span class="big"' + (estPrive(p.nom) ? "" : ' data-cv="' + s.valeur + '" data-cf="eur"') + ">" + (estPrive(p.nom) ? pct(s.twr) : eur(s.valeur)) + '</span><div class="sous">' + (estPrive(p.nom) ? "" : '<span class="badge ' + sens(s.pvPeriode) + '">' + eur(s.pvPeriode, 0, true) + " · " + pct(s.twr) + "</span>") + "<span>" + ({ mois: "sur 1 mois", "6m": "sur 6 mois", ytd: "depuis janvier", "12m": "sur 1 an", tout: "depuis le début" }[ETAT.per] || "sur la période") + " · versements exclus</span></div></div>" +   // v20.15 (Théo) : la valeur reste fixe, la variation suit la période
      (s.n ? '<div class="tuiles">' +
        // lot69 (Théo : « sobre, droit au but ») : libellés courts, une ligne par tuile (valeur + une ligne courte), plus de graphique
        tuile("Performance TWR", pct(s.twr), sens(s.twr), "MWR <b>" + pct(s.mwr) + "</b>" + timingVersements(s)) +
        tuile(esc(D.marche.indices[i1]), pct(s.i1 && s.i1.twr), "", s.i1 ? "Écart <b class=\"" + sens(s.twr - s.i1.twr) + "\">" + pts(s.twr - s.i1.twr) + "</b>" : "indisponible") +
        tuile("Pire baisse", pct(s.baisseMax), sens(s.baisseMax), "Actuelle <b>" + pct(s.baisseActuelle) + "</b>") +
        tuile("Volatilité", volTxt(s), "", s.n < RECUL ? "moins de " + RECUL + " mois" : "Sharpe <b>" + sharpeTxt(s) + "</b>") +
        tuile("Meilleur mois · " + moisCourt(s.meilleur.k), pct(s.meilleur.r), sens(s.meilleur.r), "Pire · " + moisCourt(s.pire.k) + " <b>" + pct(s.pire.r) + "</b>") +
        (estPrive(p.nom) ? tuile("Gain total", pct(s.pvLatentePct), sens(s.pvLatentePct), "depuis le début") : tuile("Plus-value totale", eur(s.pvLatente, 0, true), sens(s.pvLatente), (ok(s.pvLatentePct) ? "<b>" + pct(s.pvLatentePct) + "</b> · " : "") + eur(s.verse) + " versés")) +   // v20.15 : la plus-value de la période est montée sous la valeur
        "</div>" : '<div class="vide">Pas de rendement sur cette période.</div>') +
      '<div class="f-plis">' +
      (env === 0 && envs.length > 1 ? pli("env", "Toutes enveloppes", "même période", '<div class="scroll-x"><table class="tab"><thead><tr><th>Enveloppe</th><th>TWR</th><th>Volatilité</th><th>Valeur</th><th>Plus-value</th><th>Poids</th></tr></thead><tbody>' +
        envs.map(x => "<tr><td>" + esc(x.nom) + '</td><td class="' + sens(x.s.twr) + '">' + pct(x.s.twr) + "</td><td>" + (x.s.n ? volTxt(x.s) : "—") + "</td><td>" + eurDe(p.nom, x.s.valeur) + '</td><td class="' + sens(x.s.pvLatente) + '">' + eurDe(p.nom, x.s.pvLatente, 0, true) + "<br><small>" + pct(x.s.pvLatentePct) + "</small></td><td>" + pct(totalV && !p.pct ? x.s.valeur / totalV.valeur : null, 0, false) + "</td></tr>").join("") +
        "</tbody></table></div>" +
        (p.pct ? "" : '<div class="stack" role="img" aria-label="Répartition">' + envs.filter(x => x.nom !== "Portefeuille").map((x, j) => '<i title="' + esc(x.nom) + '" style="flex:' + x.s.valeur + ";background:color-mix(in srgb, " + couleur(p.nom) + " " + (100 - j * 22) + '%, var(--panel))"></i>').join("") + "</div>")) : "") +
      pli("mois", "Mois par mois", esc(ENVELOPPES[env]), '<div class="scroll-x"><table class="grille"><thead><tr><th></th>' + MOIS.map(m => "<th>" + m + "</th>").join("") + "<th>Année</th></tr></thead><tbody>" +
        annees.map(y => { const st = stats(D, p, env, (y - 1) * 100 + 12, y * 100 + 12, null, null); return '<tr><td class="nom">' + y + "</td>" + MOIS.map((m, j) => { const x = sAll.find(z => z.k === y * 100 + j + 1); return x && typeof x.r === "number" ? '<td style="' + teinte(x.r, max) + '">' + pct(x.r) + "</td>" : '<td class="vide">·</td>'; }).join("") + '<td style="' + teinte(st.twr, max * 3) + '"><b>' + pct(st.twr) + "</b></td></tr>"; }).join("") +
      "</tbody></table></div>") +
      "</div>");
  }
  v.querySelectorAll("details[data-fpli]").forEach(d => d.addEventListener("toggle", () => { if (d.open) FICHE_OUVERTS.add(d.dataset.fpli); else FICHE_OUVERTS.delete(d.dataset.fpli);
    if (d.open && d.dataset.fpli === "chiffres" && v.querySelector(".hero")) compterChiffres(v.querySelector(".hero")); }));   // les chiffres défilent quand on déplie
  brancherFiltres("fiche");
  { const fr = v.querySelector("#fiche-retour"); if (fr) fr.addEventListener("click", retourPodiumFiche); }
  v.querySelectorAll("[data-fiche]").forEach(b => b.addEventListener("click", () => { if (typeof FICHE_2D !== "undefined") FICHE_2D = false; ETAT.fiche = b.dataset.fiche; garder(); rendreFiche(); }));   // un autre pilote : sa voiture, en 3D
  v.querySelectorAll(".f-timing[data-toast]").forEach(b => b.addEventListener("click", () => toast(b.dataset.toast)));
  if (typeof brancherVitrine === "function") brancherVitrine(v, p.nom);   // v20.83 : chaque élément de la vitrine s'explique au toucher ; les médailles ouvrent leur succès
  if (typeof brancherVoitureFiche === "function") brancherVoitureFiche(v, p.nom);   // Théo, 26/11 : sa F1 (une seule voiture 3D à l'écran)
}

/* ---------- Saisie du relevé ---------- */
const NOMS_ENV = ["PEA", "Assurance vie", "CTO", "Crypto"];
let R = null;
function lireNb(t) {
  if (t === null || t === undefined) return null;
  let x = String(t).replace(/[\s\u00a0\u202f€]/g, "").replace(/[\u2212\u2013]/g, "-");   // « −500 » copié depuis l'appli
  if (x.includes(",") && x.includes(".")) x = x.lastIndexOf(",") > x.lastIndexOf(".") ? x.replace(/\./g, "") : x.replace(/,/g, "");   // v20.21 : le dernier signe marque les centimes (« 1.234,56 » français, « 1,234.56 » anglais)
  x = x.replace(",", ".");
  if (x === "") return null; const n = Number(x); return isFinite(n) ? n : NaN;
}
/** Fiche : « Timing des versements » = écart MWR − TWR, affiché seulement au-delà de 0,5 point */
function timingVersements(s) {
  if (!ok(s.mwr) || !ok(s.twr) || Math.abs(s.mwr - s.twr) < 0.005) return "";
  const bon = s.mwr > s.twr;
  const txt = "Timing des versements " + (bon ? "favorable" : "défavorable") + " (" + pts(s.mwr - s.twr) + "). Le TWR mesure tes placements, le MWR ton argent : l'écart montre si tes versements sont arrivés au bon moment.";
  return ' <button class="lien f-timing" type="button" data-toast="' + esc(txt) + '" aria-label="' + esc(txt) + '">timing <b class="' + (bon ? "up" : "down") + '">' + (bon ? "▲" : "▼") + "</b></button>";   // lot69 : tient sur la ligne du MWR, le détail au toucher
}
function enSaisie(n) { return ok(n) ? String(n).replace(".", ",") : ""; }
function ouvrirSaisie(kVoulu) {   // kVoulu (facultatif) : ouvre directement ce mois-là (bandeau « Ton relevé de … » › Corriger)
  if (!D) return;
  const p = D.personnes.find(x => x.nom === moiVrai()) || D.personnes[0];
  R = { nom: p.nom, k: null, forcer: null, erreur: "", envoi: false, tout: false };
  if (kVoulu && p.rows.some(r => r[0] === kVoulu)) { R.k = kVoulu; chargerValeurs(); } else choisirMoisParDefaut();
  $("#saisie").hidden = false;
  // la toute première fois, le guide s'ouvre tout seul (une fois par personne et par appareil)
  const cleG = "versus.guideReleve." + p.nom; if (!stock.get(cleG) && !simulation()) { stock.set(cleG, "1"); setTimeout(guideReleve, 250); }
  JNOM = p.nom;
  ongletReleves("nouveau");
}
function ongletReleves(o) {
  document.querySelectorAll("[data-ong]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.ong === o)));
  $("#corps-saisie").hidden = o !== "nouveau"; $("#corps-journal").hidden = o !== "journal";
  if (o === "nouveau") rendreSaisie(); else rendreJournal();
}
document.querySelectorAll("[data-ong]").forEach(b => b.addEventListener("click", () => { aAnnuler = null; ongletReleves(b.dataset.ong); }));

/* Journal : tous les relevés d'une personne, avec leur statut */
let JNOM = null, aAnnuler = null;
function rendreJournal() {
  const p = D.personnes.find(x => x.nom === JNOM) || D.personnes[0];
  const total = r => [1, 3, 5, 7].reduce((a, i) => a + (ok(r[2][i]) ? r[2][i] : 0), 0);
  const verse = r => [0, 2, 4, 6].reduce((a, i) => a + (ok(r[2][i]) ? r[2][i] : 0), 0);
  const lignes = p.rows.slice().reverse().filter((r, i, arr) => aUnReleve(r[2]) || i === 0 || arr.slice(i).some(x => aUnReleve(x[2])));
  $("#corps-journal").innerHTML =
    '<div class="chips" role="group" aria-label="Personne">' + D.personnes.map(x => '<button class="chip" type="button" data-jp="' + esc(x.nom) + '" aria-pressed="' + (x.nom === p.nom) + '"><i style="background:' + couleur(x.nom) + '"></i>' + esc(x.nom) + "</button>").join("") + "</div>" +
    '<p class="info" style="margin-top:10px">Un relevé saisi dans l\'app reste modifiable et annulable ' + JOURS_MODIF() + " jours, puis il est figé. Les relevés tapés directement dans le Sheet sont figés dans l'app.</p>" +
    '<div style="margin-top:6px">' + lignes.map(r => {
      const st = etatReleve(p.nom, r[0]);
      const badge = st.etat === "vide" ? '<span class="statut vide">à saisir</span>' : st.etat === "modif" ? '<span class="statut modif">modifiable</span>' : '<span class="statut fige">figé</span>';
      const src = st.etat === "vide" ? "Pas encore de relevé" : st.j ? (st.j.action === "Import auto" ? "Import automatique le " : "Saisi dans l'app le ") + dateHeure(new Date(st.j.t)) + (st.j.action === "Saisie" ? " par " + esc(st.j.par) : "") + (st.etat === "modif" ? " · jusqu'au " + dateHeure(st.lim) : "") : "Saisi dans le Sheet";
      const actions = !peutModifier(p.nom) || SOURCE !== "api" ? "" : st.etat === "vide" ? '<button class="lien" type="button" data-jsaisir="' + r[0] + '">Saisir</button>'
        : st.etat === "modif" ? '<button class="lien" type="button" data-jsaisir="' + r[0] + '">Modifier</button><button class="lien danger" type="button" data-jannuler="' + st.j.ligne + '">' + (aAnnuler === st.j.ligne ? "Confirmer l'annulation" : "Annuler la saisie") + "</button>" : "";
      return '<div class="jl"><span class="m">' + esc(moisLong(r[0])) + '</span><span class="st">' + badge + '</span><span class="s">' + src + '</span><span class="v">' + (st.etat === "vide" ? "" : eurDe(p.nom, total(r)) + '<br><small class="muted" style="font-weight:400">versé ' + eurDe(p.nom, verse(r), 0, true) + "</small>") + "</span>" + (actions ? '<div class="a">' + actions + "</div>" : "") + "</div>";
    }).join("") + "</div>";
  document.querySelectorAll("[data-jp]").forEach(b => b.addEventListener("click", () => { JNOM = b.dataset.jp; aAnnuler = null; rendreJournal(); }));
  document.querySelectorAll("[data-jsaisir]").forEach(b => b.addEventListener("click", () => { R = { nom: p.nom, k: +b.dataset.jsaisir, forcer: null, erreur: "", envoi: false, tout: false }; chargerValeurs(); ongletReleves("nouveau"); }));
  document.querySelectorAll("[data-jannuler]").forEach(b => b.addEventListener("click", async () => {
    const l = +b.dataset.jannuler;
    if (aAnnuler !== l) { aAnnuler = l; rendreJournal(); return; }
    b.disabled = true; b.textContent = "Annulation…";
    const rep = await posterAdmin({ action: "annuler", ligne: l });
    aAnnuler = null; toast(rep.message || (rep.ok ? "Saisie annulée." : "Annulation impossible."));
    if (rep.ok) { await charger(true); if (!$("#saisie").hidden) rendreJournal(); } else rendreJournal();
  }));
}
function choisirMoisParDefaut() {
  const p = D.personnes.find(x => x.nom === R.nom);
  const rows = p.rows;
  if (!rows.length) { R.k = null; return; }
  // par défaut : le mois en cours s'il reste à saisir ou modifiable, sinon le plus ancien mois vide
  const dernier = rows[rows.length - 1][0];
  const vide = rows.find((r, i) => i > 0 && !aUnReleve(r[2]) && rows.slice(0, i).some(x => aUnReleve(x[2])));
  R.k = etatReleve(p.nom, dernier).etat !== "fige" || !vide ? dernier : vide[0];
  chargerValeurs();
}
function chargerValeurs() {
  const p = D.personnes.find(x => x.nom === R.nom);
  const r = p.rows.find(x => x[0] === R.k);
  R.v = (r ? r[2] : Array(8).fill(null)).map(enSaisie);
  R.forcer = null; R.erreur = "";
}
const JOURS_MODIF = () => (D && D.joursModif) || 7;
function aUnReleve(brut) { return [1, 3, 5, 7].some(i => ok(brut[i])); }
function derniereSaisie(nom, k) {
  return (D.journal || []).filter(j => j.personne === nom && j.cle === k && j.statut !== "Annulé" && (j.action === "Saisie" || j.action === "Import auto"))
    .sort((a, b) => a.t < b.t ? -1 : 1).pop() || null;
}
function limiteModif(j) { return j ? new Date(new Date(j.t).getTime() + JOURS_MODIF() * 864e5) : null; }
/** Le délai de 7 jours part de la toute PREMIÈRE saisie du mois, même annulée (comme côté serveur) */
function premiereSaisie(nom, k) {
  return (D.journal || []).filter(j => j.personne === nom && j.cle === k && (j.action === "Saisie" || j.action === "Import auto"))
    .sort((a, b) => new Date(a.t) - new Date(b.t))[0] || null;
}
function etatReleve(nom, k) {
  const p = D.personnes.find(x => x.nom === nom), r = p && p.rows.find(x => x[0] === k);
  const j = derniereSaisie(nom, k), lim = limiteModif(premiereSaisie(nom, k));
  if (!r || !aUnReleve(r[2])) return { etat: "vide", j };
  if (lim && lim > new Date()) return { etat: "modif", j, lim };
  return { etat: "fige", j };
}
/* v20.29 (Théo, 24/11) · « Relevés du mois » : pour chaque pilote, arrivé ou pas (import automatique, saisi à la main), jamais un montant.
   Sous le relevé de chacun dans « + » ; l'admin peut rappeler un relevé manquant (rappel dans l'appli du joueur, pas de mail). */
function moisReleveCourant() {
  const n = new Date(), y = n.getFullYear(), m = n.getMonth() + 1, jr = jourReleve(y, m);
  if (n >= new Date(jr.getFullYear(), jr.getMonth(), jr.getDate(), 19, 30)) return y * 100 + m;   // le relevé de ce mois est passé (import vers 19 h)
  const d = new Date(y, m - 2, 1); return d.getFullYear() * 100 + d.getMonth() + 1;
}
function htmlRelevesMois() {
  if (typeof D === "undefined" || !D || !D.personnes) return "";
  const k = moisReleveCourant(), adm = vraiAdmin() && !simulation() && SOURCE === "api", rap = D.rappelsReleve || {};
  const lignes = D.personnes.map(p => {
    const st = etatReleve(p.nom, k), j = st.j;
    const dh = x => dateHeure(new Date(x)).replace(/ h /, "\u00a0h\u00a0").replace(/ à /, "\u00a0à ");   // l'heure ne se coupe jamais en deux
    const t = st.etat === "vide" ? "⏳ pas encore arrivé" : j && j.action === "Import auto" ? "✅ import automatique le " + dh(j.t) : j ? "✍️ saisi dans l'appli le " + dh(j.t) : "✍️ saisi dans le Sheet";
    const b = adm && st.etat === "vide" && p.nom !== moiVrai() ? (rap[p.nom] && rap[p.nom].cle === k ? '<small class="rm-ok">🔔 rappelé</small>' : '<button type="button" class="lien rm-b" data-rappel="' + esc(p.nom) + '">🔔 Le rappeler</button>') : "";
    return '<div class="rm-l"><span class="rm-n"><i style="background:' + couleur(p.nom) + '"></i>' + esc(p.nom) + '</span><span class="rm-s' + (st.etat === "vide" ? " manque" : "") + '">' + t + "</span>" + b + "</div>";
  }).join("");
  // v21.13 (Théo, 26/11) : replié par défaut ; le résumé dit combien sont arrivés (et qui manque)
  const manq = D.personnes.filter(p => etatReleve(p.nom, k).etat === "vide").map(p => p.nom), n = D.personnes.length - manq.length;
  const res = n + "/" + D.personnes.length + " reçus" + (manq.length ? " · manque " + manq.join(", ") : " ✓");
  return '<details class="rm" aria-label="Relevés du mois"><summary class="rm-t">Relevés ' + (/^[aeiouy]/i.test(moisLong(k)) ? "d'" : "de ") + esc(moisLong(k)) + ' · tout le monde <span class="rm-res' + (manq.length ? " manque" : "") + '">' + esc(res) + "</span></summary>" + lignes + "</details>";
}
function brancherRelevesMois(racine) {
  if (!racine) return;
  racine.querySelectorAll("[data-rappel]").forEach(b => b.addEventListener("click", async e => {
    e.preventDefault(); e.stopPropagation(); b.disabled = true;
    const nom = b.dataset.rappel, k = moisReleveCourant(), rep = await posterAdmin({ action: "rappelReleve", personne: nom, mois: k });
    toast(rep.message || (rep.ok ? "Rappel envoyé." : "Rappel impossible."));
    if (rep.ok) { D.rappelsReleve = Object.assign({}, D.rappelsReleve, { [nom]: { cle: k } }); b.outerHTML = '<small class="rm-ok">🔔 rappelé</small>'; } else b.disabled = false;
  }));
}
/** Côté joueur : Théo a rappelé un relevé qui manque → une bulle à l'ouverture (une fois par jour), qui disparaît dès que le relevé est là */
function rappelReleveJoueur() {
  try {
    const r = D && D.monRappel; if (!r || SOURCE !== "api" || etatReleve(moiVrai(), r.cle).etat !== "vide") return;
    const cle = "versus.rappelVu." + r.cle, auj = (d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"))(new Date()); if (localStorage.getItem(cle) === auj) return;
    localStorage.setItem(cle, auj);
    setTimeout(() => toast("🔔 Ton relevé " + (/^[aeiouy]/i.test(moisLong(r.cle)) ? "d'" : "de ") + moisLong(r.cle) + " n'est pas arrivé au Versus : bouton + › Relevé, 1 minute."), 1200);
  } catch (e) { /* stockage indisponible */ }
}
/* Bandeau « 📋 Ton relevé de … » (Théo, 26/11) : après le relevé de fin de mois, chaque pilote voit SON % du mois (jamais celui d'un autre,
   jamais un montant) tant qu'il peut encore le corriger (date limite = celle de etatReleve, comme le serveur). « ✏️ Corriger » ouvre la saisie
   sur ce mois ; ✕ « C'est bon » le range pour ce mois sur cet appareil. Rien en aperçu admin (vue joueur, date simulée, saison simulée). */
const VUES_BD_RELEVE = ["v-classement", "v-trophees"];
function cleBdReleve(nom, k) { return "versus.releveOk." + nom + "." + k; }
function bandeauReleve() {
  return null;   // Théo, 02/12 (nuit) : plus de bandeau « Ton relevé… Une erreur ? Corriger » : les gens font confiance au relevé automatique ;
  // qui veut corriger le fait lui-même depuis le bouton du relevé (saisie, jusqu'à la date limite). Code gardé ci-dessous pour revenir en arrière.
  // eslint-disable-next-line no-unreachable
  try {
    if (typeof D === "undefined" || !D || !D.personnes || SOURCE !== "api" || simulation() || apercuSaison() || vueJoueur()) return null;
    const nom = moiVrai(), k = moisReleveCourant();
    if (!nom || !D.personnes.some(p => p.nom === nom) || !peutModifier(nom) || stock.get(cleBdReleve(nom, k))) return null;
    const st = etatReleve(nom, k); if (st.etat !== "modif" || !st.lim) return null;
    const pb = ((D_BRUT || D).personnes || []).find(p => p.nom === nom); if (!pb) return null;   // la copie brute : son propre % se voit même si le mois attend encore un autre pilote
    const r = e => { const z = serie(pb, e).find(x => x.k === k); return z && ok(z.r) ? z.r : null; };
    return { nom, k, lim: st.lim, pf: r(0), env: [["PEA", r(1)], ["assurance vie", r(2)]].filter(x => x[1] !== null) };
  } catch (e) { return null; }
}
function htmlBandeauReleve(b) {
  const m = MOIS_L[b.k % 100 - 1], de = /^[aeiouy]/i.test(m) ? "d'" : "de ", L = b.lim;
  const lim = L.getDate() + (L.getDate() === 1 ? "er" : "") + " " + MOIS_L[L.getMonth()] + " à " + L.getHours() + " h" + (L.getMinutes() ? " " + String(L.getMinutes()).padStart(2, "0") : "");
  const v = x => '<b class="' + sens(x) + '">' + pct(x) + "</b>";
  const chiffre = b.pf !== null ? " : " + v(b.pf) + (b.env.length ? " <span class=\"bdr-env\">(" + b.env.map(x => esc(x[0]) + " " + v(x[1])).join(", ") + ")</span>" : "") : " est arrivé";
  return '<span class="bdr-i" aria-hidden="true">📋</span><span class="bdr-t"><span class="bdr-l1">Ton relevé ' + de + esc(m) + chiffre + '</span><small>Une erreur ? Tu peux le corriger jusqu\'au ' + esc(lim) + ".</small>" +
    '<button type="button" class="btn ghost bdr-go" data-bdr="corriger">✏️ Corriger</button></span><button type="button" class="bdr-x" data-bdr="ok" aria-label="C\'est bon : ne plus afficher pour ce mois" title="C\'est bon">✕</button>';
}
function assurerBandeauReleve(vue) {
  try {
    if (!vue || !VUES_BD_RELEVE.includes(vue.id)) return;
    const ici = vue.querySelector(":scope > .bd-releve"), b = bandeauReleve();
    if (!b) { if (ici) ici.remove(); return; }
    const cle = b.nom + "|" + b.k + "|" + b.lim.getTime() + "|" + b.pf + "|" + b.env.map(x => x[1]).join(",");
    if (ici && ici.dataset.cle === cle) return;
    if (ici) ici.remove();
    const el = document.createElement("div"); el.className = "bd-releve" + (reduit ? " reduit" : ""); el.setAttribute("role", "status"); el.dataset.cle = cle; el.dataset.k = b.k;
    el.innerHTML = htmlBandeauReleve(b);
    vue.insertBefore(el, vue.firstChild);
    el.querySelector('[data-bdr="corriger"]').addEventListener("click", () => ouvrirSaisie(b.k));
    el.querySelector('[data-bdr="ok"]').addEventListener("click", () => { stock.set(cleBdReleve(b.nom, b.k), "1"); majBandeauReleve(); });
  } catch (e) { /* jamais bloquant */ }
}
function majBandeauReleve() { VUES_BD_RELEVE.forEach(id => assurerBandeauReleve(document.getElementById(id))); }
function dateHeure(d) { return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + " à " + String(d.getHours()).padStart(2, "0") + " h " + String(d.getMinutes()).padStart(2, "0"); }
function peutModifier(nom) { return nom === moiVrai() || (estAdmin() && !estPrive(nom)) || nom === SESSION.nom; }   // v22.x (08/12) : Théo (admin) est « en % » comme les autres : il saisit toujours SON relevé   // V20.26 : les montants des autres ne sont jamais envoyés, donc pas de saisie pour eux dans l'appli
function utilisees(p) { return NOMS_ENV.map((_, e) => p.rows.some(r => ok(r[2][2 * e + 1]) || (r[2][2 * e] || 0) !== 0)); }
function rendreSaisie() {
  if (!peutModifier(R.nom)) R.nom = moiVrai();   // v20.26 : jamais de saisie pour un pilote dont les montants sont privés
  const p = D.personnes.find(x => x.nom === R.nom);
  if (!p.rows.length || R.k === null) {
    $("#corps-saisie").innerHTML = '<div class="chips" role="group" aria-label="Personne">' + D.personnes.filter(x => peutModifier(x.nom)).map(x => '<button class="chip" type="button" data-rp="' + esc(x.nom) + '" aria-pressed="' + (x.nom === R.nom) + '"><i style="background:' + couleur(x.nom) + '"></i>' + esc(x.nom) + "</button>").join("") + "</div>" +
      '<p class="info" style="margin-top:12px">Pas encore de mois daté dans l\'onglet Data ' + esc(p.nom) + " : la première ligne apparaît au prochain jour de relevé.</p>";
    document.querySelectorAll("[data-rp]").forEach(b => b.addEventListener("click", () => { R.nom = b.dataset.rp; choisirMoisParDefaut(); rendreSaisie(); }));
    return;
  }
  if (p.pct || p.nom !== joueurAdmin()) return rendreSaisiePct(p);   // v20.53 (Théo, 25/11) : tout pilote saisit en % (ses montants ne quittent jamais son téléphone ni son fichier) ; 08/12 : Théo aussi (le serveur le marque p.pct)
  const idx = p.rows.findIndex(x => x[0] === R.k);
  const prev = idx > 0 ? p.rows[idx - 1] : null;
  const util = utilisees(p);
  const montrer = NOMS_ENV.map((_, e) => e < 2 && (R.tout || util[e] || !util.slice(0, 2).some(Boolean)));   // v17.29 : PEA + assurance-vie seulement (CTO et crypto hors du Versus)
  const opts = p.rows.slice().reverse().map(r => { const e = etatReleve(p.nom, r[0]).etat; return '<option value="' + r[0] + '"' + (r[0] === R.k ? " selected" : "") + ">" + esc(moisLong(r[0])) + (e === "vide" ? " · à saisir" : e === "modif" ? " · modifiable" : " · figé") + "</option>"; }).join("");
  const st = etatReleve(p.nom, R.k);
  const fige = st.etat === "fige";
  const maintenant = new Date(), cleAuj = maintenant.getFullYear() * 100 + maintenant.getMonth() + 1;
  const dernierJour = jourReleve(maintenant.getFullYear(), maintenant.getMonth() + 1).getDate() === maintenant.getDate();
  const avantCloture = R.k === cleAuj && dernierJour && maintenant.getHours() < 18;
  const imp = etatImport();
  const bandeauEtat = fige ? '<div class="alerte">Relevé figé : ' + (st.j ? "saisi il y a plus de " + JOURS_MODIF() + " jours" : "saisi dans le Sheet") + ". Il ne se modifie plus que dans l'onglet Data " + esc(p.nom) + " du Sheet.</div>"
    : st.etat === "modif" ? '<div class="alerte warn">Déjà saisi ' + (st.j.action === "Import auto" ? "par l'import automatique" : "le " + dateHeure(new Date(st.j.t))) + " : modifiable jusqu'au " + dateHeure(st.lim) + ".</div>" : "";
  $("#corps-saisie").innerHTML = '<form class="form" id="form-releve" novalidate style="display:grid;gap:14px">' +
    '<div class="chips" role="group" aria-label="Personne">' + D.personnes.filter(x => peutModifier(x.nom)).map(x => '<button class="chip" type="button" data-rp="' + esc(x.nom) + '" aria-pressed="' + (x.nom === R.nom) + '"><i style="background:' + couleur(x.nom) + '"></i>' + esc(x.nom) + "</button>").join("") + "</div>" +
    '<label class="sel"><span>Mois (valeurs au ' + finMois(R.k) + ')</span><select id="r-mois">' + opts + "</select></label>" + bandeauEtat +
    '<button class="lien guide-l" type="button" id="r-guide">❓ Comment remplir mon relevé</button>' +
    (imp.visible && R.nom === imp.nom && R.k === imp.k ? '<div class="import-l"><button class="btn acc" type="button" id="r-importer"' + (imp.actif ? "" : " disabled") + '>Importer depuis Portefeuille & Épargne</button><small>' + esc(imp.texte) + "</small></div>" : "") +
    (avantCloture ? '<div class="alerte warn">Jour du relevé : attends la clôture (18 h) pour saisir les valeurs de fin de mois.</div>' : "") +
    NOMS_ENV.map((nom, e) => !montrer[e] ? "" :
      '<div class="env-saisie"><div class="h"><b>' + nom + '</b><span id="r-info-' + e + '"></span></div><div class="rang">' +
      '<div class="champ"><label for="r-v' + e + '">Versé ce mois (€)</label><input id="r-v' + e + '" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="' + esc(R.v[2 * e]) + '"' + (fige ? " disabled" : "") + "></div>" +
      '<div class="champ"><label for="r-c' + e + '">Valeur fin de mois (€)</label><input id="r-c' + e + '" type="text" inputmode="decimal" autocomplete="off" placeholder="—" value="' + esc(R.v[2 * e + 1]) + '"' + (fige ? " disabled" : "") + "></div></div></div>").join("") +
    (montrer[0] && montrer[1] ? "" : '<button class="lien" type="button" id="r-tout">Afficher les autres enveloppes</button>') +
    '<p class="info">Versé : 0 si rien, négatif si retrait. Valeur : le total affiché par la banque en fin de mois, 0 si l\'enveloppe est vidée. Le rendement affiché ici est une estimation (versement compté à moitié) : le % officiel du mois est celui de Moi, calculé jour par jour par ton fichier.</p>' +
    '<div class="recap" id="r-recap"></div><div id="r-alertes" style="display:grid;gap:6px"></div>' +
    (fige ? "" : '<button class="btn acc plein" type="submit" id="r-envoyer">' + (st.etat === "modif" ? "Enregistrer la modification" : "Enregistrer le relevé") + "</button>") + "</form>" + htmlRelevesMois();
  brancherRelevesMois($("#corps-saisie"));
  document.querySelectorAll("[data-rp]").forEach(b => b.addEventListener("click", () => { R.nom = b.dataset.rp; R.tout = false; choisirMoisParDefaut(); rendreSaisie(); }));
  $("#r-mois").addEventListener("change", e => { R.k = +e.target.value; chargerValeurs(); rendreSaisie(); });
  if ($("#r-importer")) $("#r-importer").addEventListener("click", async e => { if (await lancerImport(e.currentTarget)) { JNOM = R.nom; ongletReleves("journal"); } });
  if ($("#r-tout")) $("#r-tout").addEventListener("click", () => { R.tout = true; rendreSaisie(); });
  $("#r-guide").addEventListener("click", guideReleve);
  NOMS_ENV.forEach((_, e) => ["v", "c"].forEach((t, j) => { const el = $("#r-" + t + e); if (el) el.addEventListener("input", () => { R.v[2 * e + j] = el.value; R.forcer = null; R.erreur = ""; majSaisie(prev); }); }));
  $("#form-releve").addEventListener("submit", ev => { ev.preventDefault(); if (!fige) envoyerReleve(false); });
  majSaisie(prev);
}
function majSaisie(prev) {
  let total = 0, aTotal = false, bloque = false, gain = 0, base = 0;
  const err = [], avert = [];
  NOMS_ENV.forEach((nom, e) => {
    const vers = lireNb(R.v[2 * e]), val = lireNb(R.v[2 * e + 1]);
    const info = $("#r-info-" + e);
    if (Number.isNaN(vers) || Number.isNaN(val)) { bloque = true; err.push(nom + " : montant illisible."); }
    if (ok(val) && val < 0) { bloque = true; err.push(nom + " : la valeur ne peut pas être négative."); }
    const pv = prev && ok(prev[2][2 * e + 1]) ? prev[2][2 * e + 1] : 0;
    if (!ok(val) && !Number.isNaN(val) && pv > 0) { bloque = true; err.push(nom + " valait " + eur(pv) + " le mois dernier : saisis sa valeur (0 si l'enveloppe est vidée)."); }
    else if (!ok(val) && ok(vers) && vers !== 0) { bloque = true; err.push(nom + " : un versement est saisi mais pas la valeur de fin de mois."); }
    if (ok(val) && pv > 0 && !vers && Math.round(val * 100) === Math.round(pv * 100)) avert.push(nom + " : valeur identique au centime au mois dernier, copier-coller ?");
    if (ok(val)) { total += val; aTotal = true; }
    if (info) {
      if (ok(val) && pv > 0 && pv + (vers || 0) / 2 > 0) {
        const r = (val - pv - (vers || 0)) / (pv + (vers || 0) / 2);
        if (Math.abs(r) > .25) avert.push(nom + " : " + pct(r, 0) + " sur le mois, vérifie le versement et la valeur.");
        gain += val - pv - (vers || 0); base += pv + (vers || 0) / 2;
        info.innerHTML = 'mois <b class="' + sens(r) + '">' + pct(r) + "</b> · avant " + eur(pv);
      } else info.textContent = pv ? "avant " + eur(pv) : "";
    }
  });
  $("#r-recap").innerHTML = "<span>Valeur totale</span><b>" + (aTotal ? eur(total, 2) : "—") + (base ? ' · <span class="' + sens(gain) + '">' + pct(gain / base) + "</span>" : "") + "</b>";
  let al = err.map(t => '<div class="alerte err">' + esc(t) + "</div>").join("") + avert.map(t => '<div class="alerte warn">' + esc(t) + "</div>").join("");
  if (R.erreur) al += '<div class="alerte err">' + esc(R.erreur) + "</div>";
  if (R.forcer) al += '<div class="alerte warn">' + esc(R.forcer) + '<br><button class="btn" type="button" id="r-forcer">Enregistrer quand même</button></div>';
  $("#r-alertes").innerHTML = al;
  if ($("#r-forcer")) $("#r-forcer").addEventListener("click", () => envoyerReleve(true));
  const b = $("#r-envoyer"); if (b) { b.disabled = bloque || R.envoi; if (R.envoi) b.textContent = "Enregistrement…"; }
}
async function envoyerReleve(forcer) {
  if (R.envoi) return;   // déjà en cours : pas de double envoi (ex. double appui sur « Enregistrer quand même »)
  const valeurs = R.v.map(t => { const n = lireNb(t); return ok(n) ? n : null; });
  if (simulation()) { toast(MSG_SIMULATION); return; }
  if (SOURCE === "cache" && EN_CHARGEMENT) { toast("Mise à jour des chiffres en cours : réessaie dans quelques secondes."); return; }
  if (SOURCE !== "api") { toast(ERREUR_SERVEUR ? "Le fichier a répondu par une erreur : le relevé n'a pas été envoyé." : "Hors connexion : le relevé n'a pas été envoyé."); return; }
  R.envoi = true; R.erreur = ""; majSaisie(null);
  let rep;
  try { rep = await envoyerApi(apiUrl(), { cle: stock.get(CLES.cle), action: "releve", personne: R.nom, mois: R.k, valeurs, forcer: !!forcer }); }
  catch (e) { rep = { ok: false, message: e.message }; }
  R.envoi = false;
  if (rep.ok) { if (window.SONS) SONS.succes(); toast(rep.message || "Relevé enregistré."); await charger(true); JNOM = R.nom; ongletReleves("journal"); return; }
  if (rep.erreur === "cle" || rep.erreur === "bloque") { stock.del(CLES.cle); $("#saisie").hidden = true; ouvrirCle(rep.message); return; }
  if (rep.erreur === "avertissement") R.forcer = rep.message; else R.erreur = rep.message || "Erreur inattendue.";
  if (rep.erreur === "fige") { charger(true); }
  const p = D.personnes.find(x => x.nom === R.nom), i = p.rows.findIndex(x => x[0] === R.k);
  majSaisie(i > 0 ? p.rows[i - 1] : null);
}
/* v20.53 (Théo, 25/11) · RELEVÉ EN % : pour un pilote dont les montants sont privés, l'appli calcule le % du mois sur le téléphone
   et n'envoie au Versus QUE des % (action relevePct) : les euros tapés ici ne partent nulle part et ne sont pas gardés.
   Le plus simple reste l'envoi automatique de son fichier « Moi » (même % que Moi, jour par jour). */
function pctSaisieDe(t) {
  const env = [0, 1].map(e => { const d = lireNb(t[3 * e]), v = lireNb(t[3 * e + 1]), c = lireNb(t[3 * e + 2]); return { d, v: ok(v) ? v : 0, c, ill: [d, v, c].some(Number.isNaN) }; });
  const un = x => !ok(x.c) ? { r: null, actif: false, verse: 0, pv: null } : { r: ok(x.d) && x.d > 0 && x.d + x.v / 2 > 0 ? (x.c - x.d - x.v) / (x.d + x.v / 2) : null, actif: x.c > 0.005, verse: x.v > 0.5 ? 1 : x.v < -0.5 ? -1 : 0, pv: null };
  const pris = env.filter(x => ok(x.c)), D = pris.reduce((a, x) => a + (ok(x.d) ? x.d : 0), 0), V = pris.reduce((a, x) => a + x.v, 0), C = pris.reduce((a, x) => a + x.c, 0);
  const pf = !pris.length ? { r: null, actif: false, verse: 0, pv: null } : { r: D > 0 && D + V / 2 > 0 && pris.every(x => ok(x.d)) ? (C - D - V) / (D + V / 2) : null, actif: C > 0.005, verse: V > 0.5 ? 1 : V < -0.5 ? -1 : 0, pv: null };
  return { pct: { pea: un(env[0]), av: un(env[1]), pf }, ill: env.some(x => x.ill), neg: env.some(x => ok(x.c) && x.c < 0) };
}
function rendreSaisiePct(p) {
  if (!R.p) R.p = Array(6).fill("");
  const st = etatReleve(p.nom, R.k), fige = st.etat === "fige";
  const opts = p.rows.slice().reverse().map(r => { const e = etatReleve(p.nom, r[0]).etat; return '<option value="' + r[0] + '"' + (r[0] === R.k ? " selected" : "") + ">" + esc(moisLong(r[0])) + (e === "vide" ? " · à saisir" : e === "modif" ? " · modifiable" : " · figé") + "</option>"; }).join("");
  const champ = (id, lib, v) => '<div class="champ"><label for="' + id + '">' + lib + '</label><input id="' + id + '" type="text" inputmode="decimal" autocomplete="off" placeholder="—" value="' + esc(v) + '"' + (fige ? " disabled" : "") + "></div>";
  $("#corps-saisie").innerHTML = '<form class="form" id="form-releve" novalidate style="display:grid;gap:14px">' +
    '<div class="chips" role="group" aria-label="Personne">' + D.personnes.filter(x => peutModifier(x.nom)).map(x => '<button class="chip" type="button" data-rp="' + esc(x.nom) + '" aria-pressed="' + (x.nom === R.nom) + '"><i style="background:' + couleur(x.nom) + '"></i>' + esc(x.nom) + "</button>").join("") + "</div>" +
    '<label class="sel"><span>Mois (valeurs au ' + finMois(R.k) + ')</span><select id="r-mois">' + opts + "</select></label>" +
    (fige ? '<div class="alerte">Relevé figé : il ne se modifie plus dans l\'appli.</div>' : st.etat === "modif" ? '<div class="alerte warn">Déjà ' + (st.j && st.j.action === "Import auto" ? "envoyé par ton fichier" : "saisi") + " : modifiable jusqu'au " + dateHeure(st.lim) + ".</div>" : "") +
    '<div class="alerte">🔒 Ton relevé part <b>en %</b> : les montants que tu tapes restent sur ce téléphone (rien n\'est gardé), seul le % du mois est envoyé. Le plus simple : ton fichier Moi l\'envoie tout seul le dernier jour ouvré vers 19 h.</div>' +
    ["PEA", "Assurance vie"].map((nom, e) => '<div class="env-saisie"><div class="h"><b>' + nom + '</b><span id="r-info-' + e + '"></span></div><div class="rang">' +
      champ("r-d" + e, "Fin du mois dernier (€)", R.p[3 * e]) + champ("r-v" + e, "Versé ce mois (€)", R.p[3 * e + 1]) + champ("r-c" + e, "Fin de ce mois (€)", R.p[3 * e + 2]) + "</div></div>").join("") +
    '<p class="info">Laisse vide une enveloppe que tu n\'as pas. Versé : 0 si rien, négatif si retrait. Ici le versement compte à moitié (arrivé en moyenne en milieu de mois) ; ton fichier, lui, le compte au jour près.</p>' +
    '<div class="recap" id="r-recap"></div><div id="r-alertes" style="display:grid;gap:6px"></div>' +
    (fige ? "" : '<button class="btn acc plein" type="submit" id="r-envoyer">Envoyer le % du mois</button>') + "</form>" + htmlRelevesMois();
  brancherRelevesMois($("#corps-saisie"));
  document.querySelectorAll("[data-rp]").forEach(b => b.addEventListener("click", () => { R.nom = b.dataset.rp; R.p = null; R.tout = false; choisirMoisParDefaut(); rendreSaisie(); }));
  $("#r-mois").addEventListener("change", e => { R.k = +e.target.value; R.p = null; R.forcer = null; R.erreur = ""; rendreSaisie(); });
  [0, 1].forEach(e => ["d", "v", "c"].forEach((t, j) => { const el = $("#r-" + t + e); if (el) el.addEventListener("input", () => { R.p[3 * e + j] = el.value; R.forcer = null; R.erreur = ""; majSaisiePct(); }); }));
  $("#form-releve").addEventListener("submit", ev => { ev.preventDefault(); if (!fige) envoyerRelevePct(false); });
  majSaisiePct();
}
function majSaisiePct() {
  const x = pctSaisieDe(R.p), err = [], avert = [];
  if (x.ill) err.push("Montant illisible."); if (x.neg) err.push("Une valeur de fin de mois ne peut pas être négative.");
  [["PEA", "pea"], ["Assurance vie", "av"]].forEach(([nom, k], e) => {
    const y = x.pct[k], info = $("#r-info-" + e); if (info) info.innerHTML = ok(y.r) ? 'mois <b class="' + sens(y.r) + '">' + pct(y.r) + "</b>" : "";
    if (ok(y.r) && Math.abs(y.r) > .25) avert.push(nom + " : " + pct(y.r, 0) + " sur le mois, vérifie le versement et les valeurs.");
  });
  if (!x.pct.pea.actif && !x.pct.av.actif) err.push("Saisis au moins la fin de mois de ton PEA ou de ton assurance-vie.");
  $("#r-recap").innerHTML = "<span>Portefeuille ce mois</span><b>" + (ok(x.pct.pf.r) ? '<span class="' + sens(x.pct.pf.r) + '">' + pct(x.pct.pf.r) + "</span>" : "—") + "</b>";
  let al = err.map(t => '<div class="alerte err">' + esc(t) + "</div>").join("") + avert.map(t => '<div class="alerte warn">' + esc(t) + "</div>").join("");
  if (R.erreur) al += '<div class="alerte err">' + esc(R.erreur) + "</div>";
  if (R.forcer) al += '<div class="alerte warn">' + esc(R.forcer) + '<br><button class="btn" type="button" id="r-forcer">Envoyer quand même</button></div>';
  $("#r-alertes").innerHTML = al;
  if ($("#r-forcer")) $("#r-forcer").addEventListener("click", () => envoyerRelevePct(true));
  const b = $("#r-envoyer"); if (b) { b.disabled = err.length > 0 || R.envoi; if (R.envoi) b.textContent = "Envoi…"; }
}
async function envoyerRelevePct(forcer) {
  if (R.envoi) return;
  if (simulation()) { toast(MSG_SIMULATION); return; }
  if (SOURCE !== "api") { toast("Hors connexion : le relevé n'a pas été envoyé."); return; }
  const x = pctSaisieDe(R.p);
  R.envoi = true; R.erreur = ""; majSaisiePct();
  let rep;
  try { rep = await envoyerApi(apiUrl(), { cle: stock.get(CLES.cle), action: "relevePct", personne: R.nom, mois: R.k, pct: x.pct, forcer: !!forcer }); }   // aucun montant : seulement des %, des oui/non et des signes
  catch (e) { rep = { ok: false, message: e.message }; }
  R.envoi = false;
  if (rep.ok) { R.p = null; if (window.SONS) SONS.succes(); toast(rep.message || "Relevé enregistré."); await charger(true); JNOM = R.nom; ongletReleves("journal"); return; }
  if (rep.erreur === "cle" || rep.erreur === "bloque") { stock.del(CLES.cle); $("#saisie").hidden = true; ouvrirCle(rep.message); return; }
  if (rep.erreur === "avertissement") R.forcer = rep.message; else R.erreur = rep.message || "Erreur inattendue.";
  majSaisiePct();
}
let minuteur;
/* Bandes qui défilent vers la droite (onglets, mois, tableaux…) : elles gardent leur position quand la vue se redessine,
   et l'élément choisi reste visible au premier affichage */
const DEFIL = new Map();
function cleDefil(el) {
  const vue = el.closest && el.closest("[data-vue]"), c = el.classList && el.classList[0]; if (!vue || !c) return null;
  return vue.id + "|" + c + "|" + Array.prototype.indexOf.call(vue.getElementsByClassName(c), el);
}
document.addEventListener("scroll", e => {
  const el = e.target; if (!(el instanceof Element) || el.scrollWidth <= el.clientWidth + 1) return;
  const k = cleDefil(el); if (k) DEFIL.set(k, el.scrollLeft);
}, { capture: true, passive: true });
function restaurerDefil(vue) {
  DEFIL.forEach((x, k) => { const [id, c, i] = k.split("|"); if (id !== vue.id) return; const el = vue.getElementsByClassName(c)[+i]; if (el && Math.abs(el.scrollLeft - x) > 1) el.scrollLeft = x; });
  vue.querySelectorAll(".gp-mois, .pod-tabs, .slot-tabs, .s-ys, .tp-o").forEach(el => {
    if (DEFIL.has(cleDefil(el)) || el.scrollWidth <= el.clientWidth + 1) return;
    const a = el.querySelector('[aria-pressed="true"], .on'); if (!a) return;
    const r = el.getBoundingClientRect(), b = a.getBoundingClientRect();
    if (b.right > r.right || b.left < r.left) el.scrollLeft += (b.left - r.left) - (r.width - b.width) / 2;
  });
}
const VUES_A_REVOIR = new Set();
(function () {
  const m = document.querySelector("main"); if (!m || !window.MutationObserver) return;
  new MutationObserver(l => { const vues = new Set(); l.forEach(x => { if (x.target.closest && x.target.closest("svg, .gp-scene, #gp-piste, .gp-plein")) return;   // v22.18 : ni la piste ni son plein écran (commentaire, tour) : la course ne saccade plus à chaque phrase   // v20.53 : les dessins qui bougent (carte, course) ne relancent plus ces lectures de mise en page
    const v = x.target.closest && x.target.closest("[data-vue]"); if (v) vues.add(v); });
    // v24.05 (fluidité) : une seule passe par image, même quand l'écran se redessine en plusieurs fois (avant : des mesures à chaque petit changement)
    vues.forEach(v => VUES_A_REVOIR.add(v)); if (!VUES_A_REVOIR.f) VUES_A_REVOIR.f = requestAnimationFrame(() => { VUES_A_REVOIR.f = 0; const l = [...VUES_A_REVOIR]; VUES_A_REVOIR.clear();
      l.forEach(v => { try { restaurerDefil(v); if (typeof assurerRappel === "function") assurerRappel(v); assurerBandeauReleve(v); } catch (e) { } }); }); })
    .observe(m, { childList: true, subtree: true });
})();
function toast(t, o) {   // v16.29 : une croix pour fermer tout de suite (il se ferme toujours tout seul après quelques secondes)
  // v22.02 (Théo, 04/12) : o.reste = reste affiché jusqu'à la croix (un message important qu'on n'a pas le temps de lire) ; o.action = { lib, fn } : un bouton en plus
  o = o || {};
  const el = $("#toast"), h = hoteFenetre(); if (el.parentNode !== h) h.appendChild(el);   // trésor compact, 26/11 : en plein écran (course, trésor), le message s'affiche DANS le plein écran
  el.innerHTML = '<span class="tst-t"></span>' + (o.action ? '<button class="tst-a" type="button"></button>' : "") + '<button class="tst-x" type="button" aria-label="Fermer">✕</button>'; el.querySelector(".tst-t").textContent = t;
  el.classList.toggle("tst-reste", !!o.reste);
  el.querySelector(".tst-x").addEventListener("click", ev => { ev.stopPropagation(); clearTimeout(minuteur); el.hidden = true; });
  if (o.action) { const a = el.querySelector(".tst-a"); a.textContent = o.action.lib; a.addEventListener("click", ev => { ev.stopPropagation(); clearTimeout(minuteur); el.hidden = true; try { o.action.fn(); } catch (e) { } }); }
  el.hidden = false; clearTimeout(minuteur); if (!o.reste) minuteur = setTimeout(() => { el.hidden = true; }, Math.max(4200, String(t).length * 50)); }

/* ---------- Navigation ---------- */
const VUES = ["classement", "mois", "fiche", "trophees", "moi"];
function vueActive() {
  const h = location.hash.replace("#", "");
  if (VUES.includes(h)) return h;
  if (["classement", "mois", "trophees"].includes(ETAT.ouverture)) return ETAT.ouverture;
  if (/^moi/.test(ETAT.ouverture) || ETAT.ouverture === "fiche") return "moi";
  return stock.get(CLES.vue) || "classement";
}
function rendreVue(v) { ({ classement: rendreClassement, mois: rendreMois, fiche: rendreFiche, trophees: rendreTrophees, moi: rendreMoi })[v](); }
/* Onglet Moi : module privé chargé à la demande (moi.js), qui lit le fichier personnel depuis l'appareil */
const MOI_JS = "moi.js";
function chargerModuleMoi(apres, echec) {
  if (window.Moi) { apres(); return; }
  let sc = document.getElementById("script-moi");
  if (!sc) { sc = document.createElement("script"); sc.id = "script-moi"; sc.src = MOI_JS; document.head.appendChild(sc); }
  sc.addEventListener("load", apres);
  sc.addEventListener("error", () => { sc.remove(); if (echec) echec(); });
}
function rendreMoi() {
  if (window.Moi) { window.Moi.rendre(); return; }
  $("#v-moi").innerHTML = '<div class="vide">Chargement de ton espace…</div>';
  chargerModuleMoi(() => { if (vueActive() === "moi") window.Moi.rendre(); }, () => { $("#v-moi").innerHTML = '<div class="vide">Impossible de charger l\'onglet Moi : vérifie ta connexion.</div>'; });
}
/* Cloche : appelée par le module Moi (null = pas de fichier connecté, "" = rien à signaler, "orange" = rappel, "rouge" = anomalie ou alerte) */
function majCloche(niveau) {
  const b = $("#btn-notif"), p = $("#point-notif");
  b.hidden = niveau === null;
  p.hidden = !niveau; p.className = niveau || "";
  b.setAttribute("aria-label", niveau === "rouge" ? "Notifications : anomalie ou alerte à voir" : niveau === "orange" ? "Notifications : rappel à faire" : "Notifications");
  if (!$("#notifs").hidden && window.Moi) $("#corps-notifs").innerHTML = window.Moi.notifications();
}
$("#btn-notif").addEventListener("click", () => { $("#corps-notifs").innerHTML = window.Moi ? window.Moi.notifications() : ""; $("#notifs").hidden = false; });
$("#fermer-notifs").addEventListener("click", () => { $("#notifs").hidden = true; });
/* V15.7 : actions directement depuis la cloche */
$("#corps-notifs").addEventListener("click", e => {
  if (e.target.closest("[data-notif-liaison]")) { $("#notifs").hidden = true; ouvrirReglages("regl-liaison"); return; }   // v17.97 : droit vers « Activer »
  const fe = e.target.closest("[data-notif-fe]"); if (fe && window.Moi) { window.Moi.feVerifie(); $("#corps-notifs").innerHTML = window.Moi.notifications(); toast("Noté : je te le redemande dans 3 mois."); return; }
  const pt = e.target.closest("[data-notif-pt]"); if (pt && window.Moi && window.Moi.voirPoint) { $("#notifs").hidden = true; window.Moi.voirPoint(pt.dataset.notifPt); return; }   // 📍 11/12 : point dont un PRU ne colle plus
  const ig = e.target.closest("[data-notif-ign]"); if (ig && window.Moi && window.Moi.ignorerRappel) { window.Moi.ignorerRappel(ig.dataset.notifIgn); $("#corps-notifs").innerHTML = window.Moi.notifications(); toast("Rappel mis de côté : je ne t'en parle plus avant 45 jours."); return; }   // v24.11
  if (e.target.closest("[data-notif-div]")) { $("#notifs").hidden = true; if (window.Moi && Moi.noterDividende) Moi.noterDividende(); return; }   // v24.29 : dividende réinvesti, saisie pré-remplie
  const b = e.target.closest("[data-notif-faire],[data-notif-tard],[data-notif-maj]"); if (!b || !window.Moi) return;
  if (b.dataset.notifTard !== undefined) { window.Moi.reporterRappel(b.dataset.notifTard); $("#corps-notifs").innerHTML = window.Moi.notifications(); toast("C'est noté : je te le rappelle demain."); return; }
  $("#notifs").hidden = true;
  if (b.dataset.notifFaire !== undefined) window.Moi.faireRappel(b.dataset.notifFaire); else window.Moi.ouvrirMaj();
});
$("#notifs").addEventListener("click", e => { if (e.target.id === "notifs") $("#notifs").hidden = true; });
/* au démarrage, si un fichier perso est connecté : on prépare Moi en arrière-plan pour la cloche */
function moiConnecte() { return !!(stock.get("versus.moi.api") && stock.get("versus.moi.cle")); }
function prechaufferMoi() { if (moiConnecte()) chargerModuleMoi(() => window.Moi.prechauffer()); }
let VUE_AFFICHEE = null;
/* v20.53 (Théo : « petits lags quand je passe d'un onglet à l'autre ») · VUES GARDÉES
   Un onglet déjà dessiné n'est plus refait quand on y revient si RIEN n'a pu le changer entre-temps : mêmes données (D), même état (ETAT),
   aucun toucher ni saisie dans l'appli, aucune écriture dans la mémoire du téléphone, aucune réponse du serveur, même jour, moins de 10 minutes.
   Au moindre doute, l'onglet est redessiné comme avant. Le Podium n'est gardé que sur la page Course (l'Écurie relance son showroom 3D en se redessinant). */
let GEN_VUES = 0;
const VUES_FAITES = {};
const sigVue = () => ({ D, src: SOURCE + "|" + (typeof EN_CHARGEMENT !== "undefined" && EN_CHARGEMENT), gen: GEN_VUES, etat: JSON.stringify(ETAT), t: Math.floor(Date.now() / 6e5), j: new Date().toDateString() });   // src : passer hors connexion (ou revenir) redessine
const memeSig = (a, b) => !!a && a.D === b.D && a.src === b.src && a.gen === b.gen && a.etat === b.etat && a.t === b.t && a.j === b.j;
["click", "change", "input", "submit", "keydown"].forEach(t => document.addEventListener(t, e => { if (t === "click" && e.target.closest && e.target.closest(".onglet")) return; GEN_VUES++; }, true));
{ const s0 = stock.set, d0 = stock.del; stock.set = (k, x) => { if (k !== CLES.vue) GEN_VUES++; return s0.call(stock, k, x); }; stock.del = k => { GEN_VUES++; return d0.call(stock, k); }; }
if (window.fetch) { const f0 = window.fetch; window.fetch = function () { const r = f0.apply(this, arguments); r.then(() => { GEN_VUES++; }, () => { GEN_VUES++; }); return r; }; }
// chaque dessin d'un onglet (d'où qu'il vienne : onglet, bouton, réponse du serveur) note ce qu'il a vu
[["classement", "rendreClassement"], ["mois", "rendreMois"], ["fiche", "rendreFiche"], ["trophees", "rendreTrophees"]].forEach(([v, n]) => { const f0 = window[n]; if (typeof f0 !== "function") return;
  window[n] = function () { const r = f0.apply(this, arguments); VUES_FAITES[v] = sigVue(); return r; }; });
function vueGardee(v) {
  if (v === "moi" || v === "fiche" || !D) return false;   // la vitrine se redessine toujours (sa F1 3D repart, en 3D, tout replié)
  if (v === "trophees" && (typeof ongletPodium !== "function" || ongletPodium() !== "gp" || (typeof TRESOR_APERCU !== "undefined" && TRESOR_APERCU))) return false;
  const el = document.querySelector('.view[data-vue="' + v + '"]'); return !!(el && el.firstElementChild) && memeSig(VUES_FAITES[v], sigVue());
}
/* le circuit du Podium s'endort quand on quitte l'onglet (course mise en pause, décor animé arrêté) et repart au retour, là où il en était */
let GP_PAUSE_ONGLET = false;
function endormirGP() {
  try { if (typeof GP_INST === "undefined" || !GP_INST || GP_PLEIN) return; const a = GP_INST.api;
    if (a.enCours && a.enCours() && a.suspendu && !a.suspendu()) { basculerPauseGP(true); GP_PAUSE_ONGLET = true; }
    if (a.pause) a.pause(true); } catch (e) { /* rien à endormir */ }
}
function reveillerGP() {
  try { if (typeof GP_INST === "undefined" || !GP_INST) return; const a = GP_INST.api;
    // le décor animé repart juste APRÈS la première image (elle s'affiche sans attendre ses animations)
    if (a.pause && !(a.type === "3d" && typeof BA_OUVERTE !== "undefined" && BA_OUVERTE)) requestAnimationFrame(() => setTimeout(() => { if (VUE_AFFICHEE === "trophees" && GP_INST && GP_INST.api === a) a.pause(false); }, 0));
    if (GP_PAUSE_ONGLET) { GP_PAUSE_ONGLET = false; basculerPauseGP(false); } } catch (e) { /* rien à réveiller */ }
}
function montrerVue(v) {
  if (!VUES.includes(v)) v = "classement";
  if (v === "classement" && VUE_AFFICHEE !== null && VUE_AFFICHEE !== "classement") ANIM_CL = true;   // on (re)vient sur l'onglet : les animations se rejouent
  const qualiteNeuve = v === "trophees" && VUE_AFFICHEE !== "trophees" && typeof permettreQualiteGP === "function" && permettreQualiteGP();   // 26/11 : arrivée sur Course = vrai changement de vue (qualité 3D)
  VUE_AFFICHEE = v;
  if (v !== "fiche" && typeof FICHE_RETOUR !== "undefined") FICHE_RETOUR = null;   // v20.71 : le « Retour au Podium » ne vaut que pour la fiche ouverte depuis le Podium
  if (v !== "trophees" && typeof TRESOR_APERCU !== "undefined" && TRESOR_APERCU) quitterApercuTresor(false);   // v17.35 : changer d'onglet arrête l'aperçu du trésor
  document.querySelectorAll(".view").forEach(s => { s.hidden = s.dataset.vue !== v; });
  if (v !== "trophees" && typeof V3D !== "undefined") {   // v20.48 · on quitte le Podium : le showroom 3D s'arrête (il repart au retour, quand l'Écurie se redessine)
    try { if (V3D.inst) { V3D.yaw = V3D.inst.yaw(); V3D.inst.stop(); V3D.inst = null; } if (V3D.gar) { V3D.gar.stop(); V3D.gar = null; } } catch (e) { /* rien à arrêter */ }
  }
  if (v !== "trophees") endormirGP();   // v20.53
  if (v !== "trophees") try { vitTout(); } catch (e) { /* Vitrine pas encore chargée */ }   // v24.35 : on revient toujours sur « Tout »
  if (v !== "fiche" && typeof arreterVoitureFiche === "function") { arreterVoitureFiche(); FICHE_2D = false; FICHE_OUVERTS.clear(); }   // Théo, 26/11 : on quitte la vitrine → sa F1 3D s'arrête
  document.body.classList.toggle("vue-moi", v === "moi");
  document.querySelectorAll(".onglet").forEach(t => t.setAttribute("aria-current", t.dataset.vue === v || (v === "fiche" && t.dataset.vue === "classement") ? "page" : "false"));
  stock.set(CLES.vue, v);
  if (vueGardee(v) && !qualiteNeuve) {   // v20.53 : rien n'a changé, l'onglet s'affiche tel quel (seules les animations d'arrivée du Classement se rejouent)
    const el = document.querySelector('.view[data-vue="' + v + '"]');
    if (v === "classement" && ANIM_CL) { ANIM_CL = false; const t = el.querySelector(".tour"); if (t && ANIM) { t.classList.remove("entree"); void t.offsetWidth; t.classList.add("entree"); } }   // le navigateur doit voir la classe partir puis revenir pour rejouer
    requestAnimationFrame(() => { try { restaurerDefil(el); } catch (e) { } });
  } else if (D || v === "moi") { if (v === "trophees") GP_DIFFERER = true; try { rendreVue(v); } finally { GP_DIFFERER = false; } }
  if (v === "trophees") reveillerGP();
  window.scrollTo(0, 0);
}
/* Onglets : on remplace l'adresse au lieu d'empiler l'historique (V15.2) ; le bouton retour du téléphone est géré plus bas */
function allerA(v) { if (location.hash !== "#" + v) { try { history.replaceState(history.state, "", "#" + v); } catch (e) { location.hash = v; return; } } montrerVue(v); }
document.querySelectorAll(".onglet").forEach(t => t.addEventListener("click", () => allerA(t.dataset.vue)));
window.addEventListener("hashchange", () => { if (Date.now() - (window.__pop || 0) < 400) return; const v = vueActive(); if (v !== stock.get(CLES.vue) || !VUES.includes(location.hash.slice(1))) montrerVue(v); });
/* V15.2 : la page ne « saute » plus quand un bouton redessine l'écran (elle garde sa hauteur le temps du nouveau rendu) */
["click", "change"].forEach(t => document.addEventListener(t, e => {
  if (!e.target.closest || !e.target.closest(".view")) return;
  const c = document.body; c.style.minHeight = document.documentElement.scrollHeight + "px";
  clearTimeout(c._garde); c._garde = setTimeout(() => { c.style.minHeight = ""; }, 600);
}, true));
/* Bouton retour (Android, appli installée) : ferme d'abord la fenêtre ouverte, puis revient à l'onglet d'accueil,
   et seulement ensuite quitte l'appli (avant : écran noir). Une entrée « garde » reste toujours au-dessus de la page. */
/* V15.26 · journal de diagnostic du bouton retour (20 derniers évènements, sur l'appareil seulement ; aucune donnée financière) */
try { localStorage.removeItem("versus.diag"); } catch (e) {}
function diag(t) { return; /* V16.3 : bouton retour validé, journal coupé */ try { const l = JSON.parse(localStorage.getItem("versus.diag") || "[]"); const d = new Date();
  l.push(String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + ":" + String(d.getSeconds()).padStart(2, "0") + " " + t + " · état=" + JSON.stringify(history.state) + " · lg=" + history.length + " · " + location.hash);
  localStorage.setItem("versus.diag", JSON.stringify(l.slice(-20))); } catch (e) {} }
diag("chargement · " + (navigator.userAgent.match(/(Firefox|Chrome|Safari)\/[\d.]+/) || [""])[0] + (matchMedia && matchMedia("(display-mode: standalone)").matches ? " · appli installée" : " · onglet"));
addEventListener("pageshow", e => diag("pageshow persisted=" + e.persisted));
addEventListener("pagehide", e => diag("pagehide persisted=" + e.persisted));
addEventListener("error", e => diag("ERREUR " + (e.message || "") + " " + (e.filename || "").split("/").pop() + ":" + (e.lineno || "")));
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) || navigator.standalone === true;
function vueAccueil() { const o = ETAT.ouverture || ""; return /^moi/.test(o) || o === "fiche" ? "moi" : ["classement", "mois", "trophees"].includes(o) ? o : "classement"; }
function fermerFenetreOuverte() {
  if (document.querySelector(".rcp") && window.MoiRecap) { MoiRecap.fermer(); return true; }   // 📒 récap annuel de Moi : le retour ferme la fiche
  { const g = document.querySelector(".ph-grand"); if (g && g._fermer) { g._fermer(); return true; } }   // 🔍 13/12/2026 : le retour ferme d'abord la photo en grand
  { const s = document.querySelector(".sig-ov"); if (s) { s.remove(); return true; } }   // 🐞 10/12/2026 : le retour ferme d'abord le volet « Un souci ? », jamais le jeu derrière
  { const vb = document.querySelector(".vb-ov"); if (vb) { vb.remove(); return true; } if (document.querySelector(".ver-ov") && typeof fermerVer === "function") { fermerVer(); return true; } }   // v21.28 : prototype du ver et fiche du Baron (admin)
  if (document.querySelector(".hib-ov") && typeof window.fermerHibou === "function") { window.fermerHibou(); return true; }   // 🦉 le hibou postal (février 2027) : le bouton retour ferme le jeu
  if (document.querySelector(".cho-ov") && typeof window.fermerChocolaterie === "function") { window.fermerChocolaterie(); return true; }   // 🍬 la chaîne de la chocolaterie (octobre 2027) : le bouton retour ferme le jeu (une partie commencée part telle quelle)
  if (document.querySelector(".fu-ov") && typeof window.fermerFuite === "function") { window.fermerFuite(); return true; }   // 🔦 la fuite (août 2027) : le bouton retour ferme le jeu (une course commencée part telle quelle)
  if (document.querySelector(".grp-ov") && typeof window.fermerGrappin === "function") { window.fermerGrappin(); return true; }   // 🪝 le grappin (novembre 2027) : le bouton retour ferme le jeu (une course commencée part telle quelle)
  if (document.querySelector(".cf-ov") && typeof window.fermerCoupDeFeu === "function") { window.fermerCoupDeFeu(); return true; }   // 🍳 le coup de feu (juillet 2027) : le bouton retour ferme le jeu (une partie commencée part telle quelle)
  if (document.querySelector(".tr-ov") && typeof window.fermerTraversee === "function") { window.fermerTraversee(); return true; }   // ⛵ la traversée (septembre 2027) : le bouton retour ferme le jeu (une partie commencée part telle quelle)
  if (document.querySelector(".cr-ov") && typeof window.fermerCroiseur === "function") { window.fermerCroiseur(); return true; }   // 🚀 l'assaut du croiseur (juin 2027) : le bouton retour ferme le jeu (une partie commencée part telle quelle)
  if (document.querySelector(".mt-ov") && typeof window.fermerMontagnes === "function") { window.fermerMontagnes(); return true; }   // 🪨 les montagnes flottantes (mai 2027) : le bouton retour ferme le jeu (une partie commencée part telle quelle)
  if (document.querySelector(".cq-ov") && typeof window.fermerCroquet === "function") { window.fermerCroquet(); return true; }   // 🦩 le croquet de la Reine (mars 2027) : le bouton retour ferme le jeu (une partie commencée part telle quelle)
  if (document.querySelector(".sem-ov") && typeof window.fermerSemaine === "function") { window.fermerSemaine(); return true; }   // 🎲 le petit jeu de la semaine (2027) : le bouton retour ferme le jeu
  if (document.querySelector(".an-ov") && typeof window.fermerAnneau === "function") { window.fermerAnneau(); return true; }   // 💍 l'Anneau invisible (avril 2027) : le bouton retour ferme le jeu (une marche commencée part telle quelle)
  if (typeof fermerBulleVitrine === "function" && fermerBulleVitrine()) return true;   // v20.83 : la bulle d'explication de la vitrine d'abord
  { const f = document.querySelectorAll(".m-fete"), d = f[f.length - 1]; if (d) { const c = d.querySelector("[data-continuer]"); if (c) c.click(); else d.remove(); return true; } }   // v16.83 : la fête de palier de Moi
  // V16.16 : les fenêtres plein écran de la Course (bande-annonce, carte postale / règles, plein écran) passent avant le reste
  if (typeof BA_OUVERTE !== "undefined" && BA_OUVERTE) { BA_OUVERTE.fermer(false); return true; }
  { const c = document.querySelector(".av-case") || document.querySelector(".av-ov");   // v20.62 : calendrier de l'Avent, la case d'abord, puis le calendrier
    if (c) { const x = c.querySelector(".av-x, [data-av-fermer]"); if (x) x.click(); else c.remove(); return true; } }
  { const rv0 = [...document.querySelectorAll(".revel")].pop(), dl0 = [...document.querySelectorAll(".regles, .nvs, .af3d")].pop();   // v21.37 : une cérémonie posée PAR-DESSUS une fenêtre de règles se ferme en premier
    if (rv0 && dl0 && (dl0.compareDocumentPosition(rv0) & Node.DOCUMENT_POSITION_FOLLOWING)) { const x = rv0.querySelector('[data-cb-ok], [data-tk-ok], [data-mj-ok], [data-f1-ok], [data-cc="ok"], [data-rn="ok"], .rg-x, [aria-label="Fermer"]'); if (x) x.click(); else rv0.remove(); return true; } }
  { const a = document.querySelector(".af3d"); if (a) { a.remove(); return true; } }   // v20.80 : l'affichette des décors 3D
  { const nv = document.querySelector(".nvs"); if (nv) { if (nv.fermer) nv.fermer(); else nv.remove(); return true; } }   // v20.96 : les nouvelles règles en cartes
  const dialogues = [...document.querySelectorAll(".regles")]; if (dialogues.length) { const d = dialogues[dialogues.length - 1], x = d.querySelector(".rg-x"); if (typeof voteRetour === "function" && voteRetour(d)) return true;   /* 🖥️ 28/12/2026 : un vote commencé ne se ferme pas, le retour revient un écran en arrière */ if (x) x.click(); else d.remove(); return true; }
  { const rv = [...document.querySelectorAll(".revel")], d = rv[rv.length - 1];   // v20.44 : cérémonies et fiches de badges (relecture joueur : le retour les ferme)
    if (d) { const x = d.querySelector('[data-cb-ok], [data-tk-ok], [data-mj-ok], [data-cc="ok"], [data-rn="ok"], .rg-x, [aria-label="Fermer"]'); if (x) x.click(); else d.remove(); return true; } }   // [data-mj-ok] : 🎲 cérémonie notée vue, puis la révélation du nouveau mois suit
  if (typeof GP_PLEIN !== "undefined" && GP_PLEIN) { fermerPleinGP(); return true; }
  if (document.querySelector(".cj-fond") && typeof window.fermerCaseJeu === "function") { window.fermerCaseJeu(); return true; }   // v24.78 : la fenêtre d'une case de 🎮 Jouer → retour aux cases
  const ouverts = [...document.querySelectorAll(".voile")].filter(x => !x.hidden && getComputedStyle(x).display !== "none");
  if (!ouverts.length) return false;
  const v = ouverts[ouverts.length - 1], b = v.querySelector('[aria-label="Fermer"]');
  if (v.id === "m-saisie" && window.Moi && window.Moi.retourSaisie && window.Moi.retourSaisie()) return true;   // v17.78 (lot60, Théo) : « + » de Moi revient d'abord à l'étape précédente
  if (b) b.click(); else if (v.id) v.hidden = true; else v.remove();
  return true;
}
/* V15.27 · BOUTON RETOUR : même méthode que l'appli Budget (qui marche sur Firefox, Chrome et iPhone)
   - une seule étape « garde » au-dessus de l'appli, posée seulement APRÈS un vrai geste (sinon le navigateur la saute) ;
   - « retour » ferme d'abord la fenêtre ouverte, puis Moi › Aujourd'hui, puis l'onglet d'accueil ; sur l'accueil, un petit
     message ; jamais de sortie de l'appli (c'était l'écran blanc), jamais de fermeture forcée ;
   - au retour de veille (page ressortie du cache du navigateur), on redessine : une page restée vide = l'écran blanc. */
/* v22.07 (Théo, 04/12 : « le bouton retour dans le Podium doit ramener à l'écran précédent, pas à Moi ») · l'historique du Podium :
   chaque changement d'écran (vue, 🏁 Bourse / 🎮 Jeux / 🗄️ Vitrine, onglet, sous-onglet) qui arrive DANS le Podium note l'écran d'avant ;
   « retour » dans le Podium revient à cet écran (onglet par onglet, puis la vue d'où l'on venait) ; sans historique, comme avant (l'accueil). */
/* (Théo, 05/12 : « depuis la Vitrine, un retour me ramène au Mois ») · la règle du retour dans le Podium, plus simple :
   1er retour = l'écran d'où l'on venait vraiment (même hors du Podium : Mois, Classement…) ; 2e retour = l'accueil du Podium (🏁 Bourse › Course, la carte) ;
   sur cet accueil, comme avant (l'onglet d'accueil, puis le petit message ; jamais de sortie de l'appli). Les fenêtres ouvertes se ferment toujours d'abord.
   Avant : une pile d'écrans « coupée » quand un écran revenait (Bourse ⇄ Vitrine), si bien qu'un retour sautait plusieurs écrans d'un coup. */
const NAV = { prec: null, der: null, refait: false, versAccueil: false };
function navEtat() {
  try { const v = VUE_AFFICHEE || vueActive(), e = { v };
    if (v === "trophees") { e.p = ETAT.podium; if (typeof jxActif === "function" && jxActif()) { e.m = jxMode(); e.o = jxOnglet(); if (e.o === "objets" && typeof JX_OBJ !== "undefined") e.b = JX_OBJ.sous; if (typeof VIT !== "undefined") e.s = VIT.sous; }
      if (typeof VIT_ONGLET !== "undefined") e.t = VIT_ONGLET; }
    return JSON.stringify(e); } catch (x) { return null; }
}
/** un vrai changement d'écran (geste de la personne) : l'écran d'avant devient « l'écran précédent » et la suite des retours repart de zéro */
function navNoter() {
  if (NAV.refait) return; const n = navEtat(); if (!n) return;
  if (NAV.der && n !== NAV.der) { NAV.prec = NAV.der; NAV.versAccueil = false; }
  NAV.der = n;
}
const navOngletAccueil = () => { try { return standSeul(saisonCourante()) ? "stand" : "gp"; } catch (e) { return "gp"; } };
/** l'accueil du Podium : 🏁 Bourse (quand l'interrupteur est là) › Course */
function navEstAccueil() {
  try { return VUE_AFFICHEE === "trophees" && !(typeof jxActif === "function" && jxActif() && jxMode() !== "bourse") && ongletPodium() === navOngletAccueil(); } catch (e) { return false; }
}
function navAller(e, accueil) {
  NAV.refait = true;
  try { if (e.v === "trophees") { const m0 = typeof jxMode === "function" ? jxMode() : "";
      if (accueil) { if (typeof jxActif === "function" && jxActif()) jxChoisir("bourse"); ETAT.podium = navOngletAccueil(); }
      else { if (e.m) jxChoisir(e.m); if (e.o) jxChoisirOnglet(e.o); if (e.b && typeof JX_OBJ !== "undefined") JX_OBJ.sous = e.b; if (e.s && typeof VIT !== "undefined") { VIT.sous = e.s; VIT.q = ""; VIT.choix = false; } if (e.t && typeof VIT_ONGLET !== "undefined") VIT_ONGLET = e.t; if (e.p) ETAT.podium = e.p; }
      if (typeof ECU_NOUV !== "undefined") ECU_NOUV = null; garder();
      if (VUE_AFFICHEE !== "trophees") { if (typeof jxMode === "function" && jxMode() !== m0 && typeof VUES_FAITES !== "undefined") delete VUES_FAITES.trophees; montrerVue("trophees"); }   // 🏁/🎮/🗄️ n'est pas dans ETAT : le Podium gardé serait l'ancien
      else { rendreTrophees(); window.scrollTo(0, 0); } }
    else montrerVue(e.v);
  } finally { NAV.refait = false; NAV.der = navEtat(); NAV.prec = null; }
}
/** le bouton retour, règle du Podium ; rend false quand elle ne s'applique pas (on fait alors comme avant) */
function navRetourPodium() {
  navNoter();
  if (NAV.versAccueil) { NAV.versAccueil = false; if (navEstAccueil()) return false; navAller({ v: "trophees" }, true); return true; }   // 2e retour : l'accueil du Podium
  if (VUE_AFFICHEE !== "trophees") return false;
  const prec = NAV.prec ? JSON.parse(NAV.prec) : null;
  if (navEstAccueil()) { if (prec && prec.v !== "trophees") { navAller(prec); return true; } return false; }   // venu d'ailleurs (Mois, Moi…) : on y retourne ; sinon comme avant
  if (prec) { navAller(prec); NAV.versAccueil = !navEstAccueil(); return true; }   // 1er retour : l'écran d'où l'on venait
  navAller({ v: "trophees" }, true); return true;   // rien de noté (appli ouverte sur cet écran) : l'accueil du Podium
}
["click", "touchend"].forEach(t => document.addEventListener(t, () => setTimeout(navNoter, 60), true));
setTimeout(() => { NAV.der = navEtat(); }, 0);
const estGarde = () => { try { return !!(history.state && history.state.vs === "garde"); } catch (e) { return false; } };
function armerRetour() {
  if (estGarde()) return;
  try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; history.pushState({ vs: "garde" }, ""); } catch (e) {}
}
(() => {
  try { history.scrollRestoration = "manual"; } catch (e) {}
  addEventListener("popstate", e => {
    diag("retour (popstate) · arrivée=" + JSON.stringify(e.state));
    if (estGarde()) return;   // on revient « en avant » sur la garde : rien à faire
    window.__pop = Date.now();
    const cur = stock.get(CLES.vue) || vueActive(), acc = vueAccueil();
    if (typeof retourEcurie === "function" && retourEcurie()) { /* v20.84 : écurie pas enregistrée → rappel (ou rappel fermé) */ }
    else if (fermerFenetreOuverte()) { /* fenêtre fermée */ }
    else if (cur === "moi" && window.Moi && window.Moi.retour && window.Moi.retour()) { NAV.versAccueil = false; /* Moi › Aujourd'hui d'abord (relecture 05/12 : le retour propre à Moi passe avant celui du Podium) */ }
    else if (!(cur === "fiche" && FICHE_RETOUR) && navRetourPodium()) { /* (05/12) Podium : l'écran précédent, puis l'accueil du Podium (la vue vraiment affichée : l'adresse vient déjà de revenir en arrière) */ }
    else if (cur === "fiche" && FICHE_RETOUR) retourPodiumFiche();   // v20.71 : fiche ouverte depuis le Podium → retour au Podium
    else if (cur !== acc) montrerVue(acc);
    else toast("Tu es sur l'accueil. Pour quitter, utilise le bouton ou le geste « accueil » du téléphone");
    try { const vv = stock.get(CLES.vue) || acc; if (location.hash !== "#" + vv) history.replaceState(history.state, "", "#" + vv); } catch (x) {}   // l'adresse suit l'onglet affiché
    armerRetour();   // la garde est reposée tout de suite : le prochain « retour » reste aussi dans l'appli
  });
  ["click", "touchend", "keydown"].forEach(t => document.addEventListener(t, armerRetour, true));   // chaque geste repose la garde si besoin
  const redessiner = pourquoi => { diag("redessin · " + pourquoi); try { if (D) { rendreTicker(); rendreVue(vueActive()); } else if (vueActive() === "moi") rendreVue("moi"); } catch (x) {} };
  addEventListener("pageshow", e => { if (e.persisted) redessiner("pageshow (cache)"); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && !document.querySelector(".view:not([hidden]) *")) redessiner("page vide au retour"); });
})();

/* lot47 · Podium : toucher le nom d'un pilote ouvre directement sa fiche.
   v20.71 (Théo) · ces écouteurs étaient posés DANS ouvrirReglages (ils ne marchaient qu'après avoir ouvert les Réglages) : sortis ici.
   partout dans le Podium (liste de la course, détail des points, grille et garage de l'Écurie), décembre compris : la même fiche que dans le Classement ;
   la fiche ouverte depuis le Podium propose « ‹ Retour au Podium » (le bouton retour du téléphone y ramène aussi) */
var FICHE_RETOUR = null;   // var : lue par montrerVue avant cette ligne
function ouvrirFicheDe(nom) {
  if (!D || !D.personnes.some(p => p.nom === nom)) return;
  FICHE_RETOUR = vueActive() === "trophees" ? { y: window.scrollY } : null;
  stock.set("versus.ficheVue", "1");   // Théo, 26/11 : la ligne « Touche un pilote pour voir sa vitrine » a servi
  if (typeof FICHE_2D !== "undefined") FICHE_2D = false;   // Théo, 26/11 : la F1 s'ouvre toujours en 3D
  ETAT.fiche = nom; garder(); allerA("fiche");
}
/** Théo, 26/11 · la petite ligne sous le titre du classement, tant qu'aucune fiche n'a été ouverte sur cet appareil */
function aideVitrines() { return stock.get("versus.ficheVue") ? "" : '<p class="aide-vitr">Touche un pilote pour voir sa vitrine</p>'; }
function retourPodiumFiche() {
  const r = FICHE_RETOUR; FICHE_RETOUR = null; allerA("trophees");
  if (r && r.y) requestAnimationFrame(() => setTimeout(() => window.scrollTo(0, r.y), 60));
}
document.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-gp-fiche]"); if (!t) return; ev.stopPropagation(); ev.preventDefault(); ouvrirFicheDe(t.dataset.gpFiche); });
document.addEventListener("keydown", ev => { const t = ev.target.closest && ev.target.closest("[data-gp-fiche]"); if (!t || (ev.key !== "Enter" && ev.key !== " ")) return; ev.preventDefault(); ouvrirFicheDe(t.dataset.gpFiche); });
/* ---------- Réglages ---------- */
function ouvrirReglages(section) {
  $("#champ-api").value = stock.get(CLES.api) || API_URL; aRevoquer = null; if (typeof CODES_VUS !== "undefined") CODES_VUS.clear(); $("#reglages").hidden = false; if (typeof majCodesConnexion === "function") majCodesConnexion(); chargerCodes(); majMoiReglages();
  { const tv = document.getElementById("moi-tester-versus"), te = document.getElementById("moi-versus-etat");   // v17.96 (Théo) : seulement pour un fichier qui envoie lui-même son relevé (après un transfert)
    const voir = !!(window.Moi && window.Moi.envoieSeul && window.Moi.envoieSeul()); if (tv) tv.parentElement.hidden = !voir; if (te) te.hidden = !voir; }   // V16.56 : Mon portrait à partir du samedi 21/11, 11 h
  { const lv = document.getElementById("moi-livrets");   // 26/11 (Théo) : « 🔗 Synchroniser mes livrets » seulement si SON fichier le permet (drapeau lienLivrets envoyé par le fichier)
    if (lv) lv.hidden = !(moiConnecte() && window.Moi && window.Moi.lienLivrets && window.Moi.lienLivrets()); }
  { const ce = document.querySelector('[data-accent-choix="ecurie"]'); if (ce) ce.style.display = ecurieOuverte() ? "" : "none"; }   // v17.5 : pas de couleur « Mon écurie » avant la Saison 1 (tour de chauffe = bases seulement)
  const s = section ? document.getElementById(section) : null;
  // 10/12/2026 (Théo) : les 4 blocs (👤 Moi, 🎛️ Confort, 🏠 Mon appli, 🔐 Connexion) repliés à chaque ouverture, sauf celui où on est envoyé (ex. « regl-moi » depuis l'onglet Moi)
  document.querySelectorAll("#reglages section.regl.rg-bloc").forEach(sec => plierRegl(sec, !(s && sec.contains(s))));
  if (s) { const sec = s.closest("section.regl"); if (sec && sec.querySelector(':scope > h4[role="button"]')) plierRegl(sec, false);   // 09/12 : « Mon fichier » (regl-moi) est rangé DANS 🔐 Connexion : on déplie le bloc qui le contient
    for (let d = s.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;   // v21.65 : une rubrique du bloc 🛠️ Admin (ex. regl-liaison) se déplie
    setTimeout(() => { s.scrollIntoView({ block: "start" }); const i = (s.matches("section.regl") || s.matches(".rg-sous")) && s.querySelector("input"); if (i && !i.value) i.focus(); }, 30); }
  if (typeof majMonAnnee === "function") majMonAnnee();   // 📅 09/12 : mon année en un coup d'œil (js/reglages.js)
  if (typeof majMonReleve === "function") majMonReleve();   // 📋 09/12 : l'état de MON relevé du mois (js/reglages.js)
  if (typeof majGoogle === "function") majGoogle();   // 🔑 compte Google et mes appareils (js/google.js)
  if (typeof majPointsMoi === "function") majPointsMoi();   // 📍 11/12 : points Linxea / PEA (js/reglages.js)
}
$("#btn-reglages").addEventListener("click", () => ouvrirReglages());
if (document.querySelector(".diag")) document.querySelector(".diag").addEventListener("toggle", e => { if (e.target.open) { let l = []; try { l = JSON.parse(localStorage.getItem("versus.diag") || "[]"); } catch (x) {} $("#diag-txt").textContent = l.join("\n") || "(vide)"; } });
if ($("#diag-vider")) $("#diag-vider").addEventListener("click", () => { try { localStorage.removeItem("versus.diag"); } catch (e) {} $("#diag-txt").textContent = "(vide)"; });
/* V15.2 : Réglages rangés en rubriques repliables (touche le titre) ; seule « Affichage » est ouverte au départ, le choix reste sur l'appareil
   09/12/2026 (Théo) : 4 blocs 👤 Moi · 🎛️ Confort · 🏠 Mon appli · 🔐 Connexion.
   10/12/2026 (Théo) : TOUS les blocs (classe rg-bloc) se replient ; repliés au chargement et à chaque ouverture des Réglages (ouvrirReglages),
   rien n'est mémorisé sur l'appareil. Le bloc 🛠️ Admin (section.adm, js/admin.js) a son propre en-tête : non concerné. */
function plierRegl(sec, ferme) {
  sec.classList.toggle("ferme", ferme); const h = sec.querySelector(":scope > h4"); if (h) h.setAttribute("aria-expanded", String(!ferme));
  if (sec.classList.contains("rg-bloc")) return;   // 10/12 : rien de gardé pour les blocs rangés
  const id = sec.id || "regl-affichage"; let o = {}; try { o = JSON.parse(stock.get("versus.reglOuverts") || "{}") || {}; } catch (e) { o = {}; }
  o[id] = !ferme; stock.set("versus.reglOuverts", JSON.stringify(o));
}
(() => {
  let o = {}; try { o = JSON.parse(stock.get("versus.reglOuverts") || "{}") || {}; } catch (e) { o = {}; }
  document.querySelectorAll("#reglages section.regl").forEach((sec, i) => {
    const h = sec.querySelector(":scope > h4"); if (!h) return;
    const id = sec.id || "regl-affichage", ouvert = sec.classList.contains("rg-bloc") ? false : id in o ? o[id] : i === 0;   // 10/12 : blocs rangés toujours repliés au départ
    h.setAttribute("role", "button"); h.tabIndex = 0; sec.classList.toggle("ferme", !ouvert); h.setAttribute("aria-expanded", String(ouvert));
    const bas = () => plierRegl(sec, !sec.classList.contains("ferme"));
    h.addEventListener("click", bas); h.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bas(); } });
  });
})();
/* Mon fichier (privé) : adresse et clé du fichier personnel, gardées sur l'appareil */
const MOI_CLES = { api: "versus.moi.api", cle: "versus.moi.cle" };
function adresseFichierValide(a) { return /^https:\/\/script\.google(usercontent)?\.com\/.+\/exec$/.test(String(a || "").trim()); }
function majMoiReglages(msg) {
  const k = stock.get(MOI_CLES.cle);   // v20.35 : nouveau joueur → l'adresse de son fichier, connue du Versus, est déjà remplie ; il n'a que sa clé à taper
  const a = stock.get(MOI_CLES.api) || (typeof D !== "undefined" && D && adresseFichierValide(D.moiAdresse) ? D.moiAdresse : "");
  $("#moi-api").value = a; $("#moi-cle").value = "";
  $("#moi-cle").placeholder = k ? "Clé enregistrée (laisse vide pour la garder)" : "Clé d'accès";
  $("#moi-oublier").hidden = !a && !k;
  $("#moi-etat").textContent = msg || (a && k ? "Connecté sur cet appareil." : "Aucun fichier connecté sur cet appareil.");
}
$("#moi-enregistrer").addEventListener("click", () => {
  const a = $("#moi-api").value.trim(), k = $("#moi-cle").value.trim();
  if (!adresseFichierValide(a)) { $("#moi-etat").textContent = "L'adresse doit commencer par https://script.google.com/ et finir par /exec."; return; }
  if (!k && !stock.get(MOI_CLES.cle)) { $("#moi-etat").textContent = "Saisis la clé de ton fichier."; return; }
  if (window.Moi) window.Moi.connecter(a, k);
  else {   // v24.03 (check-up 17/12/2026) : même règle que Moi.connecter, l'adresse collée à la main n'est plus remplacée par l'ancienne que donne le Versus
    if (a !== stock.get(MOI_CLES.api)) { const Dv = typeof D_BRUT !== "undefined" && D_BRUT ? D_BRUT : typeof D !== "undefined" ? D : null, na = Dv && Dv.moiAdresse;
      if (a === na) { stock.del("versus.moi.adrMain"); stock.set("versus.moi.adrVue", na); } else { stock.set("versus.moi.adrMain", "1"); if (na) stock.set("versus.moi.adrVue", na); else stock.del("versus.moi.adrVue"); }
      ["versus.moi.derniereEnv", "versus.moi.envType", "versus.moi.cacheLe", "versus.moi.refus"].forEach(x => stock.del(x)); }
    stock.set(MOI_CLES.api, a); if (k) stock.set(MOI_CLES.cle, k); stock.del("versus.moi.cache"); }
  majMoiReglages("Enregistré. Ouvre l'onglet Moi pour voir ton fichier.");
  prechaufferMoi();
  if (vueActive() === "moi") { $("#reglages").hidden = true; rendreMoi(); }
});
/* v17.34 : « Mon fichier » (valeurs du fichier, ajout d'actif, alertes de cours), ex-onglet « Mes comptes » de la saisie */
$("#moi-fichier").addEventListener("click", () => {
  if (!moiConnecte()) { $("#moi-etat").textContent = "Connecte d'abord ton fichier ci-dessus."; return; }
  chargerModuleMoi(() => { $("#reglages").hidden = true; window.Moi.ouvrirMaj(); });
});
$("#moi-tester-versus").addEventListener("click", async () => {
  const el = $("#moi-versus-etat");
  if (!window.Moi || !window.Moi.testerVersus) { el.textContent = "Ouvre d'abord l'onglet Moi une fois, puis réessaie."; return; }
  el.textContent = "Test en cours…";
  const r = await window.Moi.testerVersus();
  el.textContent = r && r.ok ? r.message : r && (r.erreur === "format" || /inconnu/i.test(r.message || "")) ? "Ton fichier n'a pas encore cette fonction : normal avant le transfert (elle arrive avec ta nouvelle adresse)." : (r && r.message) || "Test impossible.";
});
/* 26/11 (Théo) : lien Budget → livrets lancé tout de suite (sinon le fichier le fait seul toutes les heures). Réponse : nombres de lignes + message
   (v21.08 : le message finit par « Derniers changements (48 h) : » et une ligne par changement de SES livrets, affichées en liste, le livret en gras) */
function afficherSyncLivrets(el, texte) {
  const t = String(texte || ""), i = t.indexOf("Derniers changements (48 h) :");
  el.textContent = (i < 0 ? t : t.slice(0, i)).trim();
  if (i < 0) return;
  const titre = document.createElement("p"); titre.className = "info sync-titre"; titre.textContent = "Derniers changements (48 h)";
  const ul = document.createElement("ul"); ul.className = "sync-recents";
  t.slice(i).split("\n").slice(1).map(l => l.trim()).filter(Boolean).forEach(l => {
    const li = document.createElement("li"), m = l.match(/^(✅ ajouté|❌ retiré) · ([^·]+?) · (.*)$/);
    if (m) { li.append(m[1] + " · "); const b = document.createElement("b"); b.textContent = m[2]; li.append(b, " · " + m[3]); }
    else li.textContent = l === "aucun." ? "Aucun changement ces 48 dernières heures." : l;
    ul.append(li);
  });
  el.append(titre, ul);
}
$("#moi-sync-livrets").addEventListener("click", async () => {
  const b = $("#moi-sync-livrets"), el = $("#moi-livrets-etat");
  if (b.disabled) return;
  if (!window.Moi || !window.Moi.syncLivrets) { el.textContent = "Ouvre d'abord l'onglet Moi une fois, puis réessaie."; return; }
  b.disabled = true; b.setAttribute("aria-busy", "true"); el.textContent = "Synchronisation…";
  try {
    const r = await window.Moi.syncLivrets();
    afficherSyncLivrets(el, r && r.ok ? (r.message || "✅ C'est fait.")
      : r && (r.erreur === "format" || /inconnu/i.test(r.message || "")) ? "⚠️ Ton fichier n'a pas encore cette fonction : il doit d'abord être mis à jour."
      : "⚠️ " + ((r && r.message) || "Synchronisation impossible pour l'instant : réessaie dans un moment."));
  } catch (e) { el.textContent = "⚠️ Synchronisation impossible pour l'instant : réessaie dans un moment."; }
  finally { b.disabled = false; b.removeAttribute("aria-busy"); }
});
$("#moi-tester").addEventListener("click", async () => {
  const a = $("#moi-api").value.trim() || stock.get(MOI_CLES.api) || "", k = $("#moi-cle").value.trim() || stock.get(MOI_CLES.cle) || "";
  if (!adresseFichierValide(a) || !k) { $("#moi-etat").textContent = "Renseigne l'adresse (/exec) et la clé pour tester."; return; }
  $("#moi-etat").textContent = "Test en cours…";
  let rep;
  try { const j = await lireApi(a, k, "ping"); rep = j.ok ? "Ton fichier répond (API version " + (j.version || "?") + ")." : (j.message || "Clé refusée."); }
  catch (e) { rep = "Impossible de joindre cette adresse : vérifie qu'elle finit par /exec et que le déploiement est en accès « Tout le monde »."; }
  $("#moi-etat").textContent = rep;
});
$("#moi-oublier").addEventListener("click", () => {
  const fini = () => { majMoiReglages("Fichier déconnecté de cet appareil (adresse, clé et copie locale effacées)."); majCloche(null); if (vueActive() === "moi") rendreMoi(); };
  /* 17/12/2026 (check-up de Moi) : toujours le vrai « oublier » de Moi (module chargé au besoin) ; sans réseau, le même ménage ici :
     tout ce qui est propre au fichier part, seuls restent les réglages d'affichage et les jours de visite */
  const secours = () => { try { Object.keys(localStorage).filter(k => /^versus\.moi\./.test(k) && !/^versus\.moi\.(pref|jours|nuit|million|levier\.plie|recapVu)$/.test(k)).forEach(k => stock.del(k));
    const p = JSON.parse(stock.get("versus.moi.pref") || "{}"); delete p.proj; delete p.compte; delete p.mkVis; delete p.mkEnv; delete p.euroM; stock.set("versus.moi.pref", JSON.stringify(p)); } catch (e) { /* stockage indisponible */ } fini(); };
  chargerModuleMoi(() => { try { window.Moi.oublier(); } catch (e) { secours(); return; } fini(); }, secours);
});
$("#fermer-reglages").addEventListener("click", () => { $("#reglages").hidden = true; });
{ const pb = document.getElementById("ouvrir-portrait"); if (pb) pb.addEventListener("click", () => ouvrirPortrait()); }   // V16.24
// V16.24 : toucher SA propre tête (Classement, Course…) ouvre « Mon portrait »
document.addEventListener("click", ev => { const a = ev.target.closest && ev.target.closest(".av"); if (!a || ev.target.closest(".regles, .feuille, .ecurie, .showroom, .pt-apercu")) return; try { const qui = quiEcurie(); if (!qui || !D) return; const l = a.closest("[data-nom], [data-gpt3], .lb-row, .gp-l"); const n = l && (l.dataset.nom || l.dataset.gpt3 || (l.querySelector(".gp-nom, .nm b") || {}).textContent); if (n && n.trim() === qui) { ev.preventDefault(); ev.stopPropagation(); ouvrirPortrait(); } } catch (e) { } }, true);
$("#reglages").addEventListener("click", e => { if (e.target.id === "reglages") $("#reglages").hidden = true; });
$("#saisie").addEventListener("click", e => { if (e.target.id === "saisie") $("#saisie").hidden = true; });
$("#fermer-saisie").addEventListener("click", () => { $("#saisie").hidden = true; });
/* ➕ : avec un fichier perso connecté, la feuille de saisie complète (ordre, journal, mises à jour, relevé Versus) ; sinon le relevé Versus */
$("#btn-saisie").addEventListener("click", () => { if (moiConnecte()) chargerModuleMoi(() => window.Moi.saisir(), ouvrirSaisie); else ouvrirSaisie(); });
document.querySelectorAll("[data-theme-choix]").forEach(b => b.addEventListener("click", () => { stock.set(CLES.theme, b.dataset.themeChoix); appliquerTheme(b.dataset.themeChoix); }));
$("#enregistrer-api").addEventListener("click", () => {
  const v = $("#champ-api").value.trim();
  if (v && !/^https:\/\/script\.google(usercontent)?\.com\//.test(v)) { $("#etat-source").textContent = "L'adresse doit être celle de la web app Apps Script (https://script.google.com/…/exec)."; return; }
  if (v) stock.set(CLES.api, v); else stock.del(CLES.api);
  $("#reglages").hidden = true; charger(true);
});
$("#oublier-cle").addEventListener("click", () => { stock.del(CLES.cle); $("#reglages").hidden = true; if (apiUrl()) ouvrirCle(""); });
/** v21.65 · les boutons de gestion vivent dans le bloc 🛠️ Admin, monté plus tard et seulement pour l'admin (js/admin.js) :
    on les écoute depuis la page (mêmes identifiants, même code), pour qu'ils marchent dès que le bloc apparaît */
function surClicAdmin(sel, fn) { document.addEventListener("click", e => { const b = e.target.closest && e.target.closest(sel); if (b && (b.closest("#regl-adm") || (b.closest("#rg-codes") && roleAdminServeur()))) fn(e); }); }   // 09/12 : les codes et la clé admin sont aussi dans 🔐 Connexion (js/reglages.js, admin seul)
surClicAdmin("#changer-cle", async () => {
  const n = $("#champ-nouvelle-cle").value.trim();
  if (simulation()) { $("#etat-source").textContent = MSG_SIMULATION; return; }
  if (SOURCE !== "api") { $("#etat-source").textContent = "Configure d'abord l'adresse de l'API."; return; }
  if (n.length < 12) { $("#etat-source").textContent = "La nouvelle clé doit faire au moins 12 caractères."; return; }
  let rep;
  try { rep = await envoyerApi(apiUrl(), { cle: stock.get(CLES.cle), action: "changerCle", nouvelleCle: n }); }
  catch (e) { rep = { ok: false, message: e.message }; }
  if (rep.ok) { stock.set(CLES.cle, n); $("#champ-nouvelle-cle").value = ""; }
  $("#etat-source").textContent = rep.message || (rep.ok ? "Clé changée." : "Changement impossible.");
});
$("#btn-maj").addEventListener("click", () => { ANIM_CL = true; charger(true); if (vueActive() === "moi" && window.Moi) window.Moi.rafraichir(true); });
function majChipsAffichage() {
  [["bandeau", "data-bandeau"], ["discret", "data-discret"], ["ouverture", "data-ouverture"]].forEach(([k, a]) =>
    document.querySelectorAll("[" + a + "]").forEach(b => b.setAttribute("aria-pressed", String(b.getAttribute(a) === ETAT[k]))));
}
[["bandeau", "data-bandeau"], ["discret", "data-discret"], ["ouverture", "data-ouverture"]].forEach(([k, a]) =>
  document.querySelectorAll("[" + a + "]").forEach(b => b.addEventListener("click", () => {
    ETAT[k] = b.getAttribute(a); garder(); majChipsAffichage();
    if (D && k !== "ouverture") { rendreTicker(); rendreVue(vueActive()); }
  })));
surClicAdmin("#p-enregistrer", async () => {
  if (!$("#p-taux") || !$("#p-comp")) return;   // 📈 bloc retiré de l'admin (Théo, 09/12/2026)
  const t = lireNb($("#p-taux").value), m = $("#p-comp").value;
  if (!ok(t) || t < 0 || t > 20) { toast("Taux sans risque entre 0 et 20 %."); return; }
  const rep = await posterAdmin({ action: "parametres", tauxSansRisque: t / 100, dateComparaison: m ? m + "-01" : null });
  toast(rep.message || (rep.ok ? "Enregistré." : "Enregistrement impossible.")); if (rep.ok) charger(true);
});
/** Import depuis Portefeuille & Épargne pour le mois en cours :
 *  caché si le relevé du mois est déjà rempli, grisé avant le jour du relevé à l'heure prévue */
function etatImport() {
  const l = D && D.liaison;
  if (!l || !gestionAdmin() || SOURCE !== "api") return { visible: false };
  const now = new Date(), k = now.getFullYear() * 100 + now.getMonth() + 1, h = l.heure || 19;
  const p = D.personnes.find(x => x.nom === (l.personne || "Théo")); if (!p) return { visible: false };
  const r = p.rows.find(x => x[0] === k);
  if (r && aUnReleve(r[2])) return { visible: false, k, nom: p.nom };
  const jour = jourReleve(now.getFullYear(), now.getMonth() + 1); jour.setHours(h, 0, 0, 0);
  const pret = now >= jour && !!r;
  return { visible: true, k, nom: p.nom, actif: pret,
    texte: pret ? "C'est l'heure : importe tes valeurs de fin de mois en un clic." : "Disponible le " + String(jour.getDate()).padStart(2, "0") + "/" + String(jour.getMonth() + 1).padStart(2, "0") + " à partir de " + h + " h (après la clôture)." };
}
async function lancerImport(btn) {
  btn.disabled = true; const lib = btn.textContent; btn.textContent = "Import en cours…";
  const rep = await posterAdmin({ action: "importer" });
  toast(rep.message || (rep.ok ? "Relevé importé." : "Import impossible."));
  if (rep.ok && !rep.ignore) { await charger(true); return true; }
  btn.disabled = false; btn.textContent = lib; return false;
}
function majLiaison() {
  const im = etatImport(), bi = $("#liaison-import"); if (!bi) return;   // v21.65 : seulement dans le bloc 🛠️ Admin
  bi.hidden = !im.visible; bi.disabled = !im.actif;
  bi.title = im.texte || "";
  const l = D.liaison || {};
  const qui = (l.personnes || [l.personne || "Théo"]).join(", ");
  $("#liaison-etat").textContent = l.active ? "Activée : le dernier jour ouvré de chaque mois" + (Number.isFinite(+l.heure) && l.heure !== "" && l.heure != null ? ", entre " + l.heure + " h et " + (+l.heure + 1) + " h" : "") + ", les relevés" + (qui ? " de " + qui : "") + " sont remplis depuis leurs fichiers « Portefeuille & Épargne ». Une saisie faite à la main n'est jamais écrasée."
    : "Désactivée. Une fois activée, les relevés de " + qui + " se remplissent seuls le dernier jour ouvré du mois après la clôture, depuis leurs fichiers « Portefeuille & Épargne ».";
  $("#liaison-bascule").textContent = l.active ? "Désactiver" : "Activer";
}
const LENT_MS = 120000;   // v20.84 (Théo) : « État des relevés » (ex « Tester » et « Santé des Moi ») lit tous les fichiers : jusqu'à 2 min (avant : 30 s, puis « impossible de joindre »)
function nbFichiersLiaison() { const l = (D && D.liaison) || {}; return (l.personnes && l.personnes.length) || (D && D.personnes ? D.personnes.length : 5); }
async function actionLiaison(action, corps) {
  $("#liaison-res").innerHTML = '<p class="info">En cours…</p>';
  const rep = await posterAdmin(Object.assign({ action }, corps || {}));
  $("#liaison-res").innerHTML = '<p class="info">' + esc(rep.message || (rep.ok ? "OK" : "Échec")) + "</p>" +
    (rep.detail ? rep.detail.map(d => "<div><span>" + esc(d.enveloppe) + "</span><b>lu ✓</b></div>").join("") : "");   // v17.84 : jamais les montants des autres joueurs (règle 1), seulement « lu ✓ »
  return rep;
}
surClicAdmin("#liaison-bascule", async () => { const rep = await actionLiaison("liaison", { actif: !(D.liaison && D.liaison.active) }); if (rep.ok) { D.liaison = Object.assign({}, D.liaison, { active: !(D.liaison && D.liaison.active) }); majLiaison(); } });
/* v20.36 (Théo, 24/11) : « Santé des Moi » ; (Théo, 26/11) fusionné avec « Tester » en « 📋 État des relevés » : une ligne par joueur
   (✅ / ⏳ / 🔴 en tête : photos, relevé prêt avec le nom des enveloppes lues, envoi reçu). Jamais un montant (le serveur n'envoie que des dates, des oui/non et des noms d'enveloppes). */
function dureeSante(ms) { return typeof ms === "number" ? (ms < 1000 ? "moins d'1 s" : String(Math.round(ms / 100) / 10).replace(".", ",") + " s") : ""; }
surClicAdmin("#liaison-sante", async () => {
  const b = $("#liaison-sante"); b.disabled = true; $("#liaison-res").innerHTML = '<p class="info">⏳ Lecture des ' + nbFichiersLiaison() + " fichiers… (jusqu'à 2 min)</p>";
  const rep = await posterAdmin({ action: "santeMoi" }, LENT_MS); b.disabled = false;
  if (!rep.ok || !rep.joueurs) { $("#liaison-res").innerHTML = '<p class="info">' + esc(rep.message || "Contrôle impossible.") + "</p>"; return; }
  const ico = j => j.etat === "rouge" || (!j.etat && j.rouge) ? "🔴" : j.etat === "attente" ? "⏳" : "✅";
  const d = dureeSante(rep.ms);
  $("#liaison-res").innerHTML = '<p class="info sante-titre">' + esc(rep.message) + "</p>" +
    (d ? '<p class="info sante-duree">Durée : ' + esc(d) + (rep.cache ? " (gardé 5 min)" : "") + "</p>" : "") +
    rep.joueurs.map(j => '<div class="sante' + (ico(j) === "🔴" ? " rouge" : ico(j) === "⏳" ? " attente" : "") + '"><span class="sante-ico" aria-hidden="true">' + ico(j) + "</span><p><b>" + esc(j.nom) + "</b> " + esc(j.texte) + "</p></div>").join("");
});
/* v21.49 · 🩺 Santé de l'appli (Théo, 01/12) : ce que le mouchard (js/mouchard.js) a repéré tout seul chez chacun : erreurs, lenteurs, ouvertures lentes.
   Jamais un montant : l'écran, la mesure, la version et l'appareil. Le plus récent d'abord. */
/* ⏱️ Vitesse du serveur (Théo, 03/12 ; serveur V133) : ce que les téléphones ont mesuré de chaque appel au serveur Google (js/mouchard.js, partie 4),
   tous joueurs confondus, pour décider en janvier s'il faut déménager le serveur. Seaux de durée → temps typique (médiane) et temps lent (90 %).
   Échecs Google (délai dépassé, réponse illisible, erreur ou fichier occupé) à part des coupures réseau chez les joueurs. Admin seul. */
const VIT_BORNES = [250, 500, 750, 1000, 1500, 2000, 3000, 4000, 6000, 8000, 12000, 20000, 30000];
/** le temps (ms) sous lequel tombent p (0,5 ou 0,9) des appels, lu dans les seaux (interpolé dans le seau) ; Infinity au-delà de 30 s, null sans mesure */
function vitQuantile(b, p) {
  const tot = (b || []).reduce((a, x) => a + (x || 0), 0); if (!tot) return null;
  let cum = 0; const vise = p * tot;
  for (let i = 0; i < b.length; i++) { const x = b[i] || 0; if (x && cum + x >= vise) { if (i >= VIT_BORNES.length) return Infinity; const lo = i ? VIT_BORNES[i - 1] : 0; return lo + (VIT_BORNES[i] - lo) * (vise - cum) / x; } cum += x; }
  return null;
}
const vitS = ms => ms === null ? "–" : ms === Infinity ? "> 30 s" : (ms < 9950 ? (Math.round(ms / 100) / 10).toFixed(1) : String(Math.round(ms / 1000))).replace(".", ",") + " s";
const vitP = (x, n) => !n ? "–" : !x ? "0 %" : (x / n * 100 < 9.95 ? (Math.round(x / n * 1000) / 10).toFixed(1) : String(Math.round(x / n * 100))).replace(".", ",") + " %";
const VIT_GOOGLE = ["delai", "illisible", "serveur", "occupe"], VIT_RESEAU = ["reseau", "horsligne"];
const vitCompte = (e, liste) => liste.reduce((a, k) => a + ((e || {})[k] || 0), 0);
function vitSomme(liste) {
  const t = { n: 0, b: Array(14).fill(0), s: Array(14).fill(0), e: {} };
  liste.forEach(x => { t.n += x.n || 0; for (let i = 0; i < 14; i++) { t.b[i] += (x.b || [])[i] || 0; t.s[i] += (x.s || [])[i] || 0; } Object.keys(x.e || {}).forEach(c => { t.e[c] = (t.e[c] || 0) + x.e[c]; }); });
  return t;
}
/* 🚦 31/12/2026 (Théo : « une légende… avec des pastilles vertes, rouges ou oranges ») : [vert jusqu'à, orange jusqu'à], au-delà rouge ; sous VIT_MIN appels, on ne juge pas (gris) */
const VIT_SEUILS = { typ: [3000, 5000], lent: [6000, 12000], google: [1, 5], reseau: [5, 10] }, VIT_MIN = 30, VIT_NIV = ["bon", "moyen", "mauvais", "trop peu d'appels pour juger"];
function vitNiveau(quoi, x, n) { if (x === null || !(n >= VIT_MIN)) return 3; const s = VIT_SEUILS[quoi]; return x <= s[0] ? 0 : x <= s[1] ? 1 : 2; }
const vitPoint = i => '<i class="vit-pt vit-n' + i + '" role="img" aria-label="' + VIT_NIV[i] + '"></i>';
/** les 4 niveaux d'une journée (ou de 7 jours) : typique, lent, échecs Google, réseau */
function vitJuge(t) { const n = t.n || 0, pc = l => n ? vitCompte(t.e, l) / n * 100 : null;
  return [vitNiveau("typ", vitQuantile(t.b, .5), n), vitNiveau("lent", vitQuantile(t.b, .9), n), vitNiveau("google", pc(VIT_GOOGLE), n), vitNiveau("reseau", pc(VIT_RESEAU), n)]; }
/** le verdict du serveur Google (le réseau des joueurs n'y compte pas) : le plus mauvais des trois niveaux */
function vitVerdict(t) { const i = Math.max(...vitJuge(t).slice(0, 3));
  return '<p class="vit-verdict vit-v' + i + '">' + vitPoint(i) + "<b>" + ["Bon", "Moyen", "Mauvais", "Pas assez d'appels pour juger"][i] + "</b>" + ["le serveur Google va vite et répond bien", "ça marche, mais Google est un peu lent ou rate parfois", "Google est trop lent ou rate trop souvent", ""][i].replace(/^(?=.)/, " : ") + "</p>"; }
function vitLegende() {
  const l = (nom, dit, a, b) => "<tr><th scope=\"row\">" + nom + "<small>" + dit + "</small></th>" + (a ? "<td>≤ " + a + "</td><td>≤ " + b + "</td><td>&gt; " + b + "</td>" : '<td colspan="3">rien à juger</td>') + "</tr>";
  return '<table class="vit-leg"><thead><tr><th>Comment lire</th><th>' + vitPoint(0) + "bon</th><th>" + vitPoint(1) + "moyen</th><th>" + vitPoint(2) + "mauvais</th></tr></thead><tbody>" +
    l("Appels", "nombre de fois où l'appli a parlé au serveur, tous joueurs ensemble") + l("Typique", "l'attente la plus courante", "3 s", "5 s") + l("Mauvais cas", "sur 10 appels, 9 répondent plus vite que ça, 1 est plus lent", "6 s", "12 s") +
    l("Échecs Google", "Google n'a pas bien répondu", "1 %", "5 %") + l("Réseau", "coupure du téléphone, pas la faute du serveur", "5 %", "10 %") + "</tbody></table>" +
    '<p class="info">' + vitPoint(3) + "moins de " + VIT_MIN + " appels dans la journée : trop peu pour juger.</p>"; }
function blocVitesse(v) {
  try {
    const jours = (v && v.jours) || [];
    if (!jours.length) return '<div class="vitesse"><p class="info sante-titre">⏱️ Vitesse du serveur</p><p class="info">Pas encore de mesure : chaque téléphone envoie sa journée de la veille, une fois par jour.</p></div>';
    const s7 = vitSomme(jours.slice(0, 7)), nj = Math.min(7, jours.length), g7 = vitCompte(s7.e, VIT_GOOGLE), r7 = vitCompte(s7.e, VIT_RESEAU);
    const fam = {}; jours.slice(0, 7).forEach(d => Object.keys(d.familles || {}).forEach(f => { (fam[f] = fam[f] || []).push(d.familles[f]); }));
    const parFam = Object.keys(fam).map(f => ({ f: f, t: vitSomme(fam[f]) })).sort((a, b) => b.t.n - a.t.n);
    const jj = s => { const m = String(s).match(/^\d{4}-(\d{2})-(\d{2})$/); return m ? m[2] + "/" + m[1] : s; };
    const lignes = jours.slice(0, 14).map(d => { const N = vitJuge(d), c = (i, x) => "<td>" + vitPoint(N[i]) + x + "</td>";
      return "<tr><td>" + esc(jj(d.jour)) + "</td><td>" + (d.n || 0) + "</td>" + c(0, vitS(vitQuantile(d.b, .5))) + c(1, vitS(vitQuantile(d.b, .9))) + c(2, vitP(vitCompte(d.e, VIT_GOOGLE), d.n)) + c(3, vitP(vitCompte(d.e, VIT_RESEAU), d.n)) + "</tr>"; }).join("");
    // chaque téléphone envoie la veille : plus de 2 jours sans rien = on le dit (31/12/2026)
    const der = new Date(jours[0].jour + "T12:00:00"), age = Math.round((new Date().setHours(12, 0, 0, 0) - der) / 864e5);
    const retard = age > 2 ? '<p class="info">⏳ Dernière journée reçue : ' + esc(jj(jours[0].jour)) + ". Chaque téléphone envoie ses chiffres le lendemain, quand l'appli est ouverte.</p>" : "";
    const types = ((v && v.types7) || []).slice(0, 5).map(t => esc(t.type) + " " + vitS(vitQuantile(t.b, .5)) + " (" + (t.n || 0) + ")").join(" · ");
    return '<div class="vitesse"><p class="info sante-titre">⏱️ Vitesse du serveur</p>' + vitVerdict(s7) +
      '<p class="vit-synthese">Sur ' + nj + " jour" + (nj > 1 ? "s" : "") + " : temps typique " + vitS(vitQuantile(s7.b, .5)) + " · 1 appel sur 10 au-dessus de " + vitS(vitQuantile(s7.b, .9)) + " · " + vitP(g7, s7.n) + " d'échecs Google</p>" +
      '<p class="info">Dans le script Google : ' + vitS(vitQuantile(s7.s, .5)) + " typique, " + vitS(vitQuantile(s7.s, .9)) + " lent (le reste : réseau et réveil de Google). Coupures réseau chez les joueurs : " + vitP(r7, s7.n) + " des " + s7.n + " appels.</p>" +
      (parFam.length ? '<p class="info">Par appareil (typique / lent) : ' + parFam.map(x => esc(x.f) + " " + vitS(vitQuantile(x.t.b, .5)) + " / " + vitS(vitQuantile(x.t.b, .9))).join(" · ") + "</p>" : "") +
      (types ? '<p class="info">Appels les plus fréquents : ' + types + "</p>" : "") +
      '<table class="vit-table"><thead><tr><th>Jour</th><th>Appels</th><th>Typique</th><th title="sur 10 appels, 9 répondent plus vite que ça">Mauvais cas</th><th title="délai dépassé, réponse illisible, erreur ou fichier occupé">Échecs Google</th><th title="pas de réseau chez le joueur">Réseau</th></tr></thead><tbody>' + lignes + "</tbody></table>" + retard + vitLegende() + "</div>";
  } catch (e) { return ""; }
}
/* 🐞 10/12/2026 (Théo) · les signalements « Un souci pendant la partie ? » des joueurs (onglet Bugs, serveur V178), les plus récents d'abord */
function blocSignalements(l) {
  if (!Array.isArray(l)) return "";
  if (!l.length) return '<p class="info sante-titre">🐞 Aucun signalement des joueurs pour l\'instant.</p>';
  return '<p class="info sante-titre">🐞 ' + l.length + " signalement" + (l.length > 1 ? "s" : "") + " des joueurs (les plus récents d'abord)</p>" +
    l.slice(0, 15).map((x, i) => '<div class="sante' + (/corrig/i.test(x.statut) ? " ok" : " attente") + '"><span class="sante-ico" aria-hidden="true">🐞</span><p><b>' + esc(x.qui) + "</b><br>" + esc(x.souci) +
      '<br><small>' + esc(x.quand) + (x.statut ? " · " + esc(x.statut) : "") + "</small></p>" +
      (x.ligne ? '<button type="button" class="sante-btn" data-sig-traite="' + i + '" aria-label="Marquer ce signalement comme traité">✅ Traité</button>' : "") + "</div>").join("") +
    (l.length > 15 ? '<p class="info">… et ' + (l.length - 15) + " plus anciens dans l'onglet « Bugs » du classeur.</p>" : "");
}
/* ✉️ 10/12/2026 (Théo : « il ne faut pas que je reçoive des mails tout le temps ») · couper / rallumer chaque mail automatique de l'admin */
const MAILS_ADMIN_LIB = { bug: ["🐞", "Un joueur signale un souci", "1 mail par jour au plus"], mouchard: ["🩺", "Souci repéré tout seul par l'appli", "1 mail par jour au plus"], score: ["⚖️", "Un score refusé peut être accepté", "1 mail par score"], journal: ["📜", "Résumé de la semaine", "le lundi"], pilote: ["🤖", "Pilote automatique", "quand quelque chose casse, puis quand c'est réparé"] };
function blocMailsAdmin(m) {
  if (!m || typeof m !== "object") return "";
  return '<div class="mails-adm"><p class="info sante-titre">✉️ Mes mails</p>' + Object.keys(MAILS_ADMIN_LIB).map(k => { const [i, t, q] = MAILS_ADMIN_LIB[k], on = m[k] !== false;
    return '<label class="mails-l"><span aria-hidden="true">' + i + "</span><span><b>" + esc(t) + "</b><small>" + esc(q) + '</small></span><input type="checkbox" role="switch" data-mail-adm="' + k + '"' + (on ? " checked" : "") + ' aria-label="' + esc(t) + '"></label>'; }).join("") +
    '<p class="info">Décoché : plus de mail de cette sorte. Les soucis restent lisibles ici.</p></div>';
}
document.addEventListener("change", async ev => {
  const c = ev.target.closest && ev.target.closest("[data-mail-adm]"); if (!c) return;
  c.disabled = true; const voulu = c.checked;
  const r = await posterAdmin({ action: "mailsAdmin", op: "set", sorte: c.dataset.mailAdm, actif: voulu });
  c.disabled = false;
  if (r && r.ok && r.mails) { c.checked = r.mails[c.dataset.mailAdm] !== false; toast(c.checked ? "✉️ Mails rallumés" : "🔕 Plus de mails de cette sorte"); }
  else { c.checked = !voulu; toast((r && r.message) || "Pas enregistré : réessaie."); }
});
/* 🩺 14/12/2026 (Théo : « lisible ») · Santé de l'appli : une phrase en haut, les soucis identiques regroupés (×12, dernier le 14/12 à 21 h 03, appareils),
   « ✅ Traité » par souci (il disparaît, gardé au serveur) et « 🧹 Tout ranger » (avec confirmation, rien n'est effacé). Heures lisibles même si le serveur renvoie encore « Sat Dec 30 1899 … ». */
const SANTE_ICO = { erreur: "🔴", lent: "🐢", demarrage: "⏳", refus: "🚫", carte: "🗺️" }, SANTE_LIB = { erreur: "erreur", lent: "lenteur", demarrage: "ouverture lente", refus: "score refusé", carte: "carte 3D pas affichée" };
const SANTE_PLUR = { erreur: "erreurs", lent: "lenteurs", demarrage: "ouvertures lentes", refus: "scores refusés", carte: "cartes 3D pas affichées" };
let SANTE_REP = null, SANTE_GROUPES = [];
/** « 17:16 » à partir de ce que le serveur a pu renvoyer (« 17:16 », « '9:05 », « Sat Dec 30 1899 17:16:00 GMT+0009 … ») ; "" si rien de lisible */
function santeHeure(h) { const m = /\b(\d{1,2}):(\d{2})\b/.exec(String(h == null ? "" : h)); return m ? ("0" + m[1]).slice(-2) + ":" + m[2] : ""; }
/** « le 14/12 à 21 h 03 » (heure de Paris, celle du classeur) */
function santeQuand(jour, heure) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(jour || "")), h = santeHeure(heure);
  return (m ? "le " + m[3] + "/" + m[2] : "") + (h ? (m ? " à " : "à ") + h.replace(/^0(\d)/, "$1").replace(":", " h ") : "");
}
/** les soucis pas encore traités, regroupés quand type, écran et détail sont les mêmes (tous joueurs, tous jours), le plus récent d'abord */
function santeGrouper(soucis) {
  const g = {}, cle = s => s.type + "\u0001" + s.ecran + "\u0001" + s.detail;
  (soucis || []).filter(s => s && !s.traite).forEach(s => {
    const k = cle(s), q = String(s.jour || "") + " " + santeHeure(s.heure), x = g[k] = g[k] || { type: s.type, ecran: s.ecran, detail: s.detail, fois: 0, dernier: null, premier: null, app: {} };
    x.fois += Number(s.fois) || 1;
    if (!x.dernier || q > x.dernier.q) x.dernier = { q: q, jour: s.jour, heure: s.heure };
    if (!x.premier || q < x.premier.q) x.premier = { q: q, jour: s.jour, heure: s.heure };
    const a = x.app[s.nom]; if (!a || q > a.q) x.app[s.nom] = { q: q, appareil: s.appareil, version: s.version, acc: s.acc };
  });
  return Object.keys(g).map(k => g[k]).sort((a, b) => a.dernier.q < b.dernier.q ? 1 : a.dernier.q > b.dernier.q ? -1 : 0);
}
/** la phrase du haut : « ✅ Tout va bien » ou « ⚠️ 2 soucis à regarder : … » */
function santePhrase(gr, pilotePb) {   // pilotePb : le pilote signale un problème → « Côté joueurs, tout va bien » (relecture jeu-joueur : pas deux messages contraires)
  if (!gr.length) return '<p class="sante-phrase ok">✅ <b>' + (pilotePb ? "Côté joueurs, tout va bien" : "Tout va bien") + '</b> : aucune erreur, lenteur ni score refusé à regarder.</p>';
  const chez = x => Object.keys(x.app).join(", ");
  const corps = gr.length <= 3 ? gr.map(x => esc(SANTE_LIB[x.type] || x.type) + " sur « " + esc(x.ecran || "?") + " » chez " + esc(chez(x))).join(" ; ")
    : Object.entries(gr.reduce((t, x) => { t[x.type] = (t[x.type] || 0) + 1; return t; }, {})).sort((a, b) => b[1] - a[1]).map(([t, n]) => n + " " + esc(n > 1 ? SANTE_PLUR[t] || t : SANTE_LIB[t] || t)).join(", ") + " ; le plus récent " + esc(santeQuand(gr[0].dernier.jour, gr[0].dernier.heure));
  const grave = gr.some(x => x.type === "erreur" || x.type === "refus");
  return '<p class="sante-phrase ' + (grave ? "rouge" : "att") + '">' + (grave ? "⚠️" : "🐢") + " <b>" + gr.length + " souci" + (gr.length > 1 ? "s" : "") + " à regarder</b> : " + corps + ".</p>";
}
/** ⚖️ v24.32 (Théo, 23/12/2026) · un score refusé : le serveur dit s'il peut être accepté (acc, versus/Arbitre.js), avec de quoi juger ; sinon pourquoi */
function santeArbitre(x) {
  if (x.type !== "refus") return "";
  return Object.keys(x.app).map(n => { const a = x.app[n].acc; if (!a) return "";
    if (!a.ok) return '<small class="sante-arb">🔒 ' + esc(a.motif || "") + "</small>";
    return '<small class="sante-arb"><b>' + esc(n) + " · " + esc(a.nomJeu) + " : " + esc(a.texte) + "</b><br>" + (a.avant ? "Son record compté : " + esc(a.avant) + ". " : "Aucun record compté. ") + "Partie de " + a.duree + " s" + (a.mini > 0 ? ", minimum possible " + a.mini + " s" : "") + ".</small>" +
      '<button type="button" class="sante-btn sante-ok" data-sante-accepte="' + esc(n) + '">✅ Accepter ce score</button>'; }).join("");
}
function santeCarte(x, i) {
  const noms = Object.keys(x.app), depuis = x.premier.q !== x.dernier.q && x.premier.jour !== x.dernier.jour ? " · depuis " + santeQuand(x.premier.jour, "") : "";
  return '<div class="sante sante-gr' + (x.type === "erreur" || x.type === "refus" || x.type === "carte" ? " rouge" : " attente") + '" data-souci="' + i + '"><span class="sante-ico" aria-hidden="true">' + (SANTE_ICO[x.type] || "•") + "</span>" +
    "<p><b>" + esc((SANTE_LIB[x.type] || x.type).replace(/^./, c => c.toUpperCase())) + " · " + esc(x.ecran || "?") + "</b>" + (x.fois > 1 ? ' <span class="sante-fois">×' + x.fois + "</span>" : "") +
    '<span class="sante-detail">' + esc(x.detail) + "</span>" +
    "<small>" + esc((x.fois > 1 ? "dernier " : "") + santeQuand(x.dernier.jour, x.dernier.heure) + depuis) + "</small>" +
    noms.map(n => { const a = x.app[n]; return '<small class="sante-app">📱 <b>' + esc(n) + "</b> · " + esc(a.appareil || "appareil inconnu") + (a.version ? " · v" + esc(a.version) : "") + "</small>"; }).join("") +
    santeArbitre(x) + '</p><button type="button" class="sante-btn" data-sante-traite="' + i + '" aria-label="Marquer comme traité : ' + esc(SANTE_LIB[x.type] || x.type) + " sur " + esc(x.ecran) + '">✅ Traité</button></div>';
}
/* 🤖 16/12/2026 (Théo : « un e-mail seulement si quelque chose casse ») · le pilote automatique (serveur PiloteAuto.js) : sa ronde du matin en une ligne,
   et ses problèmes du moment (🟡 = alerte douce). Rien d'autre : le détail part par e-mail. */
function blocPilote(p) {
  if (!p || typeof p !== "object") return "";
  if (!p.der) return '<p class="sante-phrase att pilote-auto">🤖 <b>Pilote automatique</b> : pas encore passé (chaque matin vers 7 h).</p>';
  const q = esc(santeQuand(String(p.der).slice(0, 10), String(p.der).slice(11))), pb = Array.isArray(p.problemes) ? p.problemes : [], n = Number(p.n) || 0;
  const tete = p.enRetard ? "⚠️ <b>Pilote automatique</b> : pas passé depuis " + q : n ? "⚠️ <b>Pilote automatique</b> : " + n + " problème" + (n > 1 ? "s" : "") + " · dernier passage " + q : "🤖 <b>Pilote automatique</b> : dernier passage " + q + ", tout va bien";
  const cls = p.enRetard || pb.some(x => !x.doux) ? "rouge" : n ? "att" : "ok";
  return '<p class="sante-phrase ' + cls + ' pilote-auto">' + tete + "." + pb.map(x => "<br><small>" + (x.doux ? "🟡 " : "• ") + esc(x.t) + "</small>").join("") + "</p>";
}
function rendreSante(rep) {
  SANTE_REP = rep; SANTE_GROUPES = santeGrouper(rep.soucis);
  const autres = blocSignalements(rep.signalements) + blocMailsAdmin(rep.mails) + blocVitesse(rep.vitesse);   // 🐞 signalements des joueurs et ✉️ mes mails (serveur V178), ⏱️ vitesse du serveur (V133)
  $("#liaison-res").innerHTML = blocPilote(rep.pilote) + santePhrase(SANTE_GROUPES, !!(rep.pilote && (rep.pilote.enRetard || Number(rep.pilote.n) > 0))) +
    SANTE_GROUPES.map(santeCarte).join("") +
    (SANTE_GROUPES.length > 1 && rep.lu ? '<p class="sante-vider"><button type="button" class="sante-btn" id="sante-vider">🧹 Tout ranger</button><small>marque « traité » tous les soucis de la liste (rien n\'est effacé)</small></p>' : "") +
    autres;
}
surClicAdmin("#liaison-mouchard", async () => {
  const b = $("#liaison-mouchard"); b.disabled = true; $("#liaison-res").innerHTML = '<p class="info">⏳ Lecture…</p>';
  const rep = await posterAdmin({ action: "mouchard" }); b.disabled = false;
  if (!rep.ok || !rep.soucis) { $("#liaison-res").innerHTML = '<p class="info">' + esc(rep.message || "Lecture impossible.") + "</p>"; return; }
  rendreSante(rep);
});
surClicAdmin("[data-sante-traite]", async e => {
  const bt = e.target.closest("[data-sante-traite]"), x = SANTE_GROUPES[+bt.dataset.santeTraite]; if (!x || bt.disabled) return;
  bt.disabled = true; bt.textContent = "⏳";
  const rep = await posterAdmin({ action: "mouchard", op: "traite", type: x.type, ecran: x.ecran, detail: x.detail });
  if (!rep.ok || !rep.soucis) { bt.disabled = false; bt.textContent = "✅ Traité"; toast(rep.message || "Pas enregistré : réessaie."); return; }
  rendreSante(rep);
  toast(rep.fait && rep.fait.traites ? "✅ Rangé : il ne s'affiche plus (gardé au serveur)" : "Le serveur n'a rien rangé : il n'est peut-être pas encore à jour.");
});
surClicAdmin("[data-sante-accepte]", async e => {   // ⚖️ v24.32 : le serveur relit tout dans sa ligne et revérifie ; l'appli n'envoie jamais le score
  const bt = e.target.closest("[data-sante-accepte]"), n = bt.dataset.santeAccepte, x = SANTE_GROUPES[+bt.closest("[data-souci]").dataset.souci], a = x && x.app[n] && x.app[n].acc; if (!a || bt.disabled) return;
  if (!confirm("✅ Accepter ce score ?\n\n" + n + " · " + a.nomJeu + " : " + a.texte + "\n\nIl comptera au classement pour tout le monde, à l'heure où il a été joué.")) return;
  bt.disabled = true; bt.textContent = "⏳";
  const rep = await posterAdmin({ action: "mouchard", op: "accepter", nom: n, ecran: x.ecran, detail: x.detail });
  if (!rep.ok || !rep.soucis) { bt.disabled = false; bt.textContent = "✅ Accepter ce score"; toast(rep.message || "Pas enregistré : réessaie."); return; }
  rendreSante(rep); toast((rep.fait && rep.fait.accepte ? "✅ " : "") + (rep.fait && rep.fait.message || "Le serveur n'a rien changé : il n'est peut-être pas encore à jour."));
});
/* 🗺️ v24.32 (Théo, 23/12/2026) · « Qui est prêt ? » : le dernier « Tester ma carte » de chacun (js/24-enquete.js, enqEssaiNote → serveur Arbitre.js), sur la carte du mois */
function pretsHtml(rep) {
  const m0 = new Date(rep.maintenant || Date.now()), k = m0.getFullYear() * 100 + m0.getMonth() + 1, nm = m => new Date(Math.floor(m / 100), m % 100 - 1, 1).toLocaleDateString("fr-FR", { month: "long" });
  const de = m => (/^[ao]/.test(nm(m)) ? "d'" : "de ") + nm(m), lim = typeof CARTE_IPS_MIN === "number" ? CARTE_IPS_MIN : 24;
  const etat = e => !e ? ["⚪", "Pas encore testée", 0] : !e.ok ? ["🔴", "La carte ne s'affiche pas", -1] : e.m !== k ? ["⚪", "Testée sur la carte " + de(e.m) + ", pas celle " + de(k), 0]
    : !e.ips ? ["🟢", "La carte marche", 1] : e.ips < lim ? ["🟠", "Marche, mais lente" + (e.cr ? " même allégée" : ""), 1] : ["🟢", "Fluide" + (e.cr ? " (carte allégée)" : ""), 1];
  const l = (rep.personnes || []).map(n => { const P = (rep.prets || {})[n] || {}, t = [P.t, P.o].filter(Boolean).sort((a, b) => b.ms - a.ms); return { n, t, e: (t.length ? t : [null]).map(etat) }; });
  const pret = l.filter(x => x.e.some(e => e[2] > 0)).length, non = l.filter(x => !x.e.some(e => e[2] > 0)).map(x => x.n);
  return '<p class="sante-phrase ' + (non.length ? "att" : "ok") + '" id="prets-phrase">🗺️ <b>' + pret + " prêt" + (pret > 1 ? "s" : "") + " sur " + l.length + "</b> pour la carte " + esc(de(k)) + "." + (non.length ? " À relancer : " + esc(non.join(", ")) + "." : " Tout le monde peut jouer.") + "</p>" +
    l.map(x => '<div class="sante sante-gr" data-pret="' + esc(x.n) + '"><span class="sante-ico" aria-hidden="true">' + x.e[0][0] + "</span><p><b>" + esc(x.n) + "</b>" + x.e.map((e, i) => { const a = x.t[i]; if (!a) return "<br>" + esc(e[1]); const d = new Date(a.ms);
      return "<br>" + (i ? e[0] + " " : "") + esc(e[1]) + "<small>" + esc([a.app, a.ok && a.ips ? a.ips + " images/s" : "", a.ok && a.s ? "prête en " + a.s + " s" : "", "testée le " + d.toLocaleDateString("fr-FR", { day: "numeric", month: "numeric" })].filter(Boolean).join(" · ")) + "</small>"; }).join("") + "</p></div>").join("") +
    '<p class="info">Chacun teste avec « 🗺️ Tester ma carte », dans les jeux de la carte. Le résultat arrive ici tout seul.</p>';
}
surClicAdmin("#liaison-prets", async () => {
  const b = $("#liaison-prets"); b.disabled = true; $("#liaison-res").innerHTML = '<p class="info">⏳ Lecture…</p>';
  const rep = await posterAdmin({ action: "mouchard", op: "prets" }); b.disabled = false;
  $("#liaison-res").innerHTML = rep.ok && rep.prets ? pretsHtml(rep) : '<p class="info">' + esc(rep.message || "Le serveur n'est pas encore à jour.") + "</p>";
});
surClicAdmin("[data-sig-traite]", async e => {   // 🐞 v24.13 (Théo, 18/12) : cocher « Traité » un signalement de joueur : il quitte la liste (la ligne reste dans l'onglet Bugs)
  const bt = e.target.closest("[data-sig-traite]"), x = SANTE_REP && Array.isArray(SANTE_REP.signalements) ? SANTE_REP.signalements[+bt.dataset.sigTraite] : null; if (!x || bt.disabled) return;
  bt.disabled = true; bt.textContent = "⏳";
  const rep = await posterAdmin({ action: "mouchard", op: "signalementTraite", ligne: x.ligne, qui: x.qui, souci: x.souci });
  if (!rep.ok || !rep.soucis) { bt.disabled = false; bt.textContent = "✅ Traité"; toast(rep.message || "Pas enregistré : réessaie."); return; }
  rendreSante(rep);
  toast(rep.faitSignalement && rep.faitSignalement.traites ? "✅ Rangé : il ne s'affiche plus (la ligne reste dans l'onglet Bugs)" : "Le serveur n'a rien rangé : il n'est peut-être pas encore à jour.");
});
surClicAdmin(".sante-detail", e => { e.target.closest(".sante-detail").classList.toggle("ouvert"); });   // un long détail tient sur 3 lignes ; toucher = tout lire
surClicAdmin("#sante-vider", async () => {
  const rep0 = SANTE_REP; if (!rep0 || !rep0.lu) return;
  const n = SANTE_GROUPES.length;
  if (!confirm("🧹 Tout ranger ?\n\nLes " + n + " soucis de la liste seront marqués « traité » et disparaîtront d'ici. Rien n'est effacé : ils restent gardés au serveur. Un souci qui arrive après s'affichera.")) return;
  const bt = $("#sante-vider"); if (bt) { bt.disabled = true; bt.textContent = "⏳"; }
  const rep = await posterAdmin({ action: "mouchard", op: "toutRanger", lu: rep0.lu });
  if (!rep.ok || !rep.soucis) { if (bt) { bt.disabled = false; bt.textContent = "🧹 Tout ranger"; } toast(rep.message || "Pas rangé : réessaie."); return; }
  rendreSante(rep);
  toast(rep.fait && rep.fait.traites ? "🧹 Tout est rangé (gardé au serveur)" : "Le serveur n'a rien rangé : il n'est peut-être pas encore à jour.");
});
surClicAdmin("#liaison-import", async () => { const rep = await actionLiaison("importer"); if (rep.ok) { await charger(true); majLiaison(); } });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !(window.Ordi && Ordi.actif())) { $("#saisie").hidden = true;   // v21.34 · ordinateur : js/ordi.js ferme seulement la fenêtre du dessus (avant : les trois d'un coup)
 $("#reglages").hidden = true; $("#notifs").hidden = true; } });
let attente, largeur = window.innerWidth;
window.addEventListener("resize", () => { if (window.innerWidth === largeur) return;
  { const ae = document.activeElement; if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return; }   // v24.23 : l'iPhone qui zoome sur une case n'est pas un écran qui change : redessiner fermait le clavier
  largeur = window.innerWidth; clearTimeout(attente); attente = setTimeout(() => { if (D) rendreVue(vueActive()); }, 150); });
if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (D) rendreVue(vueActive()); });
document.addEventListener("visibilitychange", () => { if (document.hidden) return; verifierMiseAJour(); if (SOURCE) charger(false); if (window.Moi) { if (vueActive() === "moi") window.Moi.rafraichir(false); else window.Moi.prechauffer(); } });

/* ---------- Démarrage ---------- */
appliquerTheme(stock.get(CLES.theme) || "auto");
appliquerAccent(stock.get("versus.accent") || "violet");
document.querySelectorAll("[data-accent-choix]").forEach(b => b.addEventListener("click", () => { stock.set("versus.accent", b.dataset.accentChoix); appliquerAccent(b.dataset.accentChoix); if (D) rendreVue(vueActive()); }));
if (ETAT.ouverture === "fiche" || ETAT.ouverture === "moi") { ETAT.ouverture = "moi-jour"; garder(); }
/* Écran d'ouverture dans Moi : on prépare le sous-onglet avant le chargement du module */
(function () {
  const m = /^moi-(jour|patrimoine|stats|missions)$/.exec(ETAT.ouverture || ""); if (!m || location.hash) return;
  try { const p = JSON.parse(stock.get("versus.moi.pref") || "{}"); p.onglet = m[1]; stock.set("versus.moi.pref", JSON.stringify(p)); } catch (e) { /* préférences illisibles */ }
})();
/* ---------- Nouvelle version en ligne ? (comparée à celle de la page sur GitHub) ---------- */
/* ⚡ v24.94 · l'appli s'ouvre depuis la copie de l'appareil (sw.js) : la nouvelle version se télécharge derrière, et on ne recharge qu'une fois qu'elle est prête. */
let MAJ_ATTENTE = false, MAJ_TOUCHE = 0;
["pointerdown", "keydown"].forEach(t => addEventListener(t, () => { MAJ_TOUCHE = Date.now(); }, { passive: true, capture: true }));
/** attend que la nouvelle version soit prête ; au bout du délai (ou si elle ne vient pas), l'ancienne copie est oubliée : le rechargement passe par le réseau, jamais bloqué sur l'ancienne */
async function majPreparer(v) {
  if (!("serviceWorker" in navigator) || !navigator.serviceWorker.controller) return;
  const prete = async () => { try { return await caches.has("versus-" + v) && !!(await (await caches.open("versus-" + v)).match("versus-complet")) && (r => !!r && !r.installing && !r.waiting)(await navigator.serviceWorker.getRegistration()); } catch (e) { return false; } };
  const demander = async () => { try { const r = await navigator.serviceWorker.getRegistration(); if (r && !r.installing && !r.waiting) await r.update(); } catch (e) { /* on attend quand même */ } };
  for (let t0 = Date.now(), dem = 0; Date.now() - t0 < 45000;) {
    if (await prete()) { await new Promise(z => setTimeout(z, 300)); return; }
    if (Date.now() - dem > 4000) { dem = Date.now(); demander(); }   // redemandé toutes les 4 s : une vérification tombée pile pendant la publication répond « rien de neuf »
    await new Promise(z => setTimeout(z, 400));
  }
  try { await caches.delete("versus-" + APP_VERSION); } catch (e) { /* rien */ }
}
const majOccupe = () => { const ae = document.activeElement; return !!((ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) || ($("#saisie") && !$("#saisie").hidden)
  || ($("#reglages") && !$("#reglages").hidden) || [...document.querySelectorAll('[role="dialog"]')].some(x => !x.hidden && x.offsetParent !== null)); };
async function verifierMiseAJour() {
  if (MAJ_ATTENTE) return;
  if (location.protocol !== "https:" && location.hostname !== "localhost") return;   // v20.37 : localhost pour les tests
  try {
    const t = await (await fetch(location.pathname.replace(/[^/]*$/, "") + "version.js?t=" + Date.now(), { cache: "no-store" })).text();   // jamais gardé par sw.js
    const m = /app:\s*"([^"]+)"/.exec(t); if (!m || m[1] === APP_VERSION) return;
    /* v20.37 (Théo, 24/11) : mise à jour toute seule, sans bandeau, si on n'est pas en train de saisir (une seule tentative par version et par session) */
    let deja = ""; try { deja = sessionStorage.getItem("versus.majAuto") || ""; } catch (e) { /* stockage indisponible */ }
    if (!majOccupe() && deja !== m[1]) {
      const t0 = Date.now(); MAJ_ATTENTE = true; try { await majPreparer(m[1]); } finally { MAJ_ATTENTE = false; }
      if (!majOccupe() && (MAJ_TOUCHE < t0 || Date.now() - t0 < 1500)) {   // l'écran a servi pendant le téléchargement : pas de rechargement sous le doigt, le bandeau (ou le prochain retour dans l'appli)
        try { sessionStorage.setItem("versus.majAuto", m[1]); } catch (e) { /* rien */ }
        location.reload(); return; }
    }
    const b = $("#maj-band"); if (!b) return;
    b.hidden = false;
    b.innerHTML = "<span>🆕 Version " + esc(m[1]) + " disponible (tu as la " + APP_VERSION + ").</span>" + '<button class="lien" type="button" id="maj-go">Mettre à jour</button>';
    $("#maj-go").addEventListener("click", async ev => { ev.target.disabled = true; ev.target.textContent = "Mise à jour…"; await majPreparer(m[1]); location.reload(); });
  } catch (e) { /* hors ligne : on réessaiera */ }
}
/* v24.14 (Théo) : alerte pour l'admin si le serveur est en retard sur l'appli (mise en ligne du serveur oubliée ou échouée) : un score envoyé serait mal calculé.
   « serveur » dans version.js = la version du serveur que cette appli attend (VS_VERSION, app_scripts/versus/API.js). */
function serveurEnRetard() {
  const att = Number((self.VERSUS_VERSION || {}).serveur) || 0, v = Number(D && D.version) || 0;
  return att && v && v < att ? { att: att, v: v } : null;
}
function alerteServeur() {
  const b = $("#srv-band"); if (!b) return;
  const r = D && D.session && D.session.role === "admin" ? serveurEnRetard() : null;   // le vrai admin, même mode admin coupé
  if (!r) { b.hidden = true; return; }
  b.innerHTML = "<span>⚠️ Serveur en retard : V" + r.v + " au lieu de V" + r.att + ". Les scores envoyés peuvent être mal calculés : relance la mise en ligne du serveur.</span>";
  b.hidden = false;
}
/* ---------- Version affichée dans les Réglages ---------- */
function majVersion() {
  const el = $("#version-app"); if (!el) return;
  const api = D && D.version ? "API V" + D.version : "API : —";
  alerteServeur();
  el.innerHTML = "<b>Versus " + esc(APP_VERSION) + "</b> · " + esc(APP_DATE) + "<br>" + esc(api) + (navigator.serviceWorker && navigator.serviceWorker.controller ? " · hors connexion prêt ✓" : "") + (window.Mouchard && Mouchard.fluideActif && Mouchard.fluideActif() ? " · 🌊 mode fluide auto" : "");
}

/* Réglages › Aides « ? » sur les termes (MWR, TWR…) : Oui par défaut, mémorisé sur l'appareil ; Non = classe « sans-qm » sur <html>, les « ? » sont masqués par le CSS */
(function () {
  const lire = () => { try { return localStorage.getItem("versus.aides") !== "0"; } catch (e) { return true; } };
  const maj = () => { const on = lire(); document.documentElement.classList.toggle("sans-qm", !on);
    document.querySelectorAll("[data-aides-choix]").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.aidesChoix === "1") === on))); };
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-aides-choix]"); if (!b) return;
    try { localStorage.setItem("versus.aides", b.dataset.aidesChoix === "1" ? "1" : "0"); } catch (er) { /* rien */ }
    maj();
  });
  maj();
})();

