import { Partie } from '../src/partie.js'; import assert from 'node:assert';
const p = new Partie({ mode: 'alterne', niveau: 'facile', balles: 4, retard: { cd: 0, rv: 0 } }); let t = 0, vu = null, n = 0;
while (!p.fini && t < 200) { t += 1 / 60; p.tick(t); if (p.phase !== 'versJoueur') continue; if (vu !== p.balle) { vu = p.balle; n++; } const d = [0, null, -0.5, 0.05][n - 1]; if (d !== null && Math.abs(t - p.tc - d) < 1 / 110) p.frappe({ t, cote: p.cote, vitesse: 9, montee: 0.6 }, t); }
const r = p.st.coups.map(c => c[5]); console.log(r.join(' | ')); assert.equal(r.length, 4); assert.equal(r[1], 'non vu'); assert.equal(r[2], 'trop tot');
// robot : la même balle à chaque fois, et le retard se règle sur les 5 premières frappes
for (const vitesse of ['ralenti', 'lent', 'normal']) for (const lieu of ['milieu', 'cd', 'rv']) {
  let regle = null; const q = new Partie({ mode: 'robot', lieu, vitesse, autoRetard: true, balles: 8, retard: { cd: 0.04, rv: 0.04 }, evt: (e, d) => { if (e === 'retard') regle = { ...d }; } }); let t = 0, v = null, vols = new Set();
  while (!q.fini && t < 200) { t += 1 / 100; q.tick(t); if (q.phase !== 'versJoueur') continue; if (v !== q.balle) { v = q.balle; vols.add((q.tc - v.t0).toFixed(3) + q.contact.x.toFixed(2) + q.contact.y.toFixed(2)); if (lieu === 'cd' && vols.size) q.dureeVol = q.tc - v.t0; } if (t >= q.tc + 0.2) q.frappe({ t: q.tc + 0.18, cote: lieu === 'rv' ? 'rv' : 'cd', vitesse: 8, montee: 0.6 }, t); }
  assert.equal(vols.size, 1); assert.equal(q.journal.length, 8); assert(Math.abs(regle.cd - 0.18) < 0.01); assert(Math.abs(q.journal[7].dt) < 0.01); assert(q.journal.every(j => !j.rate)); if (lieu === 'cd') console.log(vitesse, 'vol', q.dureeVol.toFixed(2), 's, hauteur de frappe', q.contact.y.toFixed(2), 'm');
}
console.log('robot OK');
// droite puis gauche : on doit se déplacer, et le placement est mesuré
{ const pl = [], q = new Partie({ mode: 'robot', lieu: 'dg', vitesse: 'lent', depl: 2, balles: 6, retard: { cd: 0, rv: 0 }, evt: (e, d) => { if (e === 'frappeJoueur') pl.push([d.cote, +d.place.toFixed(2)]); } }); let t = 0, v = null;
  while (!q.fini && t < 100) { t += 1 / 100; q.tick(t); if (q.phase !== 'versJoueur') continue; const bouge = q.st.lances <= 4; q.pas = bouge ? q.zones[0] / q.N.gain : 0; if (v !== q.balle && t >= q.tc) { v = q.balle; q.frappe({ t, cote: q.cote, vitesse: 8, montee: 0.6 }, t); } }
  console.log(JSON.stringify(pl)); assert.deepEqual(pl.map(x => x[0]), ['cd', 'rv', 'cd', 'rv', 'cd', 'rv']); assert(pl.slice(0, 4).every(x => Math.abs(x[1] - 0.8) < 0.02)); assert(pl.slice(4).every(x => x[1] > 1.5)); }
// montre : mise en face des balles et des coups
{ const { compare, Montre } = await import('../src/montre.js'); const j = [{ tc: 10, dt: 0, cote: 'cd' }, { tc: 15, dt: 0.1, cote: 'rv' }, { tc: 20, rate: true }, { tc: 25, dt: 0, cote: 'cd' }];
  const reste = compare(j, [{ t: 10.1, cote: 'cd' }, { t: 10.5, cote: 'rv' }, { t: 15.2, cote: 'cd' }, { t: 20.4, cote: 'rv' }]);
  assert.deepEqual(j.map(x => x.montre?.cote), ['cd', 'cd', 'rv', undefined]); assert.equal(reste.length, 1);
  const l = [], m = new Montre((e, d) => l.push([e, d])), n = Date.now(), T = performance.now() / 1000; // montre en avance de 3 s ; envois de 400 puis 100 ms
  m.recoit({ env: n + 3000, ev: [{ k: 'pret', t: n + 2900 }] }, n + 400); m.recoit({ env: n + 8000, ev: [{ k: 'coup', t: n + 7500, c: 'R', pic: 900 }] }, n + 5100);
  assert.equal(l[1][1].cote, 'rv'); assert(Math.abs(l[1][1].t - T - 4.6) < 0.05, String(l[1][1].t - T)); console.log('montre OK'); }
