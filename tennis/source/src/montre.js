// Montre Amazfit (facultative) : les coups passent par l'appli Journal ESSAI du même téléphone. Le jeu fonctionne pareil sans elle.
// Le Journal répond à GET /jeu?d=<dernier n°> : {ok, n, l: [{n, recu, m: {env, ev: [{k: 'coup', t, c, pic} | {k: 'pret', t}]}}]}. Heures en ms ; t et env = horloge de la montre.
const COUP = { D: 'cd', R: 'rv', S: 'sv', A: 'autre' };
export class Montre {
  constructor(evt, url = 'http://127.0.0.1:47130/jeu') { this.evt = evt; this.url = url; this.etat = 'coupée'; this.frappes = []; this.ecart = Infinity; this.tour = 0; }
  async connecte() {
    const no = ++this.tour; let d = -1; this.etat = 'connexion…';
    while (no === this.tour) {
      const arret = new AbortController(), fin = setTimeout(() => arret.abort(), 15000);
      try {
        const r = await (await fetch(d < 0 ? this.url : `${this.url}?d=${d}`, { signal: arret.signal, cache: 'no-store' })).json();
        if (no !== this.tour) return;
        if (r.pourquoi) throw r.pourquoi; if (!r.ok || !Array.isArray(r.l)) throw 0;
        if (this.etat !== 'reliée') this.etat = 'Journal trouvé, touche « Jeu TV » sur la montre';
        for (const x of r.l) this.recoit(x.m, Date.now()); // heure de CET appareil : avec l'ordinateur, celle du téléphone n'est pas la même
        d = r.n;
      } catch (e) { if (no !== this.tour) return; this.etat = e === 'telephone' ? 'téléphone introuvable, lance le pont dans Termux' : e === 'journal' ? 'ouvre Journal ESSAI sur le téléphone' : this.ordi ? 'lance le fichier Montre-Tennis sur cet ordinateur' : 'Journal introuvable sur ce téléphone'; d = -1; await new Promise(f => setTimeout(f, 2000)); } finally { clearTimeout(fin); }
    }
  }
  recoit(m, recu) {
    if (!m || !Array.isArray(m.ev) || !Number.isFinite(m.env)) return;
    this.etat = 'reliée';
    // l'envoi le plus rapide donne l'écart entre les deux horloges ; un grand saut = montre remise à l'heure
    const e = recu - m.env; this.ecart = Math.abs(e - this.ecart) > 20000 ? e : Math.min(this.ecart, e);
    for (const x of m.ev) {
      const t = performance.now() / 1000 - (Date.now() - (x.t + this.ecart)) / 1000; if (!Number.isFinite(t)) continue;
      if (x.k === 'pret') this.evt('pret', { t });
      else if (x.k === 'coup' && COUP[x.c]) { const f = { t, cote: COUP[x.c], rot: Math.round(x.pic) || 0 }; this.frappes.push(f); if (this.frappes.length > 300) this.frappes.shift(); this.evt('frappe', f); }
    }
  }
  ferme() { this.tour++; this.etat = 'coupée'; }
}
// Met en face les balles du journal et les coups de la montre (le plus proche d'abord, chaque coup sert une fois). Rend les coups en trop.
export function compare(journal, frappes, max = 1) {
  const l = []; journal.forEach((j, i) => { j.montre = null; frappes.forEach((f, k) => { const e = Math.abs(f.t - (j.tc + (j.dt || 0))); if (e <= max) l.push([e, i, k]); }); });
  const pris = new Set(); for (const [, i, k] of l.sort((a, b) => a[0] - b[0])) if (!journal[i].montre && !pris.has(k)) { journal[i].montre = frappes[k]; pris.add(k); }
  return frappes.filter((f, k) => !pris.has(k));
}
