/* Essai 84 : ❤️ courbe du cœur et temps par zone d'une séance — données inventées */
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
const P = { repos: 50, max: 200 };
test("temps par zone : 10 min dans chaque zone", () => { const l = []; [100, 130, 150, 170, 190].forEach((fc, k) => { for (let s = 0; s < 600; s++) l.push([k * 600 + s, fc, 0, 0, 0]); });
  const Z = N.zonesSeance({ l }, P); assert.deepStrictEqual(Z.zones.map(z => z.sec), [599, 600, 600, 600, 600]); assert.deepStrictEqual(Z.zones.map(z => z.bas), [0, 120, 140, 160, 180]);
  assert.ok(/5 À fond \| ≥ 180 \| 10 min \| 20 %/.test(N.zonesTxt({ l }, P).join("\n")), N.zonesTxt({ l }, P).join("\n")); });
test("courbe : moyenne toutes les 10 s, sans les FC à 0", () => { const l = []; for (let s = 0; s < 30; s++) l.push([s, s < 10 ? 100 : s < 20 ? 0 : 120]); assert.deepStrictEqual(N.fcCourbe({ l }, 10), [[0, 100], [20, 120]]); });
console.log("Zones de cardio : " + n + " tests réussis");
