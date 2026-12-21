/* ⌚ Fantôme 100 % montre (extension 1.2.0) : le profil envoyé par le Journal (Fantome.profilMontre) et les calculs de la montre
   (montre/velo-essai/utils/fantome.js) donnent les mêmes écarts que le fantôme du téléphone. node activite/tests/test-fantome-montre.js */
"use strict";
const assert = require("assert"), fs = require("fs"), os = require("os"), path = require("path"), { execFileSync, spawnSync } = require("child_process");
const racine = path.join(__dirname, "..", ".."), src = path.join(racine, "android-activite/app/src/main/java/fr/mesapplis/activite"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fmontre-"));
const env = Object.assign({}, process.env); delete env.JAVA_TOOL_OPTIONS;
execFileSync("javac", ["-encoding", "UTF-8", "-d", path.join(tmp, "classes"), path.join(src, "Fantome.java"), path.join(src, "Json.java"), path.join(racine, "android-activite/tests/EssaiFantome.java")], { env, stdio: "inherit" });
function java(fantome, questions) { const f = path.join(tmp, "f.json"), q = path.join(tmp, "q.txt"), s = path.join(tmp, "s.json"); fs.writeFileSync(f, JSON.stringify(fantome)); fs.writeFileSync(q, questions.join("\n") + "\n");
  const r = spawnSync("java", ["-cp", path.join(tmp, "classes"), "fr.mesapplis.activite.EssaiFantome", f, q, s], { env, encoding: "utf8" }); assert.strictEqual((r.stdout || "").trim(), "OK", r.stderr); return JSON.parse(fs.readFileSync(s, "utf8")).reponses; }
let n = 0; function test(nom, fn) { fn(); n++; console.log("✅ " + nom); }

(async () => {
  const M = await import(path.join(racine, "montre/velo-essai/utils/fantome.js"));
  /* fantôme avec 10 s d'attente GPS, 3 m/s, arrêt de 2 min au milieu */
  const prof = []; for (let s = 0; s <= 1130; s += 5) { const t = Math.max(0, s - 10); prof.push(Math.round(t < 500 ? t * 3 : t < 620 ? 1500 : 1500 + (t - 620) * 3)); }
  const F = { ref: 99, nom: "Marche du 20/12", premier: 10, duree: 1130, dist: 3000, pas: 5, prof };
  const P = java(F, ["M 0 0"])[0];

  test("le Journal envoie un profil propre à la montre (départ à 0 m, pas de 5 s, fin à sa distance)", () => {
    assert.strictEqual(P.ok, true); assert.strictEqual(P.ref, 99); assert.strictEqual(P.pas, 5); assert.strictEqual(P.temps, 1120); assert.strictEqual(P.dist, 3000);
    assert.strictEqual(P.prof[0], 0); assert.strictEqual(P.prof[P.prof.length - 1], 3000); assert.strictEqual(P.prof.length, 1120 / 5 + 1); assert.ok(M.valide(P)); });

  test("mêmes écarts (m et s) sur la montre que sur le téléphone", () => {
    const qs = [[100, 300], [100, 360], [100, 240], [550, 1500], [550, 1490], [700, 1700], [1120, 3000], [900, 2900], [1200, 2800]];
    const j = java(F, qs.map((q) => "E " + q[0] + " " + q[1]));
    qs.forEach((q, i) => { const m = M.etat(P, q[0], q[1], []); assert.ok(Math.abs(m.m - j[i].m) <= 1, i + " m " + m.m + " / " + j[i].m); assert.ok(Math.abs(m.s - j[i].s) <= 1, i + " s " + m.s + " / " + j[i].s); assert.strictEqual(m.fini, j[i].fini); }); });

  test("lecture des valeurs de la montre : temps et distance (km ou miles)", () => {
    assert.strictEqual(M.lireDuree("1:15:15"), 4515); assert.strictEqual(M.lireDuree("12:03"), 723); assert.strictEqual(M.lireDuree("--"), null);
    assert.strictEqual(M.lireDistance("1.55", false), 1550); assert.ok(Math.abs(M.lireDistance("1.00", true) - 1609.344) < 0.01); assert.strictEqual(M.lireDistance("--", false), null); assert.strictEqual(M.lireDistance("2,5", false), 2500); });

  test("prévision d'arrivée : même rythme que le fantôme → arrivée avec lui ; plus vite → en avance", () => {
    const h = []; for (let s = 0; s <= 300; s += 3) h.push({ s, d: s * 3 });
    let e = M.etat(P, 300, 900, h); assert.ok(e.prev && Math.abs(e.prev.e) <= 2, JSON.stringify(e.prev)); assert.strictEqual(e.prev.tenir, Math.round((1120 - 300) / 2.1));
    const h2 = []; for (let s = 0; s <= 300; s += 3) h2.push({ s, d: s * 3.3 });
    e = M.etat(P, 300, 990, h2); assert.ok(e.prev.e > 0, JSON.stringify(e.prev));
    assert.strictEqual(M.etat(P, 10, 30, [{ s: 0, d: 0 }, { s: 10, d: 30 }]).prev, null, "pas de prévision avant 25 s"); });

  console.log(n + " tests du fantôme montre réussis");
})().catch((e) => { console.error(e); process.exit(1); });
