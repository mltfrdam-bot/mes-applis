// Réception de la montre Amazfit, par le relais local. Le jeu fonctionne pareil sans elle.
// Messages : {type:'pret'} bras en place ; {type:'frappe', age, rot, acc} age en ms, rot en degrés/s, acc en g.
export class Montre {
  constructor(evt) { this.evt = evt; this.etat = 'pas connectée'; this.frappes = []; }
  connecte(url = 'http://127.0.0.1:8765/flux') {
    this.ferme(); this.etat = 'connexion…'; const s = this.s = new EventSource(url);
    s.onopen = () => { this.etat = 'connectée'; }; s.onerror = () => { this.etat = 'pas connectée'; };
    s.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } this.recoit(m, performance.now() / 1000); };
  }
  recoit(m, t) {
    if (m.type === 'pret') this.evt('pret');
    else if (m.type === 'frappe' && [m.age, m.rot, m.acc].every(Number.isFinite)) { const f = { t: t - Math.max(0, Math.min(3000, m.age)) / 1000, rot: Math.round(m.rot), acc: +m.acc.toFixed(1) }; this.frappes.push(f); if (this.frappes.length > 200) this.frappes.shift(); this.evt('frappe', f); }
  }
  // frappe de la montre la plus proche d'un instant donné
  proche(t, max = 0.6) { return this.frappes.reduce((m, f) => Math.abs(f.t - t) < (m ? Math.abs(m.t - t) : max) ? f : m, null); }
  ferme() { this.s?.close(); this.s = null; this.etat = 'pas connectée'; }
}
