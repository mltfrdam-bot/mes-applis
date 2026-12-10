/* Essai 70 : ✎ éditeur de panneaux (noyau.js) */
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
test("Lire les panneaux de recup-04-12", () => {
  assert.deepStrictEqual(N.panneauLire("V5"), { type: "vitesse", v: 5, min: 1, texte: "" });
  assert.deepStrictEqual(N.panneauLire("Effort 1 minute V8"), { type: "effort", v: 8, min: 1, texte: "" });
  assert.deepStrictEqual(N.panneauLire("Récup V4"), { type: "recup", v: 4, min: 1, texte: "" });
  assert.strictEqual(N.panneauLire("Effort 3 min V5").min, 3); assert.strictEqual(N.panneauLire("Attention virage").type, "autre"); });
test("Réécrire : même texte qu'avant (l'appli et la 3D les reconnaissent)", () => {
  ["V5", "V10", "Effort 1 minute V8", "Effort 3 minutes V5", "Récup V4", "Attention virage"].forEach(t => assert.strictEqual(N.panneauTexte(N.panneauLire(t)), t)); });
test("Texte libre : séparateurs retirés, vitesse ajoutée si choisie", () => {
  assert.strictEqual(N.panneauTexte({ type: "autre", texte: "Bois;un|coup", v: 6 }), "Bois un coup V6"); assert.strictEqual(N.panneauTexte({ type: "vitesse", v: 0 }), ""); });
test("Lignes → consignes rangées, hors parcours et vides retirées", () => {
  const c = N.panneauxVersCons([{ d: 2000, type: "vitesse", v: 6 }, { d: 0, type: "vitesse", v: 6 }, { d: 99999, type: "vitesse", v: 5 }, { d: 500, type: "vitesse", v: 0 }, { d: 5350, type: "recup", v: 4 }], 11000);
  assert.deepStrictEqual(c, [[0, "V6"], [2000, "V6"], [5350, "Récup V4"]]); });
console.log("\n" + n + " tests réussis.");
