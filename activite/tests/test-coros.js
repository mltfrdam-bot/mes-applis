/* Tests ⌚ COROS en direct (essai 62) : nuits et séances de muscu, sur des réponses COROS inventées, de la même forme que les vraies (09/12/2026). Aucune donnée réelle dans le dépôt public. */
"use strict";
const assert = require("assert"), fs = require("fs"), path = require("path");
const N = require("../noyau.js");
const lire = (f) => fs.readFileSync(path.join(__dirname, "coros", f), "utf8");
let n = 0; function test(nom, fn) { fn(); n++; console.log("✅ " + nom); }

test("nuits COROS : 3 nuits lues, datées du jour du réveil", () => { const l = N.corosNuits(lire("nuits.txt")); assert.strictEqual(l.length, 3);
  const d = l.find(x => x.date === "2026-01-12"); assert.deepStrictEqual([d.score, d.dormi, d.periode, d.profond, d.paradoxal, d.eveilMin, d.reveils, d.coucher, d.lever, d.sieste], [70, 420, 440, 30, 8, 20, 1, "21:10", "04:30", 0]);
  assert.strictEqual(l.find(x => x.date === "2026-01-11").sieste, 15); assert.strictEqual(l.find(x => x.date === "2026-01-10").eveilMin, 90); });

test("nuits COROS : rangées à part, rejouables, mises à jour si COROS change", () => { const b = N.baseVide(), l = N.corosNuits(lire("nuits.txt"));
  let r = N.nuitsMontreRanger(b, l, 1); assert.strictEqual(r.aj.length, 3); r = N.nuitsMontreRanger(b, l, 2); assert.strictEqual(r.aj.length + r.maj.length, 0); assert.strictEqual(r.pres, 3);
  const m = Object.assign({}, l[2], { score: 71 }); r = N.nuitsMontreRanger(b, [m], 3); assert.deepStrictEqual(r.maj, ["2026-01-12"]); assert.strictEqual(N.nuitsMontre(b).length, 3); assert.strictEqual(N.nuitsMontre(b)[0].score, 71);
  assert.ok(/7 h 00 dormi · note 70\/100/.test(N.nuitMontreTxt(l[2]))); });

test("nuits : fusion de deux sauvegardes = liste complétée, rien d'écrasé", () => { const a = N.baseVide(), b = N.baseVide(), l = N.corosNuits(lire("nuits.txt"));
  N.nuitsMontreRanger(a, l.slice(0, 2), 1); N.nuitsMontreRanger(b, l.slice(1), 1); N.fusionner(a, { courses: [], reglages: b.reglages }); assert.strictEqual(N.nuitsMontre(a).length, 3); });

test("nuits : 😴 noté à la main comparé à ⌚ COROS", () => { const b = N.baseVide(); N.nuitsMontreRanger(b, N.corosNuits(lire("nuits.txt")), 1);
  const S = { sante: [{ date: "2026-01-12", sommeil: { coucher: "21:00", lever: "04:40", qualite: 7 } }] }, c = N.nuitsComparer(S, b); assert.strictEqual(c.length, 1);
  assert.deepStrictEqual([c[0].moiDuree, c[0].montreDuree, c[0].ecart, c[0].score], [460, 440, 20, 70]); });

test("liste des séances de muscu COROS", () => { const l = N.corosSeances(lire("seances.txt")); assert.strictEqual(l.length, 2);
  assert.deepStrictEqual([l[0].labelId, l[0].date, l[0].duree, l[0].series, l[0].fcMoy, l[0].debut], ["100000000000000001", "2026-01-05", 602, 4, 75, 1767600000000]); assert.strictEqual(l[1].duree, 4561); });

test("liste des séances : lue même si COROS renvoie des morceaux collés (essai 65)", () => { const t = lire("seances.txt");
  [t.replace(/\n\n/g, "\n"), t.replace(/\n\n/g, ""), t.replace(/\n/g, " ")].forEach(x => assert.deepStrictEqual(N.corosSeances(x).map(s => s.labelId), ["100000000000000001", "100000000000000002"])); });

test("texte COROS « emballé » (guillemets et \\n écrits en toutes lettres) : nuits, séances et séries lues quand même (essai 66)", () => {
  const n = JSON.stringify(lire("nuits.txt")), r = JSON.stringify(lire("seances.txt")), sa = JSON.stringify(lire("series-a.json"));
  assert.strictEqual(N.corosNuits(n).length, 3); assert.strictEqual(N.corosSeances(r).length, 2); assert.strictEqual(N.corosSeries(sa).length, 2);
  assert.strictEqual(N.corosNuits(n.slice(1, -1)).length, 3); assert.strictEqual(N.corosSeances(r.slice(1, -1)).length, 2); });

test("séance A : échauffement 20 s + 3 séries de 10 pompes, durées gardées telles quelles", () => { const e = N.corosSeries(lire("series-a.json")); assert.strictEqual(e.length, 2);
  assert.strictEqual(e[0].exo, "Échauffement au bâton 1"); assert.ok(e[0].duree); assert.deepStrictEqual(e[0].series.map(s => s.n), [20]);
  assert.strictEqual(e[1].exo, "Pompes"); assert.deepStrictEqual(e[1].series.map(s => [s.n, Math.round(s.duree), s.repos == null ? null : Math.round(s.repos)]), [[10, 31, 110], [10, 250, 116], [10, 2, 5]]); });

