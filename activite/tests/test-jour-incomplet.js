/* Essai 93 : 🍽️ journée aux repas pas tous notés → moyenne des 7 derniers jours complets — données inventées */
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
const jr = (k) => "2026-12-" + String(k).padStart(2, "0");
/* du 08 au 16 : 4 moments par jour (matin 50 g à 6 h, midi 100 g à 12 h, après-midi 30 g à 16 h, soir 80 g à 19 h 30) ; le 17 : seulement le midi */
const nut = []; for (let k = 8; k <= 16; k++) nut.push({ d: jr(k), h: "06:00", g: 50, p: 10 }, { d: jr(k), h: "12:00", g: 100, p: 25 }, { d: jr(k), h: "16:00", g: 30, p: 5 }, { d: jr(k), h: "19:30", g: 80, p: 20 });
nut.push({ d: jr(17), h: "12:15", g: 140, p: 30 });
const S = { nut }, base = () => ({ reglages: {}, courses: [] });

test("sans journée marquée : les repas restent tels quels", () => { const b = base(); assert.strictEqual(N.repasComplets(b, S).length, nut.length); });

test("moyenne d'une journée : 7 jours complets, 4 moments, 260 g", () => { const M = N.repasMoyenJour(N.repasDeSante(S), new Set(), jr(17));
  assert.strictEqual(M.jours, 7); assert.strictEqual(M.g, 260); assert.deepStrictEqual(M.moments.map(m => m.g), [50, 100, 30, 80]); assert.strictEqual(M.moments[3].min, 19 * 60 + 30); });

test("journée marquée : les moments vides prennent la moyenne, le midi noté (plus que la moyenne) est gardé", () => { const b = base(); N.jourIncompletMettre(b, jr(17), true, Date.UTC(2026, 11, 18));
  const j = N.repasComplets(b, S).filter(r => r.d === jr(17)); assert.strictEqual(j.length, 4); assert.strictEqual(j.reduce((a, r) => a + r.g, 0), 50 + 140 + 30 + 80);
  assert.ok(j.find(r => r.g === 140 && !r.moyen)); assert.strictEqual(j.filter(r => r.moyen).length, 3);
  assert.ok(/journée habituelle \(~260 g/.test(N.jourIncompletTxt(b, S, jr(17)))); });

test("annulé ensuite (le plus récent gagne), et fusion de la liste", () => { const b = base(); N.jourIncompletMettre(b, jr(17), true, 1000); N.jourIncompletMettre(b, jr(17), false, 2000);
  assert.ok(!N.joursIncomplets(b).has(jr(17))); assert.strictEqual(N.repasComplets(b, S).length, nut.length);
  const b2 = base(); N.jourIncompletMettre(b2, jr(16), true, 3000); N.fusionner(b2, { reglages: b.reglages }); const J = N.joursIncomplets(b2); assert.ok(J.has(jr(16)) && !J.has(jr(17))); });

test("un jour marqué n'entre pas dans la moyenne d'un autre jour", () => { const M = N.repasMoyenJour(N.repasDeSante(S), new Set([jr(16)]), jr(17)); assert.strictEqual(M.jours, 7); assert.ok(!M.moments.some(m => m.g !== [50, 100, 30, 80][M.moments.indexOf(m)])); });

console.log(n + " tests OK");
