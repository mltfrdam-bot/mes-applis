// Analyse du geste à partir des points du corps (MediaPipe Pose, 33 points).
// Repère : x positif = droite du joueur, y positif = haut, unité = longueur du buste (~0,5 m).
export const BUSTE_M = 0.5;
export class Geste {
  constructor({ main = 1, seuil = 5 } = {}) { this.main = main; this.seuil = seuil; this.h = []; this.buste = 0; this.dernier = -1e9; this.enCours = null; this.leve = 0; this.hautVu = -1e9; this.pos = null; }
  // pts : points normalisés 0..1 ; ratio = largeur/hauteur ; t en secondes. Renvoie une frappe ou null.
  ajoute(pts, ratio, t) {
    const vis = i => pts[i].visibility ?? 1;
    const ep = mil(pts[11], pts[12]), ha = mil(pts[23], pts[24]);
    const b = Math.hypot((ep.x - ha.x) * ratio, ep.y - ha.y);
    this.complet = Math.min(vis(11), vis(12), vis(23), vis(24)) > 0.5 && b > 0.08 && ha.y < 1;
    if (!this.complet) { this.h.length = 0; this.enCours = null; if (t - this.hautVu > 0.35) this.leve = 0; return null; }
    this.buste = this.buste ? this.buste + (b - this.buste) * 0.05 : b;
    const u = this.buste, p = pts[this.main > 0 ? 16 : 15];
    const x = -(p.x - ha.x) * ratio / u * this.main, y = -(p.y - ep.y) / u;
    // position du corps dans la pièce, en mètres (estimation)
    this.pos = { corps: -(ha.x - 0.5) * ratio / u * BUSTE_M, mx: x * this.main, my: y, dx: 0, dy: 1 };
    const co = pts[this.main > 0 ? 14 : 13]; // sens de l'avant-bras
    if (vis(this.main > 0 ? 14 : 13) > 0.3) { this.pos.dx = -(p.x - co.x) * ratio / u; this.pos.dy = -(p.y - co.y) / u; }
    const nez = pts[0], haut = Math.min(pts[15].y, pts[16].y) < nez.y - 0.05 * u;
    if (haut) { this.hautVu = t; this.leve ||= t; } else if (t - this.hautVu > 0.35) this.leve = 0;
    const h = this.h;
    if (h.length && t - h[h.length - 1].t > 0.25) { h.length = 0; this.enCours = null; }
    h.push({ t, x, y });
    while (h.length > 1 && t - h[0].t > 0.5) h.shift();
    if (h.length < 3) return null;
    const a = h[h.length - 3], vx = (x - a.x) / (t - a.t), vy = (y - a.y) / (t - a.t), v = Math.hypot(vx, vy);
    this.v = v;
    if (this.enCours) {
      const e = this.enCours;
      if (v > e.v) Object.assign(e, { v, t: (t + a.t) / 2 });
      if (v < e.v * 0.8 || t - e.debut > 0.13) {
        this.enCours = null; this.dernier = t; this.dernierCote = e.cote;
        const dx = x - e.x0, dy = y - e.y0;
        return { t: e.t, cote: e.cote, vitesse: e.v, montee: Math.max(-1.5, Math.min(1.5, dy / Math.max(0.3, Math.abs(dx)))) };
      }
      return null;
    }
    if (Math.abs(vx) < this.seuil) return null;
    // coup droit : la main part du côté raquette et traverse ; revers : l'inverse
    const cote = vx < 0 ? 'cd' : 'rv';
    const dep = h.reduce((m, q) => (cote === 'cd' ? q.x > m.x : q.x < m.x) ? q : m, h[0]);
    if (cote === 'cd' ? dep.x < 0.3 : dep.x > -0.1) return null;
    // le retour en garde après une frappe n'est pas une nouvelle frappe
    if (t - this.dernier < (cote === this.dernierCote ? 0.35 : 0.8)) return null;
    this.enCours = { cote, debut: t, v, t: (t + a.t) / 2, x0: dep.x, y0: dep.y };
    return null;
  }
}
const mil = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
