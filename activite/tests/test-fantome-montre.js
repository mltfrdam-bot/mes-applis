/* ⌚ Fantôme 100 % montre (extension 1.2.0) : le profil envoyé par le Journal (Fantome.profilMontre) et les calculs de la montre
   (montre/velo-essai/utils/fantome.js) donnent les mêmes écarts que le fantôme du téléphone. node activite/tests/test-fantome-montre.js */
"use strict";
const assert = require("assert"), fs = require("fs"), os = require("os"), path = require("path"), { execFileSync, spawnSync } = require("child_process");
const racine = path.join(__dirname, "..", ".."), src = path.join(racine, "android-activite/app/src/main/java/fr/mesapplis/activite"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fmontre-"));
const env = Object.assign({}, process.env); delete env.JAVA_TOOL_OPTIONS;
execFileSync("javac", ["-encoding", "UTF-8", "-d", path.join(tmp, "classes"), path.join(src, "Fantome.java"), path.join(src, "Json.java"), path.join(src, "SortieMontre.java"), path.join(racine, "android-activite/tests/EssaiFantome.java")], { env, stdio: "inherit" });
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

  const SO = await import(path.join(racine, "montre/velo-essai/utils/sortie.js"));
  test("1.3.0 : distance au mètre entre deux sauts de 10 m (vitesse × temps), jamais au-delà du saut suivant", () => {
    const a = {}; assert.strictEqual(SO.affiner(a, 1000, 5.4, 0, false), 1000);
    assert.ok(Math.abs(SO.affiner(a, 1000, 5.4, 4000, false) - 1006) < 0.01, "1,5 m/s pendant 4 s");
    assert.strictEqual(SO.affiner(a, 1000, 5.4, 60000, false), 1009.9, "bloqué avant 1 010");
    assert.strictEqual(SO.affiner(a, 1010, 5.4, 61000, false), 1010); assert.ok(SO.affiner(a, 1010, 0, 63000, false) >= 1010, "à l'arrêt : ne recule pas");
    const b = {}; SO.affiner(b, 500, 5, 0, false); assert.strictEqual(SO.affiner(b, 20, 5, 1000, false), 20, "nouvelle séance : repart"); });

  test("1.3.0 : sortie de la montre, une case toutes les 5 s, trous comblés en ligne droite", () => {
    const e = SO.nouvelle(1000); SO.ajouter(e, 0, 0, 90); SO.ajouter(e, 3, 4, 92); SO.ajouter(e, 6, 8, 95); SO.ajouter(e, 60, 80, 110);   // page cachée de 6 à 60 s
    assert.deepStrictEqual(e.d.slice(0, 3), [0, 7, 13]); assert.strictEqual(e.d.length, 13); assert.strictEqual(e.d[12], 80); assert.strictEqual(e.fc[12], 110); assert.strictEqual(e.fc[1], 95);
    const p = SO.nouvelle(2); SO.ajouter(p, 0, 0, 0); SO.ajouter(p, 90, 40, 0); assert.strictEqual(SO.note(p, ""), null, "moins de 50 m : rien");
    const q = SO.nouvelle(3); SO.ajouter(q, 0, 0, 0); SO.ajouter(q, 40, 100, 0); assert.strictEqual(SO.note(q, ""), null, "moins d'1 min : rien");
    const m = SO.nouvelle(5000); for (let s = 0; s <= 600; s += 3) SO.ajouter(m, s, s * 1.4, 100); const nt = SO.note(m, "");
    assert.strictEqual(nt.act, "marche"); assert.strictEqual(nt.id, "sortie-5000"); assert.strictEqual(nt.d.length, 121); assert.strictEqual(SO.note(m, "footing").act, "footing");
    const c = SO.nouvelle(1); for (let s = 0; s <= 600; s += 3) SO.ajouter(c, s, s * 3, 0); assert.strictEqual(SO.activite(c, ""), "footing"); });

  test("1.3.0 : le Journal range la sortie en séance et elle peut servir de fantôme", () => {
    const e = SO.nouvelle(1766300000000); for (let s = 0; s <= 300; s += 3) SO.ajouter(e, s, s * 1.5, 100 + (s % 7)); const nt = SO.note(e, "marche");
    const r = java({ ref: 1, nom: "x", premier: 0, duree: 100, dist: 300, pas: 5, prof: [0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180, 195, 210, 225, 240, 255, 270, 285, 300] }, ["S " + nt.debut + " " + nt.act + " " + nt.pas + " " + nt.d.join(",") + " " + nt.fc.join(",")])[0];
    assert.strictEqual(r.ok, true, JSON.stringify(r)); const R = r.rec; assert.strictEqual(R.debut, 1766300000000); assert.strictEqual(R.act, "marche"); assert.strictEqual(R.l.length, 301); assert.strictEqual(R.gps.dist, 450); assert.strictEqual(R.gps.premier, 0);
    assert.ok(R.res.fcMoy >= 100 && R.res.fcMax <= 106); assert.strictEqual(R.source, "⌚ montre Amazfit");
    const F = r.fant; assert.ok(F && F.dist === 450 && F.prof.length === 61, JSON.stringify(F).slice(0, 200)); });

  test("1.3.0 : la page range la sortie de la montre dans l'Historique et la propose comme fantôme", () => {
    const N = require("../noyau.js");
    const e = SO.nouvelle(1766300000000); for (let s = 0; s <= 300; s += 3) SO.ajouter(e, s, s * 1.5, 100); const nt = SO.note(e, "marche");
    const R = java({ ref: 1, nom: "x", premier: 0, duree: 100, dist: 300, pas: 5, prof: [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300] }, ["S " + nt.debut + " " + nt.act + " " + nt.pas + " " + nt.d.join(",") + " " + nt.fc.join(",")])[0].rec;
    const base = { courses: [], reglages: {}, corbeille: [] };
    assert.deepStrictEqual(N.enregistrementsManquants(base, ["rec-" + R.debut + ".json"]), ["rec-" + R.debut + ".json"]);
    assert.strictEqual(N.ajouterEnregistrement(base, R), true); assert.strictEqual(N.ajouterEnregistrement(base, R), false, "pas de doublon");
    N.fantChoisir(base, "marche", R.debut); const P = N.fantPour(base, "marche"); assert.ok(P, "choisi comme fantôme");
    const F = N.fantFabriquer(P, null); assert.ok(F && F.dist === 450 && F.premier === 0, JSON.stringify(F || {}).slice(0, 200)); });

  console.log(n + " tests du fantôme montre réussis");
})().catch((e) => { console.error(e); process.exit(1); });
