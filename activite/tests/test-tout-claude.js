/* 22/12/2026 : ⌚ doublons montre / téléphone comptés une seule fois + 📋 Tout pour Claude — données inventées */
"use strict";
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
const R4 = (j, h, m, s) => Date.UTC(2026, 11, j, h - 4, m || 0, s || 0);
function rec(debut, sec, v, fc, montre, act) { const l = [], prof = []; for (let s = 0; s <= sec; s++) l.push([s, fc, 0, 0, 0]); for (let s = 0; s <= sec; s += 5) prof.push(Math.round(s * v));
  return { debut, act: act || "footing", fin: debut + sec * 1000, l, pics: [], deconnexions: [], coupures: 0, res: { pics: 0, actif: sec, fcMoy: fc || null, fcMax: fc || null }, source: montre ? "⌚ montre Amazfit" : undefined,
    gps: { dist: Math.round(sec * v), duree: sec, premier: 0, methode: montre ? "montre" : "positions", pas: 5, prof, km: [], tours: [], trace: [], points: montre ? 0 : sec } }; }
const base = (recs) => { const b = N.baseVide(); recs.forEach(R => N.ajouterEnregistrement(b, R)); return b; };
const mes = (b) => N.lignesHistorique(b).filter(x => x.ref && x.ref.n);
const somme = (b) => mes(b).reduce((a, x) => a + N.chargeLigne(x), 0);
const tel = rec(R4(22, 6, 32, 51), 4110, 2.45, 141), mo = rec(R4(22, 6, 32, 42), 1655, 2.6, 140, true);

test("montre + téléphone : seule la séance du téléphone compte (charge), les 2 lignes restent", () => {
  const b = base([tel, mo]), l = mes(b); assert.strictEqual(l.length, 2); const w = l.find(N.ligneMontre), p = l.find(x => !N.ligneMontre(x));
  assert.strictEqual(w.doublon, p.id); assert.ok(!p.doublon); assert.strictEqual(somme(b), somme(base([tel]))); assert.ok(/pas compté/.test(w.resultat)); });
test("2 sorties de montre + 1 téléphone (matin du 21/12) : une seule compte ; sucre brûlé compté une fois", () => {
  const a = rec(R4(21, 6, 58), 3360, 1.8, 0, true), c = rec(R4(21, 6, 58, 2), 3060, 1.8, 0, true), t = rec(R4(21, 6, 59), 3420, 1.8, 103), b = base([a, c, t]);
  assert.strictEqual(mes(b).filter(x => !x.doublon).length, 1); assert.strictEqual(N.seancesPourReserves(b, R4(21, 12), 62).length, 1);
  assert.strictEqual(N.seancesPourReserves(b, R4(21, 12), 62)[0].sucre, N.seancesPourReserves(base([t]), R4(21, 12), 62)[0].sucre); });
test("montre seule : elle compte ; 2 envois de la même sortie : la plus longue", () => {
  assert.ok(!mes(base([mo]))[0].doublon); const l = mes(base([rec(R4(21, 7), 3000, 2, 120, true), rec(R4(21, 7, 0, 3), 1500, 2, 120, true)])); assert.strictEqual(l.find(x => x.doublon).duree, 1500); });
test("bout de téléphone de 5 min dans 1 h de montre : la montre compte, pas le bout", () => {
  const l = mes(base([rec(R4(21, 7), 3600, 2, 120, true), rec(R4(21, 7, 10), 300, 2, 120)])); assert.ok(!l.find(N.ligneMontre).doublon); assert.ok(l.find(x => !N.ligneMontre(x)).doublon); });
test("2 séances du téléphone ou 2 sorties qui se suivent : jamais des doublons", () => {
  assert.ok(mes(base([rec(R4(21, 7), 1800, 2, 120), rec(R4(21, 7, 5), 1800, 2, 120, false, "tennis")])).every(x => !x.doublon));
  assert.ok(mes(base([rec(R4(21, 7), 1800, 2, 120), rec(R4(21, 7, 31), 1800, 2, 120, true)])).every(x => !x.doublon)); });
test("tableau de bord et rapport : 1 séance, zones non doublées", () => {
  const now = R4(22, 9), A = N.tableauBord(base([tel, mo]), {}, now), B = N.tableauBord(base([tel]), {}, now); assert.strictEqual(A.fatigue, B.fatigue); assert.strictEqual(A.totZ, B.totZ); assert.strictEqual(A.sports[0].n, 1);
  assert.ok(/Séances : 1 /.test(N.rapportPeriode(base([tel, mo]), {}, 1, now))); });
test("📋 Tout pour Claude : tout y est, et ce qui manque est dit", () => {
  const b = base([tel, mo]), fin = tel.fin; b.reglages["vfc-tests"] = JSON.stringify([{ t: R4(22, 5, 30), type: "reveil", n: 150, art: 0, rmssd: 60, ln: 4.09, fc: 52, fiable: true, pos: "assis" }, { t: fin + 7 * 60000, type: "apres", n: 187, art: 0, rmssd: 8.3, ln: 2.12, fc: 92, fiable: true, fc0: 104, chute1: 10, chute2: 9, apres: { min: 2, act: "footing" } }]);
  const S = { sante: [{ date: "2026-12-22", poids: 61.6 }], jours: [{ date: "2026-12-22", eau: 700, objectif: 2500 }], nut: [{ d: "2026-12-22", h: "05:51", g: 47, p: 8 }, { d: "2026-12-21", h: "19:30", g: 80, p: 20 }] };
  const w = mes(b).find(N.ligneMontre), p = mes(b).find(x => !x.doublon), t = N.toutTxt(b, S, p.id, { now: fin + 15 * 60000, version: "1.x", montre: ["- 07:00 : dist 4.31"] });
  ["TOUT POUR CLAUDE", "DÉTAIL — ", "8,3 ms", "60 ms", "MONTRE ET TÉLÉPHONE", "incomplet", "127 g de glucides", "RÉSERVES DE SUCRE", "dist 4.31", "Pas trouvé : ressenti."].forEach(x => assert.ok(t.includes(x), x + "\n" + t.slice(0, 600)));
  assert.strictEqual(N.toutTxt(b, S, w.id, { now: fin + 15 * 60000, version: "1.x", montre: ["- 07:00 : dist 4.31"] }), t, "depuis la ligne de la montre : même texte");
  assert.strictEqual(N.toutSeanceAvant(b, fin + 7 * 60000).id, p.id); assert.ok(/Pas trouvé : test VFC du matin/.test(N.toutTxt(base([tel]), {}, mes(base([tel]))[0].id, { now: fin }))); assert.ok(!/undefined|NaN/.test(t));
  if (process.env.VOIR) console.log(t.replace(/(\d\d:\d\d \| .*\n){20,}/g, "…\n")); });
console.log(n + " tests OK");