test("séance B : 10 × 15 pompes, 5 séries de squat sumo à 15 kg, 5 × 10 relevés de buste", () => { const e = N.corosSeries(lire("series-b.json"));
  assert.deepStrictEqual(e.map(x => x.exo), ["Échauffement au bâton 1", "Pompes", "Squat sumo", "Relevés de buste"]);
  assert.deepStrictEqual(e[1].series.map(s => s.n), Array(10).fill(15)); assert.deepStrictEqual(e[2].series.map(s => s.n), [10, 10, 10, 14, 10]); assert.deepStrictEqual(e[2].series.map(s => s.kg), [15, 15, 15, 15, 15]);
  assert.strictEqual(Math.round(e[1].series[5].repos), 1000); });

test("import dans l'Historique : séance Muscu ⌚ COROS, exercices créés, rejouable sans doublon", () => { const b = N.baseVide(), s = N.corosSeances(lire("seances.txt"))[1], e = N.corosSeries(lire("series-b.json"));
  const r = N.corosImporter(b, s, e); assert.ok(r.ajoutee); assert.deepStrictEqual(r.crees.sort(), ["Relevés de buste", "Squat sumo", "Échauffement au bâton 1"].sort());
  assert.strictEqual(N.exosLire(b).find(x => x.nom === "Échauffement au bâton 1").comptage, "duree");
  const L = N.lignesHistorique(b).filter(x => x.id === "scoros-" + s.labelId); assert.strictEqual(L.length, 1); assert.strictEqual(L[0].source, "montre COROS"); assert.strictEqual(L[0].act, "muscu"); assert.ok(N.supprimable(L[0]));
  assert.ok(/Pompes 150/.test(L[0].resultat), L[0].resultat);
  const r2 = N.corosImporter(b, s, e); assert.ok(!r2.ajoutee); assert.strictEqual(r2.notesAj, 0); assert.strictEqual(N.lignesHistorique(b).filter(x => x.id === "scoros-" + s.labelId).length, 1); });

test("👻 la séance COROS sert de fantôme : séries et repos de la montre (repos > 10 min laissé libre)", () => { const b = N.baseVide(), s = N.corosSeances(lire("seances.txt"))[1], e = N.corosSeries(lire("series-b.json"));
  N.corosImporter(b, s, e); const L = N.lignesHistorique(b).find(x => x.id === "scoros-" + s.labelId), d = N.fantRepsDe(L); assert.deepStrictEqual(d.map(x => x.exo), ["Échauffement au bâton 1", "Pompes", "Squat sumo", "Relevés de buste"]);
  N.fantRepsChoisir(b, "Pompes", L.id); const f = N.fantRepsPour(b, "Pompes"); assert.deepStrictEqual(f.series, Array(10).fill(15));
  assert.deepStrictEqual(f.repos.slice(0, 6), [120, 110, 112, 125, 160, null]); assert.strictEqual(f.repos[9], null);
  N.fantRepsChoisir(b, "Squat sumo", L.id); assert.deepStrictEqual(N.fantRepsPour(b, "Squat sumo").series, [10, 10, 10, 14, 10]); });

test("séance A : la série longue (4 min 10) reste une série, le fantôme garde ses repos", () => { const b = N.baseVide(), s = N.corosSeances(lire("seances.txt"))[0], e = N.corosSeries(lire("series-a.json"));
  N.corosImporter(b, s, e); const L = N.lignesHistorique(b).find(x => x.id === "scoros-" + s.labelId); N.fantRepsChoisir(b, "Pompes", L.id); const f = N.fantRepsPour(b, "Pompes");
  assert.deepStrictEqual(f.series, [10, 10, 10]); assert.deepStrictEqual(f.repos, [110, 116, null]); });

test("noms d'exercices : traduits, numéro gardé, inconnus gardés tels quels", () => { assert.strictEqual(N.exoFr("Overhead Press"), "Développé militaire"); assert.strictEqual(N.exoFr("Stick Warmup 2"), "Échauffement au bâton 2");
  assert.strictEqual(N.exoFr("Cable Woodchop"), "Cable Woodchop"); assert.strictEqual(N.exoFr("T1275"), "Exercice COROS T1275"); });

test("📋 rapport : nuits COROS à part, jour par jour", () => { const b = N.baseVide(); N.nuitsMontreRanger(b, N.corosNuits(lire("nuits.txt")), 1);
  const r = N.rapportPeriode(b, { sante: [] }, 7, new Date(2026, 0, 12, 12).getTime()), t = typeof r === "string" ? r : (r.tout || r.texte || JSON.stringify(r));
  assert.ok(/Sommeil ⌚ COROS : 3 nuits/.test(t)); assert.ok(/- ⌚ Nuit COROS : 7 h 00 dormi · note 70\/100/.test(t)); });

console.log("\n" + n + " tests réussis (COROS)");
