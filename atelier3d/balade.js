/* ===== 🗺️ Balade libre : rouler où on veut sur la carte (OpenStreetMap + relief Copernicus) =====
   La carte (carte.json, faite par outils/faire_carte.py) donne les tronçons de route entre intersections, avec l'altitude tous les ~10 m.
   On construit au fur et à mesure un « chemin » (un point tous les 10 m) que le moteur route3d.js dessine comme un parcours :
   à chaque intersection, le chemin prend le choix du cycliste (par défaut : le plus droit), et il est prolongé d'avance sur 1 km.
   Changer de choix avant l'intersection coupe le chemin à l'intersection et le refait. */
(function (g) {
"use strict";
const B = {};
const PAS = 10, AVANCE = 1100, INTERDITES = { trunk: 1, trunk_link: 1 };
let C = null, ADJ = null, CH = null, JS = [];   // carte, voisins, chemin, intersections du chemin

B.charger = function (carte) { C = carte; ADJ = C.noeuds.map(() => []);
  C.aretes.forEach((e, i) => { e.i = i; ADJ[e.a].push(i); ADJ[e.b].push(i);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let k = 0; k < e.p.length; k += 2) { x0 = Math.min(x0, e.p[k]); x1 = Math.max(x1, e.p[k]); y0 = Math.min(y0, e.p[k + 1]); y1 = Math.max(y1, e.p[k + 1]); } e.bb = [x0, y0, x1, y1]; });
  // composantes connexes (sans la 4 voies) : on ne part que du grand réseau (une allée isolée faisait des allers-retours sans fin)
  const comp = new Int32Array(C.noeuds.length).fill(-1); let nc = 0, tailles = [];
  for (let s = 0; s < C.noeuds.length; s++) { if (comp[s] >= 0) continue; let pile = [s], t = 0; comp[s] = nc;
    while (pile.length) { const n = pile.pop(); t++; ADJ[n].forEach(i => { const e = C.aretes[i]; if (INTERDITES[e.t]) return; const o = autre(e, n); if (comp[o] < 0) { comp[o] = nc; pile.push(o); } }); }
    tailles.push(t); nc++; }
  const grand = tailles.indexOf(Math.max(...tailles)); B.reseau = (n) => comp[n] === grand;
  C.batiments.forEach(b => { let sx = 0, sy = 0; const n = b[0].length / 2; for (let k = 0; k < b[0].length; k += 2) { sx += b[0][k]; sy += b[0][k + 1]; } b.c = [sx / n, sy / n]; }); };
/* polyligne d'un tronçon dans le sens de marche (depuis le nœud « de ») : [[x, y, z], …] avec z tous les ~10 m interpolé */
function poly(e, de) { const n = e.p.length / 2, P = []; let L = 0; for (let k = 0; k < n; k++) { if (k) L += Math.hypot(e.p[2 * k] - e.p[2 * k - 2], e.p[2 * k + 1] - e.p[2 * k - 1]); P.push([e.p[2 * k], e.p[2 * k + 1], L]); }
  const zA = (s) => { const t = L > 0 ? s / L * (e.z.length - 1) : 0, i = Math.floor(t), j = Math.min(e.z.length - 1, i + 1); return e.z[i] + (e.z[j] - e.z[i]) * (t - i); };
  let R = P.map(([x, y, s]) => [x, y, zA(s)]); if (de !== e.a) R = R.reverse(); return R; }
const autre = (e, n) => e.a === n ? e.b : e.a;
/* cap (radians) au départ d'une polyligne, mesuré sur ~12 m */
function cap(P, fin) { const Q = fin ? P.slice().reverse() : P; let k = 1, l = 0; while (k < Q.length - 1 && l < 12) { l += Math.hypot(Q[k][0] - Q[k - 1][0], Q[k][1] - Q[k - 1][1]); if (l < 12) k++; } const a = Math.atan2(Q[k][1] - Q[0][1], Q[k][0] - Q[0][0]); return fin ? a + Math.PI : a; }
/* le tronçon i, pris vers le nœud « loin », mène-t-il dans un petit coin fermé (impasse, lotissement sans sortie) ?
   On explore depuis « loin » sans repasser par i : moins de 40 nœuds atteignables = coin fermé. */
const COIN = {};
function petitCoin(i, loin) { const k = i + ":" + loin; if (k in COIN) return COIN[k]; const vu = new Set([loin]), pile = [loin];
  while (pile.length && vu.size < 40) { const n = pile.pop(); for (const j of ADJ[n]) { if (j === i || INTERDITES[C.aretes[j].t]) continue; const o = autre(C.aretes[j], n); if (!vu.has(o)) { vu.add(o); pile.push(o); } } }
  return (COIN[k] = vu.size < 40); }
function options(noeud, viaArete, capArrivee) { const L = [];
  ADJ[noeud].forEach(i => { const e = C.aretes[i]; if (i === viaArete && e.a !== e.b) return; if (INTERDITES[e.t]) return; const P = poly(e, noeud); let t = cap(P) - capArrivee; while (t > Math.PI) t -= 2 * Math.PI; while (t < -Math.PI) t += 2 * Math.PI; L.push({ arete: i, angle: t, nom: e.n, type: e.t }); });
  if (!L.length) { const e = C.aretes[viaArete]; if (e) L.push({ arete: viaArete, angle: Math.PI, nom: e.n, type: e.t, demi: 1 }); }   // cul-de-sac : demi-tour
  // choix par défaut : le plus droit, mais en évitant les culs-de-sac et les rues déjà prises (sinon on tourne en rond entre deux impasses)
  const note = (o) => { const e = C.aretes[o.arete], impasse = petitCoin(o.arete, autre(e, noeud)); return Math.abs(o.angle) + (impasse ? 6 : 0) + ((CH && CH.vu && CH.vu[o.arete]) || 0) * 4; };
  return L.sort((p, q) => note(p) - note(q)); }
/* ajoute un tronçon au chemin, un point tous les 10 m, sans casser l'espacement */
function ajouter(i, de) { const e = C.aretes[i], P = poly(e, de); CH.vu[i] = (CH.vu[i] || 0) + 1; let s = CH.reste;   // reste : distance déjà faite depuis le dernier point du chemin
  for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let u = PAS - s;
    while (u <= l) { const f = l ? u / l : 0; CH.x.push(a[0] + (b[0] - a[0]) * f); CH.y.push(a[1] + (b[1] - a[1]) * f); CH.z.push(a[2] + (b[2] - a[2]) * f); CH.a.push(i); u += PAS; }
    s = l - (u - PAS); if (s < 0) s = 0; s = (s % PAS); }
  CH.reste = s; CH.noeud = autre(e, de); CH.via = i; CH.capFin = cap(P, true) ; }
