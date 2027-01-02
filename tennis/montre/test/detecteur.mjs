import { Detecteur } from '../utils/detecteur.js'; import assert from 'node:assert';
for (const hz of [25, 50, 100]) { const ev = [], d = new Detecteur(m => ev.push(m));
  for (let t = 0; t < 8000; t += 1000 / hz) { // bras pendant 1 s, garde 2 s, préparation, frappe à 4000 ms, retour en garde
    const f = Math.exp(-(((t - 4000) / 70) ** 2)), p = Math.exp(-(((t - 3500) / 120) ** 2)), pend = t < 1000;
    d.ajoute(t, { x: pend ? 980 : 150 + f * 5200, y: pend ? 0 : 200, z: pend ? 0 : 940 + f * 2000 }, { x: f * 300, y: 10, z: f * 1100 + p * 260 }); }
  console.log(hz + ' Hz', JSON.stringify(ev)); assert.deepEqual(ev.map(e => e.type), ['pret', 'frappe', 'pret']); assert(Math.abs(ev[1].t - 4000) <= 1000 / hz); }
console.log('montre OK');
