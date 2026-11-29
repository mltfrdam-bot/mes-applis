/* Essai 39 : chaque Pont.xxx() appelé dans la page doit exister dans l'objet Pont (Pont.kickrRegler manquait : les modes du home-trainer ne s'enclenchaient pas). */
const fs = require("fs"), path = require("path"), assert = require("assert");
const s = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const debut = s.indexOf("const Pont = {"), fin = s.indexOf("\n};", debut);
const corps = s.slice(debut, fin);
const definis = new Set([...corps.matchAll(/^\s{2}(?:async\s+)?(\w+)\s*(?:\(|:)/gm)].map(m => m[1]));
const appeles = new Set([...s.matchAll(/Pont\.(\w+)\s*\(/g)].map(m => m[1]));
const manquants = [...appeles].filter(n => !definis.has(n));
assert.deepStrictEqual(manquants, [], "Pont : fonctions appelées mais absentes : " + manquants.join(", "));
console.log("✅ " + appeles.size + " fonctions du Pont appelées, toutes présentes");