function prolonger() { let garde = 0; while ((CH.x.length - 1) * PAS - CH.pos < AVANCE && garde++ < 60) {
    const opt = options(CH.noeud, CH.via, CH.capFin), J = { i: CH.x.length - 1, reste: CH.reste, noeud: CH.noeud, via: CH.via, capFin: CH.capFin, opt, choix: 0 };
    if (opt.length > 1 || opt[0].demi) JS.push(J); const o = opt[0]; ajouter(o.arete, CH.noeud); } }
/* départ : le nœud le plus proche du point (x, y), sur le tronçon qui part le plus vers (vx, vy) */
B.demarrer = function (x, y, vx, vy) { B.carrefours = null; let best = -1, bd = 1e18; C.noeuds.forEach((n, i) => { if (!B.reseau(i) || !ADJ[i].some(k => !INTERDITES[C.aretes[k].t])) return; const d = (n[0] - x) ** 2 + (n[1] - y) ** 2; if (d < bd) { bd = d; best = i; } });
  CH = { x: [C.noeuds[best][0]], y: [C.noeuds[best][1]], z: [C.noeuds[best][2]], a: [-1], reste: 0, pos: 0, noeud: best, via: -1, capFin: Math.atan2(vy || 1, vx || 0), vu: {} }; JS = [];
  const opt = options(best, -1, CH.capFin); ajouter(opt[0].arete, best); prolonger(); B.version = (B.version || 0) + 1; return B.profil(); };
B.profil = function () { return { nom: "Balade libre", pas: PAS, alts: CH.z.slice(), cons: null, trace: { xs: CH.x.slice(), ys: CH.y.slice(), seuil: 2.9 }, balade: 1 }; };   // seuil : seuls les vrais demi-tours (impasse) coupent la route dessinée
/* à chaque image : position (m) ; renvoie true si le chemin a changé (il faut redonner le profil au moteur) */
B.avancer = function (pos) { CH.pos = pos; if (CH.guide) return false; const n0 = CH.x.length; if ((CH.x.length - 1) * PAS - pos < AVANCE - 300) { prolonger(); }
  while (JS.length && JS[0].i * PAS < pos - 200) JS.shift(); return CH.x.length !== n0; };
