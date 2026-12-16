/* ============================================================
   🎞️ TON ANNÉE (Théo, 12/12/2026 : ch-ton-annee + ch-diapo ; 15/12 : « et la même chaque année, sans personne »)
   En janvier de l'année Y+1 (dès le 5), chaque joueur voit défiler « Ton année Y » côté Versus : 2 à 4 cartes compactes
   (🏁 la Bourse, 🎮 les jeux, 🏆 les trophées) : places, points, trophées, % ; JAMAIS un montant (le récap de Moi s'occupe de l'argent).
   · Seule, dans la file du 1er (js/26-file-du-1er.js, rang 34), JAMAIS AVANT LE 5 JANVIER et toujours APRÈS la cérémonie de la course de
     décembre (Théo, 16/12/2026) : le 5/1 si décembre est prêt (relevés complets et course regardée ; 2026 : la chauffe), sinon le jour où il l'est.
   · Du 5 au 31 janvier, chaque année jusqu'en 2050 ; à partir du 25, si décembre manque toujours, ce qu'on a. Une seule fois par année et par joueur, notée à l'ouverture
     réelle : versus.tonAnneeVu.<Y> (mémoire commune 🧠, js/memoire.js : « vu une fois = vu partout » ; jamais en date simulée : CLES_SIM).
   · Une donnée absente fait disparaître sa ligne ; une carte vide n'est pas montrée ; aucune carte = rien ne s'ouvre.
   · Un mois encore sous le rideau (course pas regardée) ne compte pas : rien ne se dévoile avant la course.
   · Ensuite : Mois › Bilans › Annuel, un bouton « 🎞️ Ton année Y » par année passée. Aperçu admin : 🛠️ Admin › Aperçus › 🎞️.
   Rien avant sa date : la fenêtre s'ouvre à partir du 5/1/2027 (f1Actif + TA_DEBUT) ; le bouton des Bilans n'existe que pour une année finie.
   Test : outils-tests/tton-annee.js (1/1 et 4/1 : rien ; 5/1/2027, 5/1/2028, 5/1/2035, 5/1/2050, veille, 390 px clair et sombre).
   ============================================================ */
"use strict";
const TA_PREMIERE = 2026;     // la première année racontée (l'année de la chauffe : novembre-décembre 2026)
const TA_JOURS = 31;          // jusqu'au 31 janvier
const TA_DEBUT = 5;           // Théo, 16/12/2026 : jamais avant le 5 janvier (après la cérémonie de la course de décembre)
const TA_SANS_DEC = 25;       // à partir du 25 janvier, si décembre n'est toujours pas prêt : ce qu'on a
function taCle(y) { return "versus.tonAnneeVu." + y; }
function taAuj() { try { return aujNum(); } catch (e) { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); } }
function taOrd(r) { return r === 1 ? "1er" : r + "e"; }
function taPts(n) { return n + " pt" + (Math.abs(n) > 1 ? "s" : ""); }
function taSafe(fn) { try { return fn(); } catch (e) { return null; } }

/* ---------- 🏁 la Bourse : championnat (ou tour de chauffe), mois gagnés, % de l'année et S&P ---------- */
function taBourse(y, nom) {
  const L = [], kr = typeof moisSousRideau === "function" ? moisSousRideau() : 0, vu = k => !kr || k < kr;
  let g = "";
  taSafe(() => {
    const c = championnat(y); if (!c || !c.mois) return;
    const ms = c.mois.filter(m => vu(m.k)); if (!ms.length) return;
    const der = ms[ms.length - 1], fin = ms.length === c.mois.length && c.complete;
    const place = fin ? c.classement.indexOf(nom) + 1 : der.places[nom] || 0, pts = fin ? (c.tot[nom] || {}).pts : der.cumul[nom], n = fin ? c.classement.length : Object.keys(der.places).length;
    if (place > 0 && typeof pts === "number") {
      L.push({ ico: c.chauffe ? "🔥" : "🏆", d: c.chauffe ? "Tour de chauffe" : "Championnat", t: taOrd(place) + " sur " + n + " · " + taPts(pts), s: fin ? "" : "à fin " + MOIS_L[der.k % 100 - 1] });
      g = taOrd(place);
    }
    const v = ms.filter(m => m.l.some(x => x.nom === nom && x.rg === 1)).length, tous = ms.every(m => m.l.some(x => x.nom === nom));
    if (v > 0 && ms.length > 1) L.push({ ico: "🏁", d: "Victoires", t: v + " mois " + (tous ? "sur " + ms.length : "gagné" + (v > 1 ? "s" : "")) });   // arrivé en cours d'année : sans le total
  });
  taSafe(() => {
    const p = D.personnes.find(x => x.nom === nom); if (!p) return;
    const fin = kr && kr <= y * 100 + 12 ? cleMoins(kr, 1) : y * 100 + 12;
    const s = stats(D, p, 0, (y - 1) * 100 + 12, fin, iRef(), null); if (!s || !s.n || !ok(s.twr)) return;
    L.push({ ico: "📈", d: "Performance", t: pct(s.twr), s: (s.n < 12 ? s.n + " mois" : "") + (s.i1 ? (s.n < 12 ? " · " : "") + D.marche.indices[iRef()] + " " + pct(s.i1.twr) : "") });
    if (s.i1 && s.i1.n >= 2) { const b = Math.round(s.i1.battus * s.i1.n); if (b > 0) L.push({ ico: "🎯", d: D.marche.indices[iRef()] + " battu", t: b + " mois sur " + s.i1.n }); }
    if (!g && Math.abs(s.twr) >= 0.005) g = pct(s.twr, 0);
  });
  return L.length ? { id: "ta-bourse", vis: "🏁", h: 200, g, t: "La Bourse", liste: L } : null;
}

