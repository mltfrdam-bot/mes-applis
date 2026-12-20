/* Tests ⌚ Amazfit par Santé Connect et ⚖️ Matin comparé (essai 94). Données inventées : rien de réel dans le dépôt public. */
"use strict";
process.env.TZ = "Indian/Reunion";
const assert = require("assert"), fs = require("fs"), path = require("path");
const N = require("../noyau.js");
let n = 0; function test(nom, fn) { fn(); n++; console.log("✅ " + nom); }
const T = (j, h, m) => new Date(2026, 0, j, h, m || 0).getTime();   // janvier 2026, heure de La Réunion
const MIN = 60000;

// 2 périodes de sommeil qui se chevauchent pour la nuit du 10 au 11/01 (comme Zepp peut l'écrire), une sieste le 11 à 14 h, et une source COROS à ignorer
const paquet = { src: ["com.huami.watch.hmwatchmanager", "com.coros.app", "com.google.android.apps.healthdata"],
  sl: [ { s: T(10, 18), e: T(11, 0), i: 0, st: [[4, T(10, 18), T(10, 20)], [5, T(10, 20), T(10, 21)], [1, T(10, 21), T(10, 22)], [6, T(10, 22), T(11, 0)]] },
        { s: T(10, 23), e: T(11, 6), i: 0, st: [[6, T(10, 23), T(11, 0)], [4, T(11, 0), T(11, 5)], [7, T(11, 5), T(11, 6)]] },
        { s: T(11, 14), e: T(11, 14, 30), i: 0, st: [] },
        { s: T(10, 21), e: T(11, 5), i: 1, st: [[5, T(10, 21), T(11, 5)]] } ],
  hrv: [[T(10, 19), 40, 0], [T(11, 2), 50, 0], [T(11, 12), 99, 0], [T(11, 3), 70, 1]],
  hr: [[T(10, 19), 60, 0], [T(11, 3), 52, 0], [T(11, 10), 90, 0]],
  o2: [[T(11, 1), 97, 0], [T(11, 2), 95, 0]], rr: [[T(11, 1), 13, 0], [T(11, 2), 14, 0]],
  rhr: [[T(11, 6, 10), 58, 0]], pas: [[T(11, 8), 300, 0], [T(11, 9), 200, 0], [T(11, 9), 41, 2]] };

test("union des minutes : un chevauchement ne compte qu'une fois", () => { assert.strictEqual(N.minutesUnion([[0, 60 * MIN], [30 * MIN, 90 * MIN], [120 * MIN, 130 * MIN]]), 100); });

test("jour de la nuit : finie après 20 h = nuit suivante ; entre 11 h et 20 h = sieste", () => {
  assert.deepStrictEqual(N.scJourNuit(T(10, 23, 57)), { date: "2026-01-11", sieste: false });
  assert.deepStrictEqual(N.scJourNuit(T(11, 6, 24)), { date: "2026-01-11", sieste: false });
  assert.deepStrictEqual(N.scJourNuit(T(11, 15)), { date: "2026-01-11", sieste: true }); });

test("2 périodes de sommeil = une seule nuit, phases sans double compte, seulement Amazfit", () => { const J = N.scJours(paquet), j = J.find(x => x.date === "2026-01-11");
  assert.strictEqual(j.coucher, "18:00"); assert.strictEqual(j.lever, "06:00"); assert.strictEqual(j.phases, 2); assert.strictEqual(j.periode, 12 * 60);
  assert.strictEqual(j.profond, 60); assert.strictEqual(j.paradoxal, 120); assert.strictEqual(j.leger, 120 + 300); assert.strictEqual(j.eveil, 60 + 60); assert.strictEqual(j.dormi, 600);
  assert.strictEqual(j.sieste, 30); assert.strictEqual(j.vfc, 45); assert.strictEqual(j.vfcN, 2); assert.strictEqual(j.fcMin, 52); assert.strictEqual(j.spo2, 96); assert.strictEqual(j.resp, 13.5);
  assert.strictEqual(j.fcRepos, 58); assert.strictEqual(j.pas, 500); assert.strictEqual(j.src, "Amazfit"); });

