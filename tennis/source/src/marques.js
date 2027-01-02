// Pose des marques au sol : reculer assez, trouver le centre, puis s'arrêter aux bonnes distances. Sans affichage, donc testable.
const POSE = 8, CALME = 1.2, JUSTE = 0.06;
const cm = m => Math.round(Math.abs(m) * 20) * 5, cote = m => m > 0 ? 'droite' : 'gauche';
export class Marques {
  // but : distance à atteindre de chaque côté (m) ; dit(texte) : voix ; evt('stop' | 'fin')
  constructor({ but, dit = () => {}, evt = () => {} }) { Object.assign(this, { but, dit, evt }); this.etape = 'recul'; this.l = []; this.marques = {}; this.derDit = -99; this.texte = ''; this.ref = 0; this.debut = null; }
  parle(s, t, force) { if (force || t - this.derDit > 3.5) { this.derDit = t; this.dit(s); } }
  va(e, t) { this.etape = e; this.ok = 0; this.l = []; this.derDit = t - 3; }
  passe(t) { if (this.etape === 'recul') { this.but = Math.max(0.2, Math.floor((this.place - 0.1) * 20) / 20); this.court = true; this.va('centre', t); } }
  cibles() { const c = [['droite', this.but], ['gauche', -this.but]], d = this.max?.[0], g = this.max?.[1]; if (d - this.but > 0.15) c.push(['max droite', d]); if (g - this.but > 0.15) c.push(['max gauche', -g]); return c; }
  // corps, place : mètres (droite du joueur = positif) ; à appeler à chaque image où le corps est vu
  ajoute(corps, place, t) {
    this.corps = corps; this.debut ??= t;
    if (this.etape === 'pose') { if (t < this.finPose) { this.texte = `Pose ta marque : ${this.nom}. ${Math.ceil(this.finPose - t)}`; return; } this.suivante(t); return; }
    if (this.etape === 'fin') return;
    if (this.etape === 'recul') {
      this.place = place; const manque = this.but + 0.1 - place;
      if (manque > 0) { this.ok = 0; this.texte = `Recule encore : la caméra voit ${cm(place)} cm de chaque côté, il en faut ${cm(this.but + 0.1)}.`; this.parle('Recule encore un peu', t); return; }
      this.ok ||= t; this.texte = 'Stop, bonne distance.'; if (t - this.ok > 1) { this.dit('Stop. Bonne distance.'); this.va('centre', t); this.derDit = t; } return;
    }
    this.l.push([t, corps]); while (t - this.l[0][0] > CALME) this.l.shift();
    const v = this.l.map(x => x[1]), calme = t - (this.t0 ?? 0) >= 0 && this.l.length > 4 && t - this.l[0][0] > CALME * 0.8 && Math.max(...v) - Math.min(...v) < 0.08, moy = v.reduce((a, b) => a + b, 0) / v.length;
    const cible = this.etape === 'centre' ? 0 : this.ref + this.cible[1], e = cible - corps, tol = this.etape === 'centre' ? 0.12 : JUSTE;
    if (Math.abs(e) > tol) { const trop = this.etape !== 'centre' && e * this.cible[1] < 0, s = trop ? `Trop loin, reviens de ${Math.max(5, cm(e))} centimètres` : `Encore ${Math.max(5, cm(e))} centimètres à ${cote(e)}`; this.texte = s; this.parle(s, t); return; }
    this.texte = 'Ne bouge plus'; if (!this.ok) { this.ok = t; this.evt('proche'); }
    if (!calme || Math.abs(cible - moy) > tol) return;
    if (this.etape === 'centre') { this.ref = moy; this.place = place; this.max = [place - 0.05 - moy, place - 0.05 + moy]; this.nom = 'centre'; this.marques.centre = 0; this.reste = this.cibles(); }
    else { this.nom = this.cible[0]; this.marques[this.nom] = moy - this.ref; }
    this.etape = 'pose'; this.finPose = t + POSE; this.evt('stop'); this.dit(`Stop. Pose ta marque ici : ${this.nom.replace('max', 'maximum')}.`);
  }
  suivante(t) {
    this.cible = this.reste.shift(); if (!this.cible) { this.etape = 'fin'; this.texte = 'Terminé'; this.evt('fin'); return; }
    this.va('cible', t); this.dit(`Va à ${cote(this.cible[1])}${/max/.test(this.cible[0]) ? ', jusqu’au maximum' : ''}.`); this.derDit = t;
  }
}
