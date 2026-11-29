/* Essai 41 : 🧩 séances préparées côté page — dépliage des intervalles et des % de FTP envoyé à l'APK (PlanSeance.java). */
const fs = require("fs"), path = require("path"), assert = require("assert");
const s = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const fn = (n) => { const i = s.indexOf("function " + n + "("); return s.slice(i, s.indexOf("\nfunction ", i + 5)); };
const cst = (n) => { const i = s.indexOf("const " + n + " ="); return s.slice(i, s.indexOf("];", i) + 2); };
const code = cst("PL_MODES") + "\n" + cst("PL_MODELES") + "\n" + ["plDuree", "dureeDit", "dureeTxt", "plConsigne", "plTexte"].map(fn).join("\n") +
  "\nmodule.exports = { PL_MODELES, plDuree, plTexte, dureeTxt };";
const M = {}; new Function("module", code)(M); const { PL_MODELES, plDuree, plTexte, dureeTxt } = M.exports;
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
test("4 modèles, durées totales justes (intervalles sans récup après le dernier)", () => {
  assert.deepStrictEqual(PL_MODELES.map(m => dureeTxt(plDuree(m))), ["45 min", "55 min", "47 min", "50 min"]); });
test("Seuil 3 × 10 min avec FTP 200 : 7 blocs, 95 % = 190 W, annonces lisibles", () => {
  const l = plTexte(PL_MODELES[1], 200).split("\n"); assert.strictEqual(l[0], "Seuil 3 × 10 min"); assert.strictEqual(l.length, 8);
  assert.strictEqual(l[2], "600|1|190|Intervalle 1 sur 3 : 10 minutes, 95 pour cent de ta FTP, 190 watts."); assert.ok(l[3].startsWith("300|1|110|Récupération")); });
test("Côtes en Mon VTT : mode 4, valeur = côte ; libre et noms avec | ou retour à la ligne nettoyés", () => {
  const l = plTexte(PL_MODELES[3], 0).split("\n"); assert.strictEqual(l[2], "300|4|6|Intervalle 1 sur 4 : 5 minutes, Mon VTT, côte 6 pour cent.");
  const t = plTexte({ nom: "A|B\nC", etapes: [{ k: "b", d: 90, m: "libre", v: 0 }] }, 0).split("\n"); assert.deepStrictEqual(t, ["A B C", "90|0|0|1 minute 30, libre."]); });
console.log("\n" + n + " tests réussis.");
