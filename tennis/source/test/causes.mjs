import { Partie } from '../src/partie.js'; import assert from 'node:assert';
const p = new Partie({ mode: 'alterne', niveau: 'facile', balles: 4, retard: { cd: 0, rv: 0 } }); let t = 0, vu = null, n = 0;
while (!p.fini && t < 200) { t += 1 / 60; p.tick(t); if (p.phase !== 'versJoueur') continue; if (vu !== p.balle) { vu = p.balle; n++; } const d = [0, null, -0.5, 0.05][n - 1]; if (d !== null && Math.abs(t - p.tc - d) < 1 / 110) p.frappe({ t, cote: p.cote, vitesse: 9, montee: 0.6 }, t); }
const r = p.st.coups.map(c => c[5]); console.log(r.join(' | ')); assert.equal(r.length, 4); assert.equal(r[1], 'non vu'); assert.equal(r[2], 'trop tot');
