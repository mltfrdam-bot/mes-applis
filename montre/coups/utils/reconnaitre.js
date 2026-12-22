// 🎾 Reconnaissance d'un coup en direct (1.1.0) : même calcul que le Journal (activite/noyau.js, coupForme et coupDeviner), vérifié par test-coups.js.
// Un coup = un pic de rotation au-dessus du seuil ; sa forme (13 instants, −500 à +400 ms) est comparée au geste moyen de chaque coup.
// Trop loin des trois : « A » (autre geste : volée, slice, geste à vide…), compté à part.
export const DEFAUT = {"seuil":478,"ref":{"D":[-10,7,-19,-19,2,-17,-25,-1,-17,-27,-6,-19,-20,-24,-27,10,-65,-32,59,-78,-3,71,-44,55,31,-9,63,2,8,35,-5,10,14,-6,6,2,-4,2,-7,-17,-46,-11,-14,-42,-23,0,-34,-36,21,-17,-42,33,-3,-38,47,-6,-16,42,-20,-18,40,-23,-20,49,-3,-8,40,23,19,26,29,31,7,34,36,-6,29,40],"R":[-5,-22,18,-11,-21,9,-14,-15,-2,-12,-5,-12,-11,6,-22,-14,28,-45,-46,66,-44,-29,96,-3,-6,70,25,9,42,38,18,11,26,15,-5,8,4,-8,2,28,-41,8,36,-33,9,38,-26,19,38,-20,26,43,-14,22,50,-5,2,38,-27,-17,10,-35,-34,37,-32,11,30,-23,-33,-8,3,-49,-40,7,-29,-47,-1,-16],"S":[-13,14,33,-16,11,30,-26,8,23,-40,6,6,-52,-8,-34,-26,-47,-67,27,-83,-40,43,-82,37,-17,-37,40,-17,-19,23,-14,-5,11,-8,7,3,1,14,-3,-23,-44,-7,-30,-23,-33,-17,-1,-47,2,7,-50,27,1,-42,44,-23,-2,29,-9,-40,49,-11,2,46,-17,10,41,-16,23,38,-21,24,37,-32,12,33,-37,-6]},"r":{"D":190,"R":190,"S":190},"src":0}   // ses gestes à vide du 22/12/2026, remplacés par le modèle du téléphone
const K = 13, AV = 500, AP = 400, REPOS = 900, N = 80
function norme(x, y, z) { return Math.sqrt(x * x + y * y + z * z) }

export function nouveau(modele) { return { m: modele && modele.ref && modele.ref.D && modele.ref.R && modele.ref.S ? modele : DEFAUT, b: [], cand: null, der: -99999 } }

function valeur(b, t, k) {
  let i = 0
  while (i < b.length - 1 && b[i + 1][0] <= t) i++
  if (t <= b[0][0] || i >= b.length - 1) { const p = t <= b[0][0] ? b[0] : b[b.length - 1]; return [p[k], p[k + 1], p[k + 2]] }
  const p = b[i], q = b[i + 1], u = (t - p[0]) / Math.max(1, q[0] - p[0])
  return [p[k] + (q[k] - p[k]) * u, p[k + 1] + (q[k + 1] - p[k + 1]) * u, p[k + 2] + (q[k + 2] - p[k + 2]) * u]
}
/** 78 entiers (centièmes) : rotation puis direction de l'accélération */
export function forme(b, tp) {
  const g = [], v = []
  let gm = 1
  for (let i = 0; i < K; i++) { const x = valeur(b, tp - AV + ((AV + AP) * i) / (K - 1), 4); g.push(x); gm = Math.max(gm, norme(x[0], x[1], x[2])) }
  for (let i = 0; i < K; i++) for (let j = 0; j < 3; j++) v.push(Math.round((100 * g[i][j]) / gm))
  for (let i = 0; i < K; i++) { const a = valeur(b, tp - AV + ((AV + AP) * i) / (K - 1), 1), n = norme(a[0], a[1], a[2]) || 1; for (let j = 0; j < 3; j++) v.push(Math.round((50 * a[j]) / n)) }
  return v
}
export function deviner(v, m) {
  let c1 = '', d1 = 1e9, d2 = 1e9
  for (const c in m.ref) { let s = 0; const r = m.ref[c]; for (let i = 0; i < r.length; i++) s += (v[i] - r[i]) * (v[i] - r[i]); const d = Math.sqrt(s); if (d < d1) { d2 = d1; d1 = d; c1 = c } else if (d < d2) d2 = d }
  return { code: d1 > ((m.r && m.r[c1]) || 190) ? 'A' : c1, pres: c1, sur: Math.round((1 - d1 / d2) * 100), dist: Math.round(d1) }
}
/** Une mesure (t en ms, accélération, rotation en °/s). Rend le coup terminé, ou null. */
export function mesure(e, t, a, g) {
  if (!g) return null
  const b = e.b
  if (b.length && t - b[b.length - 1][0] > 400) { b.length = 0; e.cand = null }   // trou : on ne devine pas
  b.push([t, a ? a.x : 0, a ? a.y : 0, a ? a.z : 0, g.x, g.y, g.z]); if (b.length > N) b.shift()
  const n = norme(g.x, g.y, g.z)
  if (n > e.m.seuil && t - e.der > REPOS && (!e.cand || n > e.cand.n)) e.cand = { t, n }
  if (!e.cand || t - e.cand.t < AP + 40) return null
  const c = e.cand; e.cand = null; e.der = c.t
  const v = forme(b, c.t), d = deviner(v, e.m)
  return { t: c.t, code: d.code, pres: d.pres, pic: Math.round(c.n), sur: d.sur, dist: d.dist, v }
}
