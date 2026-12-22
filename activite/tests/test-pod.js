/* 👟 COROS Pod 2 : langage (vrais messages de l'essai n° 2, marche en magasin), coupures, reprise, comparaison avec le GPS.
   node activite/tests/test-pod.js */
"use strict";
const assert = require("assert"), fs = require("fs"), os = require("os"), path = require("path"), { execFileSync, spawnSync } = require("child_process"), N = require("../noyau.js");
const racine = path.join(__dirname, "..", ".."), src = path.join(racine, "android-activite/app/src/main/java/fr/mesapplis/activite"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pod-"));
const env = Object.assign({}, process.env); delete env.JAVA_TOOL_OPTIONS;
execFileSync("javac", ["-encoding", "UTF-8", "-d", tmp, path.join(src, "Pod.java"), path.join(src, "Json.java"), path.join(racine, "android-activite/tests/EssaiPod.java")], { env, stdio: "inherit" });
function java(l) { const a = ["sc.txt", "pod.txt", "s.json"].map(x => path.join(tmp, x)); fs.writeFileSync(a[0], l.join("\n") + "\n"); const r = spawnSync("java", ["-Dfile.encoding=UTF-8", "-cp", tmp, "fr.mesapplis.activite.EssaiPod", ...a], { env, encoding: "utf8" }); assert.strictEqual((r.stdout || "").trim(), "OK", r.stderr); return JSON.parse(fs.readFileSync(a[2], "utf8")); }
let n = 0; function test(nom, fn) { fn(); n++; console.log("✅ " + nom); }
/* message fabriqué : distance cm, vitesse cm/s, cadence */
function msg(d, v, c) { const b = Buffer.alloc(20); b[0] = 0xDA; b.writeUInt32LE(Math.round(d), 2); b[6] = v & 255; b[7] = (v >> 8 & 15) | (c & 15) << 4; b[8] = c >> 4; let s = 0; for (let i = 2; i < 20; i++) s += b[i]; b[1] = s & 255; return b.toString("hex").toUpperCase(); }
/* de a à z secondes à v m/s ; d0 = compteur au départ */
function course(a, z, v, c, d0) { const l = []; for (let t = a; t <= z; t += 0.75) l.push("D " + Math.round(t * 1000) + " " + msg((d0 || 0) + (t - a) * v * 100, Math.round(v * 100), c)); return l; }
const proche = (x, y, e, m) => assert.ok(Math.abs(x - y) <= e, m + " : " + x + " au lieu de " + y);

test("vrais messages : distance, vitesse, cadence ; message abîmé ou d'un autre type refusé ; ordres justes", () => {
  const r = java(["N 1000", "V DA8A640300007DA0060000000000000000000000", "V DA0B9608000087E0060000000000000000000000", "V DAE0BE2200000000000000000000000000000000", "V DA8A640300007DA0070000000000000000000000", "V D8B000000000100000006701000001D908C03462", "V " + msg(123456, 361, 172)]);
  assert.deepStrictEqual(r.lus, [[868, 125, 106], [2198, 135, 110], [8894, 0, 0], null, null, [123456, 361, 172]]); assert.ok(r.ordres); });

test("footing de 10 min à 3 m/s : 1,8 km, cadence, foulée, vérification au-dessus de 9 km/h", () => {
  const r = java(["N 1000", "L 9000 1", "B 9100 54", ...course(10, 610, 3, 165, 5000), "E 610500", "F 612000"]), g = r.resume, e = r.etats[0];
  proche(g.dist, 1800, 3, "distance"); assert.strictEqual(g.premier, 10); assert.strictEqual(g.cadMoy, 165); assert.strictEqual(g.bat, 54); assert.strictEqual(g.coupures, 0); proche(g.pasN, 1650, 4, "pas");
  assert.ok(e.ok && e.vit === 3 && e.cad === 165); proche(e.foulee, 1.09, 0.01, "foulée"); proche(g.rapide.vitesse, g.rapide.compteur, 5, "vitesse × temps"); assert.ok(g.rapide.ex.length === 3); });

test("coupure de 60 s (le compteur continue), puis Pod éteint et rallumé (compteur à zéro) : pas de saut", () => {
  const g = java(["N 1000", "L 0 1", ...course(0, 100, 2, 150), "L 101000 0", "L 159000 1", ...course(160, 260, 2, 150, 32000), "L 261000 0", "L 299000 1", ...course(300, 400, 2, 150, 0), "F 400000"]).resume;
  proche(g.dist, 720, 5, "distance"); assert.strictEqual(g.coupures, 2); proche(g.perdu, 96, 1, "perdu"); assert.strictEqual(g.sauts, 1); });

test("appli tuée et relancée : la distance d'avant est gardée ; Pod muet : écran remis à zéro", () => {
  const r = java(["N 1000", "L 0 1", ...course(0, 100, 2, 150), "K 130000", ...course(140, 200, 2, 150, 28000), "E 201000", "E 210000", "F 210000"]);
  proche(r.resume.dist, 400, 5, "distance"); assert.strictEqual(r.resume.reprises, 1); assert.ok(r.etats[0].ok); assert.ok(!r.etats[1].ok && r.etats[1].cad === 0); });

/* enregistrement avec GPS (3 m/s) et Pod (2 % de plus), Pod relié 60 s après le départ */
function rec(pod, dernier) { const l = [], prof = [], sec = 720; for (let s = 0; s <= sec; s++) l.push([s, 140, 0, 0, 0]); for (let s = 0; s <= sec; s += 5) prof.push(Math.round(Math.max(0, s - 10) * 3));
  return { debut: new Date(2026, 11, 23, 6, 30).getTime(), act: "footing", fin: new Date(2026, 11, 23, 6, 42).getTime(), l, pics: [], deconnexions: [], coupures: 0, res: { pics: 0, actif: sec, fcMoy: 140, fcMax: 140 }, gps: { dist: 2130, duree: sec, premier: 10, dernier: 720, methode: "positions", pas: 5, prof, km: [343, 677], tours: [[400, 1170, 140]], trace: [], points: 700 }, pod }; }
test("bilan Pod | GPS : même morceau de temps, km et tours complets seulement, texte pour Claude", () => {
  const P = java(["N 1000", "L 0 1", ...course(70, 720, 3.06, 165), "F 720000"]).resume, R = rec(P), b = N.podBilan(R);
  assert.ok(b.ok); proche(b.cmp.gps, 1950, 5, "gps"); proche(b.cmp.ecart, 2, 0.4, "écart"); assert.ok(!b.cmp.tout); assert.deepStrictEqual(b.lignes.map(x => x.nom), ["Km 2", "Tour 2"]); b.lignes.forEach(x => proche(x.ecart, 2, 0.6, x.nom)); assert.ok(b.rapide.ok); proche(b.foulee, 1.11, 0.01, "foulée");
  const base = N.baseVide(); N.ajouterEnregistrement(base, R); const x = N.lignesHistorique(base).find(y => y.ref && y.ref.n), t = N.toutTxt(base, {}, x.id, { now: R.fin + 60000 }), sans = N.baseVide(); N.ajouterEnregistrement(sans, rec(undefined)); const y = N.lignesHistorique(sans).find(z => z.ref && z.ref.n);
  ["👟 COROS POD 2", "Distance | ", "Km 2 | ", "déchiffrage confirmé"].forEach(k => assert.ok(t.includes(k), k)); assert.ok(!/undefined|NaN/.test(t)); assert.strictEqual(N.chargeLigne(x), N.chargeLigne(y), "charge inchangée"); assert.strictEqual(x.dist, y.dist, "distance du GPS inchangée");
  if (process.env.VOIR) console.log(N.lignesPod(R).join("\n")); });
test("Pod absent, pas trouvé, ou ancienne séance : rien de cassé", () => {
  assert.strictEqual(N.podBilan(rec(undefined)), null); assert.deepStrictEqual(N.lignesPod(rec(undefined)), []); assert.ok(/pas trouvé/.test(N.lignesPod(rec({ n: 0, etat: "pas trouvé" })).join("")));
  const R = rec(java(["N 1000", ...course(0, 300, 1.3, 108), "F 300000"]).resume); delete R.gps; const b = N.podBilan(R); assert.ok(b.ok && !b.cmp && !b.rapide); });
console.log(n + " tests OK");