for (const [e, x] of [['pres', 0.8], ['loin', 1.6], ['tresloin', 2.4]]) { const q = new Partie({ mode: 'robot', lieu: 'dg', ecartBalle: e }); q.tick(0); q.tick(2); assert(Math.abs(q.zones[0] - x) < 0.01, e + q.zones); }
// marques au sol : un joueur qui obéit à la consigne, puis trop peu de place
{ const { Marques } = await import('../src/marques.js');
  const joue = (but, place, passe) => { const dits = [], evs = [], m = new Marques({ but, dit: s => dits.push(s), evt: e => evs.push(e) }); let x = 0.3, p = 0.5, t = 0;
    for (; t < 200 && m.etape !== 'fin'; t += 1 / 13) { if (m.etape === 'recul') { p = Math.min(place, p + 0.02); if (passe && t > 10) m.passe(t); } const c = m.etape === 'centre' ? 0 : m.etape === 'cible' ? m.ref + m.cible[1] : x; x += Math.max(-0.04, Math.min(0.04, c - x)); m.ajoute(x + Math.sin(t * 9) * 0.01, p, t); }
    return { m, dits, evs, t }; };
  const a = joue(0.8, 1.3); assert.deepEqual(Object.keys(a.m.marques), ['centre', 'droite', 'gauche', 'max droite', 'max gauche']); assert(Math.abs(a.m.marques.droite - 0.8) < 0.07 && Math.abs(a.m.marques.gauche + 0.8) < 0.07 && a.m.marques['max droite'] < 1.3, JSON.stringify(a.m.marques)); assert.equal(a.evs.at(-1), 'fin');
  const b = joue(1.2, 0.7, true); assert(b.m.court && b.m.marques.droite < 0.7 && Object.keys(b.m.marques).length === 3, JSON.stringify(b.m.marques)); assert(!/NaN|undefined/.test(a.dits.join() + b.dits.join())); console.log('marques OK', Math.round(a.t) + ' s'); }
// robot : la balle arrive à hauteur du bassin ; balle posée : les six endroits, hors de portée, bien placé
{ const { Partie, POSES } = await import('../src/partie.js');
  for (const vitesse of ['ralenti', 'lent', 'normal']) { const q = new Partie({ mode: 'robot', lieu: 'dg', vitesse }); q.tick(0); q.tick(2); assert(Math.abs(q.contact.y - 0.95) < 0.05, vitesse + q.contact.y); assert(q.tc - q.balle.t0 - q.balle.T > 0.3, 'rebond trop court'); }
  const e = [], p = new Partie({ mode: 'pose', balles: 12, ecartBalle: 'loin', evt: (n, d) => e.push([n, d]) }), vus = []; let t = 0;
  for (; t < 300 && !p.fini; t += 0.05) { p.tick(t); if (p.phase !== 'posee' || t - p.tPose < 1) continue; const c = p.cote || 'cd';
    if (!p.essais) { p.pas = 20; p.av = 0; assert(!p.frappe({ t, cote: c, vitesse: 8, montee: 0.5 }, t)); continue; }
    vus.push(p.nom); assert.equal(p.contact.y, 0.95); p.pas = (p.contact.x - p.signe(c) * 0.8) / p.N.gain; p.av = p.avVoulu; assert(p.frappe({ t, cote: c, vitesse: 8, montee: 0.5 }, t)); }
  assert.equal(p.fini, 'termine'); assert.equal(p.journal.length, 12); assert(p.journal.every(j => j.bien && j.essais === 1)); assert.equal(new Set(vus.slice(0, 6)).size, Object.keys(POSES).length); assert.equal(e.filter(x => x[0] === 'horsPortee').length, 12); console.log('balle posée OK'); }
