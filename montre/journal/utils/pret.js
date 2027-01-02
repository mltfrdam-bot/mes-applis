// 🎮 Jeu TV : bras en place = avant-bras a l'horizontale (axe x de la montre), immobile 0,8 s. Un seul « pret » tant que le bras n'a pas bouge.
const G = 980, CALME = 800
export function nouveau() { return { de: 0, dit: false } }
export function mesure(e, t, a, g) {
  if (!a || !g) return false
  const rot = Math.sqrt(g.x * g.x + g.y * g.y + g.z * g.z), acc = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z) / G
  if (Math.abs(a.x) > 0.75 * G || rot > 200) e.dit = false
  if (Math.abs(a.x) >= 0.5 * G || acc < 0.85 || acc > 1.15 || rot > 45) { e.de = 0; return false }
  if (!e.de) e.de = t
  if (e.dit || t - e.de < CALME) return false
  e.dit = true; return true
}
