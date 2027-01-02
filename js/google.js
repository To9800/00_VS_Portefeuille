/* ============================================================
   🔑 CONNEXION GOOGLE et « MES APPAREILS » (v25.00, 02/01/2027 ; serveur V222 versus/ConnexionGoogle.js)
   Écran de la clé : « Se connecter avec Google ». Réglages › 🔐 Connexion : relier son compte une fois, voir et couper ses appareils.
   Les codes marchent toujours. L'identifiant d'appli vient du serveur (« etat ») : rien ici. On ne demande que « openid » (pas d'e-mail).
   Le retour de Google arrive sur connexion.html. Ouvert à l'admin seul pour l'instant : le serveur refuse les autres (VS_G_OUVERT).
   Test : outils-tests/tgoogle.js
   ============================================================ */
let G_ID = null, G_ETAT = null, G_COUPE = null;
async function gIdentifiant() {
  if (G_ID) return G_ID;
  const u = apiUrl(); if (!u) return "";
  try { const j = await (await fetch(u + (u.includes("?") ? "&" : "?") + "action=etat", { cache: "no-store" })).json(); if (/^[\w-]+\.apps\.googleusercontent\.com$/.test(j.google || "")) G_ID = j.google; } catch (e) { /* hors connexion : pas de bouton */ }
  return G_ID || "";
}
function gHasard() { return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, ""); }
function gAppareil() {
  const u = navigator.userAgent, n = /Firefox|FxiOS/.test(u) ? "Firefox" : /Edg/.test(u) ? "Edge" : /SamsungBrowser/.test(u) ? "Samsung" : /Chrome|CriOS/.test(u) ? "Chrome" : /Safari/.test(u) ? "Safari" : "Navigateur";
  return n + " · " + (/Android/.test(u) ? "Android" : /iPhone|iPad/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1) ? "iPhone ou iPad" : "ordinateur");
}
/** part chez Google : il ne voit que l'empreinte du secret n, gardé ici 10 min au plus */
async function gAller(but, b) {
  const id = await gIdentifiant(); if (!id) { toast("Google est injoignable pour le moment. Ton code marche toujours."); return; }
  b.disabled = true; setTimeout(() => { b.disabled = false; }, 8000);
  const n = gHasard(), e = gHasard(), h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(n)))].map(x => x.toString(16).padStart(2, "0")).join("");
  try { localStorage.setItem("versus.gDemande", JSON.stringify({ n, e, but, t: Date.now(), api: apiUrl(), app: gAppareil() })); } catch (x) { toast("Ce navigateur refuse de garder la demande : utilise ton code."); return; }
  location.href = "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({ client_id: id, redirect_uri: new URL("connexion.html", location.href.split(/[?#]/)[0]).href, response_type: "id_token", scope: "openid", nonce: h, state: e, prompt: "select_account" });
}
/** l'écran de la clé : le bouton n'apparaît que si le serveur le permet (jamais à la création de la première clé) */
async function gEcranCle() {
  const z = $("#g-cle"); if (!z) return; z.hidden = true;
  if (!(window.crypto && crypto.subtle) || CREATION || !(await gIdentifiant()) || CREATION || $("#ecran-cle").hidden) return; z.hidden = false;
}
if ($("#g-entrer")) $("#g-entrer").addEventListener("click", e => gAller("connexion", e.currentTarget));
/* connecté dans l'autre fenêtre (Chrome ↔ appli installée) : celle-ci s'ouvre aussi */
window.addEventListener("storage", e => { if (e.key === CLES.cle && e.newValue && !$("#ecran-cle").hidden) { $("#ecran-cle").hidden = true; charger(true); } });
if (!$("#ecran-cle").hidden) gEcranCle();