/* ---------- 🎮 les jeux : classement des jeux de la saison, grands jeux, fouilles ; Noël 2026 (l'Avent) ---------- */
function taJeux(y, nom) {
  const L = []; let g = "", vis = "🎮";
  taSafe(() => {   // le classement 🎮 de la saison y (le serveur dit de quelle saison il parle)
    const R = typeof JXS !== "undefined" && JXS.r; if (!R || R.exemple || +R.saison !== y || !Array.isArray(R.classement)) return;
    const x = R.classement.find(z => z.nom === nom); if (!x || !x.pts) return;
    L.push({ ico: "🎮", d: "Classement des jeux", t: taOrd(x.rang) + " sur " + R.classement.filter(z => z.pts > 0).length + " · " + taPts(x.pts), s: R.fini ? "" : "provisoire" });
    if (x.victoires > 0) L.push({ ico: "🥇", d: "Jeux gagnés", t: String(x.victoires) });
    g = taOrd(x.rang);
  });
  taSafe(() => {   // 🌟 meilleur du mois au grand jeu
    const F = typeof MJ !== "undefined" && MJ && Array.isArray(MJ.finis) ? MJ.finis.filter(f => Math.floor(f.mois / 100) === y) : [];
    const n = F.filter(f => Array.isArray(f.gagnants) && f.gagnants.includes(nom)).length;
    if (n > 0) L.push({ ico: "🌟", d: "Meilleur du mois", t: n + " fois", s: "grand jeu" });
  });
  taSafe(() => {   // 🗝️ fouilles gagnées (1er à trouver)
    const T = typeof TRESORS !== "undefined" && TRESORS && Array.isArray(TRESORS.l) ? TRESORS.l : [];
    const n = T.filter(t => t.saison === y && t.final && t.vainqueur && t.vainqueur.nom === nom).length;
    if (n > 0) L.push({ ico: "🗝️", d: y === TA_PREMIERE ? "Trésor de Noël" : "Fouilles gagnées", t: y === TA_PREMIERE ? "1er à le trouver" : String(n) });
  });
  if (y === TA_PREMIERE) taSafe(() => {   // 🎄 l'Avent 2026 (le tour de chauffe des jeux)
    vis = "🎄";
    if (typeof aventRoiNoel === "function" && aventRoiNoel() === nom) { L.unshift({ ico: "🎅", d: "Jeux de Noël", t: "Roi de Noël" }); g = g || "1er"; }
    const e = typeof aventEtoiles === "function" ? aventEtoiles(nom) : 0; if (e > 0) L.push({ ico: "⭐", d: "1res places à Noël", t: String(e) });
    if (typeof aventDores === "function" && aventDores().includes(nom)) L.push({ ico: "🏅", d: "Calendrier de l'Avent", t: "24 cases sur 24" });
  });
  return L.length ? { id: "ta-jeux", vis, h: 150, g, t: "Les jeux", liste: L } : null;
}

