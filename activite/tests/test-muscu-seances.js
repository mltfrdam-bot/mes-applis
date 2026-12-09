/* Essai 68 : 📋 séances de muscu préparées et ⚠️ consignes « Attention » (noyau.js). */
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
const base = () => ({ reglages: {}, courses: [], imports: [] });
test("3 séances au départ (A, B, C), chaque exercice a des consignes", () => {
  const l = N.muscuSeancesLire(base()); assert.strictEqual(l.length, 3);
  l.forEach(s => s.exos.forEach(x => assert.ok(x.conseils.split("\n").length >= 2, x.nom))); });
test("Charger A : enchaînement écrit, fiches réglées (séries, objectif, charge, repos, total en fin de série)", () => {
  const B = base(), sc = N.muscuSeanceCharger(B, 0); assert.ok(sc);
  assert.deepStrictEqual(N.programmeLire(B), ["Squat barre", "Développé couché", "Tirage vertical", "Fentes haltères", "Élévations latérales", "Gainage"]);
  const e = N.exosLire(B).find(x => x.nom === "Squat barre"); assert.strictEqual(e.series, 3); assert.strictEqual(e.obj, 24); assert.strictEqual(e.charge, 40); assert.strictEqual(e.repos, 90); assert.strictEqual(e.comptage, "total");
  const f = N.exosLire(B).find(x => x.nom === "Fentes haltères"); assert.strictEqual(f.cote, "alterne"); assert.strictEqual(f.series, 4); assert.strictEqual(f.obj, 40);
  assert.strictEqual(N.exosLire(B).find(x => x.nom === "Gainage").comptage, "duree"); assert.strictEqual(B.reglages["muscu-seance-chargee"], "0"); });
test("Les consignes déjà écrites par Frédéric ne sont jamais écrasées", () => {
  const B = base(); N.exoAjouter(B, "Squat barre"); N.exoRegler(B, "Squat barre", { conseils: "Ma consigne à moi" }); N.muscuSeanceCharger(B, 0);
  assert.strictEqual(N.exosLire(B).find(x => x.nom === "Squat barre").conseils, "Ma consigne à moi"); });
test("Les réglages des Pompes (tuile Pompes) ne sont pas touchés par la séance C", () => {
  const B = base(); N.exoRegler(B, "Pompes", { obj: 150, repos: 45, series: 6 }); N.muscuSeanceCharger(B, 2); const p = N.exosLire(B).find(x => x.nom === "Pompes");
  assert.strictEqual(p.obj, 150); assert.strictEqual(p.repos, 45); assert.strictEqual(p.series, 6); assert.ok(p.conseils); assert.ok(N.programmeLire(B).includes("Pompes")); });
test("Consignes : nettoyées (lignes vides retirées, 6 au plus) et passées au bloc de la séance en cours", () => {
  const B = base(); N.muscuSeanceCharger(B, 1); N.exoRegler(B, "Tractions", { conseils: " a \n\n b \n c\nd\ne\nf\ng" });
  assert.strictEqual(N.exosLire(B).find(x => x.nom === "Tractions").conseils, "a\nb\nc\nd\ne\nf");
  const st = N.repsNouveau(B, "muscu", N.programmeLire(B), 1000); assert.ok(N.repsCourant(st).conseils.startsWith("Dos plat")); assert.strictEqual(st.blocs[1].conseils.split("\n")[0], "a"); });
test("💾 Garder : remplace la séance chargée, ou en crée une nouvelle", () => {
  const B = base(); N.muscuSeanceCharger(B, 0); N.exoRegler(B, "Squat barre", { charge: 50 }); N.muscuSeanceGarder(B, 0);
  assert.strictEqual(N.muscuSeancesLire(B)[0].exos[0].charge, 50); N.muscuSeanceCharger(B, 0); assert.strictEqual(N.exosLire(B).find(x => x.nom === "Squat barre").charge, 50);
  const d = N.muscuSeanceGarder(B, -1, "Séance D"); assert.strictEqual(d.nom, "Séance D"); assert.strictEqual(N.muscuSeancesLire(B).length, 4); assert.strictEqual(B.reglages["muscu-seance-chargee"], "3"); });
console.log("\n" + n + " tests réussis.");
