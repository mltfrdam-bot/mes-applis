/* 📷 Essai 96 : lecture d'un tableau nutritionnel photographié.
   Le téléphone (ML Kit, sans internet) donne les lignes de texte avec leur position ;
   ici on retrouve les valeurs « pour 100 g » ou « pour 100 ml ».
   Fichier à part pour être testé sur l'ordinateur (activite/tests/test-etiquette.js). */
(function (root) {
  "use strict";
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[’']/g, " ").replace(/\s+/g, " ").trim();
  }
  // « O,5 » ou « 0.5 » lus par la photo → 0,5 ; « traces » → 0
  function nombres(s) {
    var t = norm(s).replace(/\btraces?\b/g, " 0 ").replace(/(^|[\s<(:])[oO](?=[.,]\d)/g, "$10");
    var out = [], re = /(<\s*)?(\d+(?:[.,]\d+)?)\s*(kcal|kj|mg|µg|ug|g|ml|%)?/g, m;
    while ((m = re.exec(t))) out.push({ v: parseFloat(m[2].replace(",", ".")), u: m[3] || "", i: m.index, fin: re.lastIndex });
    return out;
  }
  var CLES = [
    { k: "lipides_g", re: /(matieres? grasses|lipides|graisses|fat\b)/, pas: /satur|insatur|mono|poly/ },
    { k: "satures_g", re: /satur/ },
    { k: "glucides_g", re: /(glucides|carbohydrate|hydrates de carbone)/, pas: /dont|sucres/ },
    { k: "sucres_g", re: /sucres|sugars/, pas: /ajoute|polyols|sans sucres/ },
    { k: "fibres_g", re: /fibres/ },
    { k: "proteines_g", re: /proteines|protein/ },
    { k: "sel_g", re: /\bsel\b|\bsalt\b/ }
  ];
  /** lignes : [{ t, x, y, w, h }] (ou de simples textes). Rend { base, kcal, lipides_g, …, trouves, manque }. */
  function lire(lignes) {
    var L = (lignes || []).map(function (l, i) {
      if (typeof l === "string") return { t: l, x: 0, y: i * 10, w: 100, h: 10, n: norm(l) };
      return { t: l.t || "", x: +l.x || 0, y: +l.y || 0, w: +l.w || 0, h: +l.h || 10, n: norm(l.t) };
    });
    var tout = L.map(function (l) { return l.n; }).join(" \n ");
    var r = { base: null, trouves: [], manque: [] };
    // 100 ml ou 100 g : la première mention gagne
    var mb = tout.match(/100\s*(ml|g)\b/);
    if (mb) r.base = mb[1];
    else if (/\b(boisson|lait|jus|ml|litre|cl)\b/.test(tout)) r.base = "ml";
    // Énergie : le premier « … kcal » (colonne pour 100) ; sinon kJ / 4,184
    // la colonne « pour 100 » est la plus à gauche : on prend la ligne la plus haute, puis la plus à gauche
    var cK = [], cJ = [];
    L.forEach(function (l) {
      nombres(l.t).forEach(function (o) {
        if (o.u === "kcal") cK.push({ v: o.v, l: l, i: o.i });
        if (o.u === "kj") cJ.push({ v: o.v, l: l, i: o.i });
      });
      if (/\bkcal\b/.test(l.n) && !nombres(l.t).some(function (o) { return o.u === "kcal"; })) {
        var ns = nombres(l.t).filter(function (o) { return o.u === ""; }); if (ns.length) cK.push({ v: ns[0].v, l: l, i: ns[0].i });
      }
    });
    function premier(c) {
      if (!c.length) return null;
      var hy = Math.min.apply(null, c.map(function (o) { return o.l.y; })), tol = Math.max(6, c[0].l.h * 0.6);
      return c.filter(function (o) { return o.l.y - hy <= tol; }).sort(function (a, b) { return (a.l.x - b.l.x) || (a.i - b.i); })[0].v;
    }
    var kc = premier(cK), kj = premier(cJ);
    if (kc === null && kj !== null) kc = Math.round(kj / 4.184 * 10) / 10;
    if (kc !== null) { r.kcal = kc; r.trouves.push("kcal"); } else r.manque.push("kcal");
    // Autres valeurs : le nombre après le mot sur la même ligne, sinon la ligne à droite à la même hauteur
    CLES.forEach(function (c) {
      var lab = null;
      for (var i = 0; i < L.length; i++) { var n = L[i].n; if (c.re.test(n) && !(c.pas && c.pas.test(n))) { lab = L[i]; break; } }
      if (!lab) { if (c.k !== "satures_g") r.manque.push(c.k); return; }
      var v = null, m = lab.n.match(c.re), apres = m ? lab.t.slice(Math.min(lab.t.length, m.index + m[0].length)) : lab.t;
      var ns = nombres(apres).filter(function (o) { return o.u !== "kj" && o.u !== "kcal" && o.u !== "%"; });
      if (ns.length) v = ns[0];
      else {
        var cy = lab.y + lab.h / 2, tol = Math.max(6, lab.h * 0.6);
        var voisins = L.filter(function (o) { return o !== lab && o.x > lab.x + lab.w * 0.5 && Math.abs(o.y + o.h / 2 - cy) <= tol; })
          .sort(function (a, b) { return a.x - b.x; });
        for (var j = 0; j < voisins.length && !v; j++) { var nn = nombres(voisins[j].t).filter(function (o) { return o.u !== "kj" && o.u !== "kcal" && o.u !== "%"; }); if (nn.length) v = nn[0]; }
      }
      if (!v) { if (c.k !== "satures_g") r.manque.push(c.k); return; }
      var val = v.u === "mg" ? v.v / 1000 : v.v;
      if (val > 100) { r.manque.push(c.k); return; } // pas possible pour 100 g
      r[c.k] = Math.round(val * 100) / 100; r.trouves.push(c.k);
    });
    // Contrôle : 4 kcal/g de glucides et protéines, 9 de lipides (± 25 %, fibres 2)
    if (r.kcal != null && r.glucides_g != null && r.proteines_g != null && r.lipides_g != null) {
      var calc = 4 * r.glucides_g + 4 * r.proteines_g + 9 * r.lipides_g + 2 * (r.fibres_g || 0);
      r.coherent = calc === 0 ? r.kcal < 5 : Math.abs(calc - r.kcal) <= Math.max(8, r.kcal * 0.25);
    }
    return r;
  }
  var api = { lire: lire, norm: norm, nombres: nombres };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Etiquette = api;
})(typeof window !== "undefined" ? window : this);
