/* Essai 84 : ❤️ courbe du cœur et temps par zone d'une séance — données inventées */
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
const P = { repos: 50, max: 200 };
test("temps par zone : 10 min dans chaque zone", () => { const l = []; [100, 130, 150, 170, 190].forEach((fc, k) => { for (let s = 0; s < 600; s++) l.push([k * 600 + s, fc, 0, 0, 0]); });
  const Z = N.zonesSeance({ l }, P); assert.deepStrictEqual(Z.zones.map(z => z.sec), [599, 600, 600, 600, 600]); assert.deepStrictEqual(Z.zones.map(z => z.bas), [0, 120, 140, 160, 180]);
  assert.ok(/5 À fond \| ≥ 180 \| 10 min \| 20 %/.test(N.zonesTxt({ l }, P).join("\n")), N.zonesTxt({ l }, P).join("\n")); });
test("courbe : moyenne toutes les 10 s, sans les FC à 0", () => { const l = []; for (let s = 0; s < 30; s++) l.push([s, s < 10 ? 100 : s < 20 ? 0 : 120]); assert.deepStrictEqual(N.fcCourbe({ l }, 10), [[0, 100], [20, 120]]); });

const mk = (fcs, debut) => { const l = []; let s = 0; fcs.forEach(([fc, min]) => { for (let k = 0; k < min * 60; k++) l.push([s++, fc]); }); return { l, debut: debut || 1000, res: {} }; };
test("effet de l'entraînement : facile → maintien, chantier → aucun, dur → plus", () => { const base = { reglages: { "fc-profil": { repos: 50, max: 198 } }, courses: [] };
  const f = N.teSeance(mk([[131, 45]]), base), c = N.teSeance(mk([[75, 240]]), base), d = N.teSeance(mk([[120, 10], [168, 30]]), base);
  assert.ok(f.aer >= 2 && f.aer < 3 && f.ana === 0, JSON.stringify(f)); assert.strictEqual(c.aer, 0); assert.ok(d.aer > f.aer && d.ana > 0); assert.strictEqual(f.nomAer, "Maintien"); });
test("calage sur les valeurs COROS : l'appli retombe sur la note de la montre", () => { const R = mk([[120, 10], [168, 30]], 5000), base = { reglages: { "fc-profil": { repos: 50, max: 198 } }, courses: [{ notes: [{ t: 5000, h10rec: R }] }] };
  N.teCorosNoter(base, 5000, 3.2, 1.5); const e = N.teSeance(R, base); assert.strictEqual(e.aer, 3.2); assert.strictEqual(e.ana, 1.5); assert.strictEqual(e.calage.nf, 1);
  N.teCorosNoter(base, 5000, 3.6, 1.5); assert.strictEqual(N.teSeance(R, base).aer, 3.6, "la dernière valeur entrée remplace l'ancienne");
  assert.ok(/⌚ COROS pour cette séance : aérobie 3,6/.test(N.teTxt(R, base).join("\n"))); });
console.log("Zones de cardio : " + n + " tests réussis");
