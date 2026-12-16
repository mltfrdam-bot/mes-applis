/* Essai 90 : 🏃 🚶 ⚡ 🥤 bilan par allure, 🎯 réglage et temps dans la zone cardio — données inventées */
const path = require("path"), assert = require("assert"), N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
/* 900 s : 10 s d'attente du GPS ; footing 3 m/s jusqu'à 400 s (FC 130), marche 1 m/s jusqu'à 600 s (FC 110), accélération 5 m/s jusqu'à 660 s (FC 170), footing 3 m/s (FC 145) */
const D = 1797258970000, v = (s) => s < 10 ? 0 : s < 400 ? 3 : s < 600 ? 1 : s < 660 ? 5 : 3, fc = (s) => s < 400 ? 130 : s < 600 ? 110 : s < 660 ? 170 : 145;
const prof = [], l = []; let d = 0; for (let s = 0; s <= 900; s++) { if (s % 5 === 0) prof.push(Math.round(d)); d += v(s); if (s < 900) l.push([s, fc(s), 100, 200, 1]); }
const R = { debut: D, fin: D + 900000, act: "footing", l, res: { duree: 900 }, gps: { dist: prof[prof.length - 1], duree: 900, premier: 10, points: 890, pas: 5, prof, km: [], tours: [], methode: "positions", distV: 2000, trace: [] } };
const ev = (s, p) => ({ ts: D + s * 1000, k: "phase", p }), E = [ev(400, "marche"), ev(600, "accel"), ev(660, "footing")];
test("total par allure : fois, temps, distance, cardio", () => { const B = N.phasesBilan(R, E), t = (p) => B.tot.find(x => x.p === p);
  assert.strictEqual(B.l.length, 4); assert.deepStrictEqual([t("footing").nb, t("footing").t, t("footing").d], [2, 630, 1890]); assert.deepStrictEqual([t("marche").t, t("marche").d, t("marche").fcMoy], [200, 200, 110]); assert.deepStrictEqual([t("accel").t, t("accel").d, t("accel").fcMax], [60, 300, 170]);
  assert.strictEqual(B.tot.reduce((a, x) => a + x.d, 0), R.gps.dist, "la somme des allures = la distance de la séance"); assert.ok(!t("ravito")); });
test("sans bouton d'allure ou sans GPS : pas de tableau", () => { assert.strictEqual(N.phasesBilan(R, []), null); assert.strictEqual(N.phasesBilan({ debut: D, l }, E), null); });
test("footing pendant le footing = nouveau tour ; changement aussitôt corrigé = un seul morceau", () => { assert.strictEqual(N.phasesBilan(R, [ev(200, "footing")]).tot[0].nb, 2); const B = N.phasesBilan(R, [ev(400, "accel"), ev(401, "marche")]); assert.deepStrictEqual(B.l.map(x => x.p), ["footing", "marche"]); });
test("zone : réglage par sport, délai gardé pour tous, bornes remises en ordre, case vide = ancienne valeur", () => { const b = N.baseVide(); assert.deepStrictEqual(N.zoneCfg(b, "footing"), { on: false, bas: 120, haut: 138, delai: 10 });
  N.zoneRegler(b, "footing", { on: true, bas: "90", haut: "138", delai: "7" }); assert.deepStrictEqual(N.zoneCfg(b, "footing"), { on: true, bas: 90, haut: 138, delai: 7 }); assert.deepStrictEqual(N.zoneCfg(b, "ht"), { on: false, bas: 120, haut: 138, delai: 7 });
  N.zoneRegler(b, "footing", { on: true, bas: "150", haut: "130", delai: "" }); assert.deepStrictEqual(N.zoneCfg(b, "footing"), { on: true, bas: 130, haut: 150, delai: 7 }); assert.strictEqual(N.zoneRegler(b, "ht", { delai: 0 }).delai, 0); });
const Z = { ts: D - 500, k: "zone", on: 1, bas: 120, haut: 138, delai: 10 };
test("temps dans la zone : compté pendant le footing seulement", () => { const o = N.zoneBilan(R, [Z].concat(E)); assert.deepStrictEqual([o.dans, o.sur, o.sous], [400, 240, 0]); const s = N.zoneBilan(R, [Z]); assert.deepStrictEqual([s.dans, s.sur, s.sous], [400, 300, 200]); assert.strictEqual(N.zoneBilan(R, [Object.assign({}, Z, { on: 0 })]), null); });
test("📋 détail : tableaux présents, rien de noté comme une boisson ; séance sans allure inchangée", () => { const b = N.baseVide(); N.ajouterEnregistrement(b, R); const id = N.lignesHistorique(b)[0].id, avant = N.detailLigne(b, id, "t"); assert.ok(!/Par allure/.test(avant));
  [Z].concat(E).forEach(e => N.evtAjouter(b, e)); const T = N.detailLigne(b, id, "t"); assert.ok(/🎯 Zone cardio 120-138 : dedans/.test(T)); assert.ok(/🚶 Marche \| 1 \| 3:20 \| 0,20 km/.test(T), T); assert.ok(!/Ravitaillement et score/.test(T)); assert.ok(!/undefined|NaN/.test(T)); console.log(T.split("\n").filter(x => /Zone cardio|Footing|Marche|Accél/.test(x)).map(x => "   " + x).join("\n")); });
test("siestes dans le rapport du jour", () => { const now = Date.now(), T = N.rapportPeriode(N.baseVide(), { jours: [], sante: [{ date: N.isoJour(now), siestes: [22, 15] }] }, 1); assert.ok(/Sieste : 22 min, 15 min/.test(T), T); });
console.log(n + " tests Allures OK");