/* ---------- 👻 course calée sur la carte : le chemin suit exactement la sortie, le fantôme court à sa vraie allure ---------- */
B.guider = function (course) { const P = course.pts, X = [], Y = [], Z = [], A = [];
  const zA = (i, sv) => { const e = C.aretes[i], t = e.L > 0 ? Math.max(0, Math.min(1, sv / e.L)) * (e.z.length - 1) : 0, k = Math.floor(t), j = Math.min(e.z.length - 1, k + 1); return e.z[k] + (e.z[j] - e.z[k]) * (t - k); };
  let reste = 0; X.push(P[0][0]); Y.push(P[0][1]); Z.push(zA(P[0][2], P[0][3])); A.push(P[0][2]);
  for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let u = PAS - reste;
    while (u <= l) { const f = l ? u / l : 0, i = f < 0.5 ? a[2] : b[2], sv = (a[2] === b[2] ? a[3] + (b[3] - a[3]) * f : (f < 0.5 ? a[3] : b[3])); X.push(a[0] + (b[0] - a[0]) * f); Y.push(a[1] + (b[1] - a[1]) * f); Z.push(zA(i, sv)); A.push(i); u += PAS; }
    reste = l - (u - PAS); }
  CH = { x: X, y: Y, z: Z, a: A, reste: 0, pos: 0, noeud: -1, via: -1, capFin: 0, vu: {}, guide: 1 }; JS = [];
  // carrefours traversés : là où le tronçon change, le nœud commun ; les autres rues de ce nœud seront dessinées
  B.carrefours = []; for (let i = 1; i < A.length; i++) { if (A[i] === A[i - 1]) continue; const e1 = C.aretes[A[i - 1]], e2 = C.aretes[A[i]]; if (!e1 || !e2) continue;
    const n = [e1.a, e1.b].find(v => v === e2.a || v === e2.b); if (n != null) B.carrefours.push({ i, noeud: n, pris: [A[i - 1], A[i]] }); }
  // virages du parcours : changement de cap de plus de 35° sur ±15 m
  B.virages = []; const cp = (i) => Math.atan2(Y[Math.min(Y.length - 1, i + 1)] - Y[Math.max(0, i - 1)], X[Math.min(X.length - 1, i + 1)] - X[Math.max(0, i - 1)]);
  for (let i = 2; i < X.length - 2; i++) { let t = cp(i + 1) - cp(i - 2); while (t > Math.PI) t -= 2 * Math.PI; while (t < -Math.PI) t += 2 * Math.PI;
    if (Math.abs(t) > 0.6 && (!B.virages.length || i * PAS - B.virages[B.virages.length - 1].d > 40)) B.virages.push({ d: i * PAS, angle: t }); }
  B.version = (B.version || 0) + 1; const pr = B.profil(); pr.nom = course.nom; pr.fant = course.fant; return pr; };
B.virage = (pos, max) => { if (!CH || !CH.guide) return null; const v = (B.virages || []).find(v => v.d > pos + 3); return v && v.d - pos <= (max || 150) ? { v, dans: v.d - pos } : null; };
/* prochaine intersection avec un vrai choix devant (à moins de « max » m) */
B.prochaine = function (pos, max) { const J = JS.find(j => j.i * PAS > pos + 8 && j.opt.length > 1); return J && J.i * PAS - pos <= (max || 200) ? { j: J, dans: J.i * PAS - pos } : null; };
B.choisir = function (J, k) { if (k === J.choix || k >= J.opt.length) return false; const ix = JS.indexOf(J); if (ix < 0) return false;
  CH.x.length = CH.y.length = CH.z.length = CH.a.length = J.i + 1; CH.reste = J.reste; CH.noeud = J.noeud; CH.via = J.via; CH.capFin = J.capFin; JS.length = ix + 1; J.choix = k;
  ajouter(J.opt[k].arete, J.noeud); prolonger(); B.version++; return true; };
