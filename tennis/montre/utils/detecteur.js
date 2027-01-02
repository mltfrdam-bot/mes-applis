// Analyse du poignet, sans dépendance à la montre (testable sur ordinateur).
// a en cm/s², g en degrés/s, t en ms. L'axe x de la montre suit l'avant-bras.
const G = 980
export class Detecteur {
  constructor(evt, { seuil = 450 } = {}) { this.evt = evt; this.seuil = seuil; this.calme = 0; this.pretEnvoye = false; this.coup = null; this.dernier = -1e9 }
  ajoute(t, a, g) {
    const rot = Math.sqrt(g.x * g.x + g.y * g.y + g.z * g.z), acc = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z) / G
    // frappe : forte rotation du poignet ; on garde le sommet
    if (this.coup) {
      const c = this.coup
      if (rot > c.rot) { c.rot = rot; c.t = t }
      if (acc > c.acc) c.acc = acc
      if (rot < this.seuil * 0.5 || t - c.debut > 500) { this.coup = null; this.dernier = t; this.pretEnvoye = false; this.evt({ type: 'frappe', t: c.t, rot: Math.round(c.rot), acc: Math.round(c.acc * 10) / 10 }) }
      return
    }
    if (rot > this.seuil && t - this.dernier > 400) { this.coup = { debut: t, t, rot, acc }; this.calme = 0; return }
    // bras en place : avant-bras à peu près horizontal et immobile pendant 0,8 s
    const place = Math.abs(a.x) < 0.5 * G && acc > 0.85 && acc < 1.15 && rot < 45
    if (!place) { this.calme = 0; if (Math.abs(a.x) > 0.75 * G) this.pretEnvoye = false; return }
    if (!this.calme) this.calme = t
    if (!this.pretEnvoye && t - this.calme >= 800) { this.pretEnvoye = true; this.evt({ type: 'pret', t }) }
  }
}