/* ---------- 🏆 les trophées : titre de champion, succès, Gant, titres gardés, mondes ---------- */
function taTrophees(y, nom) {
  if (y < 2027) return null;   // le tour de chauffe n'a ni trophées ni badges
  const L = [], kr = typeof moisSousRideau === "function" ? moisSousRideau() : 0, cache = kr && kr <= y * 100 + 12, dansY = k => Math.floor(+k / 100) === y && (!kr || +k < kr);
  let n = 0;
  taSafe(() => { const c = championnat(y); if (!cache && c.complete && c.classement[0] === nom) { L.push({ ico: "🏆", d: "Saison " + y, t: "Champion" }); n++; } });
  taSafe(() => {
    const or = SUCCES.filter(x => { const d = detenteur(x.id); return d && d.noms.includes(nom) && dansY(d.k); }).length;
    const autres = SUCCES.filter(x => !possede(x.id, nom) && rangsSucces(x.id).autres.some(o => o.nom === nom && dansY(o.k))).length;
    if (or + autres > 0) { L.push({ ico: "🏅", d: "Succès", t: String(or + autres), s: or && or < or + autres ? "dont " + or + " en premier" : or ? "en premier" : "" }); n += or + autres; }
  });
  taSafe(() => {
    const G = etatGant(y)[nom]; if (!G) return; const p = G.p.filter(k => k && dansY(k)).length;
    if (p === 6) { L.push({ ico: "🧤", d: "Gant de l'infini", t: "6 pierres sur 6" }); n++; } else if (p > 0) L.push({ ico: "🧤", d: "Gant de l'infini", t: p + " pierre" + (p > 1 ? "s" : "") + " sur 6" });
  });
  taSafe(() => {   // ⚔️ titres tenus au 31 décembre (seulement si décembre est connu et vu)
    if (cache) return; const c = championnat(y); if (!c.complete) return;
    const T = etatTitres(y), l = TITRES.filter(t => detientTitre(T[t.id], nom));
    if (l.length) { L.push({ ico: "⚔️", d: "Titres gardés", t: l.map(t => t.ico).join(" "), s: l.map(t => t.nom.replace(/^(Le|La) /, "")).join(", ") }); n += l.length; }
  });
  taSafe(() => {   // 🗺️ les mondes des grands jeux (2027 : les 12 mondes)
    if (y !== 2027 || typeof etatTropheesMondes !== "function") return;
    const TM = etatTropheesMondes(), m = TROPHEES_MONDES.filter(t => TM[t.id] && TM[t.id][nom] && TM[t.id][nom].ok && dansY(y * 100 + t.mois)).length;
    if (m > 0) { L.push({ ico: "🗺️", d: "Mondes", t: m + " sur 12" }); n += m; }
  });
  return L.length ? { id: "ta-troph", vis: "🏆", h: 45, g: n ? "×" + n : "", t: "Les trophées", liste: L } : null;
}

