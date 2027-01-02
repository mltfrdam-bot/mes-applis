// Règles, trajectoires, adversaire. Aucune dépendance à l'affichage.
// Terrain en mètres : joueur côté z > 0, adversaire côté z < 0, filet en z = 0.
export const LIGNE = 11.885, DEMI = 4.115, FILET = 0.914, ZJ = 11.3, ZA = -11.6, PORTEE = 0.8, HANCHE = 0.95, AVANCE = 1.6;
export const POSES = { droiteLoin: 'Bien à droite', droite: 'À droite', moi: 'Sur toi', devant: 'Devant', gauche: 'À gauche', gaucheLoin: 'Bien à gauche' };
export const NIVEAUX = {
  facile: { nom: 'Facile', vol: [1.35, 1.6], fenetre: 0.32, pas: 0, gain: 0, course: 2.6, faute: 0.16, effets: 0.1, faible: 0, large: 1.8, aide: true },
  moyen: { nom: 'Moyen', vol: [1.05, 1.35], fenetre: 0.24, pas: 0.7, gain: 1.6, course: 3.5, faute: 0.1, effets: 0.35, faible: 0.25, large: 2.8, aide: true },
  avance: { nom: 'Avancé', vol: [0.78, 1.1], fenetre: 0.17, pas: 1.1, gain: 2.2, course: 4.5, faute: 0.05, effets: 0.6, faible: 0.5, large: 3.6, aide: false },
};
const G = { plat: 9.8, lift: 13, slice: 7.6 }, REB = { plat: [0.74, 0.74], lift: [0.8, 0.8], slice: [0.55, 0.66] };
const lim = (v, a, b) => Math.max(a, Math.min(b, v));

// Trajectoire : p0 -> rebond (bx,bz) en T secondes, puis un second arc.
export function trajectoire(p0, bx, bz, T, effet, t0, filet = false) {
  const g = G[effet], [ev, eh] = REB[effet], r = 0.04;
  let vy;
  for (let i = 0; i < 30; i++) {
    vy = (r - p0.y + 0.5 * g * T * T) / T;
    const tn = T * (0 - p0.z) / (bz - p0.z), yn = p0.y + vy * tn - 0.5 * g * tn * tn;
    if (filet || yn > FILET + 0.15) break;
    T *= 1.04;
  }
  const vx = (bx - p0.x) / T, vz = (bz - p0.z) / T, tn = -p0.z / vz;
  const v1 = Math.min(5.2, -(vy - g * T) * ev), T2 = 2 * v1 / 9.8;
  const s = { t0, T, T2, effet, filet, tn, p0, bx, bz, kmh: Math.hypot(vx, vz) * 3.6, vz };
  s.pos = t => {
    let d = Math.max(0, t - t0);
    if (filet && d > tn) { // la balle tombe au pied du filet
      const k = d - tn, h = 0.6;
      return { x: p0.x + vx * tn, y: Math.max(r, h - 4.9 * k * k), z: -Math.sign(vz) * Math.min(0.5, 0.15 + k * 0.5) };
    }
    if (filet) return { x: p0.x + vx * d, y: p0.y + (0.6 - p0.y) * (d / tn) + 1.2 * (d / tn) * (1 - d / tn), z: p0.z + vz * d };
    if (d <= T) return { x: p0.x + vx * d, y: p0.y + vy * d - 0.5 * g * d * d, z: p0.z + vz * d };
    d -= T;
    return { x: bx + vx * eh * d, y: Math.max(r, r + v1 * d - 4.9 * d * d), z: bz + vz * eh * d };
  };
  s.tPlan = z => t0 + T + (z - bz) / (vz * eh);
  return s;
}

// même trajectoire, au ralenti (k < 1)
export function ralentit(s, k) {
  const t0 = s.t0; return { ...s, T: s.T / k, T2: s.T2 / k, tn: s.tn / k, pos: t => s.pos(t0 + (t - t0) * k), tPlan: z => t0 + (s.tPlan(z) - t0) / k };
}
export const VITESSES = { ralenti: 0.6, lent: 0.8, normal: 1 }, ZR = -7;
export const ECARTS = { pres: 1.6, loin: 2.4, tresloin: 3.2 }; // droite puis gauche : distance de la balle au milieu (m)

