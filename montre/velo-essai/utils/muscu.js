// 🏋️ 2.3.0 (24/12/2026) — suivi d'une seance de repetitions au poignet (calculs seuls, testes hors montre : activite/tests/test-compter.js).
// Le telephone commande : il dit quand la serie commence et finit (GET /etat → reps). La montre garde ses mesures en avance,
// donc une serie apprise 1 s trop tard est quand meme comptee depuis son vrai debut.
import { rcNouveau, rcAjouter, rcCompter } from './compter'
const PAS_MIN = 15, AVANCE = 9000, PAR_PAQUET = 60, BRUT_MAX = 9000   // 9000 mesures = 6 min a 25 par seconde

export function nouveau(debut, now) { return { debut, c: rcNouveau(), brut: [], ser: -1, actif: false, de: 0, fin: 0, n: 0, tp: [], per: 0, net: 0, der: 0, nm: 0, trou: 0, noir: 0, calcul: 0, paquets: [], vu: '' } }

/** une mesure des capteurs (a : acceleration, g : rotation ou null) */
export function mesure(r, now, a, g) {
  if (!a || (r.der && now - r.der < PAS_MIN)) return
  const d = r.der ? now - r.der : 0
  if (r.actif) { if (d > r.trou) r.trou = d; if (d > 1000) r.noir += d }
  r.der = now; r.nm++
  rcAjouter(r.c, now, a.x, a.y, a.z)
  if (r.brut.length < BRUT_MAX) r.brut.push([now, Math.round(a.x), Math.round(a.y), Math.round(a.z), g ? Math.round(g.x) : 0, g ? Math.round(g.y) : 0, g ? Math.round(g.z) : 0])
  if (!r.actif && r.nm % 50 === 0) oublier(r, now - AVANCE)
}
function oublier(r, t) { r.c.l = r.c.l.filter((p) => p[0] >= t); r.brut = r.brut.filter((p) => p[0] >= t) }

/** l'etat donne par le telephone : R = { ser, ph, age (ms depuis le debut de la serie), av (ms gardees avant), finAge }. Rend 'debut', 'fin' ou ''. */
export function suivre(r, now, R) {
  let quoi = ''
  if (r.actif && (R.ph !== 'serie' || R.ser !== r.ser)) { finir(r, R.ser === r.ser && R.finAge >= 0 ? now - R.finAge : now); quoi = 'fin' }
  if (R.ph === 'serie' && R.ser !== r.ser) {
    r.ser = R.ser; r.actif = true; r.dep = now - (R.age || 0); r.de = r.dep - (R.av || 0); r.fin = 0; r.n = 0; r.tp = []; r.per = 0; r.net = 0; r.trou = 0; r.noir = 0; r.calcul = 0
    oublier(r, r.de - 500); quoi = 'debut'
  }
  return quoi
}
export function compter(r, now) { const x = rcCompter(r.c.l, r.de, r.fin || now); r.n = x.n; r.tp = x.t; r.per = x.per; r.net = x.net; r.calcul = now }
function finir(r, fin) {
  r.actif = false; r.fin = fin; compter(r, fin)
  const l = r.brut.filter((p) => p[0] >= r.de && p[0] <= fin + 500), nk = Math.ceil(l.length / PAR_PAQUET)
  for (let k = 0; k < nk; k++) { const d = []; l.slice(k * PAR_PAQUET, (k + 1) * PAR_PAQUET).forEach((p) => { d.push(p[0] - r.dep, p[1], p[2], p[3], p[4], p[5], p[6]) }); r.paquets.push({ debut: r.debut, ser: r.ser, k, nk, d }) }
  if (r.paquets.length > 400) r.paquets.splice(0, r.paquets.length - 400)
  oublier(r, fin - AVANCE)
}
/** ce que le telephone recoit : heures des repetitions comptees depuis le debut de la serie (pas l'heure de la montre) */
export function resume(r, cap) { return { debut: r.debut, ser: r.ser, n: r.n, tp: r.tp.map((t) => t - r.dep), per: r.per, net: r.net, fin: r.actif ? 0 : 1, mes: r.nm, trou: r.trou, noir: r.noir, cap } }