/** les cartes « Ton année y » du joueur nom (0 à 3 cartes ; jamais un montant) */
function cartesTonAnnee(y, nom) {
  if (typeof D === "undefined" || !D || !Array.isArray(D.personnes) || !nom || !y) return [];
  const l = [taBourse(y, nom), taJeux(y, nom), taTrophees(y, nom)].filter(Boolean);
  l.forEach(c => { c.entete = "🎞️ Ton année " + y; c.ta = true; });
  return l;
}
/** l'année à raconter ce mois de janvier (du 1er au 31 ; l'ouverture automatique attend le 5 : tonAnneeAVoir), ou 0 */
function anneeTonAnnee() {
  const a = taAuj(), y = Math.floor(a / 10000) - 1;
  return a % 10000 >= 101 && a % 10000 <= 100 + TA_JOURS && y >= TA_PREMIERE ? y : 0;
}
/** { y, cartes } à montrer aujourd'hui (une fois par année et par joueur), sinon null */
function tonAnneeAVoir() {
  try {
    if (typeof f1Actif === "function" && !f1Actif()) return null;   // rien avant le 1/1/2027
    if (typeof apercuSaison === "function" && apercuSaison()) return null;
    const y = anneeTonAnnee(); if (!y || stock.get(taCle(y))) return null;
    if (taAuj() % 100 < TA_DEBUT) return null;   // jamais avant le 5 janvier
    if (!taDecembrePret(y) && taAuj() % 100 < TA_SANS_DEC) return null;   // on attend décembre (relevés complets et course regardée), au plus jusqu'au 25
    const c = cartesTonAnnee(y, moiVrai()); return c.length ? { y, cartes: c } : null;
  } catch (e) { return null; }
}
/** décembre de l'année y est-il connu ET regardé ? (tous les relevés, et la course de décembre vue : rien sous le rideau dans l'année y ; 2026 : la chauffe) */
function taDecembrePret(y) {
  try {
    const c = championnat(y); if (!c || !c.complete) return false;
    const kr = typeof moisSousRideau === "function" ? moisSousRideau() : 0;
    return !(kr && kr <= y * 100 + 12);
  } catch (e) { return false; }
}
function taNoterVu(y) { try { stock.set(taCle(y), "1"); } catch (e) { /* mémoire indisponible */ } }
/** la dernière carte ferme le paquet quand « Ton année » s'ouvre seule */
function taFin(cartes, libelle) {
  const c = cartes.slice(), d = c.length - 1;
  c[d] = Object.assign({}, c[d], { boutons: '<button class="btn acc" type="button" data-nv="ok">' + (libelle || "🎆 Bonne année !") + "</button>" });
  return c;
}
/** ouvre « Ton année y » seule (file du 1er, bouton des Bilans, aperçu admin) */
function ouvrirTonAnnee(y, o) {
  o = o || {};
  const cartes = o.cartes || cartesTonAnnee(y, moiVrai());
  if (!cartes.length) { if (o.toast !== false) toast("Pas encore de chiffres pour " + y + "."); return null; }
  const l = o.apercu ? cartes.map(x => Object.assign({}, x, { entete: (x.entete || "🎞️ Ton année " + y) + " · aperçu" })) : cartes;
  const f = ouvrirPaquetNv(taFin(l, o.revoir || o.apercu ? "Fermer" : ""), { titre: "🎞️ Ton année " + y + (o.apercu ? " · aperçu" : ""), classe: "ta-ov", apres: o.apercu || o.revoir ? () => { } : undefined });
  if (f && f.isConnected && !o.apercu && !o.revoir) taNoterVu(y);   // « vu » seulement une fois la fenêtre vraiment ouverte
  return f;
}
/** Mois › Bilans › Annuel : les années finies où le joueur a des relevés (test léger, sans construire les cartes : elles se calculent au toucher) */
function anneesTonAnnee() {
  const a = taAuj(), l = []; if (a < 20270101) return l;
  const p = taSafe(() => D.personnes.find(x => x.nom === moiVrai())); if (!p) return l;
  const ys = new Set(); taSafe(() => serie(p, 0).forEach(z => { if (typeof z.r === "number") ys.add(Math.floor(z.k / 100)); }));
  for (let y = Math.floor(a / 10000) - 1; y >= TA_PREMIERE; y--) if (ys.has(y)) l.push(y);
  return l;
}
/** 🛠️ aperçu admin : les vraies cartes de l'année (en décembre 2026 : 2026, en cours) ; sans chiffres, un exemple inventé (et c'est écrit) ; rien n'est noté */
function apercuTonAnnee() {
  if (typeof apercuAutorise === "function" && !apercuAutorise()) return null;
  const n = new Date(typeof maintenantReel === "function" ? maintenantReel() : Date.now()), y = Math.max(TA_PREMIERE, n.getMonth() === 11 ? n.getFullYear() : n.getFullYear() - 1);
  let c = cartesTonAnnee(y, moiVrai());
  if (!c.length) c = [
    { id: "ta-bourse", vis: "🏁", h: 200, g: "2e", t: "La Bourse", tete: "Exemple inventé", liste: [{ ico: "🏆", d: "Championnat", t: "2e sur 5 · 34 pts" }, { ico: "🏁", d: "Mois gagnés", t: "3 sur 12" }, { ico: "📈", d: "Performance", t: "+9,4 %", s: "S&P 500 +7,1 %" }] },
    { id: "ta-jeux", vis: "🎮", h: 150, g: "1er", t: "Les jeux", liste: [{ ico: "🎮", d: "Classement des jeux", t: "1er sur 5 · 58 pts" }, { ico: "🥇", d: "Jeux gagnés", t: "7" }] },
    { id: "ta-troph", vis: "🏆", h: 45, g: "×4", t: "Les trophées", liste: [{ ico: "🏅", d: "Succès", t: "3", s: "1 en premier" }, { ico: "🧤", d: "Gant de l'infini", t: "4 pierres sur 6" }] }].map(x => Object.assign(x, { entete: "🎞️ Ton année " + y, ta: true }));
  return ouvrirTonAnnee(y, { apercu: true, cartes: c });
}
