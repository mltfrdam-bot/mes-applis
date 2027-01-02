// Analyse du geste à partir des points du corps (MediaPipe Pose, 33 points).
// Repère : x positif = droite du joueur, y positif = haut, unité = longueur du buste (~0,5 m).
export const BUSTE_M = 0.5;
const BAS = -0.35;
export class Geste {
  constructor({ main = 1, seuil = 3, metre = 1 } = {}) { this.metre = metre; this.main = main; this.seuil = seuil; this.h = []; this.buste = 0; this.dernier = -1e9; this.enCours = null; this.leve = 0; this.hautVu = -1e9; this.pos = null; }
  // pts : points normalisés 0..1 ; ratio = largeur/hauteur ; t en secondes. Renvoie une frappe ou null.
  ajoute(pts, ratio, t) {
    const vis = i => pts[i].visibility ?? 1;
    const ep = mil(pts[11], pts[12]), ha = mil(pts[23], pts[24]);
    const b = Math.hypot((ep.x - ha.x) * ratio, ep.y - ha.y);
    this.complet = Math.min(vis(11), vis(12), vis(23), vis(24)) > 0.5 && b > 0.08 && ha.y < 1;
    if (!this.complet) { this.h.length = 0; this.enCours = null; this.enGarde = false; this.garde = 0; if (t - this.hautVu > 0.35) this.leve = 0; return null; }
    this.buste = this.buste ? this.buste + (b - this.buste) * 0.05 : b;
    const u = this.buste, p = pts[this.main > 0 ? 16 : 15];
    const x = -(p.x - ha.x) * ratio / u * this.main, y = -(p.y - ep.y) / u;
    // position du corps dans la pièce, en mètres (estimation)
    this.nez = pts[0].y;
    // placement : les pieds s'ils sont visibles (se pencher ne compte pas comme un pas), sinon les hanches
    const pieds = pts[27] && vis(27) > 0.5 && vis(28) > 0.5 && Math.max(pts[27].y, pts[28].y) < 0.98, bx = pieds ? (pts[27].x + pts[28].x) / 2 : ha.x, c = -(bx - 0.5) * ratio / u * BUSTE_M * this.metre;
    this.pieds = !!pieds; this.bv = this.bv ? this.bv + (b - this.bv) * 0.15 : b; this.dist = BUSTE_M * this.metre / (this.bv * 0.83); // distance à la caméra (estimation, angle de vue de 45°)
    this.place = ratio / 2 / u * BUSTE_M * this.metre - 0.25; // place visible de chaque côté du milieu de l'image, en mètres
    this.corps = this.corps === undefined || t - this.tc > 0.5 ? c : this.corps + (c - this.corps) * (1 - Math.exp(-(t - this.tc) / 0.1)); this.tc = t;
    // en position : main devant soi, entre la taille et l'épaule, presque immobile
    const place = y > -0.85 && y < 0.15 && (this.v || 0) < 1.5; if (!place) this.garde = 0; else this.garde ||= t;
    this.enGarde = !!this.garde && t - this.garde > 0.8;
    this.pos = { corps: this.corps, mx: x * this.main, my: y, dx: 0, dy: 1 };
    const co = pts[this.main > 0 ? 14 : 13]; // sens de l'avant-bras
    if (vis(this.main > 0 ? 14 : 13) > 0.3) { this.pos.dx = -(p.x - co.x) * ratio / u; this.pos.dy = -(p.y - co.y) / u; }
    const nez = pts[0], haut = Math.min(pts[15].y, pts[16].y) < nez.y - 0.05 * u;
    if (haut) { this.hautVu = t; this.leve ||= t; } else if (t - this.hautVu > 0.35) this.leve = 0;
    const h = this.h;
    if (h.length && t - h[h.length - 1].t > 0.25) { h.length = 0; this.enCours = null; }
    h.push({ t, x, y });
    while (h.length > 1 && t - h[0].t > 0.5) h.shift();
    if (h.length < 3) { this.v = 0; return null; }
    // vitesse sur 0,1 s, interpolée : même mesure à 15 ou à 60 images/s
    const a = avant(h, t - 0.1), vx = (x - a.x) / (t - a.t), vy = (y - a.y) / (t - a.t), v = this.v = Math.hypot(vx, vy);
    if (this.enCours) {
      const e = this.enCours, sens = e.cote === 'cd' ? -1 : 1;
      if (v > e.v) e.v = v;
      if ((x - e.xf) * sens > 0) { e.xf = x; e.yf = y; }
      const fini = v < e.v * 0.8 || t - e.debut > 0.13;
      if (!fini) return null;
      // une vraie frappe traverse devant le corps ; une préparation non
      if (Math.abs(e.xf - e.x0) < 0.55) { if (vx * sens < this.seuil * 0.4) this.enCours = null; return null; }
      // La boucle de préparation traverse aussi, mais main basse. Une frappe finit haut (ou part de haut si elle est coupée).
      if (e.yf < BAS && e.y0 < -0.1) { if (t - e.debut > 0.4) this.enCours = null; return null; }
      this.enCours = null; this.dernier = t; this.dernierCote = e.cote;
      return { t: passage(h, e.cote === 'cd' ? 0.3 : 0.1, sens) ?? (t + a.t) / 2, cote: e.cote, vitesse: e.v, montee: Math.max(-1.5, Math.min(1.5, (e.yf - e.y0) / Math.max(0.3, Math.abs(e.xf - e.x0)))) };
    }
    // coup droit : la main part du côté raquette et traverse ; revers : l'inverse.
    // Le retour en garde se fait en descendant : on exige alors un geste plus rapide.
    if (Math.abs(vx) < this.seuil * (vy < 0 ? 1.7 : 1)) return null;
    const cote = vx < 0 ? 'cd' : 'rv';
    const dep = h.reduce((m, q) => (cote === 'cd' ? q.x >= m.x : q.x <= m.x) ? q : m, h[0]);
    if (cote === 'cd' ? dep.x < 0.3 : dep.x > -0.1) return null;
    if (t - this.dernier < (cote === this.dernierCote ? 0.35 : 0.8)) return null;
    this.enCours = { cote, debut: t, v, x0: dep.x, y0: dep.y, xf: x, yf: y };
    return null;
  }
}
function avant(h, t) {
  let i = h.length - 2; while (i > 0 && h[i].t > t) i--;
  const a = h[i], b = h[i + 1], k = Math.max(0, Math.min(0.9, (t - a.t) / (b.t - a.t)));
  return { t: a.t + (b.t - a.t) * k, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}
// instant où la main passe devant le corps, plus fin que l'écart entre deux images
function passage(h, x, sens) {
  for (let i = h.length - 1; i > 0; i--) { const a = h[i - 1], b = h[i]; if ((a.x - x) * sens <= 0 && (b.x - x) * sens > 0) return a.t + (b.t - a.t) * (x - a.x) / (b.x - a.x); }
  return null;
}
const mil = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