B.sens = (o) => o.demi ? "↩ demi-tour" : o.angle > 2.4 || o.angle < -2.4 ? (o.angle > 0 ? "↰ épingle à gauche" : "↱ épingle à droite") : o.angle > 0.5 ? "◀ à gauche" : o.angle < -0.5 ? "▶ à droite" : o.angle > 0.2 ? "◤ légèrement à gauche" : o.angle < -0.2 ? "◥ légèrement à droite" : "▲ tout droit";
B.nomIci = (pos) => { const k = Math.max(0, Math.min(CH.a.length - 1, Math.round(pos / PAS))), e = C.aretes[CH.a[k]]; return e ? (e.n || ({ residential: "rue", service: "voie de service", track: "chemin", secondary: "route départementale", tertiary: "route", unclassified: "petite route", living_street: "rue", primary: "route nationale", trunk: "4 voies", cycleway: "piste cyclable" }[e.t] || (/_link$/.test(e.t) ? "bretelle" : "route"))) : ""; };

/* normales tournées vers le ciel (sinon un talus vu de l'autre côté paraît noir) */
function haut(geo) { const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); n.needsUpdate = true; }
/* ---------- décor pour le moteur (appelé à chaque reconstruction) ---------- */
function couleur(h, L) { return L[Math.floor(h * L.length) % L.length]; }
function hasard(n) { const x = Math.sin(n * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); }
B.extras = function (m, G, T, w) { if (!CH) return; const R3 = g.Route3D, lis = m.prof.alts, i0 = Math.max(0, Math.floor(w.de / PAS)), i1 = Math.min(CH.x.length - 1, Math.ceil(w.a / PAS));
  const zCh = (i) => lis[Math.max(0, Math.min(lis.length - 1, i))];
  const Gr = B.grille, zSol = (x, y) => { if (!Gr) return null; const fx = Math.max(0, Math.min(Gr.nx - 1.001, (x - Gr.x0) / Gr.c)), fy = Math.max(0, Math.min(Gr.ny - 1.001, (y - Gr.y0) / Gr.c)), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, Z = Gr.Z, n = Gr.nx;
      const z00 = Z[j * n + i], z10 = Z[j * n + i + 1], z01 = Z[(j + 1) * n + i], z11 = Z[(j + 1) * n + i + 1];   // même découpage en triangles que le sol dessiné
      return u + v <= 1 ? z00 + u * (z10 - z00) + v * (z01 - z00) : z11 + (1 - u) * (z01 - z11) + (1 - v) * (z10 - z11); };
  // repère rapide : chemin dans la fenêtre (un point sur 2)
  const pc = []; for (let i = i0; i <= i1; i += 2) pc.push([CH.x[i], CH.y[i], i]);
  let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; pc.forEach(([x, y]) => { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); });
  const proche = (x, y, lim) => { let bd = lim * lim, bi = -1; for (const [px, py, i] of pc) { const d = (px - x) ** 2 + (py - y) ** 2; if (d < bd) { bd = d; bi = i; } } return bi < 0 ? null : [bi, Math.sqrt(bd)]; };
  // 1) départs des autres routes aux intersections (40 m), à l'altitude du chemin
  const pos = [], idx = [], col = []; let gris = new T.Color("#5b5f66");
  const largeur = (e) => e.t === "trunk" ? (e.voies || 4) * 3.5 : e.t === "primary" || e.t === "secondary" ? 7 : e.t === "tertiary" ? 6 : e.t === "track" || e.t === "service" ? 3.5 : 5;
  const ruban = (P, larg) => { for (let k = 0; k < P.length; k++) { const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l * larg / 2, nz = dx / l * larg / 2, n = pos.length / 3;
      pos.push(P[k][0] + nx, P[k][1], P[k][2] + nz, P[k][0] - nx, P[k][1], P[k][2] - nz); col.push(gris.r, gris.g, gris.b, gris.r, gris.g, gris.b); if (k) idx.push(n - 2, n - 1, n, n - 1, n + 1, n); } };
  // départs des autres rues : [nœud, tronçon, index du chemin] — pas les épingles (elles repassent sous la route)
  const departs = [];
  JS.forEach(J => { if (J.i < i0 || J.i > i1) return; J.opt.forEach((o, k) => { if (k !== J.choix && !o.demi && Math.abs(o.angle) <= 2.3) departs.push([J.noeud, o.arete, J.i]); }); });
  (B.carrefours || []).forEach(K => { if (K.i < i0 || K.i > i1) return; ADJ[K.noeud].forEach(a => { if (!K.pris.includes(a)) departs.push([K.noeud, a, K.i]); }); });
  const surChemin = new Set(); for (let i = i0; i <= i1; i++) surChemin.add(CH.a[i]);
  departs.forEach(([noeud, arete, ji]) => { const z0 = zCh(ji), P = poly(C.aretes[arete], noeud), Q = []; let L = 0; const zd = P[0][2];
      for (let q = 0; q < P.length && L <= 30; q++) { if (q) L += Math.hypot(P[q][0] - P[q - 1][0], P[q][1] - P[q - 1][1]); const zs = zSol(P[q][0], P[q][1]), k = Math.min(1, L / 15), zz = zs == null ? z0 + (P[q][2] - zd) : z0 * (1 - k) + zs * k, v = R3.versMonde(m, P[q][0], P[q][1], zz); Q.push([v[0], v[1] + 0.005 - k * 0.6, v[2]]); }   // le départ de rue colle au sol au bout de 15 m
      if (Q.length > 1) ruban(Q, largeur(C.aretes[arete])); });
  // 1 bis) routes voisines à moins de 200 m (posées sur le sol), dont la 4 voies avec sa largeur et ses lignes ; rien à moins de 25 m du chemin
  const lignes = [];
  C.aretes.forEach(e => { if (surChemin.has(e.i) || e.bb[2] < bx0 - 200 || e.bb[0] > bx1 + 200 || e.bb[3] < by0 - 200 || e.bb[1] > by1 + 200) return;
    const n = e.p.length / 2, pts = []; for (let k = 0; k < n - 1; k++) { const x1 = e.p[2 * k], y1 = e.p[2 * k + 1], x2 = e.p[2 * k + 2], y2 = e.p[2 * k + 3], l = Math.hypot(x2 - x1, y2 - y1), q = Math.max(1, Math.ceil(l / 6));
      for (let r = 0; r < q; r++) pts.push([x1 + (x2 - x1) * r / q, y1 + (y2 - y1) * r / q]); } pts.push([e.p[2 * n - 2], e.p[2 * n - 1]]);
    let Q = []; const fin = () => { if (Q.length > 1) { ruban(Q, largeur(e)); if (e.t === "trunk") lignes.push(Q); } Q = []; };
    for (const [x, y] of pts) { const pr = proche(x, y, 200); if (!pr || pr[1] < 25) { fin(); continue; } const zs = zSol(x, y); if (zs == null) { fin(); continue; } const v = R3.versMonde(m, x, y, zs); Q.push([v[0], v[1] - 0.8 + 0.12, v[2]]); } fin(); });
  if (pos.length) { const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); haut(geo); G.add(new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))); }
  // lignes blanches de la 4 voies (bords et terre-plein)
  if (lignes.length) { pos.length = col.length = idx.length = 0; gris = new T.Color("#f2f2f2");
    lignes.forEach(Q => [-6.5, 0, 6.5].forEach(o => { const R = Q.map((p, k) => { const a = Q[Math.max(0, k - 1)], b = Q[Math.min(Q.length - 1, k + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1; return [p[0] - dz / l * o, p[1] + 0.03, p[2] + dx / l * o]; }); ruban(R, 0.2); }));
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); G.add(new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })));
    // ce qui se voit de loin : glissières des deux côtés et lampadaires sur le terre-plein (une route posée au sol ne se voit presque pas depuis la selle)
    const gp = [], gi = []; const mur = (Q, o) => { let prev = -1; Q.forEach((p, k) => { const a = Q[Math.max(0, k - 1)], b = Q[Math.min(Q.length - 1, k + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, x = p[0] - dz / l * o, z = p[2] + dx / l * o, n = gp.length / 3;
        gp.push(x, p[1] + 0.3, z, x, p[1] + 1.1, z); if (prev >= 0) gi.push(prev, prev + 1, n, prev + 1, n + 1, n); prev = n; }); };
    const lamp = []; lignes.forEach(Q => { mur(Q, -7.3); mur(Q, 7.3); mur(Q, 0); for (let k = 0; k < Q.length; k += 8) lamp.push(Q[k]); });
    const gg = new T.BufferGeometry(); gg.setAttribute("position", new T.Float32BufferAttribute(gp, 3)); gg.setIndex(gi); gg.computeVertexNormals(); G.add(new T.Mesh(gg, new T.MeshLambertMaterial({ color: "#c4c8cc", side: T.DoubleSide })));
    const m4 = new T.Matrix4(), fut = new T.InstancedMesh(new T.CylinderGeometry(0.12, 0.18, 9, 6), new T.MeshLambertMaterial({ color: "#9aa0a6" }), lamp.length), tete = new T.InstancedMesh(new T.BoxGeometry(2.4, 0.25, 0.5), new T.MeshLambertMaterial({ color: "#6d7378" }), lamp.length);
    lamp.forEach((p, k) => { m4.makeTranslation(p[0], p[1] + 4.5, p[2]); fut.setMatrixAt(k, m4); m4.makeTranslation(p[0], p[1] + 9, p[2]); tete.setMatrixAt(k, m4); }); G.add(fut, tete); }
  // 2) bâtiments à moins de 160 m du chemin (pas sur la route) : murs + toit plat, posés à l'altitude du chemin le plus proche
  const bp = [], bi = [], bc = [], murs = ["#f4f1ea", "#ffffff", "#efe6d2", "#e9eef2", "#f6e7c8", "#dfe7d9"].map(c => new T.Color(c)), toits = ["#b5533c", "#8d8f93", "#c96a4a", "#9aa3a8"].map(c => new T.Color(c));
  C.batiments.forEach((b, nb) => { const [cx, cy] = b.c; if (cx < bx0 - 160 || cx > bx1 + 160 || cy < by0 - 160 || cy > by1 + 160) return; const pr = proche(cx, cy, 160); if (!pr || pr[1] < 7) return;
    const z = zCh(pr[0]), h = (b[2] || (hasard(nb) < 0.7 ? 1 : 2)) * 3 + 0.4, c0 = R3.versMonde(m, cx, cy, z), F = b[0], n = F.length / 2, mur = couleur(hasard(nb + 7), murs), toit = couleur(hasard(nb + 3), toits);
    const pts = []; for (let k = 0; k < n; k++) pts.push([c0[0] + (F[2 * k] - cx), c0[2] - (F[2 * k + 1] - cy)]);
    const bas = c0[1] - 3, haut = c0[1] + h;
    for (let k = 0; k < n; k++) { const p = pts[k], q = pts[(k + 1) % n], s = bp.length / 3; bp.push(p[0], bas, p[1], q[0], bas, q[1], q[0], haut, q[1], p[0], haut, p[1]); bi.push(s, s + 1, s + 2, s, s + 2, s + 3); for (let r = 0; r < 4; r++) bc.push(mur.r, mur.g, mur.b); }
    const tri = T.ShapeUtils.triangulateShape(pts.map(p => new T.Vector2(p[0], p[1])), []), s = bp.length / 3; pts.forEach(p => { bp.push(p[0], haut, p[1]); bc.push(toit.r, toit.g, toit.b); }); tri.forEach(t => bi.push(s + t[0], s + t[1], s + t[2])); });
  if (bp.length) { const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(bp, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(bc, 3)); geo.setIndex(bi); geo.computeVertexNormals(); G.add(new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))); }
  // 3) stops, cédez, feux, passages piétons, ralentisseurs à moins de 9 m du chemin
  (C.points || []).forEach(([k, x, y]) => { if (x < bx0 - 10 || x > bx1 + 10 || y < by0 - 10 || y > by1 + 10) return; const pr = proche(x, y, 12); if (!pr) return; const i = pr[0], d = i * PAS, t = R3.direction(m, d), z = zCh(i);
    if (k === "dos" || k === "pieton") { for (let r = 0; r < (k === "dos" ? 1 : 6); r++) { const o = k === "dos" ? 0 : -1.75 + r * 0.7, c = R3.monde(m, d, o), b = new T.Mesh(new T.BoxGeometry(k === "dos" ? 4.3 : 0.4, k === "dos" ? 0.12 : 0.02, k === "dos" ? 1.6 : 3), new T.MeshLambertMaterial({ color: k === "dos" ? "#e8c547" : "#ffffff" })); b.position.set(c[0], R3.versMonde(m, 0, 0, z)[1] + (k === "dos" ? 0.06 : 0.015), c[1]); b.rotation.y = Math.atan2(t[0], t[1]); G.add(b); } return; }
    const c = R3.monde(m, d, 3.1), y0 = R3.versMonde(m, 0, 0, z)[1], mat = new T.MeshLambertMaterial({ color: "#8a8a8a" }), mt = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.4, 8), mat); mt.position.set(c[0], y0 + 1.2, c[1]); G.add(mt);
    let p; if (k === "stop") p = new T.Mesh(new T.CircleGeometry(0.5, 8), new T.MeshBasicMaterial({ map: texte(T, "STOP", "#c4161c", "#fff"), side: T.DoubleSide }));
    else if (k === "cedez") p = new T.Mesh(new T.CircleGeometry(0.55, 3), new T.MeshBasicMaterial({ color: "#d0021b", side: T.DoubleSide }));
    else p = new T.Mesh(new T.BoxGeometry(0.3, 0.8, 0.25), new T.MeshLambertMaterial({ color: "#222" }));
    p.position.set(c[0], y0 + 2.5, c[1]); p.rotation.y = Math.atan2(-t[0], -t[1]); if (k === "cedez") p.rotation.z = Math.PI / 2 * 3 / 3 + Math.PI; G.add(p);
    if (k === "stop") { const l = new T.Mesh(new T.BoxGeometry(2.1, 0.02, 0.4), new T.MeshLambertMaterial({ color: "#fff" })), cl = R3.monde(m, d, 1.1); l.position.set(cl[0], y0 + 0.02, cl[1]); l.rotation.y = Math.atan2(t[0], t[1]); G.add(l); } });
  // 5) talus : raccord entre le bord de la route et le sol (plus bas ou plus haut), des deux côtés
  if (Gr) {
    const tp = [], ti = [], tc = [], terre = new T.Color("#93a35f"), herbe = new T.Color("#80af59");
    [-1, 1].forEach(cote => { let prev = -1;
      for (let d = Math.max(0, w.de); d <= w.a; d += 4) { const P = R3.plan(m, d), t = R3.direction(m, d), nxp = -t[1] * cote, nyp = -t[0] * cote;   // normale vers l'extérieur, dans le plan (x est, y nord)
        const a = R3.monde(m, d, 2.6 * cote), yr = w.y(d) - 0.03, ext = 9, Q = [P[0] + nxp * ext, P[1] + nyp * ext], b = R3.monde(m, d, ext * cote), ys = R3.versMonde(m, 0, 0, zSol(Q[0], Q[1]))[1] - 0.8, n = tp.length / 3;
        tp.push(a[0], yr, a[1], b[0], ys, b[1]); tc.push(terre.r, terre.g, terre.b, herbe.r, herbe.g, herbe.b); if (prev >= 0) ti.push(prev, prev + 1, n, prev + 1, n + 1, n); prev = n; } });
    if (tp.length) { const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(tp, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(tc, 3)); geo.setIndex(ti); geo.computeVertexNormals(); haut(geo); G.add(new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))); } }
  // 4) ponts : garde-corps des deux côtés
  for (let i = i0; i < i1; i++) { const e = C.aretes[CH.a[i]]; if (!e || !e.pont) continue; [-2.5, 2.5].forEach(o => { const a = R3.monde(m, i * PAS, o), b = R3.monde(m, (i + 1) * PAS, o), ya = R3.versMonde(m, 0, 0, zCh(i))[1], yb = R3.versMonde(m, 0, 0, zCh(i + 1))[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const r = new T.Mesh(new T.BoxGeometry(0.12, 1, l), new T.MeshLambertMaterial({ color: "#c9ccd1" })); r.position.set((a[0] + b[0]) / 2, (ya + yb) / 2 + 0.5, (a[1] + b[1]) / 2); r.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); G.add(r); }); }
};
const TX = {};
function texte(T, t, fond, enc) { if (TX[t]) return TX[t]; const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.fillStyle = fond; x.fillRect(0, 0, 128, 128); x.fillStyle = enc; x.font = "bold 40px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, 64, 66); return (TX[t] = new T.CanvasTexture(c)); }

/* ---------- sol : une grille autour du chemin, à l'altitude du point de chemin le plus proche (lissée) ---------- */
B.sol = function (m, G, T, w) { if (!CH) return; const R3 = g.Route3D, lis = m.prof.alts, i0 = Math.max(0, Math.floor(w.de / PAS)), i1 = Math.min(CH.x.length - 1, Math.ceil(w.a / PAS));
  const pc = []; for (let i = i0; i <= i1; i += 2) pc.push([CH.x[i], CH.y[i], lis[Math.min(lis.length - 1, i)]]);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pc.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
  const M = 260, c = 14, nx = Math.ceil((x1 - x0 + 2 * M) / c) + 1, ny = Math.ceil((y1 - y0 + 2 * M) / c) + 1, Z = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0 - M + i * c, y = y0 - M + j * c; let bd = 1e18, z = 0; let zmin = 1e9, sw = 0, sz = 0; for (const p of pc) { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < 1600 && p[2] < zmin) zmin = p[2]; if (d < 40000) { const w = 1 / (d + 400); sw += w; sz += w * p[2]; } if (d < bd) { bd = d; z = p[2]; } }
    z = sw ? sz / sw : z; Z[j * nx + i] = Math.min(z, zmin); }   // moyenne douce des routes autour (pas de marche quand la route la plus proche change), jamais plus haut que la route la plus basse à < 40 m   // près des routes : jamais plus haut que la route la plus basse à moins de 40 m
  for (let pass = 0; pass < 2; pass++) { const Y = Z.slice(); for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { let s = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) s += Y[(j + b) * nx + i + a]; Z[j * nx + i] = Math.min(Y[j * nx + i], s / 9); } }
  B.grille = { x0: x0 - M, y0: y0 - M, c, nx, ny, Z };
  const pos = [], col = [], idx = [], vert = new T.Color("#86b55c"), fonce = new T.Color("#73a04e");
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = R3.versMonde(m, x0 - M + i * c, y0 - M + j * c, Z[j * nx + i]); pos.push(v[0], v[1] - 0.8, v[2]); const k = hasard(i * 7 + j * 13) < 0.5 ? vert : fonce; col.push(k.r, k.g, k.b); }
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const p = j * nx + i; idx.push(p, p + 1, p + nx, p + 1, p + nx + 1, p + nx); }
  const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  G.add(new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))); };

