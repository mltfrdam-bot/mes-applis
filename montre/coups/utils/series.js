// 🎾 Les séries de l'enregistreur : à chaque vibration, un geste. Codes : D = coup droit, R = revers, S = service.
export const SERIES = [
  { id: 'libre', nom: 'Jouer', aide: 'La montre compte tes coups', n: 0, ms: 0 },
  { id: 'droit', nom: 'Coup droit', code: 'D', n: 20, ms: 3000, aide: '20 gestes a vide' },
  { id: 'revers', nom: 'Revers', code: 'R', n: 20, ms: 3000, aide: '20 gestes a vide' },
  { id: 'service', nom: 'Service', code: 'S', n: 10, ms: 4000, aide: '10 gestes, regarde le plafond !' },
  { id: 'melange', nom: 'Melange', ordre: 'DRSRDSDRRSDS', ms: 4500, aide: '1 vibration = droit, 2 = revers, 3 = service' },
  { id: 'pieds', nom: 'Deplacements', etapes: ['Pas chasses', 'Avant-arriere', 'Sur place'], ms: 20000, aide: 'Pod au pied, sans geste de raquette' },
]
export const NOMS = { D: 'COUP DROIT', R: 'REVERS', S: 'SERVICE' }
export const PREPA = 5000   // 5 s pour se placer

/** Les tops d'une série : [{ t: ms depuis le départ, code, texte, coups: nombre de vibrations }] */
export function tops(s) {
  if (s.etapes) return s.etapes.map((e, i) => ({ t: PREPA + i * s.ms, code: String(i + 1), texte: e, coups: 1 }))
  const l = []
  const n = s.ordre ? s.ordre.length : s.n
  for (let i = 0; i < n; i++) { const c = s.ordre ? s.ordre[i] : s.code; l.push({ t: PREPA + i * s.ms, code: c, texte: NOMS[c], coups: s.ordre ? 'DRS'.indexOf(c) + 1 : 1 }) }
  return l
}
export function duree(s) { const l = tops(s); return l[l.length - 1].t + s.ms }

/* ---------- mesures : 7 entiers par ligne (t/2 en ms, accélération cm/s², rotation en dixièmes de degré par seconde) ---------- */
export const MAX = 4600, PAS_MIN = 15
const CH = 7
export function memoire() { return new Int16Array(MAX * CH) }
function borne(v) { v = Math.round(Number(v) || 0); return v > 32767 ? 32767 : v < -32768 ? -32768 : v }
export function ajouter(m, n, t, a, g) {
  if (n >= MAX) return n
  const i = n * CH
  m[i] = borne(t / 2); m[i + 1] = borne(a && a.x); m[i + 2] = borne(a && a.y); m[i + 3] = borne(a && a.z)
  m[i + 4] = borne(g ? g.x * 10 : 0); m[i + 5] = borne(g ? g.y * 10 : 0); m[i + 6] = borne(g ? g.z * 10 : 0)
  return n + 1
}
export const PAQUET = 60
export function paquets(n) { return Math.max(1, Math.ceil(n / PAQUET)) }
export function paquet(m, n, k) { const l = []; for (let i = k * PAQUET * CH; i < Math.min(n, (k + 1) * PAQUET) * CH; i++) l.push(m[i]); return l }
