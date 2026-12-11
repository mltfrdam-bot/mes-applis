/* Essai 71 : 📉 VFC et seuil aérobie (DFA alpha 1) — données inventées */
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
let graine = 7; const hasard = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
const gauss = () => { let s = 0; for (let i = 0; i < 12; i++) s += hasard(); return s - 6; };
test("alpha 1 : bruit blanc ≈ 0,5, bruit qui « traîne » (AR 0,9) ≈ 1,2 ou plus", () => {
  const blanc = Array.from({ length: 240 }, () => 600 + 20 * gauss());
  let e = 0; const ar = Array.from({ length: 240 }, () => (e = 0.9 * e + 10 * gauss(), 800 + e));
  const a = N.dfaA1(blanc), b = N.dfaA1(ar); console.log("   blanc " + a.toFixed(2) + " · AR " + b.toFixed(2));
  assert.ok(a > 0.35 && a < 0.65); assert.ok(b > 1.1); });
/* Rampe inventée : 10 min tranquille puis paliers de 3 min ; FC monte, la VFC devient « blanche » en montant. */
function rampe(artefacts) { const rr = [], velo = []; let t = 0, e = 0, s = 0;
  while (t < 1800) { const p = t < 600 ? 0 : (t - 600) / 1200, fc = 100 + 70 * p, base = 60000 / fc, phi = 0.92 - 0.9 * p;
    e = phi * e + 12 * gauss(); let v = base + e * (1 - 0.5 * p) + 6 * p * gauss(); if (artefacts && hasard() < artefacts) v = v * 1.6;
    t += base / 1000; s = Math.floor(t); rr.push(s, Math.round(v)); }
  for (let k = 0; k < 1800; k++) velo.push([k, k < 600 ? 90 : 100 + 20 * Math.floor((k - 600) / 180), 88, 250, 1, 0]);
  return { debut: Date.UTC(2026, 11, 15, 5), act: "velo", l: [], res: {}, rr, velo: { l: velo } }; }
test("Rampe : alpha 1 descend, seuil à 0,75 trouvé en FC et en watts, 0,5 plus haut", () => {
  const V = N.vfcSuivi(rampe(0)), S = V.seuils, p = V.points;
  console.log("   début " + p[0].a1 + " · fin " + p[p.length - 1].a1 + " · seuil FC " + S.fc75 + " / " + S.w75 + " W · 0,5 : FC " + S.fc50 + " / " + S.w50 + " W · r " + S.r);
  assert.ok(p[0].a1 > p[p.length - 1].a1 + 0.4); assert.ok(S.ok); assert.ok(S.fc75 > 105 && S.fc75 < 165); assert.ok(S.fc50 > S.fc75); assert.ok(S.w50 > S.w75); assert.strictEqual(V.artefacts, 0); });
test("Ceinture mal mise (10 % de battements faux) : signalé, mesures écartées", () => {
  const V = N.vfcSuivi(rampe(0.1)); assert.ok(V.artefacts > 5); assert.ok(V.points.some(p => !p.ok));
  assert.ok(N.vfcTxt(rampe(0.1)).join("\n").includes("ceinture à mouiller")); });
test("Effort resté facile : pas de seuil inventé", () => {
  let e = 0, t = 0; const rr = []; while (t < 900) { e = 0.9 * e + 12 * gauss(); const v = 600 + e; t += v / 1000; rr.push(Math.floor(t), Math.round(v)); }
  const S = N.vfcSuivi({ debut: 0, act: "velo", l: [], res: {}, rr }).seuils; assert.strictEqual(S.ok, false); console.log("   " + S.raison); });
test("Texte du détail et RR bruts copiables", () => {
  const R = rampe(0), T = N.vfcTxt(R).join("\n"); assert.ok(T.includes("Seuil aérobie (alpha 1 = 0,75) : FC")); assert.ok(T.includes("Heure | FC | Watts | alpha 1 | artefacts"));
  const B = N.rrTexte(R); assert.ok(B.startsWith("RR BRUTS")); assert.ok(B.split("\n").length > 1000);
  assert.deepStrictEqual(N.vfcTxt({ debut: 0, l: [] }), []); assert.strictEqual(N.rrTexte({}), ""); });
console.log(n + " tests VFC OK");
