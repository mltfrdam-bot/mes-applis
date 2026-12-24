// 🔢 2.3.0 (24/12/2026) — compteur de repetitions, le MEME pour la montre (poignet) et la ceinture (buste).
// Copie identique dans activite/noyau.js (verifie par activite/tests/test-compter.js) : toute correction se fait des deux cotes.
// >>> compteur commun
/* mesures groupées par dixième de seconde : c.l = [[t, x, y, z]…] ; les unités n'ont pas d'importance (tout est ramené à la pesanteur) */
function rcNouveau() { return { l: [], b: null }; }
function rcAjouter(c, t, x, y, z) { const k = Math.floor(t / 100), b = c.b; if (b && b.k === k) { b.n++; b.x += x; b.y += y; b.z += z; return; } if (b) c.l.push([b.k * 100 + 50, b.x / b.n, b.y / b.n, b.z / b.n]); c.b = { k, n: 1, x, y, z }; }
function rcMoy(u, w) { const n = u.length, h = Math.max(0, Math.floor(w / 2)), r = new Array(n); let s = 0, a = 0, b = -1; for (let i = 0; i < n; i++) { const d = Math.max(0, i - h), f = Math.min(n - 1, i + h); while (b < f) s += u[++b]; while (a < d) s -= u[a++]; r[i] = s / (f - d + 1); } return r; }
function rcRang(l, q) { const s = l.slice().sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : 0; }
/* une série = les mesures de « de » à « a » (ms). Rend { n, t: heure de chaque répétition, per: secondes par répétition, net: régularité 0 à 100 } */
function rcCompter(l, de, a) {
  const vide = { n: 0, t: [], per: 0, net: 0 }, P = l.filter(p => p[0] >= de && p[0] <= a); if (P.length < 12) return vide;
  const t0 = P[0][0], N = Math.min(6000, Math.floor((P[P.length - 1][0] - t0) / 100) + 1), X = [[], [], []]; let j = 0;
  for (let i = 0; i < N; i++) { const t = t0 + i * 100; while (j < P.length - 2 && P[j + 1][0] <= t) j++; const p = P[j], q = P[j + 1], u = Math.max(0, Math.min(1, (t - p[0]) / Math.max(1, q[0] - p[0]))); for (let k = 0; k < 3; k++) X[k].push(p[k + 1] + (q[k + 1] - p[k + 1]) * u); }
  const g = rcRang(P.map(p => Math.sqrt(p[1] * p[1] + p[2] * p[2] + p[3] * p[3])), 0.5) || 1;
  const filtreBrut = (lisse, tend) => X.map(x => { const s = rcMoy(x, lisse), m = rcMoy(s, tend); return s.map((v, i) => (v - m[i]) / g); });
  const filtre = (lisse, tend) => { const U = filtreBrut(lisse, tend), n = U[0].map((_, i) => Math.sqrt(U[0][i] * U[0][i] + U[1][i] * U[1][i] + U[2][i] * U[2][i])), lim = 2.2 * rcRang(n, 0.6); for (let i = 0; i < N; i++) if (n[i] > lim) for (let k = 0; k < 3; k++) U[k][i] *= lim / n[i]; return U; };
  /* 1. le rythme : à quel décalage le mouvement se ressemble-t-il le plus ? */
  const U = filtre(3, 61), r = []; let r0 = 0; for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) r0 += U[k][i] * U[k][i]; r0 = r0 / N || 1e-9;
  if (Math.sqrt(r0) < 0.008) return vide;
  const L = Math.min(65, Math.floor(N * 0.6)); for (let d = 0; d <= L; d++) { let s = 0; if (d >= 4) for (let i = 0; i + d < N; i++) s += U[0][i] * U[0][i + d] + U[1][i] * U[1][i + d] + U[2][i] * U[2][i + d]; r.push(s / (N - d) / r0); }
  const pics = []; for (let d = 5; d < L; d++) if (r[d] > r[d - 1] && r[d] >= r[d + 1] && r[d] > 0.2) pics.push(d); const best = Math.max(0, ...pics.map(d => r[d])), T = pics.find(d => r[d] >= 0.72 * best) || 0;
  const per = T || 20;
  /* 2. la direction qui bouge le plus, à ce rythme */
  const V = filtre(Math.max(1, Math.round(per / 4)), Math.round(per * 1.5) | 1), C = [0, 1, 2].map(p => [0, 1, 2].map(q => { let s = 0; for (let i = 0; i < N; i++) s += V[p][i] * V[q][i]; return s; }));
  let w = C[C[0][0] >= C[1][1] && C[0][0] >= C[2][2] ? 0 : C[1][1] >= C[2][2] ? 1 : 2].slice(); for (let i = 0; i < 15; i++) { const m = Math.sqrt(w[0] * w[0] + w[1] * w[1] + w[2] * w[2]) || 1; w = w.map(x => x / m); w = [0, 1, 2].map(p => C[p][0] * w[0] + C[p][1] * w[1] + C[p][2] * w[2]); }
  { const m = Math.sqrt(w[0] * w[0] + w[1] * w[1] + w[2] * w[2]) || 1; w = w.map(x => x / m); } const p = []; for (let i = 0; i < N; i++) p.push(V[0][i] * w[0] + V[1][i] * w[1] + V[2][i] * w[2]);
  /* 3. les va-et-vient : une bosse puis un creux, assez grands tous les deux */
  const A = rcRang(p.map(Math.abs), 0.75); if (A < 0.01) return vide; const h = 0.45 * A, B = []; let cur = null;
  for (let i = 0; i < N; i++) { const s = p[i] > h ? 1 : p[i] < -h ? -1 : 0; if (!s) continue; if (!cur || cur.s !== s) { if (cur) B.push(cur); cur = { s, i, v: Math.abs(p[i]), a: i, z: i }; } else { cur.z = i; if (Math.abs(p[i]) > cur.v) { cur.v = Math.abs(p[i]); cur.i = i; } } } if (cur) B.push(cur);
  /* deux bosses trop proches n'en font qu'une */
  for (let i = 1; i + 1 < B.length;) { if (B[i + 1].i - B[i - 1].i < 0.5 * per && B[i].v < 0.7 * Math.max(B[i - 1].v, B[i + 1].v)) { const x = B[i - 1], y = B[i + 1]; if (y.v > x.v) { x.v = y.v; x.i = y.i; } x.z = y.z; B.splice(i, 2); } else i++; }
  /* mise en place et relâchement : bosses isolées aux deux bouts */
  while (B.length > 3 && B[1].i - B[0].i > 1.3 * per) B.shift(); while (B.length > 3 && B[B.length - 1].i - B[B.length - 2].i > 1.3 * per) B.pop();
  if (B.length < 2) return vide;
  /* 4. bosses ou creux ? Leur nombre peut différer d'un : le temps passé à bouger départage */
  const H = B.filter(b => b.s > 0), K = B.filter(b => b.s < 0), vit = [0]; for (let i = 1; i < N; i++) vit.push(Math.abs(p[i] - p[i - 1])); const vl = rcMoy(vit, Math.max(3, Math.round(per / 3))), sv = 0.3 * rcRang(vl, 0.7);
  let s = Math.max(0, B[0].a), e = Math.min(N - 1, B[B.length - 1].z); for (let q = 0; q < 0.6 * per && s > 0 && vl[s - 1] > sv; q++) s--; for (let q = 0; q < 0.6 * per && e < N - 1 && vl[e + 1] > sv; q++) e++;
  let dur = e - s; for (let i = 1; i < B.length; i++) dur -= Math.max(0, B[i].i - B[i - 1].i - 1.1 * per); const med = []; [H, K].forEach(x => { for (let i = 1; i < x.length; i++) med.push(x[i].i - x[i - 1].i); }); const m = med.length ? rcRang(med, 0.5) : per, vise = dur / m - 0.5;
  const R = Math.abs(H.length - vise) < Math.abs(K.length - vise) ? H : Math.abs(H.length - vise) > Math.abs(K.length - vise) ? K : rcRang(H.map(b => b.v), 0.5) >= rcRang(K.map(b => b.v), 0.5) ? H : K;
  /* 5. aux deux bouts, un geste qui ne ressemble pas aux autres (prendre la barre, se relever) n'est pas une répétition */
  const W = filtreBrut(Math.max(1, Math.round(per / 4)), Math.round(per * 1.5) | 1), dm = Math.max(3, Math.round(m / 2)), forme = (b) => { const f = []; for (let k = 0; k < 3; k++) for (let i = -dm; i <= dm; i++) { const x = b.i + i; f.push(x >= 0 && x < N ? W[k][x] : 0); } return f; };
  const pareil = (f, c) => { let x = 0, y = 0, z = 0; for (let i = 0; i < f.length; i++) { x += f[i] * c[i]; y += f[i] * f[i]; z += c[i] * c[i]; } return { r: x / Math.sqrt(y * z || 1e-9), q: Math.sqrt(y / (z || 1e-9)) }; };
  if (R.length >= 4) for (let tour = 0; tour < 2 && R.length >= 4; tour++) { const F = R.map(forme), c = F[0].map((_, i) => rcRang(F.map(f => f[i]), 0.5)), bon = (f) => { const x = pareil(f, c); return x.r > 0.8 && x.q > 0.45 && x.q < 1.9; }; let ote = false; if (!bon(F[0])) { R.shift(); ote = true; } if (R.length > 3 && !bon(F[F.length - 1])) { R.pop(); ote = true; } if (!ote) break; }
  return { n: R.length, t: R.map(b => t0 + b.i * 100), per: Math.round(m) / 10, net: Math.max(0, Math.min(100, Math.round(100 * best))) };
}
// <<< compteur commun
export { rcNouveau, rcAjouter, rcCompter }