test("sources : Zepp = Amazfit ; rien d'Amazfit = rien", () => { assert.strictEqual(N.scSource("com.huami.watch.hmwatchmanager"), "Amazfit"); assert.strictEqual(N.scJours({ src: ["com.coros.app"], sl: [] }).length, 0); });

test("rangement : ajouté, rejouable, mis à jour, fusion sans perte", () => { const b = N.baseVide(), J = N.scJours(paquet);
  let r = N.amazfitRanger(b, J, 1); assert.strictEqual(r.aj.length, 1); r = N.amazfitRanger(b, J, 2); assert.strictEqual(r.pres, 1); assert.strictEqual(r.maj.length, 0);
  r = N.amazfitRanger(b, [Object.assign({}, J[0], { vfc: 47 })], 3); assert.deepStrictEqual(r.maj, ["2026-01-11"]); assert.strictEqual(N.amazfitJours(b)[0].vfc, 47);
  const a = N.baseVide(); N.amazfitRanger(a, [{ src: "Amazfit", date: "2026-01-09", vfc: 40 }], 1); N.fusionner(a, { courses: [], reglages: b.reglages }); assert.strictEqual(N.amazfitJours(a).length, 2); });

test("VFC de nuit COROS lue dans le texte de l'outil", () => { const t = "Sleep HRV — x\n\nHRV Assessment — Last 7 days\n========================\n\n2026-01-11:\n  HRV Avg: 67 ms — Normal\n  Normal Range: 54 - 72 ms\n  Baseline: 63 ms\n2026-01-10:\n  HRV Avg: 53 ms — Normal\n  Normal Range: 53 - 71 ms\n  Baseline: 62 ms\n\nSleep HRV Time Series — Last 7 days\n2026-01-10:\n  timestamp=1, hrv=129 ms\n";
  const l = N.corosVfc(t); assert.strictEqual(l.length, 2); assert.deepStrictEqual(l[0], { src: "COROS", date: "2026-01-11", vfc: 67, bas: 54, haut: 72, ref: 63 });
  const b = N.baseVide(); assert.strictEqual(N.corosVfcRanger(b, l), 2); assert.strictEqual(N.corosVfcRanger(b, l), 0); });

test("⚖️ matin comparé : chaque appareil face à SA moyenne, feu dès 3 jours", () => { const b = N.baseVide();
  const tests = [5, 6, 7, 8].map((j, k) => ({ t: T(j, 5), type: "reveil", fiable: true, rmssd: [60, 70, 65, 30][k], fc: [50, 51, 52, 75][k], ln: 4, pos: "assis" }));
  b.reglages["vfc-tests"] = JSON.stringify(tests);
  N.corosVfcRanger(b, [5, 6, 7, 8].map((j, k) => ({ src: "COROS", date: "2026-01-0" + j, vfc: [64, 62, 66, 60][k] })));
  N.amazfitRanger(b, [5, 6, 7, 8].map((j, k) => ({ src: "Amazfit", date: "2026-01-0" + j, vfc: [46, 44, 45, 36][k], fcMin: 54 })), 1);
  const M = N.matinCompare(b, 14), r = M[0]; assert.strictEqual(r.date, "2026-01-08"); assert.strictEqual(r.h10.ref, 65); assert.strictEqual(r.h10.pc, -54); assert.strictEqual(r.h10.feu, "🔴");
  assert.strictEqual(r.coros.feu, "🟢"); assert.strictEqual(r.amazfit.pc, -20); assert.strictEqual(r.amazfit.feu, "🟠"); assert.strictEqual(M[3].h10.pc, null);
  const t = N.amazfitTxt(b); assert.ok(/MATIN COMPARÉ/.test(t)); assert.ok(/08\/01 \| 30 ms \(−?-54 % 🔴\), FC 75/.test(t)); });

console.log(n + " tests ⌚ Amazfit OK");
