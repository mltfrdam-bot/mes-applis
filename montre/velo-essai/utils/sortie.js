// ⌚ Extension 1.3.0 (21/12/2026) — calculs seuls, testés hors montre (activite/tests/test-fantome-montre.js).
//  1. distance au mètre : la montre ne donne sa distance qu'au centième de km (10 m) ; entre deux sauts, on ajoute vitesse × temps.
//  2. sortie enregistrée par la montre : une distance (et une FC) toutes les 5 s, trous comblés en ligne droite
//     (la page n'est lue que quand elle est affichée), puis envoyée au Journal qui la range dans l'Historique.

export const PAS = 5

// a = { brut, brutMs, est } (gardé entre deux lectures) ; brut = distance lue (m) ; kmh = vitesse lue ; rend la distance estimée (m)
export function affiner(a, brut, kmh, ms, imperial) {
  const saut = imperial ? 16.09 : 10
  if (a.brut === undefined || a.brut === null || brut < a.brut) { a.brut = brut; a.brutMs = ms; a.est = brut; return brut }
  if (brut !== a.brut) { a.brut = brut; a.brutMs = ms }
  const v = (kmh > 0 && kmh < 80 ? kmh : 0) / 3.6
  const e = a.brut + Math.min(saut - 0.1, v * Math.max(0, ms - a.brutMs) / 1000)
  a.est = Math.min(a.brut + saut - 0.1, Math.max(a.est || 0, e))
  return a.est
}

// 2.1.0 : une seance de la montre commencee entre 10 min avant et la fin du Test montre est une seance de test (jamais enregistree)
export function pendantTest(test, debutMs) { return !!(test && debutMs >= test.debut - 600000 && debutMs <= test.fin) }

export function nouvelle(debutMs) { return { debut: debutMs, d: [], fc: [], dern: null } }

// ajoute la lecture (sec de séance, distance m, fc ou 0) ; remplit chaque case de 5 s jusqu'à sec, en ligne droite depuis la dernière lecture
export function ajouter(e, sec, d, fc) {
  if (!(sec >= 0) || !(d >= 0)) return
  const p = e.dern || { s: 0, d: 0, fc: fc || 0 }
  if (sec < p.s) return
  let i = e.d.length
  while (i * PAS <= sec) {
    const t = i * PAS
    const r = sec > p.s ? (t - p.s) / (sec - p.s) : 1
    e.d.push(Math.round(Math.max(e.d.length ? e.d[e.d.length - 1] : 0, p.d + (d - p.d) * Math.max(0, Math.min(1, r)))))
    e.fc.push(fc > 0 ? Math.round(fc) : (p.fc || 0))
    i++
  }
  e.dern = { s: sec, d, fc: fc > 0 ? fc : p.fc || 0 }
}

// activité : celle du Journal si une séance GPS y tourne, sinon d'après la vitesse moyenne
export function activite(e, actJournal) {
  if (actJournal === 'marche' || actJournal === 'footing' || actJournal === 'velo') return actJournal
  const n = e.d.length, t = (n - 1) * PAS, kmh = t > 0 ? e.d[n - 1] / t * 3.6 : 0
  return kmh < 7 ? 'marche' : kmh < 16 ? 'footing' : 'velo'
}

// la note à envoyer au Journal, ou null si la sortie est trop courte (moins d'1 min ou de 50 m)
export function note(e, actJournal, unite) {
  const n = e.d.length
  if (n < 13 || e.d[n - 1] < 50) return null
  return { id: 'sortie-' + e.debut, t: Date.now(), type: 'sortie', debut: e.debut, act: activite(e, actJournal), pas: PAS, d: e.d.slice(), fc: e.fc.slice(), unite: unite || 'km' }
}
