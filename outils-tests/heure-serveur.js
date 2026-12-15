/* Audit 15/12/2026 · l'appli suit l'heure du serveur (« genere » des données) quand le téléphone a plus d'un jour d'avance (js/1-base.js, controlerHorloge).
   Un faux serveur de test doit donc dater ses données à l'heure du test : genereDe(date) → "AAAA-MM-JJTHH:MM:SS", heure de Paris, comme le vrai serveur. */
"use strict";
function genereDe(d) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date(d)).map(x => [x.type, x.value]));
  return p.year + "-" + p.month + "-" + p.day + "T" + p.hour + ":" + p.minute + ":" + p.second;
}
module.exports = { genereDe };
