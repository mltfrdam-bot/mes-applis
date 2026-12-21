// ⌚ Fantôme 100 % montre (extension 1.2.0, 21/12/2026) — calculs seuls, sans rien de la montre : testés hors montre
// (activite/tests/test-fantome-montre.js). Même logique que Fantome.java du Journal :
//  F = { ref, nom, pas, temps, dist, prof:[m…] } : distance du fantôme toutes les « pas » secondes depuis SON départ.
//  ecart m > 0 : je suis devant ; ecart s > 0 : je suis en avance (le fantôme passera ici dans tant de secondes).

// « 1:15:15 », « 12:03 », « 45 » → secondes ; null si illisible
export function lireDuree(t) {
  if (t === undefined || t === null) return null
  const x = String(t).trim().split(':').map((v) => parseFloat(v))
  if (!x.length || x.some((v) => !(v >= 0))) return null
  let s = 0
  x.forEach((v) => { s = s * 60 + v })
  return s
}

// « 1.55 » (km, ou miles si la montre est réglée en impérial) → mètres ; null si illisible
export function lireDistance(t, imperial) {
  const v = parseFloat(String(t === undefined || t === null ? '' : t).replace(',', '.'))
  if (!(v >= 0)) return null
  return v * (imperial ? 1609.344 : 1000)
}

export function valide(F) {
  return !!(F && F.prof && F.prof.length >= 3 && F.pas > 0 && F.temps >= 30 && F.dist >= 50)
}

export function distA(F, sec) {
  if (sec <= 0) return 0
  if (sec >= F.temps) return F.dist
  const x = sec / F.pas, i = Math.floor(x), p = F.prof
  if (i >= p.length - 1) return F.dist
  return Math.min(F.dist, p[i] + (p[i + 1] - p[i]) * (x - i))
}

export function tempsA(F, m) {
  if (m <= 0) return 0
  if (m >= F.dist) return F.temps
  const p = F.prof
  let i = 0
  while (i < p.length - 1 && p[i + 1] < m) i++
  if (i >= p.length - 1) return F.temps
  const t0 = i * F.pas, d0 = p[i], d1 = p[i + 1]
  return Math.min(F.temps, t0 + (d1 > d0 ? (m - d0) / (d1 - d0) : 0) * F.pas)
}

// hist : mes points { s, d } (un toutes les 3 s environ), le plus récent à la fin.
// Prévision d'arrivée : je compare mes 30 dernières secondes au fantôme sur la même portion du parcours, et je garde ce rapport.
export function etat(F, sec, d, hist) {
  const fini = sec >= F.temps
  const m = Math.round(d - distA(F, sec))
  let s = fini || Math.abs(m) >= 3 ? Math.round(tempsA(F, d) - sec) : 0
  const o = { m, s, d: Math.round(d), sec: Math.round(sec), total: F.dist, fini, prev: null }
  const h = hist || []
  if (!fini && d < F.dist && h.length >= 2) {
    let j = h.length - 1
    while (j > 0 && sec - h[j - 1].s <= 30) j--
    const a = h[j - 1] || h[0]
    const ds = sec - a.s, dd = d - a.d
    if (ds >= 25 && dd > 5) {
      const portion = tempsA(F, d) - tempsA(F, a.d)
      if (portion > 0) {
        const r = ds / portion                                    // > 1 : je vais moins vite que le fantôme sur ce morceau
        const arrivee = sec + (F.temps - tempsA(F, d)) * r
        const resteM = F.dist - d, resteS = F.temps - sec         // allure à tenir pour arriver avec lui
        o.prev = { e: Math.round(F.temps - arrivee), tenir: resteS > 0 && resteM > 0 ? Math.round(resteS / (resteM / 1000)) : 0 }
      }
    }
  }
  return o
}
