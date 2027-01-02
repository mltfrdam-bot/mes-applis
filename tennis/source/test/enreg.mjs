// Séance guidée simulée : gestes doux, moyens et forts à 30 images/s avec tremblement.
import { Enreg, analyse } from '../src/enreg.js'; import { Geste } from '../src/geste.js'; import { Partie } from '../src/partie.js'; import assert from 'node:assert';
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
for (const main of [1, -1]) {
  const corps = (x, y) => { const b = () => (rnd() - .5) * .006, p = Array.from({ length: 33 }, () => ({ x: .5, y: .5, visibility: 1 })); p[0].y = .2; p[11] = { x: .55 + b(), y: .3 }; p[12] = { x: .45, y: .3 + b() }; p[23] = { x: .54, y: .55 + b() }; p[24] = { x: .46, y: .55 }; p[main > 0 ? 16 : 15] = { x: .5 - main * x * .25 / 1.333 + b(), y: .3 - y * .25 + b() }; p[main > 0 ? 15 : 16] = { x: .5, y: .45 }; return p; };
  const D = { doux: .55, moyen: .32, fort: .19 }; let ordre = null, top = 0, vus = 0;
  const e = new Enreg({ main, seuil: 9, evt: (k) => { if (k === 'consigne') { top = 0; } if (k === 'top') top = t; if (k === 'vu') vus++; } }), g = new Geste({ main }); let t = 0;
  while (!e.fini && t < 400) {
    t += 1 / 60; e.tick(t); if (Math.round(t * 60) % 2) continue;
    let x = .1, y = -.5; const s = e.seq;
    if (s?.calme === 'appuis') x += Math.sin(t * 9) * .12;
    if (s?.cote && top) { const d = D[s.force], k = s.cote === 'cd' ? [[0, .1, -.5], [.45, 1.3, -.6], [.45 + d, -.8, .3], [.8 + d, -.9, .3], [1.5 + d, .1, -.5]] : [[0, .1, -.5], [.45, -.9, -.6], [.45 + d, 1.2, .3], [.8 + d, 1.2, .3], [1.5 + d, .1, -.5]], u = t - top, i = k.findIndex(z => z[0] > u); if (i > 0) { const A = k[i - 1], B = k[i], f = (u - A[0]) / (B[0] - A[0]); x = A[1] + (B[1] - A[1]) * f; y = A[2] + (B[2] - A[2]) * f; } }
    const p = corps(x, y); g.ajoute(p, 1.333, t); e.trame(p, 1.333, t, g.complet, g.buste);
  }
  const a = analyse(e.seqs, main, e.ratio, 9); console.log('main', main, 'durée', Math.round(t) + 's', 'avant', a.avant, 'choisi', a.choisi, 'échelle', JSON.stringify(a.echelle), 'images/s', a.fps);
  assert.equal(a.detail.length, 18); assert.equal(a.choisi.ok, 18); assert.equal(a.choisi.faux, 0); assert(a.choisi.ok > a.avant.ok); assert(a.echelle.cd && a.echelle.rv); assert.equal(vus, 20);
  new Partie({ echelle: a.echelle });
}
console.log('enregistrement OK');
