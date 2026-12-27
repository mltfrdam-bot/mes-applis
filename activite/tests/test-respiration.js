/* Essai 80 : 🌬️ respiration lue dans les RR, 🧍 test couché → debout, ❤️ récupération après chaque effort — données inventées */
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
let graine = 11; const hasard = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
/* RR inventés : rr(t) en ms, battements jusqu'à duree secondes → R.rr = [t, rr, t, rr…] */
function rrDe(duree, rr) { const a = []; let t = 0; while (t < duree) { const v = rr(t); t += v / 1000; a.push(Math.round(t * 1000) / 1000, Math.round(v)); } return a; }

test("respiration au repos : ondulation à 15 par minute retrouvée (et 9 par minute)", () => {
  const L15 = N.rrListe({ rr: rrDe(180, t => 1000 + 40 * Math.sin(2 * Math.PI * 0.25 * t) + 6 * (hasard() - 0.5)) });
  const r = N.respiration(L15, 30, 180, 0.1, 0.6); assert.ok(Math.abs(r.br - 15) <= 1, JSON.stringify(r));
  const L9 = N.rrListe({ rr: rrDe(180, t => 950 + 50 * Math.sin(2 * Math.PI * 0.15 * t)) }); assert.ok(Math.abs(N.respiration(L9, 30, 180, 0.1, 0.6).br - 9) <= 1);
  assert.strictEqual(N.respiration(L15, 0, 20, 0.1, 0.6), null); });

test("pendant l'effort : 30 par minute à 150 de FC, une valeur toutes les 2 minutes", () => {
  const R = { rr: rrDe(600, t => 400 + 12 * Math.sin(2 * Math.PI * 0.5 * t) + 4 * (hasard() - 0.5)) };
  const l = N.respirationSeance(R).filter(x => x.br); assert.ok(l.length >= 4); l.forEach(x => assert.ok(Math.abs(x.br - 30) <= 2, JSON.stringify(x)));
  assert.ok(/Respiration estimée/.test(N.respTxt(R).join(""))); assert.ok(/Respiration estimée/.test(N.respTxt(R, "ht").join(""))); ["tennis", "Vrd", "pompes", "muscu", "marche"].forEach(a => assert.deepStrictEqual(N.respTxt(R, a), [])); });

test("test couché → debout : FC couché, FC debout, montée ; feu d'après la montée habituelle", () => {
  const R = { debut: Date.UTC(2026, 11, 13, 1), l: [], res: {}, rr: rrDe(240, t => t < 120 ? 1100 + 30 * Math.sin(2 * Math.PI * 0.2 * t) : t < 150 ? 600 : 800 + 15 * Math.sin(2 * Math.PI * 0.2 * t)) };
  const r = N.vfcRepos(R, "ortho"); assert.ok(r && r.fc >= 54 && r.fc <= 56, JSON.stringify(r)); assert.ok(r.fcDebout >= 74 && r.fcDebout <= 76); assert.strictEqual(r.montee, r.fcDebout - r.fc); assert.strictEqual(r.pic, 100);
  assert.ok(Math.abs(r.resp - 12) <= 1, "resp " + r.resp);
  const liste = []; for (let k = 0; k < 7; k++) liste.push({ t: k, type: "ortho", fiable: true, ln: 3, fc: 55, montee: 15 });
  assert.strictEqual(N.vfcFeu(liste, { t: 99, type: "ortho", fiable: true, ln: 3, fc: 55, montee: 17 }).feu, "🟢");
  assert.strictEqual(N.vfcFeu(liste, { t: 99, type: "ortho", fiable: true, ln: 3, fc: 55, montee: 20 }).feu, "🟠");
  assert.strictEqual(N.vfcFeu(liste, { t: 99, type: "ortho", fiable: true, ln: 3, fc: 55, montee: 25 }).feu, "🔴");
  const e = Object.assign({ t: R.debut, type: "ortho" }, r); assert.ok(/Montée en te levant : \+20/.test(N.vfcTestTxt(e, [])), N.vfcTestTxt(e, [])); });

test("récupération : FC perdue en 1 min après chaque pic ≥ 80 % de la FC max", () => {
  const l = []; for (let s = 0; s < 1200; s++) { const c = s % 300; l.push([s, c < 120 ? 120 + Math.round(c / 2) : c < 180 ? 180 - Math.round((c - 120) / 2) : 140]); }
  const E = N.recupEfforts({ l }, { max: 185 }); assert.strictEqual(E.length, 4); E.forEach(x => { assert.strictEqual(x.pic, 180); assert.strictEqual(x.chute, 30); });
  assert.ok(/moyenne −30/.test(N.recupTxt({ l }, { max: 185 }).join(""))); assert.deepStrictEqual(N.recupEfforts({ l: l.map(x => [x[0], 130]) }, { max: 185 }), []); });

test("récupération : plus de limite à 20 efforts, 1re et 2e moitié comparées", () => {
  const l = []; for (let s = 0; s < 9000; s++) { const c = s % 300, b = s < 4500 ? 2 : 3; l.push([s, c < 120 ? 120 + Math.round(c / 2) : c < 180 ? 180 - Math.round((c - 120) / b) : 140]); }
  const E = N.recupEfforts({ l }, { max: 185 }); assert.strictEqual(E.length, 30); assert.ok(/moyenne −25 · 1re moitié −30 \(15 efforts\) · 2e moitié −20 \(15 efforts\) · 1\) /.test(N.recupTxt({ l }, { max: 185 }).join("")), N.recupTxt({ l }, { max: 185 }).join("")); });

console.log("Respiration, couché-debout, récupération : " + n + " tests réussis");
