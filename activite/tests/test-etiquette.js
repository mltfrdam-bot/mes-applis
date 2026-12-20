/* Essai 96 : 📷 lecture d'une étiquette nutritionnelle — lignes inventées, comme les rend la lecture du téléphone */
const path = require("path"), assert = require("assert");
const E = require(path.join(__dirname, "..", "carnet", "etiquette.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
const L = (t, x, y, w = 200, h = 20) => ({ t, x, y, w, h });

test("lait de soja : tout sur une ligne, pour 100 ml", () => {
  const r = E.lire(["Valeurs nutritionnelles moyennes pour 100 ml", "Énergie 166 kJ / 40 kcal", "Matières grasses 1,8 g", "dont acides gras saturés 0,3 g",
    "Glucides 2,5 g", "dont sucres 2,5 g", "Fibres alimentaires 0,6 g", "Protéines 3,3 g", "Sel 0,10 g"]);
  assert.strictEqual(r.base, "ml"); assert.strictEqual(r.kcal, 40); assert.strictEqual(r.lipides_g, 1.8); assert.strictEqual(r.glucides_g, 2.5);
  assert.strictEqual(r.sucres_g, 2.5); assert.strictEqual(r.proteines_g, 3.3); assert.strictEqual(r.sel_g, 0.1); assert.strictEqual(r.fibres_g, 0.6); assert.strictEqual(r.coherent, true);
  assert.deepStrictEqual(r.manque, []); });

test("tableau en colonnes : 100 ml à gauche, portion de 250 ml à droite", () => {
  const r = E.lire([L("Pour 100 ml", 300, 0), L("Par verre 250 ml", 500, 0),
    L("Énergie", 0, 40), L("163 kJ", 300, 40), L("408 kJ", 500, 40), L("39 kcal", 300, 62), L("98 kcal", 500, 62),
    L("Matières grasses", 0, 90), L("1,9 g", 300, 92), L("4,8 g", 500, 91),
    L("Glucides", 0, 130), L("O,7 g", 300, 131), L("1,8 g", 500, 129),
    L("dont sucres", 0, 160), L("<0,5 g", 300, 160), L("<0,5 g", 500, 160),
    L("Protéines", 0, 200), L("3,6 g", 300, 201), L("9,0 g", 500, 199), L("Sel", 0, 240), L("0,11 g", 300, 240), L("0,28 g", 500, 240)]);
  assert.strictEqual(r.base, "ml"); assert.strictEqual(r.kcal, 39); assert.strictEqual(r.lipides_g, 1.9); assert.strictEqual(r.glucides_g, 0.7);
  assert.strictEqual(r.sucres_g, 0.5); assert.strictEqual(r.proteines_g, 3.6); assert.strictEqual(r.sel_g, 0.11); assert.ok(r.coherent); });

test("seulement des kJ : kcal recalculées ; pour 100 g", () => {
  const r = E.lire(["Valeur énergétique pour 100 g : 1550 kJ", "Lipides 3 g", "Glucides 70 g", "Protéines 8 g"]);
  assert.strictEqual(r.base, "g"); assert.strictEqual(r.kcal, 370.5); assert.ok(r.manque.indexOf("sel_g") >= 0); });

test("une valeur impossible (plus de 100 g) n'est pas gardée", () => {
  const r = E.lire(["pour 100 g", "Énergie 300 kcal", "Glucides 750 g", "Protéines 5 g", "Lipides 2 g"]);
  assert.strictEqual(r.glucides_g, undefined); assert.ok(r.manque.indexOf("glucides_g") >= 0); });

test("« traces » vaut 0 et le sodium en mg n'est pas pris pour le sel", () => {
  const r = E.lire(["100 ml", "Énergie 2 kcal", "Matières grasses traces", "Glucides 0 g", "Protéines 0 g", "Sel 0,01 g"]);
  assert.strictEqual(r.lipides_g, 0); assert.strictEqual(r.sel_g, 0.01); });

console.log(n + " tests OK");

/* 🧾 Ticket de caisse */
test("ticket : magasin, date, articles, quantité, arrêt au total", () => {
  const r = E.ticket([L("E.LECLERC SAINTE-MARIE", 0, 0), L("20/12/2026 10:15", 0, 30),
    L("LAIT SOJA BJORG 1L", 0, 80), L("2,45", 400, 81), L("BANANES VRAC", 0, 110), L("1,98 €", 400, 110),
    L("FRAISES 250G", 0, 140), L("2 x 3,50", 200, 140), L("7,00", 400, 141), L("SOUS-TOTAL", 0, 170), L("11,43", 400, 170),
    L("TOTAL", 0, 200), L("11,43", 400, 200), L("CB", 0, 230), L("11,43", 400, 230)]);
  assert.strictEqual(r.magasin, "Leclerc"); assert.strictEqual(r.date, "2026-12-20"); assert.strictEqual(r.articles.length, 3);
  assert.deepStrictEqual(r.articles[0], { nom: "LAIT SOJA BJORG 1L", prix: 2.45, nb: 1, cont: { v: 1000, u: "ml" } });
  assert.strictEqual(r.articles[2].nb, 2); assert.strictEqual(r.articles[2].prix, 7); assert.deepStrictEqual(r.articles[2].cont, { v: 250, u: "g" }); });
test("ticket : abréviations rapprochées des aliments", () => {
  assert.ok(E.proche("LT SOJA BJ 1L", "Lait de soja") > E.proche("LT SOJA BJ 1L", "Riz"));
  assert.ok(E.proche("BANANES VRAC", "Banane") > 0); });
console.log(n + " tests OK (avec ticket)");
