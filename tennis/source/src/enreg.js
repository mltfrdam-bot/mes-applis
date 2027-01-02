// Séance guidée : on demande des gestes connus, puis on vérifie ce que l'analyse a compris.
import { Geste, BUSTE_M } from './geste.js';
const PTS = [0, 11, 12, 13, 14, 15, 16, 23, 24], r4 = v => Math.round(v * 1e4) / 1e4;
export const COTES = { cd: 'Coup droit', rv: 'Revers' }, FORCES = { doux: 'doucement', moyen: 'moyen', fort: 'fort' };
const AVANT = 2.1, APRES = 2.0;
const med = l => l.length ? [...l].sort((a, b) => a - b)[l.length >> 1] : null, moy = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : null;
export function plan(tours = 3) {
  const l = [{ calme: 'immobile', texte: 'Ne bouge pas', dure: 5 }, { calme: 'appuis', texte: 'Petits pas sur place, sans frapper', dure: 6 }];
  for (let n = 1; n <= tours; n++) for (const cote in COTES) for (const force in FORCES) l.push({ cote, force, tour: n, texte: `${COTES[cote]}, ${FORCES[force]}` });
  return l;
}
export class Enreg {
  constructor({ main = 1, seuil = 3, evt = () => {}, etapes = plan() }) { Object.assign(this, { main, seuil, evt, etapes }); this.i = -1; this.seqs = []; this.t1 = 0; this.reprises = 0; }
  tick(t) {
    if (this.fini) return;
    if (this.i < 0) { this.t1 ||= t + 1; if (t < this.t1) return; return this.suivante(t); }
    const e = this.etapes[this.i];
    if (!e.calme && !this.top && t >= this.t0 + AVANT) { this.top = t; this.evt('top'); }
    if (this.attend ? t >= this.attend : false) return this.suivante(t);
    if (!this.attend && t >= this.t0 + (e.calme ? e.dure + 1.5 : AVANT + APRES)) this.cloture(t);
  }
  suivante(t) {
    this.attend = 0; this.i++;
    if (this.i >= this.etapes.length) { this.fini = true; this.evt('fin'); return; }
    this.t0 = t; this.top = 0; this.seq = { ...this.etapes[this.i], trames: [], buste: this.buste || 0, total: 0 };
    this.evt('consigne', { texte: this.seq.texte, n: this.i + 1, sur: this.etapes.length });
  }
  trame(pts, ratio, t, complet, buste) {
    if (!this.seq || this.attend || this.fini || (this.seq.calme && t < this.t0 + 1.5)) return;
    this.ratio = ratio; if (buste) this.buste = buste; this.seq.total++;
    if (complet) this.seq.trames.push([Math.round((t - this.t0) * 1000), ...PTS.flatMap(i => [r4(pts[i].x), r4(pts[i].y), r4(pts[i].visibility ?? 1)])]);
  }
  cloture(t) {
    const s = this.seq; this.attend = t + 1.1;
    if (s.trames.length < Math.max(8, s.total * 0.6) && this.reprises < 4) { this.reprises++; this.i--; this.evt('vu', { refaire: true }); return; }
    s.topMs = this.top ? Math.round((this.top - this.t0) * 1000) : null; this.seqs.push(s);
    const g = rejoue(s, this.seuil, this.main, this.ratio); this.evt('vu', { calme: s.calme, attendu: s.cote, vus: g });
  }
}
export function rejoue(s, seuil, main, ratio) {
  const g = new Geste({ main, seuil }), out = []; g.buste = s.buste;
  for (const f of s.trames) {
    const p = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0 })); PTS.forEach((i, k) => p[i] = { x: f[1 + 3 * k], y: f[2 + 3 * k], visibility: f[3 + 3 * k] });
    const r = g.ajoute(p, ratio, f[0] / 1000); if (r) out.push(r);
  }
  return out;
}
export function analyse(seqs, main, ratio, seuilAvant) {
  const coups = seqs.filter(s => s.cote), calmes = seqs.filter(s => s.calme);
  const note = th => { let ok = 0, doubles = 0, faux = 0; for (const s of coups) { const g = rejoue(s, th, main, ratio); if (g[0]?.cote === s.cote) ok++; doubles += Math.max(0, g.length - 1); } for (const s of calmes) faux += rejoue(s, th, main, ratio).length; return { th, ok, doubles, faux, n: ok * 2 - doubles - faux * 1.5 }; };
  const essais = []; for (let th = 2; th <= 9; th += 0.5) essais.push(note(th));
  const max = Math.max(...essais.map(e => e.n)), bons = essais.filter(e => e.n === max), avant = note(seuilAvant);
  // on ne change le réglage que s'il fait mieux ; à égalité, le milieu de la bonne plage
  const choisi = avant.n >= max || Math.max(...essais.map(e => e.ok)) < coups.length / 2 ? avant : bons[bons.length >> 1];
  const detail = coups.map(s => { const g = rejoue(s, choisi.th, main, ratio), a = g[0]; return { cote: s.cote, force: s.force, tour: s.tour, vu: a?.cote || null, v: a ? +a.vitesse.toFixed(1) : null, montee: a ? +a.montee.toFixed(2) : null, apresTop: a && s.topMs ? Math.round(a.t * 1000 - s.topMs) : null, nb: g.length }; });
  const vit = {}, echelle = {};
  for (const c in COTES) { vit[c] = {}; for (const f in FORCES) vit[c][f] = moy(detail.filter(d => d.cote === c && d.force === f && d.vu === c).map(d => d.v)); const { doux: a, fort: b } = vit[c]; if (a && b && b > a * 1.2) echelle[c] = [+a.toFixed(1), +b.toFixed(1)]; }
  const ec = seqs.flatMap(s => s.trames.slice(1).map((f, i) => f[0] - s.trames[i][0])).filter(x => x > 0);
  return { seuil: choisi.th, avant, choisi, detail, vit, echelle, fps: ec.length ? Math.round(1000 / moy(ec)) : 0, trou: ec.length ? Math.max(...ec) : 0 };
}
export const kmhMain = v => Math.round(v * BUSTE_M * 3.6);
