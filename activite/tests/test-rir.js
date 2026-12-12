/* Essai 79 : 🎯 ralentissement des répétitions → répétitions en réserve — données inventées */
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
/* appuis : intervalles donnés → heures d'appui */
const appuis = (d) => { const t = [0]; d.forEach(x => t.push(Math.round((t[t.length - 1] + x) * 10) / 10)); return t; };

test("rythme régulier = pas de ralentissement = 5 ou plus en réserve ; moins de 6 répétitions = pas d'estimation", () => {
  const r = N.repsReserve(appuis([0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8]));
  assert.strictEqual(r.pct, 0); assert.strictEqual(r.rir, 5); assert.strictEqual(N.repsReserve(appuis([0.8, 0.8, 0.8, 0.8])), null); });

test("ralentissement progressif : la réserve baisse jusqu'à 0", () => {
  const d = [0.7, 0.7, 0.7, 0.72, 0.7, 0.75, 0.8, 0.85, 0.95, 1.05, 1.15, 1.3, 1.45];
  const suite = []; for (let k = 6; k <= d.length; k++) suite.push(N.repsReserve(appuis(d.slice(0, k))).rir);
  assert.ok(suite[0] === 5 && suite[suite.length - 1] === 0, suite.join(",")); for (let i = 1; i < suite.length; i++) assert.ok(suite[i] <= suite[i - 1] + 1, suite.join(",")); });

test("une pause en haut ne compte que pour 3 × le rythme de départ", () => {
  const r = N.repsReserve(appuis([0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 6])); assert.strictEqual(r.fin, Math.round((0.7 + 2.1) / 2 * 100) / 100); });

test("seuils : 2 en réserve = 55 % du ralentissement à l'échec", () => {
  assert.strictEqual(N.rirDepuisRatio(1.44, 1.8), 2); assert.strictEqual(N.rirDepuisRatio(1.43, 1.8), 3); assert.strictEqual(N.rirDepuisRatio(1.8, 1.8), 0); assert.strictEqual(N.rirDepuisRatio(1.6, 1.8), 1);
  assert.strictEqual(N.rirDepuisRatio(1.3, 1.5), 2); assert.strictEqual(N.rirTxt(0), "0 (échec tout proche)"); });

test("apprentissage sur les séries « 🥵 Très difficile » de l'Historique + colonne du détail", () => {
  const b = N.baseVide(), tl = [], series = [], diffs = [], t0 = Date.UTC(2026, 11, 1, 2);
  const s1 = appuis([0.7, 0.7, 0.7, 0.7, 0.8, 0.9, 1.0, 1.1]), s2 = appuis([0.7, 0.7, 0.7, 0.75, 0.9, 1.1, 1.3, 1.5, 1.7]);
  s1.forEach(x => tl.push(x)); series.push(s1.length); diffs.push(2); s2.forEach(x => tl.push(100 + x)); series.push(s2.length); diffs.push(4);
  b.courses.push({ debut: t0, notes: [{ t: t0, reps: { exo: "Pompes", tl, series, diffs } }] });
  const c = N.rirCalib(b, "Pompes"); assert.strictEqual(c.n, 1); assert.ok(Math.abs(c.Rf - 2.29) < 0.02, JSON.stringify(c));
  assert.deepStrictEqual(N.rirCalib(N.baseVide(), "Pompes"), { Rf: 1.8, n: 0 });
  const e = { tl, series, diffs }; assert.strictEqual(N.rirCellule(e, 0), "+50 % → 2"); assert.strictEqual(N.rirCellule(Object.assign({ declares: [true, false] }, e), 0), "–");
  assert.strictEqual(N.seriesExo(b, "Pompes").length, 2); });

console.log("Réserve estimée : " + n + " tests réussis");
