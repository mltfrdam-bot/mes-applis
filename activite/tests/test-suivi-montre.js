/* ⌚ Alerte « montre muette » au tennis (SuiviMontre.java), hors du téléphone. node activite/tests/test-suivi-montre.js */
"use strict";
const assert = require("assert"), fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
const racine = path.join(__dirname, "..", ".."), src = path.join(racine, "android-activite/app/src/main/java/fr/mesapplis/activite"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "muette-"));
const env = Object.assign({}, process.env); delete env.JAVA_TOOL_OPTIONS;
execFileSync("javac", ["-encoding", "UTF-8", "-d", tmp, path.join(src, "SuiviMontre.java"), path.join(racine, "android-activite/tests/EssaiSuiviMontre.java")], { env, stdio: "inherit" });
const z = (...a) => execFileSync("java", ["-cp", tmp, "fr.mesapplis.activite.EssaiSuiviMontre", ...a.map(String)], { env, encoding: "utf8" }).trim().split("|");
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
test("montre jamais vue en tennis, ou simple message sans coups : silence", () => { assert.deepStrictEqual(z(600).slice(0, 2), ["", ""]); assert.strictEqual(z(600, "E10")[0], ""); });
test("contact toutes les 3 s, ou toutes les 10 s page cachée : aucune alerte", () => { assert.strictEqual(z(600, "C5", "E8-600/3")[0], ""); const r = z(600, "C5", "E15-600/10"); assert.strictEqual(r[0], ""); assert.ok(/silences de 15 s ou plus : aucun/.test(r[1])); });
test("fermée 9 s puis rouverte : aucune alerte", () => assert.strictEqual(z(100, "C5", "E8-41/3", "E50-100/3")[0], ""));
test("muette : alerte à 30 s, rappels toutes les 2 min, 3 au plus", () => assert.strictEqual(z(900, "C5", "E8-101/3")[0], "131:1 251:1 371:1"));
test("retour annoncé une fois, puis nouvelle alerte possible", () => assert.strictEqual(z(300, "C5", "E8-101/3", "E170-200/3")[0], "131:1 170:2 230:1"));
test("rapport : silences avec heure et durée ; nouvelle séance = remise à zéro", () => { const r = z(200, "C5", "E8-101/3", "E170-200/3"); assert.ok(/entendue 44 fois . silences de 15 s ou plus : 1 \(\d\d:\d\d:\d\d pendant 69 s\)/.test(r[1]), r[1]); assert.strictEqual(r[2], "0"); });
test("Fin touché sur la montre : plus d'alerte ; nouvelle partie = surveillance reprise", () => { const r = z(600, "C5", "E8-101/3", "F102", "E105"); assert.strictEqual(r[0], ""); assert.ok(/: aucun/.test(r[1]), r[1]); assert.strictEqual(z(300, "C5", "F10", "C200")[0], "230:1"); });
test("mini-appli Journal : alerte à 10 s, pas pour une réponse perdue (9 s)", () => { assert.strictEqual(z(100, "M4", "C5", "E8-50/3")[0], "60:1"); assert.strictEqual(z(60, "M4", "C5", "E8-20/3", "E29-60/3")[0], ""); });
console.log("Montre muette : " + n + " tests réussis");
