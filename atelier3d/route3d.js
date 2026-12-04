/* ===== 🛣️ Moteur de route 3D commun (Atelier 3D + appli Journal d'activité) =====
   Une seule source pour le dessin : route, relief, décor, panneaux, caméra, sensation de vitesse.
   Ne gère ni les mesures ni l'affichage des chiffres : on lui donne une position (m) et il dessine.
   Sensation de vitesse « sens » : la route est étirée dans sa longueur ET en hauteur (les pentes gardent leur allure),
   la largeur et la taille des objets ne changent pas → le décor défile « sens » fois plus vite ; distances et pentes vraies inchangées.
   Relief « relief » : hauteurs grossies à l'écran seulement (×2 par défaut, sinon les côtes se voient mal) ; la pente affichée et envoyée reste la vraie. */
(function (g) {
"use strict";
const R3 = {};
R3.REGL = { sens: 1, relief: 2, tete: 30, camH: 1.55, champ: 65, arbres: 50, brouillard: 750, piquets: 20 };
R3.LIMITES = { sens: [0.5, 3, 0.1], relief: [1, 4, 0.5], tete: [0, 100, 10], camH: [0.6, 3, 0.1], champ: [40, 100, 5], arbres: [0, 100, 10], brouillard: [300, 1500, 100], piquets: [5, 50, 5] };
function hasard(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
R3.couleurPente = (p) => p <= -2 ? "#2e86c1" : p < 2 ? "#3a9d4a" : p < 5 ? "#d4ac0d" : p < 8 ? "#e67e22" : "#c0392b";

R3.creer = function (canvas, T) {
  const rendu = new T.WebGLRenderer({ canvas, antialias: true }); rendu.setPixelRatio(Math.min(g.devicePixelRatio || 1, 1.5));
  const scene = new T.Scene(), ciel = new T.Color("#a9d4f5"); scene.background = ciel; scene.fog = new T.Fog(ciel, 80, 750);
  scene.add(new T.HemisphereLight("#ffffff", "#5d7a45", 1.0)); const so = new T.DirectionalLight("#fff6e0", 1.2); so.position.set(-40, 80, 30); scene.add(so);
  const cam = new T.PerspectiveCamera(65, 1, 0.1, 3000);
  const fant = new T.Mesh(new T.SphereGeometry(0.6, 20, 14), new T.MeshLambertMaterial({ color: "#2e6fd8", emissive: "#1a3f80", transparent: true, opacity: 0.85 })); fant.visible = false; scene.add(fant);
  const m = { T, rendu, scene, cam, fant, groupe: null, base: -1e9, ref: 0, panneaux: {}, prof: null, regl: Object.assign({}, R3.REGL), dernierRecons: 0 };
  R3.regler(m, {}); return m;
};
R3.regler = function (m, r) { const avant = JSON.stringify(m.regl); Object.assign(m.regl, r || {});
  for (const k in R3.LIMITES) { const [a, b] = R3.LIMITES[k]; m.regl[k] = Math.max(a, Math.min(b, Number(m.regl[k]) || R3.REGL[k])); }
  m.cam.fov = m.regl.champ; m.cam.updateProjectionMatrix(); const vis = m.regl.brouillard * m.regl.sens;   // visibilité en mètres réels : la sensation étire aussi les distances sur les côtés
  m.scene.fog.far = vis; m.scene.fog.near = Math.min(80, vis / 4); m.cam.far = vis + 200; m.cam.updateProjectionMatrix();
  if (JSON.stringify(m.regl) !== avant) m.base = -1e9; };
R3.taille = function (m, w, h) { m.rendu.setSize(w, h, false); m.cam.aspect = w / Math.max(1, h); m.cam.updateProjectionMatrix(); };
/* profil : altitudes (m) tous les « pas » m, consignes [[distance, texte]] (facultatif) ; null = route plate.
   trace (facultatif) : { xs, ys } en m (est, nord), même pas que les altitudes → les vrais virages ; sans trace : route droite.
   Demi-tours (> 120° sur 30 m) : la route est dessinée jusqu'au demi-tour, avec une aire pour tourner (aller-retour sur la même route). */
R3.profil = function (m, alts, pas, cons, trace) { m.prof = alts && alts.length > 1 ? { alts, pas: pas || 10, cons: cons || null, xs: trace && trace.xs, ys: trace && trace.ys, demiTours: [] } : null; m.base = -1e9;
  const P = m.prof; if (P && P.xs) { const n = Math.min(P.xs.length, P.alts.length), k = Math.max(1, Math.round(15 / P.pas));
    for (let i = k; i < n - k; i++) { const a1 = Math.atan2(P.ys[i] - P.ys[i - k], P.xs[i] - P.xs[i - k]), a2 = Math.atan2(P.ys[i + k] - P.ys[i], P.xs[i + k] - P.xs[i]); let d = Math.abs(a2 - a1); if (d > Math.PI) d = 2 * Math.PI - d;
      if (d > (trace.seuil || 2.1) && (!P.demiTours.length || i * P.pas - P.demiTours[P.demiTours.length - 1] > 100)) P.demiTours.push(i * P.pas); } } };
/* point du tracé (m, est / nord) à la distance d ; route droite vers le nord sans trace */
function plan(m, d) { const P = m.prof; if (!P || !P.xs) return [0, d]; const n = Math.min(P.xs.length, P.alts.length), x = Math.max(0, Math.min(n - 1, d / P.pas)), i = Math.floor(x), t = x - i,
    a = Math.max(0, i - 1), b = i, c = Math.min(n - 1, i + 1), e = Math.min(n - 1, i + 2), cr = (p0, p1, p2, p3) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  return [cr(P.xs[a], P.xs[b], P.xs[c], P.xs[e]), cr(P.ys[a], P.ys[b], P.ys[c], P.ys[e])]; }   // courbe douce (Catmull-Rom) entre les points du tracé
/* altitude au point d : courbe douce (Catmull-Rom) entre les points tous les « pas » m → pas de cassure aux changements de pente */
R3.alt = function (m, d) { const P = m.prof; if (!P) return 0; const a = P.alts, n = a.length, x = Math.max(0, Math.min(n - 1, d / P.pas)), i = Math.floor(x), t = x - i,
    p0 = a[Math.max(0, i - 1)], p1 = a[i], p2 = a[Math.min(n - 1, i + 1)], p3 = a[Math.min(n - 1, i + 2)];
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t); };
R3.pente = function (m, d) { const P = m.prof; if (!P) return 0; return (R3.alt(m, d + P.pas) - R3.alt(m, d - P.pas)) / (2 * P.pas) * 100; };
function panneauKm(m, km) { const cle = "k" + km; if (m.panneaux[cle]) return m.panneaux[cle]; const c = document.createElement("canvas"); c.width = 128; c.height = 64; const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, 128, 64); x.strokeStyle = "#b5461c"; x.lineWidth = 6; x.strokeRect(3, 3, 122, 58); x.fillStyle = "#222"; x.font = "bold 34px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText(String((km / 10).toFixed(1)).replace(".", ","), 64, 34); return (m.panneaux[cle] = new m.T.CanvasTexture(c)); }
function panneauConsigne(m, t) { const cle = "c:" + t; if (m.panneaux[cle]) return m.panneaux[cle]; const c = document.createElement("canvas"); c.width = 256; c.height = 256; const x = c.getContext("2d"), u = String(t).toUpperCase();
  x.textAlign = "center"; x.textBaseline = "middle";
  if (u.startsWith("SPRINT")) { const n = /SPRINT\D*(\d+)/.exec(u), v = /\bV ?(\d{1,2})\b/.exec(u); x.fillStyle = "#1f5fbf"; x.fillRect(8, 8, 240, 240); x.strokeStyle = "#fff"; x.lineWidth = 10; x.strokeRect(20, 20, 216, 216);
    x.fillStyle = "#fff"; x.font = "bold 50px sans-serif"; x.fillText("SPRINT", 128, 80); x.font = "bold 56px sans-serif"; x.fillText(n ? n[1] + " s" : "", 128, 140); x.font = "bold 44px sans-serif"; x.fillText(v ? "V" + v[1] : "", 128, 200); }
  else if (/^(R[ÉE]CUP|EFFORT)/.test(u)) { const rc = /^R/.test(u), v = /\bV ?(\d{1,2})\b/.exec(u), mn = /(\d+)\s*MIN/.exec(u);   // essai 56 : panneaux carrés vert « RÉCUP » / orange « EFFORT »
    x.fillStyle = rc ? "#1e8e3e" : "#e8710a"; x.fillRect(8, 8, 240, 240); x.strokeStyle = "#fff"; x.lineWidth = 10; x.strokeRect(20, 20, 216, 216);
    x.fillStyle = "#fff"; x.font = "bold " + (rc ? 58 : 50) + "px sans-serif"; x.fillText(rc ? "RÉCUP" : "EFFORT", 128, 72); x.font = "bold 46px sans-serif"; x.fillText(rc ? "❤ 1 min" : (mn ? mn[1] + " min" : ""), 128, 135); x.font = "bold 46px sans-serif"; x.fillText(v ? "V" + v[1] : "", 128, 198); }
  else { x.fillStyle = "#fff"; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.strokeStyle = "#d0021b"; x.lineWidth = 26; x.beginPath(); x.arc(128, 128, 104, 0, 7); x.stroke();
    x.fillStyle = "#111"; x.font = "bold " + (u.length <= 3 ? 92 : u.length <= 5 ? 60 : 40) + "px sans-serif"; x.fillText(u.slice(0, 8), 128, 134); }
  return (m.panneaux[cle] = new m.T.CanvasTexture(c)); }
/* reconstruit le décor autour de la position d0 (m réels) */
R3.construire = function (m, d0) { const T = m.T, E = m.regl.sens; if (m.groupe) { m.scene.remove(m.groupe); m.groupe.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && !o.material.map) o.material.dispose(); }); }
  const G = new T.Group(); m.groupe = G; m.scene.add(G); m.base = d0; m.ref = R3.alt(m, d0); m.orig = plan(m, d0);
  const dt = ((m.prof && m.prof.demiTours) || []).find(x => x > d0 + 5), dtAv = ((m.prof && m.prof.demiTours) || []).filter(x => x <= d0 + 5).pop();
  let de = Math.max(-200, d0 - 60 / E), a = d0 + m.regl.brouillard + 150 / E; if (dt != null) a = Math.min(a, dt + 8); if (dtAv != null) de = Math.max(de, dtAv - 8);
  m.debut = de; m.fin = a; const pas = Math.max(1.5, 3 / E), y = (d) => (R3.alt(m, d) - m.ref) * E * m.regl.relief;
  // point de la route décalé de « off » m vers la droite (x, z du monde) ; la route suit le tracé, étiré de E
  const W = (d, off) => R3.monde(m, d, off);
  const ruban = (xs, f, couleurs) => { const nl = Math.floor((a - de) / pas) + 1, pos = [], col = [], idx = [], cc = couleurs.map(k => new T.Color(k));
    for (let r = 0; r < nl; r++) { const d = de + r * pas; xs.forEach((x, i) => { const w = W(d, x); pos.push(w[0], f(x, d), w[1]); const k = cc[Math.min(i, cc.length - 1)]; col.push(k.r, k.g, k.b); }); }
    for (let r = 0; r < nl - 1; r++) for (let i = 0; i < xs.length - 1; i++) { const p = r * xs.length + i, q = p + xs.length; idx.push(p, q, p + 1, p + 1, q, q + 1); }
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    return new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); };
  const colline = (x, d) => m.sol || Math.abs(x) < 20 ? 0 : (Math.abs(x) - 20) / 60 * (4 + 5 * Math.sin(d / 170 + (x > 0 ? 1.3 : 4.1)) + 3 * Math.sin(d / 61));
  const larg = m.prof && m.prof.xs ? [-45, -25, -12, -6, -2.6, 2.6, 6, 12, 25, 45] : [-90, -45, -20, -8, -2.6, 2.6, 8, 20, 45, 90];
  if (m.sol) try { m.sol(m, G, T, { de, a, y }); } catch (e) { console.error(e); }   // sol fourni (balade libre : suit le relief des routes, sans plis aux virages)
  else G.add(ruban(larg, (x, d) => y(d) - 0.08 + colline(x, d), ["#6f9a4c", "#78a552", "#7fae58", "#86b55c", "#8cbc60", "#8cbc60", "#86b55c", "#7fae58", "#78a552", "#6f9a4c"]));
  if (dt != null && dt < a + 1) { const c = W(dt, 0), aire = new T.Mesh(new T.CircleGeometry(6, 32), new T.MeshLambertMaterial({ color: "#5b5f66" })); aire.rotation.x = -Math.PI / 2; aire.position.set(c[0], y(dt) + 0.005, c[1]); G.add(aire); }
  G.add(ruban([-2.6, -2.2], (x, d) => y(d) - 0.03, ["#b8a27a"])); G.add(ruban([2.2, 2.6], (x, d) => y(d) - 0.03, ["#b8a27a"]));
  G.add(ruban([-2.2, 2.2], (x, d) => y(d), ["#5b5f66"]));
  G.add(ruban([-2.05, -1.93], (x, d) => y(d) + 0.01, ["#f4f4f4"])); G.add(ruban([1.93, 2.05], (x, d) => y(d) + 0.01, ["#f4f4f4"]));
  { const pos = [], idx = []; for (let d = Math.ceil(de / 10) * 10; d + 4 < a; d += 10) { const n = pos.length / 3, y0 = y(d) + 0.012, y1 = y(d + 4) + 0.012, p0 = W(d, -0.07), p1 = W(d, 0.07), p2 = W(d + 4, -0.07), p3 = W(d + 4, 0.07);   // pointillés : 4 m peints tous les 10 m
      pos.push(p0[0], y0, p0[1], p1[0], y0, p1[1], p2[0], y1, p2[1], p3[0], y1, p3[1]); idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); }
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); G.add(new T.Mesh(geo, new T.MeshBasicMaterial({ color: "#ffffff", side: T.DoubleSide }))); }
  const m4 = new T.Matrix4(), ep = m.regl.piquets, places = []; for (let d = Math.ceil(de / ep) * ep; d < a; d += ep) places.push([-3, d], [3, d]);
  const pq = new T.InstancedMesh(new T.BoxGeometry(0.12, 1, 0.12), new T.MeshLambertMaterial({ color: "#f2f2f2" }), places.length), tete = new T.InstancedMesh(new T.BoxGeometry(0.14, 0.25, 0.14), new T.MeshLambertMaterial({ color: "#d0392b" }), places.length);
  places.forEach(([x, d], i) => { const w = W(d, x); m4.makeTranslation(w[0], y(d) + 0.5, w[1]); pq.setMatrixAt(i, m4); m4.makeTranslation(w[0], y(d) + 1.12, w[1]); tete.setMatrixAt(i, m4); }); G.add(pq, tete);
  const face = (o, d) => { const t = R3.direction(m, d); o.rotation.y = Math.atan2(-t[0], -t[1]); };   // panneau tourné vers le cycliste qui arrive
  for (let d = Math.max(100, Math.ceil(de / 100) * 100); d < a; d += 100) { const p = new T.Mesh(new T.PlaneGeometry(1.4, 0.7), new T.MeshBasicMaterial({ map: panneauKm(m, Math.round(d / 100)), side: T.DoubleSide })); const w = W(d, 3.8); p.position.set(w[0], y(d) + 1.6, w[1]); face(p, d); G.add(p);
    const mt = new T.Mesh(new T.BoxGeometry(0.08, 1.3, 0.08), new T.MeshLambertMaterial({ color: "#777" })); mt.position.set(w[0], y(d) + 0.65, w[1]); G.add(mt); }
  ((m.prof && m.prof.cons) || []).forEach(([d, t]) => { if (d < de || d > a) return; const carre = /^(SPRINT|R[ÉE]CUP|EFFORT)/.test(String(t).toUpperCase());
    const p = new T.Mesh(carre ? new T.PlaneGeometry(2.2, 2.2) : new T.CircleGeometry(1.2, 40), new T.MeshBasicMaterial({ map: panneauConsigne(m, t), transparent: !carre, side: T.DoubleSide }));
    const w = W(d, 3.4); p.position.set(w[0], y(d) + 2.8, w[1]); face(p, d); G.add(p); const mt = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.8, 8), new T.MeshLambertMaterial({ color: "#8a8a8a" })); mt.position.set(w[0], y(d) + 1.4, w[1]); G.add(mt); });
  const arbres = [], prob = m.regl.arbres / 100; for (let s = Math.floor(de / 7); s * 7 < a; s++) [-1, 1].forEach(c => { if (hasard(s * 2 + (c > 0 ? 1 : 0)) >= prob) return; const x = c * (5.5 + hasard(s * 3 + c) * (m.prof && m.prof.xs ? 30 : 45)), d = s * 7 + hasard(s * 5 + c) * 6; arbres.push([x, d, 0.7 + hasard(s * 7 + c) * 0.9]); });
  const tronc = new T.InstancedMesh(new T.CylinderGeometry(0.15, 0.2, 1.6, 6), new T.MeshLambertMaterial({ color: "#7a5532" }), arbres.length), cime = new T.InstancedMesh(new T.ConeGeometry(1.4, 4, 7), new T.MeshLambertMaterial({ color: "#3f7d3a" }), arbres.length), q = new T.Quaternion(), v = new T.Vector3();
  if (m.extras) try { m.extras(m, G, T, { de, a, y }); } catch (e) { console.error(e); }   // décor venu d'ailleurs (balade libre : bâtiments, intersections, stops…)
  arbres.forEach(([x, d, k], i) => { const yy = y(d) + colline(x, d) - 0.08, w = W(d, x); m4.compose(v.set(w[0], yy + 0.8 * k, w[1]), q, new T.Vector3(k, k, k)); tronc.setMatrixAt(i, m4); m4.compose(v.set(w[0], yy + 3.6 * k, w[1]), q, new T.Vector3(k, k, k)); cime.setMatrixAt(i, m4); }); G.add(tronc, cime); };
