// 🏋️ 2.4.0 (24/12/2026) — mesures du poignet pendant une seance de repetitions (testes hors montre : activite/tests/test-compter.js).
// La montre ne compte plus elle-meme : son calcul (1 a 2 s) arretait les capteurs. Elle envoie ses mesures au fur et a mesure,
// le telephone compte (N.rcCompter) et lui rend le nombre. Le telephone dit quand la serie commence et finit (GET /etat → reps) ;
// la montre garde 9 s de mesures d'avance, donc une serie apprise 1 s trop tard part quand meme de son vrai debut.
const PAS_MIN = 15, AVANCE = 9000, PAR_PAQUET = 60

export function nouveau(debut) { return { debut, brut: [], ser: -1, actif: false, dep: 0, de: 0, k: 0, der: 0, nm: 0, trou: 0, noir: 0, paquets: [] } }

/** une mesure des capteurs (a : acceleration, g : rotation ou null) */
export function mesure(r, now, a, g) {
  if (!a || (r.der && now - r.der < PAS_MIN)) return
  const d = r.der ? now - r.der : 0
  if (r.actif) { if (d > r.trou) r.trou = d; if (d > 1000) r.noir += d }
  r.der = now; r.nm++
  r.brut.push([now, Math.round(a.x), Math.round(a.y), Math.round(a.z), g ? Math.round(g.x) : 0, g ? Math.round(g.y) : 0, g ? Math.round(g.z) : 0])
  if (!r.actif && r.nm % 50 === 0) oublier(r, now - AVANCE)
}
function oublier(r, t) { let i = 0; while (i < r.brut.length && r.brut[i][0] < t) i++; if (i) r.brut.splice(0, i) }

/** l'etat donne par le telephone : R = { ser, ph, age (ms depuis le debut de la serie), av (ms gardees avant), finAge }. Rend 'debut', 'fin' ou ''. */
export function suivre(r, now, R) {
  let quoi = ''
  if (r.actif && (R.ph !== 'serie' || R.ser !== r.ser)) { const fin = R.ser === r.ser && R.finAge >= 0 ? now - R.finAge : now; paquet(r, fin + 500, true); r.actif = false; quoi = 'fin' }
  if (R.ph === 'serie' && R.ser !== r.ser) { r.ser = R.ser; r.actif = true; r.dep = now - (R.age || 0); r.de = r.dep - (R.av || 0); r.k = 0; r.trou = 0; r.noir = 0; oublier(r, r.de - 500); quoi = 'debut' }
  return quoi
}
/** met en attente les mesures prises jusqu'a t, par paquets ; dernier = fin de la serie */
export function paquet(r, t, dernier) {
  let n = 0; while (n < r.brut.length && r.brut[n][0] <= t) n++
  const l = r.brut.splice(0, n)
  for (let i = 0; i < l.length || (dernier && i === 0); i += PAR_PAQUET) {
    const d = []; l.slice(i, i + PAR_PAQUET).forEach((p) => { d.push(p[0] - r.dep, p[1], p[2], p[3], p[4], p[5], p[6]) })
    r.paquets.push({ debut: r.debut, ser: r.ser, k: r.k++, d, fin: dernier && i + PAR_PAQUET >= l.length ? 1 : 0, trou: r.trou, noir: r.noir })
  }
}