/* ---------- Réglages › 🔐 Connexion ---------- */
function gJour(s) { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ""); return m ? Number(m[3]) + " " + ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."][m[2] - 1] + " " + m[1] : "?"; }
function gRendre(msg) {
  const z = document.getElementById("g-corps"); if (!z) return; const E = G_ETAT;
  if (!E) { z.innerHTML = '<p class="info" role="status">' + esc(msg || "Je regarde…") + "</p>"; return; }
  z.innerHTML = '<p class="info">' + (E.relie ? "✅ Compte Google relié le " + gJour(E.relie) + ". Sur un nouvel appareil : « Se connecter avec Google »." : "Relie ton compte une fois : tes prochains appareils s'ouvriront sans code. Le Versus ne reçoit pas ton adresse e-mail.") + " Ton code marche toujours.</p>" +
    '<div class="btn-row"><button class="btn ghost" type="button" data-g="relier">' + (E.relie ? "Changer de compte Google" : "Relier mon compte Google") + "</button>" + (E.relie ? '<button class="lien danger" type="button" data-g="delier">Retirer ce compte</button>' : "") + "</div>" +
    (E.relie || E.appareils.length ? '<h5 class="rg-st" style="margin-top:16px">📱 Mes appareils</h5>' + (E.appareils.length ? '<div class="codes">' + E.appareils.map(a => '<div class="code-l"><span class="n">' + esc(a.nom) + (a.ici ? " (celui-ci)" : "") + '</span><button class="lien danger" type="button" data-g="couper" data-id="' + esc(a.id) + '">' + (G_COUPE === a.id ? "Confirmer ?" : "Déconnecter") + '</button><span class="info" style="grid-column:1/-1">Ajouté le ' + gJour(a.le) + " · utilisé le " + gJour(a.vu) + "</span></div>").join("") + "</div>" : "") +
      '<p class="info">Seuls les appareils ouverts avec Google sont ici. Ceux ouverts avec ta clé n\'y sont pas. Déconnecter coupe le Versus, pas l\'onglet Moi.</p>' : "") +
    (msg ? '<p class="info" role="status">' + esc(msg) + "</p>" : "");
}
async function gDemander(corps, dit) { const r = await posterAdmin(Object.assign({ action: "google" }, corps)); if (r && r.ok) { G_ETAT = r; gRendre(dit); return r; } const m = (r && r.message) || "Réessaie dans un instant."; if (corps.op === "etat") G_ETAT = null; gRendre(m); return null; }
function majGoogle() {
  let b = document.getElementById("rg-google"); const cx = document.getElementById("regl-connexion"), ok = cx && roleAdminServeur() && gestionAdmin() && SOURCE === "api" && !simulation() && D.google === 1;
  if (!ok) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement("div"); b.className = "rg-sous"; b.id = "rg-google"; b.innerHTML = '<h5 class="rg-st">🔑 Compte Google</h5><div id="g-corps"></div>'; cx.insertBefore(b, document.getElementById("regl-moi"));
    b.addEventListener("click", e => { const t = e.target.closest("[data-g]"); if (!t) return; const g = t.dataset.g;
      if (g === "relier") return gAller("relier", t);
      if (g === "delier") { if (G_COUPE !== "compte") { G_COUPE = "compte"; t.textContent = "Confirmer le retrait ?"; return; } G_COUPE = null; t.disabled = true; gDemander({ op: "delier" }, "Compte retiré. Les appareils déjà connectés le restent."); return; }
      const id = t.dataset.id, ici = G_ETAT.appareils.some(a => a.id === id && a.ici); if (G_COUPE !== id) { G_COUPE = id; gRendre(); return; } G_COUPE = null; t.disabled = true;
      gDemander({ op: "couper", id }, "Appareil déconnecté.").then(r => { if (r && ici) { stock.del(CLES.cle); $("#reglages").hidden = true; ouvrirCle("Cet appareil est déconnecté."); } }); }); }
  if ($("#reglages").hidden) return; G_COUPE = null; gRendre(); gDemander({ op: "etat" });
}