R3.plan = (m, d) => plan(m, d);
/* point du plan (x est, y nord, z altitude, en m) → monde ; « avecSens » : position étirée par la sensation (les tailles, elles, ne le sont pas) */
R3.versMonde = function (m, x, yN, z) { const E = m.regl.sens, o = m.orig || [0, 0]; return [(x - o[0]) * E, (z - m.ref) * E * m.regl.relief, -(yN - o[1]) * E]; };
/* direction de la route (vecteur unitaire x, z du monde) à la distance d */
R3.direction = function (m, d) { const h = 4, a = plan(m, d - h), b = plan(m, d + h), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, -dy / l]; };
/* point du monde (x, z) à la distance d, décalé de « off » m à droite de la route */
R3.monde = function (m, d, off) { const E = m.regl.sens, p = plan(m, d), t = R3.direction(m, d), o = m.orig || [0, 0]; return [(p[0] - o[0]) * E - t[1] * off, -(p[1] - o[1]) * E + t[0] * off]; };
/* une image : position p (m réels), fantôme fpos (m ou null). Renvoie la durée de reconstruction du décor (ms) ou 0. */
R3.image = function (m, p, fpos) { const E = m.regl.sens; let ms = 0;
  if ((p - m.base) * E > 300 || p < m.base || p > m.fin - 3) { const t0 = performance.now(); R3.construire(m, p); ms = performance.now() - t0; }
  const y = (d) => (R3.alt(m, d) - m.ref) * E * m.regl.relief, devant = 30 / E, c = R3.monde(m, p, -0.9);
  // cap du regard : entre la direction de la route sous les roues et celle à ~12 m devant, puis suivi en douceur
  // (avant : on visait 15-30 m devant → dans un virage serré la caméra tournait trop tôt, vers l'herbe)
  const t0 = R3.direction(m, p), t1 = R3.direction(m, p + 12 / E), cap = Math.atan2(t0[0] * 0.6 + t1[0] * 0.4, t0[1] * 0.6 + t1[1] * 0.4);
  if (m.cap == null || Math.abs(p - (m.capPos || 0)) > 40) m.cap = cap; else { let dc = cap - m.cap; while (dc > Math.PI) dc -= 2 * Math.PI; while (dc < -Math.PI) dc += 2 * Math.PI; m.cap += dc * 0.12; } m.capPos = p;
  const l = [c[0] + Math.sin(m.cap) * devant * E, c[1] + Math.cos(m.cap) * devant * E];
  // regard : la tête ne suit qu'une partie de la pente (« tete » %), en douceur → l'horizon reste presque droit,
  // une descente continue se voit comme une descente (avant : la caméra plongeait avec la pente, et une pente qui faiblit semblait remonter)
  const visee = (y(p + devant) - y(p)) * m.regl.tete / 100; m.visee = m.visee == null ? visee : m.visee + (visee - m.visee) * 0.06;
  m.cam.position.set(c[0], y(p) + m.regl.camH, c[1]); m.cam.lookAt(l[0], y(p) + m.regl.camH - 0.3 * devant / 30 + m.visee, l[1]);
  if (fpos != null) { const f = R3.monde(m, fpos, 0.9); m.fant.visible = true; m.fant.position.set(f[0], y(fpos) + 0.8, f[1]); } else m.fant.visible = false;
  m.rendu.render(m.scene, m.cam); return ms; };
g.Route3D = R3;
})(typeof window !== "undefined" ? window : globalThis);
