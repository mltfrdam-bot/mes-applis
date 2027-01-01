/* 🥣 Recette rapide (01/01/2027) : quantités, poids d'une cuillère ou d'une pièce, nom proposé. Sans écran : essayé par activite/tests/test-recette.js */
(function (g) {
  "use strict";
  var UNITES = { g: "g", ml: "ml", "pièce": "pièce", cc: "c. à café", cs: "c. à soupe" };
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").trim(); }
  /* « 1/2 », « 1 1/2 », « ½ », « 0,5 », « 2 » → nombre ; null si ce n'est pas une quantité */
  function nombre(t) {
    var s = String(t == null ? "" : t).trim().replace(/½/g, " 1/2").replace(/¼/g, " 1/4").replace(/¾/g, " 3/4").replace(",", ".").trim(), m = s.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/), n;
    if (m) n = +m[3] ? (+m[1] || 0) + m[2] / m[3] : NaN; else n = /^\d*\.?\d+$|^\d+\.$/.test(s) ? parseFloat(s) : NaN;
    return isFinite(n) && n > 0 ? Math.round(n * 1000) / 1000 : null;
  }
  function texte(q) { var e = Math.floor(q), r = Math.round((q - e) * 100) / 100, f = { 0.5: "1/2", 0.25: "1/4", 0.75: "3/4" }[r]; return f ? (e ? e + " " : "") + f : String(Math.round(q * 100) / 100).replace(".", ","); }
  /* poids moyens, réglables par aliment : [mot, c. à café, c. à soupe] en grammes */
  var CUIL = [[/gingembre|cannelle|curcuma|epice|poivre|cumin|paprika|muscade|vanille/, 2, 6], [/huile/, 4.5, 13.5], [/miel|sirop|confiture|melasse/, 7, 20], [/\bsel\b/, 6, 18], [/sucre/, 4, 12],
    [/whey|proteine|cacao|farine|poudre/, 3, 8], [/flocon|graine|chia|lin\b|sesame/, 4, 12]];
  var PIECE = [[/\bfraise/, 15], [/\bbanane/, 120], [/\bkiwi/, 80], [/\borange/, 150], [/\bpomme(?! de terre)/, 150], [/\bpoire/, 160], [/\bclementine|\bmandarine/, 70], [/\bcitron/, 100], [/\boeuf/, 55], [/\bdatte/, 8], [/\bpeche|\bnectarine/, 130], [/\babricot/, 45], [/\bprune/, 35], [/\bmangue/, 300], [/\bavocat/, 150], [/\bcarotte/, 100], [/\btomate/, 120], [/\bnoix\b/, 5], [/\bamande/, 1.2]];
  var TRANSFO = /jus|nectar|compote|confiture|sirop|boisson|lait|yaourt|glace|tarte|gateau|biscuit|chips|seche|sechee|coulis|huile|farine|poudre|puree|bonbon|sauce|soupe|noix de (coco|muscade|cajou|pecan)|graine|fleur d/;
  /* poids (g ou ml) d'une unité : réglage de l'aliment d'abord, sinon moyenne ; null si on ne sait pas */
  function poids(nom, u, regle, ml) {
    if (u === "g" || u === "ml") return 1;
    if (regle && regle[u] > 0) return regle[u];
    var n = norm(nom), i;
    if (u === "cc" || u === "cs") { var c = u === "cc" ? 1 : 2; if (!ml) for (i = 0; i < CUIL.length; i++) if (CUIL[i][0].test(n)) return CUIL[i][c]; return u === "cc" ? 5 : 15; }
    if (u === "pièce" && !TRANSFO.test(n)) for (i = 0; i < PIECE.length; i++) if (PIECE[i][0].test(n)) return PIECE[i][1];
    return null;
  }
  /* unité et quantité proposées quand on ajoute un aliment */
  function depart(f, der) {
    if (f.unite === "portion") return { u: "pièce", q: 1 };
    var n = norm(f.nom);
    if (f.unite !== "ml") { if (der == null && CUIL[0][0].test(n)) return { u: "cc", q: 1 }; if (poids(f.nom, "pièce", f.poidsU) && !/mangue|ananas/.test(n)) return { u: "pièce", q: 1 }; }
    return { u: f.unite === "ml" ? "ml" : "g", q: der > 0 ? der : f.defaut > 0 ? f.defaut : 100 };
  }
  function unites(f) { return f && f.unite === "portion" ? ["pièce"] : f && f.unite === "ml" ? ["ml", "cc", "cs"] : ["g", "pièce", "cc", "cs"]; }
  function court(nom) { var s = String(nom || "").split(/[,(]/)[0].trim(); return s.length > 24 ? s.slice(0, 24).replace(/\s+\S*$/, "") : s; }
  /* « Shaker lait d'avoine, banane, fraise, mangue… » */
  function nom(ings) {
    var l = (ings || []).map(function (i) { return court(i.nom); }).filter(Boolean); if (!l.length) return "";
    var liquide = (ings || []).some(function (i) { return i.u === "ml"; }), t = l.slice(0, 4).map(function (x) { return x.charAt(0).toLowerCase() + x.slice(1); }).join(", ") + (l.length > 4 ? "…" : "");
    return (liquide && l.length > 1 ? "Shaker " : "Mélange ") + t;
  }
  function ligne(i) { return court(i.nom) + " " + texte(i.q) + " " + (UNITES[i.u || "g"] || i.u) + (i.u === "pièce" && i.q >= 2 ? "s" : ""); }
  var R = { UNITES: UNITES, nombre: nombre, texte: texte, poids: poids, depart: depart, unites: unites, nom: nom, ligne: ligne, court: court };
  g.Recette = R; if (typeof module !== "undefined" && module.exports) module.exports = R;
})(typeof window !== "undefined" ? window : globalThis);