/* ---------- petite carte : routes autour, chemin devant, toi ---------- */
B.carte = function (cx, W, H, pos, fpos) { if (!CH) return; const k = Math.max(0, Math.min(CH.x.length - 1, Math.round(pos / PAS))), x0 = CH.x[k], y0 = CH.y[k], ech = Math.min(W, H) / 700;
  const X = (x) => W / 2 + (x - x0) * ech, Y = (y) => H / 2 - (y - y0) * ech;
  cx.clearRect(0, 0, W, H); cx.fillStyle = "rgba(255,255,255,.88)"; cx.fillRect(0, 0, W, H); cx.lineCap = "round";
  C.aretes.forEach(e => { if (e.bb[2] < x0 - 400 || e.bb[0] > x0 + 400 || e.bb[3] < y0 - 400 || e.bb[1] > y0 + 400) return; cx.strokeStyle = INTERDITES[e.t] ? "#e0a96d" : "#b9bec5"; cx.lineWidth = e.t === "secondary" || e.t === "trunk" ? 4 : 2; cx.beginPath();
    for (let q = 0; q < e.p.length; q += 2) q ? cx.lineTo(X(e.p[q]), Y(e.p[q + 1])) : cx.moveTo(X(e.p[q]), Y(e.p[q + 1])); cx.stroke(); });
  cx.strokeStyle = "#2e6fd8"; cx.lineWidth = 3; cx.beginPath(); for (let i = k; i < Math.min(CH.x.length, k + 60); i++) i === k ? cx.moveTo(X(CH.x[i]), Y(CH.y[i])) : cx.lineTo(X(CH.x[i]), Y(CH.y[i])); cx.stroke();
  if (fpos != null) { const f = Math.max(0, Math.min(CH.x.length - 1, Math.round(fpos / PAS))); cx.fillStyle = "#2e6fd8"; cx.beginPath(); cx.arc(X(CH.x[f]), Y(CH.y[f]), 5, 0, 7); cx.fill(); cx.strokeStyle = "#fff"; cx.lineWidth = 2; cx.stroke(); }
  cx.fillStyle = "#c0392b"; cx.beginPath(); cx.arc(W / 2, H / 2, 6, 0, 7); cx.fill(); cx.strokeStyle = "#fff"; cx.lineWidth = 2; cx.stroke(); };
B._dbg = () => ({ a: [...new Set(CH.a)].slice(0, 8).map(i => { const e = C.aretes[i]; return e ? [i, e.t, e.a, e.b, Math.round(e.L), ADJ[e.a].length, ADJ[e.b].length, e.n] : i; }), js: JS.slice(0, 4).map(j => [j.i, j.noeud, j.opt.map(o => [o.arete, Math.round(o.angle * 57), o.demi || 0])]) });
g.Balade = B;
})(window);
