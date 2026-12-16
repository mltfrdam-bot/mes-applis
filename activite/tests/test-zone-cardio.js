/* Essai 90 : 🎯 zone cardio guidée à la voix (ZoneCardio.java), hors du téléphone. node activite/tests/test-zone-cardio.js */
"use strict";
const assert = require("assert"), fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
const racine = path.join(__dirname, "..", ".."), src = path.join(racine, "android-activite/app/src/main/java/fr/mesapplis/activite"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "zone-"));
const env = Object.assign({}, process.env); delete env.JAVA_TOOL_OPTIONS;
execFileSync("javac", ["-encoding", "UTF-8", "-d", tmp, path.join(src, "ZoneCardio.java"), path.join(racine, "android-activite/tests/EssaiZoneCardio.java")], { env, stdio: "inherit" });
const z = (...a) => execFileSync("java", ["-cp", tmp, "fr.mesapplis.activite.EssaiZoneCardio", ...a.map(String)], { env, encoding: "utf8" }).trim();
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
/* annonces : 1 = bonne zone, 2 = trop haut, 3 = trop bas */
test("échauffement sous la zone : silence ; entrée dite une fois ; puis silence", () => assert.strictEqual(z(120, 138, 10, "100x300", "125x600"), "300:1"));
test("petit pic de 9 s : rien ; 10 s d'affilée au-dessus : dit", () => { assert.strictEqual(z(120, 138, 10, "130x10", "145x9", "130x20"), "0:1"); assert.strictEqual(z(120, 138, 10, "130x10", "145x15"), "0:1 20:2"); });
test("le délai se règle à la seconde, 0 compris", () => { assert.strictEqual(z(120, 138, 3, "130x10", "145x5"), "0:1 13:2"); assert.strictEqual(z(120, 138, 0, "130x10", "145x2"), "0:1 10:2"); });
test("en dessous et retour dans la zone : tout de suite, sans délai", () => assert.strictEqual(z(120, 138, 10, "130x10", "118x5", "125x10"), "0:1 10:3 15:1"));
test("resté au-dessus : rappel une fois par minute au plus", () => assert.strictEqual(z(120, 138, 10, "130x10", "150x140"), "0:1 20:2 80:2 140:2"));
test("le cœur hésite pile sur la borne : pas de bavardage", () => assert.strictEqual(z(120, 138, 10, "130x5", "119x1", "120x1", "119x1", "121x1", "119x1", "122x5"), "0:1 5:3 10:1"));
test("bornes inversées remises dans l'ordre ; pas de cardio : silence ; reprise après la marche : silence sous la zone", () => {
  assert.strictEqual(z(138, 120, 10, "130x5"), "0:1"); assert.strictEqual(z(120, 138, 10, "130x5", "0x100", "130x5"), "0:1"); assert.strictEqual(z(120, 138, 10, "130x5", "R", "100x100", "130x2"), "0:1 105:1"); });
console.log("Zone cardio : " + n + " tests réussis");
