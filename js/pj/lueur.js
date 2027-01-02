/* Versus · 🔦 LA LUEUR DANS LE NOIR (petit jeu d'août 2027, du 16 à la fin du mois · univers « Le monde à l'envers ») · base commune : js/23-pj.js
   🎭 Un HABILLAGE du « Vif » (js/pj/vif.js, chargé avant ce fichier) : même moteur, mêmes gestes, même rythme ; seuls le décor, les mots et
   les dessins changent (pjHabiller). La nuit, de l'autre côté : une lueur file dans le noir ; ta lampe torche éclaire le cercle juste
   AU-DESSUS de ton doigt (le doigt ne cache jamais la lueur). Garde la lueur dans la lumière : la jauge monte ; pleine = lueur captée (+100).
   Les ombres (annoncés par une flèche ⚠ au bord) foncent sur la lueur : s'ils touchent ta lumière, ta jauge chute.
   Le serveur rejoue la partie avec le moteur du vif (app_scripts/versus/PJ_Vif.js, VS_PJ.lueur) ; classement à part (202708-1). */
"use strict";

/* ---------- 🎨 le décor : la forêt de l'autre côté, la nuit (spores qui flottent, éclairs rouges dans les nuages, la guirlande éteinte) ---------- */
function lueurFond(G) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), o = document.createElement("canvas"); o.width = G.W * dpr; o.height = G.H * dpr;
  const c = o.getContext("2d"); c.scale(dpr, dpr);
  const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#120A14"); g.addColorStop(.25, "#0C0B16"); g.addColorStop(.75, "#0A0C12"); g.addColorStop(1, "#151018");
  c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
  // les nuages rouges et leurs éclairs, tout en haut (loin de la lueur)
  const n = c.createRadialGradient(220, 20, 6, 220, 20, 130); n.addColorStop(0, "rgba(170,40,50,.42)"); n.addColorStop(1, "rgba(170,40,50,0)"); c.fillStyle = n; c.fillRect(60, 0, 260, 90);
  c.strokeStyle = "rgba(255,120,110,.55)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(238, 0); c.lineTo(228, 18); c.lineTo(240, 26); c.lineTo(226, 50); c.stroke();
  // la guirlande éteinte (ampoules de couleur, à peine allumées)
  c.strokeStyle = "rgba(60,70,60,.9)"; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 54); c.quadraticCurveTo(160, 82, 320, 54); c.stroke();
  const coul = ["#C8344A", "#E0B23C", "#2F8F5A", "#2F5FC4", "#C0428A"]; for (let i = 0; i < 10; i++) { const x = 14 + i * 33, y = 54 + 28 * (1 - Math.pow((x - 160) / 160, 2)) * .5; c.fillStyle = coul[i % 5]; c.globalAlpha = .45; c.beginPath(); c.ellipse(x, y + 5, 3, 4.5, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
  // les arbres morts aux branches crochues (silhouettes, sur les côtés : le milieu reste noir et dégagé)
  c.strokeStyle = "#1E1622"; c.lineCap = "round";
  [[18, 400, 150], [302, 400, 170], [56, 400, 260], [268, 400, 250]].forEach(([x, y, haut], i) => { c.lineWidth = i < 2 ? 9 : 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (i % 2 ? -6 : 6), haut); c.stroke();
    c.lineWidth = i < 2 ? 3 : 2; for (let k = 0; k < 4; k++) { const yy = haut + 20 + k * 30, s = (i % 2 ? -1 : 1) * (k % 2 ? 1 : -.6); c.beginPath(); c.moveTo(x + (i % 2 ? -4 : 4), yy); c.quadraticCurveTo(x + s * 18, yy - 10, x + s * 26, yy - 24); c.stroke(); } });
  c.lineCap = "butt";
  // les lianes au sol et les spores qui flottent
  c.fillStyle = "#1A1218"; c.beginPath(); c.moveTo(0, 330); c.quadraticCurveTo(90, 312, 170, 326); c.quadraticCurveTo(250, 338, 320, 318); c.lineTo(320, 400); c.lineTo(0, 400); c.fill();
  c.strokeStyle = "rgba(70,40,60,.8)"; c.lineWidth = 2; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(k * 60, 400); c.quadraticCurveTo(k * 60 + 20, 350, k * 60 + 44, 336); c.stroke(); }
  const r = pjAlea_("spores·envers"); c.fillStyle = "#C9B8D8"; for (let i = 0; i < 46; i++) { c.globalAlpha = .12 + r() * .3; c.beginPath(); c.arc(r() * 320, 60 + r() * 290, .7 + r() * 1.1, 0, 7); c.fill(); } c.globalAlpha = 1;
  return o;
}
/** la lueur : un cœur de lumière chaude et son halo, qui vacille ; a = opacité */
function lueurCible(c, x, y, h, a, rapide) {
  const b = reduit ? .5 : .5 + .5 * Math.sin(h * (rapide ? 31 : 19));
  c.globalAlpha = a * (.18 + .1 * b); c.fillStyle = "#FFE9A8"; c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill();
  c.globalAlpha = a * .45; c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill();
  c.globalAlpha = a; c.fillStyle = "#FFF6D6"; c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fill(); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(x - 1.6, y - 1.8, 2.4, 0, 7); c.fill();
  c.globalAlpha = 1;
}
/** une ombre (tête en fleur ouverte, pétales rouges, petites dents) : la même taille que les cognards du jeu d'origine */
function lueurMonstre(c, x, y, h) {
  const o = reduit ? .5 : .5 + .5 * Math.sin(h * 9);
  c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.arc(x + 3, y + 4, 12, 0, 7); c.fill();
  c.fillStyle = "#4A3438"; for (let k = 0; k < 5; k++) { const a = k * 1.2566 + o * .15, ca = Math.cos(a), sa = Math.sin(a); c.beginPath(); c.moveTo(x + ca * 4 - sa * 5, y + sa * 4 + ca * 5); c.lineTo(x + ca * 13, y + sa * 13); c.lineTo(x + ca * 4 + sa * 5, y + sa * 4 - ca * 5); c.closePath(); c.fill(); }   // les pétales
  c.fillStyle = "#B23A48"; c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fill();                                       // la gueule
  c.fillStyle = "#F2E6E0"; for (let k = 0; k < 7; k++) { const a = k * .8976; c.fillRect(x + Math.cos(a) * 5 - .6, y + Math.sin(a) * 5 - .6, 1.2, 1.2); }   // les dents
  c.fillStyle = "#3A0E16"; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill();
}
/** la lampe torche : le cercle éclairé (la zone qui compte), le faisceau depuis la lampe tenue au doigt */
function lueurLampe(c, G, e, R, colle, sonne) {
  const f = G.V.doigt;
  if (f) { c.fillStyle = "rgba(255,236,170,.08)"; c.beginPath(); c.moveTo(f.x - 4, f.y - 8); c.lineTo(e.x - R, e.y); c.lineTo(e.x + R, e.y); c.lineTo(f.x + 4, f.y - 8); c.closePath(); c.fill();   // le faisceau
    c.fillStyle = "#3A3D44"; c.fillRect(f.x - 4, f.y - 8, 8, 16); c.fillStyle = "#C9CED6"; c.fillRect(f.x - 5, f.y - 11, 10, 4); }   // la lampe
  c.fillStyle = colle ? "rgba(255,236,170,.34)" : "rgba(255,236,170,.14)"; c.beginPath(); c.arc(e.x, e.y, R, 0, 7); c.fill();
  c.strokeStyle = sonne ? "rgba(170,170,190,.9)" : colle ? "#FFD65A" : "rgba(255,240,200,.85)"; c.lineWidth = colle ? 3.5 : 2.5; c.setLineDash(colle ? [] : [6, 5]); c.beginPath(); c.arc(e.x, e.y, R, 0, 7); c.stroke(); c.setLineDash([]);
}
pjHabiller("lueur", "vif", {
  regles: ["🔦 Pose ton doigt sous la lueur : ta lampe éclaire le cercle juste au-dessus. Garde la lueur dedans, la jauge monte.",
    "🏆 Jauge pleine = lueur captée : +100. Dans la lumière : 20 points par seconde.",
    "⚠ Une ombre s'annonce au bord : lève le doigt ou écarte ta lampe, sinon ta jauge chute.",
    "💔 Jauge vide = la lueur s'échappe : une vie (3 vies). Elle accélère, tourne sec, puis s'éteint par instants."],
  skin: { fond: lueurFond, cible: lueurCible, cognard: lueurMonstre, filet: lueurLampe,
    txt: { trace: "rgba(255,236,170,.3)", lueur: "#FFE9A8", jaugeBas: "⚠ Jauge presque vide : la lueur va s'échapper", colle: "🔦 Dans la lumière : la jauge monte", jauge: "Jauge de lumière",
      get aide1() { return pjOrdi() ? ["Garde le clic appuyé SOUS la lueur :", "ta lampe éclaire le cercle juste au-dessus"] : ["Pose ton doigt SOUS la lueur :", "ta lampe éclaire le cercle juste au-dessus"]; },   // 💻 (10/12/2026) mots de la souris sur ordinateur
      get cognard() { return ["⚠ Une ombre s'annonce au bord :", pjOrdi() ? "relâche le clic ou écarte ta lampe de sa route" : "lève le doigt ou écarte ta lampe de sa route"]; },
      invis: ["🌑 La lueur s'éteint par instants :", "suis son reflet, elle revient vite"] } },
  evenement(G, ev) {
    const V = G.V;
    if (ev.k === "capture") { V.msg = { txt: "🔦 LUEUR CAPTÉE ! +100", col: "#FFE27A", h: G.horloge }; vifEclats(G, ev.x, ev.y, "#FFE9A8", 22); pjSon("touche"); pjSon("ralenti", .08); }
    else if (ev.k === "cognard") { V.msg = { txt: "✗ Une ombre ! ta jauge chute", col: "#FFB27A", h: G.horloge }; vifEclats(G, ev.x, ev.y, "#B23A48", 12); pjSon("boum"); pjVibrer(40); }
    else if (ev.k === "echappe") { V.flash = .35; V.msg = { txt: "🌑 La lueur s'échappe : une vie", col: "#FFB27A", h: G.horloge }; pjSon("rate"); pjVibrer([60, 40, 120]); }
  },
  bilan(G) { const E = G.E, s = Math.round(E.colles * M_VIF_PAS / 100) / 10; return "⏱️ " + String(s).replace(".", ",") + " s dans la lumière · 🔦 " + E.captures + " lueur" + (E.captures > 1 ? "s" : "") + " captée" + (E.captures > 1 ? "s" : "") + " · ✗ " + E.chocs + " ombre" + (E.chocs > 1 ? "s" : ""); }
});