export class Partie {
  constructor({ niveau = 'moyen', mode = 'match', jeux = 3, main = 1, retard = { cd: 0.1, rv: 0.1 }, balles = 20, echelle = null, lieu = 'milieu', vitesse = 'lent', depl = 2, ecartBalle = 'pres', autoRetard = false, rnd = Math.random, evt = () => {} }) {
    Object.assign(this, { mode, jeux, main, retard, balles, echelle, lieu, vitesse, ecartBalle, autoRetard, rnd, evt });
    this.cle = niveau; this.N = { ...NIVEAUX[niveau] };
    if (mode === 'reglage') Object.assign(this.N, { vol: [1.4, 1.4], fenetre: 0.75, pas: 0, gain: 0, effets: 0, large: 1, aide: true });
    if (mode === 'robot') Object.assign(this.N, { fenetre: 0.5, pas: 0, gain: 0.5, effets: 0, aide: true });
    if (mode === 'pose') Object.assign(this.N, { fenetre: 0.5, pas: 0, effets: 0, aide: false });
    this.av = 0; // pas vers le filet, en mètres sur le court
    if (this.dos) this.N.gain = 0.5 * depl; // pas est en demi-mètres
    this.journal = [];
    this.phase = 'attente'; this.tPhase = null; this.balle = null;
    this.pts = [0, 0]; this.jx = [0, 0]; this.fini = null;
    this.adv = { x: 0, de: 0, vers: 0, t0: 0, t1: 1 };
    this.autoX = 0; this.auto = { de: 0, vers: 0, t0: 0, t1: 1 }; this.pas = 0;
    this.st = { cd: cote(), rv: cote(), echange: 0, echangeMax: 0, lances: 0, avant: 0, coups: [] };
    this.ecarts = { cd: [], rv: [] };
  }
  get dos() { return this.mode === 'robot' || this.mode === 'pose'; } // on se voit de dos, sur la ligne de fond
  get xJ() { if (this.dos) return lim(this.pas * this.N.gain, -4, 4); return lim(this.autoX + lim(this.pas * this.N.gain, -2, 2), -5, 5); }
  al(a, b) { return a + (b - a) * this.rnd(); }
  signe(c) { return (c === 'cd' ? 1 : -1) * this.main; }

