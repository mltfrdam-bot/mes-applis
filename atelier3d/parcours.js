/* Extrait de noyau.js (appli Journal d'activité) : lecture GPX et profil du parcours, pour l'Atelier 3D. */
(function (g) {
"use strict";
function fitDistance(a, b) { const R = 6371000, r = Math.PI / 180, dla = (b.la - a.la) * r, dlo = (b.lo - a.lo) * r, x = Math.sin(dla / 2) ** 2 + Math.cos(a.la * r) * Math.cos(b.la * r) * Math.sin(dlo / 2) ** 2; return 2 * R * Math.asin(Math.min(1, Math.sqrt(x))); }
function gpxLire(texte) { const t = String(texte || ""), pts = [], re = /<(trkpt|rtept)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g; let m;
  while ((m = re.exec(t))) { const la = /lat\s*=\s*["']([-\d.eE+]+)["']/.exec(m[2]), lo = /lon\s*=\s*["']([-\d.eE+]+)["']/.exec(m[2]), el = /<ele>\s*([-\d.eE+]+)\s*<\/ele>/.exec(m[3] || ""),
      ti = /<time>\s*([^<]+?)\s*<\/time>/.exec(m[3] || ""), hr = /<(?:\w+:)?hr>\s*(\d+)\s*<\/(?:\w+:)?hr>/.exec(m[3] || ""), t = ti ? Date.parse(ti[1]) / 1000 : NaN;
    if (la && lo) pts.push({ la: Number(la[1]), lo: Number(lo[1]), alt: el ? Number(el[1]) : null, t: isFinite(t) ? t : null, fc: hr ? Number(hr[1]) : null }); }
  if (pts.length < 10) throw new Error("Ce fichier ne contient pas de parcours GPX (moins de 10 points).");
  // 🚦 essai 47 : points nommés du GPX (<wpt><name>V8</name>) = consignes posées sur la route
  const rw = /<wpt\b([^>]*?)>([\s\S]*?)<\/wpt>/g; pts.wpt = [];
  while ((m = rw.exec(t))) { const la = /lat\s*=\s*["']([-\d.eE+]+)["']/.exec(m[1]), lo = /lon\s*=\s*["']([-\d.eE+]+)["']/.exec(m[1]), nm = /<name>\s*([^<]*?)\s*<\/name>/.exec(m[2]);
    if (la && lo && nm && nm[1]) pts.wpt.push({ la: Number(la[1]), lo: Number(lo[1]), nom: nm[1].replace(/[|;\n]/g, " ").slice(0, 30) }); }
  return pts; }
function parcoursProfil(pts, pas) { pas = pas || 10; const D = [], A = []; let d = 0, prec = null; const avecD = pts.some(p => p.d != null && p.la == null);
  const cumul = [];
  pts.forEach(p => { if (avecD) { if (p.d != null) d = Math.max(d, p.d); } else if (p.la != null && p.lo != null) { if (prec) d += fitDistance(prec, p); prec = p; cumul.push([p, d]); } else return;
    if (p.alt != null && isFinite(p.alt)) { if (D.length && d <= D[D.length - 1]) A[A.length - 1] = p.alt; else { D.push(d); A.push(p.alt); } } });
  if (D.length < 2) throw new Error("Ce fichier n'a pas d'altitude : impossible d'en tirer les pentes.");
  const total = D[D.length - 1] - D[0], alts = []; let j = 0;
  for (let x = D[0]; x <= D[D.length - 1] + 1e-6; x += pas) { while (j < D.length - 2 && D[j + 1] < x) j++; const k = D[j + 1] > D[j] ? (x - D[j]) / (D[j + 1] - D[j]) : 0; alts.push(Math.round((A[j] + (A[j + 1] - A[j]) * Math.max(0, Math.min(1, k))) * 10) / 10); }
  // 🚦 consignes : chaque point nommé est placé à la distance du point de trace le plus proche (à moins de 60 m)
  const cons = (pts.wpt || []).map(w => { let mi = Infinity, dd = 0; cumul.forEach(([p, x]) => { const e = fitDistance(p, w); if (e < mi) { mi = e; dd = x; } }); return mi < 60 ? [Math.round(Math.max(0, Math.min(total, dd - D[0]))), w.nom] : null; })
    .filter(Boolean).sort((a, b) => a[0] - b[0]);
  return { pas, alts, total: Math.round(total), fant: parcoursFantome(pts, D[0], total), cons }; }
function parcoursFantome(pts, d0, total) { const T = [], X = [], F = []; let d = 0, prec = null; const avecD = pts.some(p => p.d != null && p.la == null);
  pts.forEach(p => { if (avecD) { if (p.d != null) d = Math.max(d, p.d); } else if (p.la != null && p.lo != null) { if (prec) d += fitDistance(prec, p); prec = p; } else return;
    if (p.t != null && isFinite(p.t) && (!T.length || p.t > T[T.length - 1])) { T.push(p.t); X.push(Math.max(0, Math.min(total, d - d0))); F.push(p.fc || 0); } });
  if (T.length < 10 || T[T.length - 1] - T[0] < 60) return null;
  const pasF = 5, dist = [], fc = []; let j = 0;
  for (let t = T[0]; t <= T[T.length - 1] + 1e-6; t += pasF) { while (j < T.length - 2 && T[j + 1] < t) j++; const k = T[j + 1] > T[j] ? Math.max(0, Math.min(1, (t - T[j]) / (T[j + 1] - T[j]))) : 0;
    dist.push(Math.round(X[j] + (X[j + 1] - X[j]) * k)); fc.push(k < 0.5 ? F[j] : F[j + 1]); }
  return { pas: pasF, d: dist, fc: fc.some(x => x > 0) ? fc : null, duree: Math.round(T[T.length - 1] - T[0]) }; }
function parcoursLisser(alts, pas, lissage) { const n = Math.max(0, Math.round((lissage || 0) / pas / 2)); if (!n) return alts.slice();
  return alts.map((_, i) => { let s = 0, c = 0; for (let k = Math.max(0, i - n); k <= Math.min(alts.length - 1, i + n); k++) { s += alts[k]; c++; } return Math.round(s / c * 10) / 10; }); }
g.Noyau = { fitDistance, gpxLire, parcoursProfil, parcoursFantome, parcoursLisser };
})(window);