  tick(t) {
    if (this.fini) return;
    this.t = t;
    if (this.tPhase === null) this.tPhase = t + 1.5;
    this.adv.x = glisse(this.adv, t); this.autoX = glisse(this.auto, t);
    if (this.phase === 'attente' && t >= this.tPhase) this.engage(t);
    else if (this.phase === 'versJoueur' && t > this.tc + this.N.fenetre + this.retard[this.cote] + 0.12) this.rate(t);
    else if (this.phase === 'versAdv' && t >= this.tc) this.tourAdv(t);
    else if (this.phase === 'finPoint' && t >= this.tPhase) this.conclut(t);
  }
  choixCote() {
    if (this.mode === 'robot') return this.lieu === 'rv' || this.lieu === 'dg' && this.st.lances % 2 ? 'rv' : 'cd';
    if (this.mode === 'cd' || this.mode === 'rv') return this.mode;
    if (this.mode === 'alterne' || this.mode === 'reglage') return this.st.lances % 2 ? 'rv' : 'cd';
    const r = c => { const s = this.st[c]; return s.n > 2 ? s.ok / s.n : 0.7; };
    const faible = r('cd') < r('rv') ? 'cd' : 'rv';
    if (this.rnd() < this.N.faible) return faible;
    return this.rnd() < 0.5 ? 'cd' : 'rv';
  }
  engage(t) {
    if (this.mode === 'robot') return this.lance(t);
    if (this.mode === 'pose') return this.pose(t);
    this.st.echange = 0; this.adv.de = this.adv.vers = this.adv.x;
    this.versJoueur(t, { x: this.adv.x + 0.4, y: 1.1, z: ZA }, true);
  }
  // balle immobile à hauteur du bassin : pas de chrono, on va se placer et on frappe
  pose(t) {
    if (!this.ordre?.length) { const l = Object.keys(POSES); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } if (l.at(-1) === this.nom) l.reverse(); this.ordre = l; }
    const n = this.nom = this.ordre.pop(), D = ECARTS[this.ecartBalle] - PORTEE, px = { droiteLoin: D, droite: D / 2, gauche: -D / 2, gaucheLoin: -D }[n] || 0;
    if (n === 'devant') this.devant = this.devant === 'cd' ? 'rv' : 'cd';
    this.cote = n === 'moi' ? null : n === 'devant' ? this.devant : px * this.main > 0 ? 'cd' : 'rv';
    this.avVoulu = n === 'devant' ? AVANCE : 0; this.zones = this.cote ? [px] : [-PORTEE, PORTEE];
    const c = this.contact = { x: this.cote ? px + this.signe(this.cote) * PORTEE : 0, y: HANCHE, z: ZJ - this.avVoulu };
    this.balle = { pos: () => ({ ...c }), t0: t, T: 0, bx: c.x, bz: c.z }; this.tPose = t; this.essais = 0; this.st.lances++; this.tc = t;
    this.phase = 'posee'; this.evt('posee', { nom: n, cote: this.cote });
  }
  frappePosee(g, t) {
    if (t - this.tPose < 0.6) return false;
    const c = this.cote || g.cote, place = (this.contact.x - this.xJ) * this.signe(c), ez = this.av - this.avVoulu, bonCote = g.cote === c;
    if (place < 0.1 || place > 1.6 || Math.abs(ez) > 1.1) { this.essais++; this.evt('horsPortee', { place, ez, cote: c }); return false; }
    const st = this.st[c], bien = bonCote && place >= 0.45 && place <= 1.15 && Math.abs(ez) < 0.7, effet = g.montee > 0.35 ? 'lift' : g.montee < -0.3 ? 'slice' : 'plat';
    st.n++; if (bien) st.ok++; st.v.push(g.vitesse); st[effet]++;
    const j = { tc: g.t, nom: this.nom, cote: g.cote, attendu: c, place, ez, bien, vitesse: g.vitesse, effet, essais: this.essais, attente: g.t - this.tPose }; this.journal.push(j);
    this.balle = trajectoire({ ...this.contact }, lim(-this.contact.x * 0.6 + this.al(-1, 1), -3.4, 3.4), -this.al(7, 10), 1.25, effet, t);
    this.evt('frappePosee', { ...j, j, bonCote, kmh: this.balle.kmh }); this.point(0, '', t + 1.3, true); return true;
  }
  // robot : toujours exactement la même balle
  lance(t) {
    this.cote = this.choixCote(); this.st.lances++; this.hors = null; this.besoin = 0;
    const s = this.signe(this.cote), cx = this.lieu === 'milieu' ? 0 : s * (this.lieu === 'dg' ? ECARTS[this.ecartBalle] : PORTEE), fait = bz => ralentit(trajectoire({ x: 0, y: 1, z: ZR }, cx * (bz - ZR) / (ZJ - ZR), bz, 1.15, 'plat', t), VITESSES[this.vitesse]);
    // le rebond est choisi pour que la balle redescende à hauteur du bassin quand elle arrive au joueur
    let bz = 7.4; for (let i = 0; i < 60; i++) { const b = fait(bz); if (b.pos(b.tPlan(ZJ)).y <= HANCHE) break; bz -= 0.03; }
    this.balle = fait(bz);
    this.tc = this.balle.tPlan(ZJ); this.contact = this.balle.pos(this.tc);
    this.zones = this.lieu === 'milieu' ? [-PORTEE, PORTEE] : [this.contact.x - s * PORTEE]; // où se placer
    this.phase = 'versJoueur'; this.evt('frappeAdv', { effet: 'plat', robot: true });
  }
  versJoueur(t, p0, engagement) {
    const N = this.N, c = this.cote = this.choixCote(), s = this.signe(c);
    this.st.lances++; this.hors = null;
    const cx = lim(s * this.al(-0.3, N.large), -3.7, 3.7);
    const effet = this.rnd() < N.effets ? (this.rnd() < 0.6 ? 'lift' : 'slice') : 'plat';
    let T = this.al(...N.vol); if (engagement) T = Math.max(T, N.vol[1]); if (effet === 'slice') T *= 1.15;
    const bz = this.al(7, 9.3), k = (bz - p0.z) / (ZJ - p0.z);
    this.balle = trajectoire(p0, p0.x + (cx - p0.x) * k, bz, T, effet, t);
    this.tc = this.balle.tPlan(ZJ); this.contact = this.balle.pos(this.tc);
    // le jeu déplace le joueur ; le reste est à faire avec un vrai pas
    const ideal = this.contact.x - s * PORTEE, besoin = s * N.pas * (N.pas ? this.al(0.4, 1) : 0);
    this.besoin = besoin;
    this.auto = { de: this.autoX, vers: ideal - besoin, t0: t + 0.1, t1: t + 0.1 + (this.tc - t) * 0.65 };
    this.adv.de = this.adv.x; this.adv.vers = this.al(-0.5, 0.5); this.adv.t0 = t + 0.25; this.adv.t1 = t + 0.25 + Math.max(0.3, Math.abs(this.adv.vers - this.adv.x) / N.course);
    this.phase = 'versJoueur'; this.evt('frappeAdv', { effet, engagement });
  }
  // geste : {t, cote, vitesse, montee}. Renvoie true s'il touche la balle.
  frappe(g, t) {
    if (this.phase === 'posee') return this.frappePosee(g, t);
    if (this.phase !== 'versJoueur') return false;
    if (this.mode === 'robot' && this.lieu === 'milieu') this.cote = g.cote;
    const N = this.N, brut = g.t - this.tc;
    // premières frappes avec le robot : elles servent à mesurer le retard de l'appareil
    let reglage = 0;
    if (this.autoRetard && Math.abs(brut) < 0.5) {
      const e = this.ecarts.cd; e.push(brut); reglage = e.length; const r = lim(mediane(e), -0.1, 0.4); this.retard = { cd: r, rv: r };
      if (e.length >= 5) { this.autoRetard = false; this.evt('retard', this.retard); }
    }
    const dt = brut - this.retard[g.cote];
    if (Math.abs(dt) > N.fenetre) { if (dt < 0 && dt > -0.7) this.tropTot = true; if (this.hors == null || Math.abs(dt) < Math.abs(this.hors)) this.hors = dt; return false; }
    const st = this.st[this.cote], bonCote = g.cote === this.cote;
    st.n++; st.v.push(g.vitesse); this.tropTot = false;
    if (this.mode === 'reglage' && bonCote) this.ecarts[g.cote].push(brut);
    const cotePlace = (this.contact.x - this.xJ) * this.signe(this.cote); // distance à la balle, côté raquette
    const ecart = Math.abs(this.xJ + this.signe(this.cote) * PORTEE - this.contact.x);
    const fT = 1 - Math.abs(dt) / N.fenetre, fP = lim(1 - (ecart - 0.45) / 1.3, 0, 1);
    let q = (0.25 + 0.75 * Math.sqrt(fT)) * (0.35 + 0.65 * fP) * (bonCote ? 1 : 0.5);
    st.dt.push(dt);
    const effet = g.montee > 0.35 ? 'lift' : g.montee < -0.3 ? 'slice' : 'plat';
    const ech = this.echelle?.[g.cote], force = ech ? lim(0.1 + 0.8 * (g.vitesse - ech[0]) / (ech[1] - ech[0]), 0, 1) : lim((g.vitesse - 4) / 14, 0, 1);
    // tôt = balle croisée, tard = balle décroisée, comme en vrai
    let cible = dt / N.fenetre * 4.5 * this.signe(g.cote) + this.al(-1, 1) * (1 - q) * 1.5;
    let T = 1.5 - 0.65 * force - 0.1 * q + (effet === 'slice' ? 0.15 : 0);
    let bz = -lim(this.al(7.2, 9.6) + (force > 0.6 && effet === 'plat' ? this.al(0, 2.6) * force : 0) + (1 - q) * this.al(-3, 2.5), 3.5, 14);
    this.journal.push({ tc: this.tc, cote: g.cote, attendu: this.cote, dt, vitesse: g.vitesse, effet, reglage, place: cotePlace });
    const facile = this.mode === 'robot' || this.cle === 'facile' || this.mode === 'reglage';
    const filet = this.rnd() < (facile ? 0.1 : 0.45) * (1 - q) * (effet === 'lift' ? 0.6 : 1);
    if (facile) { cible = lim(cible, -3.6, 3.6); bz = Math.max(bz, -11); }
    const p = this.balle.pos(Math.max(t, this.tc)); p.y = lim(p.y, 0.5, 1.4); p.z = ZJ;
    this.balle = trajectoire(p, cible, bz, T, effet, t, filet);
    const bon = !filet && Math.abs(cible) <= DEMI + 0.03 && bz >= -LIGNE - 0.03;
    // attendu, geste vu, écart de temps (ms), écart de place (m), vitesse, résultat
    this.st.coups.push([this.cote, g.cote, Math.round(dt * 1000), +ecart.toFixed(1), +g.vitesse.toFixed(1), filet ? 'filet' : bon ? 'bon' : Math.abs(cible) > DEMI + 0.03 ? 'large' : 'long']); this.hors = null;
    if (bon) { st.ok++; this.st.echange++; this.st.echangeMax = Math.max(this.st.echangeMax, this.st.echange); }
    st[effet]++;
    this.auto = { de: this.autoX, vers: 0, t0: t + 0.1, t1: t + 1 }; this.besoin = 0;
    this.evt('frappeJoueur', { reglage, place: cotePlace, dt, q, effet, bon, filet, bonCote, cote: g.cote, attendu: this.cote, ecart, vitesse: g.vitesse, kmh: this.balle.kmh });
    if (!bon) { this.point(1, filet ? 'Filet' : 'Dehors', t + (filet ? this.balle.tn + 0.5 : this.balle.T + 0.2)); return true; }
    // l'adversaire court
    const tc = this.balle.tPlan(ZA), x = this.balle.pos(tc).x, dispo = tc - t - 0.28, dist = Math.abs(x - 0.4 - this.adv.x);
    this.pression = dist / Math.max(0.05, dispo * N.course);
    this.tc = tc; this.contact = this.balle.pos(tc);
    const atteint = Math.min(1, 1 / this.pression);
    this.adv.de = this.adv.x; this.adv.vers = this.adv.x + (x - 0.4 - this.adv.x) * atteint; this.adv.t0 = t + 0.28; this.adv.t1 = Math.max(t + 0.5, this.adv.t0 + Math.min(dispo, dist / N.course));
    this.phase = 'versAdv';
    return true;
  }
  tourAdv(t) {
    if (this.mode !== 'match') { // entraînement : nouvelle balle après chaque frappe
      this.point(0, 'Bien', t + 0.3, true); return;
    }
    if (this.pression > 1) { this.st.avant++; this.point(0, 'Point gagnant !', t + 0.8); return; }
    const p = { x: this.contact.x, y: lim(this.contact.y, 0.6, 1.5), z: ZA };
    if (this.rnd() < this.N.faute + Math.max(0, this.pression - 0.6) * 0.8) {
      const filet = this.rnd() < 0.5;
      this.balle = trajectoire(p, this.al(-3, 3), filet ? 8 : 13.2, 1.1, 'plat', t, filet);
      this.evt('frappeAdv', { effet: 'plat' });
      this.point(0, filet ? "Filet de l'adversaire" : 'Dehors, ta balle', t + (filet ? this.balle.tn + 0.5 : this.balle.T + 0.15)); return;
    }
    this.versJoueur(t, p, false);
  }
  rate(t) {
    const s = this.st[this.cote]; s.n++; s.rates++;
    this.st.coups.push([this.cote, null, this.hors == null ? null : Math.round(this.hors * 1000), null, null, this.hors == null ? 'non vu' : this.hors < 0 ? 'trop tot' : 'trop tard']);
    this.journal.push({ tc: this.tc, cote: null, attendu: this.cote, dt: this.hors, rate: true }); this.hors = null;
    this.evt('rate', { tropTot: !!this.tropTot }); this.point(1, this.tropTot ? 'Trop tôt' : 'Balle manquée', t + 0.5); this.tropTot = false;
  }
  point(qui, texte, quand, muet) { this.phase = 'finPoint'; this.tPhase = quand; this.res = { qui, texte, muet }; }
  conclut(t) {
    const { qui, texte, muet } = this.res; this.balle = null; this.besoin = 0;
    this.auto = { de: this.autoX, vers: 0, t0: t, t1: t + 0.8 };
    let annonce = texte, pause = 2.2;
    if (this.mode === 'match') {
      const p = this.pts; p[qui]++;
      if (p[qui] >= 4 && p[qui] - p[1 - qui] >= 2) {
        this.jx[qui]++; this.pts = [0, 0]; pause = 3.2;
        if (this.jx[qui] >= this.jeux) this.fini = qui === 0 ? 'gagne' : 'perdu';
      }
    } else {
      pause = this.mode === 'pose' ? 1.4 : this.mode === 'robot' ? 1.6 : this.mode === 'reglage' ? 1.2 : { facile: 1.4, moyen: 1, avance: 0.6 }[this.cle];
      if (this.st.lances >= this.balles) this.fini = 'termine';
    }
    this.phase = 'attente'; this.tPhase = t + pause;
    this.evt('point', { qui, texte: annonce, muet, jeu: this.mode === 'match' && !this.pts[0] && !this.pts[1] });
    if (this.fini) this.evt('fin', { resultat: this.fini });
  }
  score() {
    const [a, b] = this.pts, n = ['0', '15', '30', '40'];
    if (a >= 3 && b >= 3) return a === b ? ['40', '40'] : a > b ? ['Av.', '40'] : ['40', 'Av.'];
    return [n[a], n[b]];
  }
  decale(d) { // après une pause
    for (const o of [this.adv, this.auto]) { o.t0 += d; o.t1 += d; }
    if (this.tPhase !== null) this.tPhase += d; if (this.tc) this.tc += d; if (this.tPose) this.tPose += d;
    if (this.balle) { const q = this.balle.pos; this.balle = { ...this.balle, pos: t => q(t - d) }; }
  }
}
const cote = () => ({ n: 0, ok: 0, rates: 0, plat: 0, lift: 0, slice: 0, dt: [], v: [] });
const glisse = (o, t) => { const k = lim((t - o.t0) / Math.max(0.01, o.t1 - o.t0), 0, 1); return o.de + (o.vers - o.de) * k * (2 - k); };
export const mediane = l => { if (!l.length) return null; const s = [...l].sort((a, b) => a - b); return s[s.length >> 1]; };
export function conseils(st, niveau) {
  const r = [], f = NIVEAUX[niveau].fenetre;
  for (const [c, nom] of [['cd', 'Coup droit'], ['rv', 'Revers']]) {
    const s = st[c], m = mediane(s.dt); if (s.n < 5) continue;
    if (m < -f * 0.3) r.push(`${nom} : tu frappes trop tôt, laisse venir la balle.`);
    else if (m > f * 0.3) r.push(`${nom} : tu frappes en retard, prépare la raquette dès que l'adversaire touche la balle.`);
    if (s.rates > s.n * 0.35) r.push(`${nom} : beaucoup de balles manquées, fais un geste plus ample et plus franc.`);
    if (s.lift < s.dt.length * 0.25 && s.ok < s.n * 0.6 && s.dt.length > 4) r.push(`${nom} : termine le geste plus haut pour lifter, tu feras moins de fautes.`);
  }
  const a = st.cd, b = st.rv;
  if (a.n >= 5 && b.n >= 5 && Math.abs(a.ok / a.n - b.ok / b.n) > 0.15) r.push(`À travailler en priorité : le ${a.ok / a.n < b.ok / b.n ? 'coup droit' : 'revers'}.`);
  return r.length ? r : ['Pas de défaut net sur cette séance. Essaie le niveau au-dessus ou une séance plus longue.'];
}
