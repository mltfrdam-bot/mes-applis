/* Essai 75 : 📥 tableau de programmes collé (Sheets / Excel) → séances home-trainer et muscu (noyau.js) */
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
const T = (l) => l.map(x => x.join("\t")).join("\n");
const TITRES = ["Séance", "Sport", "Étape", "Durée", "V", "Watts", "Pente", "Répéter", "Exercice", "Séries × rép.", "Charge", "Repos", "Consigne", "Distance"];
const L = (s, sp, et, du, v, w, pe, rep, ex, se, ch, rp, cs) => [s, sp, et || "", du || "", v || "", w || "", pe || "", rep || "", ex || "", se || "", ch || "", rp || "", cs || "", ""];
const tab = T([TITRES,
  L("HT 3", "Home-trainer", "Échauffement", "8 min", 6), L("HT 3", "Home-trainer", "Effort", "1 min", 8, "", 1, 3, "", "", "", "", "À fond"),
  L("HT 3", "Home-trainer", "Récup", "1 min", 4, "", "", 3), L("HT 3", "Home-trainer", "Récupération active", "3 min", 6, "", "", 3), L("HT 3", "Home-trainer", "Retour au calme", "5 min", 5),
  L("HT 7", "Home-trainer", "Seuil", "8 min", "", 150, "", 3), L("HT 7", "Home-trainer", "Récup", "4 min", "", 90, "", 3),
  L("Sprints", "Home-trainer", "Sprint", "30 s", 9, "", "", 5), L("Sprints", "Home-trainer", "Récup", "1 min 30", 4, "", "", 5),
  L("Test FTP rampe", "Test", "", "", "", "", "", "", "", "", "", "", "📏 Test FTP"),
  L("Muscu B", "Muscu", "", "", "", "", "", "", "Tractions", "3 × max", "", "2 min", "Pas de balancier / Moins de 3 : saute"),
  L("Muscu B", "Muscu", "", "", "", "", "", "", "Rowing un bras", "3 × 10 par bras", "10 kg", "60 s"),
  L("Muscu B", "Muscu", "", "", "", "", "", "", "Gainage", "3 × 30 s", "", "60 s"),
  L("Mix 1", "Home-trainer", "Effort", "4 min", 7, "", 2, 3), L("Mix 1", "Muscu", "", "", "", "", "", "", "Pompes", "3 × 12", "", "45 s"),
  L("Vélo dist", "Home-trainer", "Bloc", "", 6)]);
const R = N.programmesLire(tab);
test("Durées : 10 min, 30 s, 1 min 30, 1:30, nombre seul", () => {
  assert.deepStrictEqual([N.progDuree("10 min", true), N.progDuree("30 s", true), N.progDuree("1 min 30", true), N.progDuree("1:30", false), N.progDuree("90", false), N.progDuree("5", true)], [600, 30, 90, 90, 90, 300]); });
test("Test récup : 8 min V6 + 3 × (effort V8 côte 1 %, Récup V4 mesurée, récupération active V6 non mesurée) + 5 min V5", () => {
  const h = R.ht.find(x => x.nom === "HT 3"); assert.strictEqual(h.etapes.length, 11);
  assert.deepStrictEqual(h.etapes.map(e => e.p), ["V6", "Effort V8", "Récup V4", "V6", "Effort V8", "Récup V4", "V6", "Effort V8", "Récup V4", "V6", "V5"]);
  assert.deepStrictEqual([h.etapes[1].m, h.etapes[1].v, h.etapes[1].d], ["vtt", 1, 60]); assert.ok(h.etapes[1].a.includes("À fond")); });
test("Watts : blocs ERG répétés ; sprints 30 s / 1 min 30 × 5", () => {
  const h = R.ht.find(x => x.nom === "HT 7"); assert.deepStrictEqual(h.etapes.map(e => [e.m, e.v, e.d]), [["erg", 150, 480], ["erg", 90, 240], ["erg", 150, 480], ["erg", 90, 240], ["erg", 150, 480], ["erg", 90, 240]]);
  assert.strictEqual(h.etapes[1].p, "Récup"); const s = R.ht.find(x => x.nom === "Sprints"); assert.strictEqual(s.etapes.length, 10); assert.strictEqual(s.etapes[1].d, 90); });
test("Muscu : max, par bras (un côté à la fois), secondes = durée, consignes séparées par /", () => {
  const m = R.muscu.find(x => x.nom === "Muscu B").exos; assert.deepStrictEqual(m.map(e => [e.nom, e.series, e.obj, e.cote, e.comptage, e.charge, e.repos]),
    [["Tractions", 3, 0, "deux", "total", 0, 120], ["Rowing un bras", 6, 60, "alterne", "total", 10, 60], ["Gainage", 3, 90, "deux", "duree", 0, 60]]);
  assert.strictEqual(m[0].conseils, "Pas de balancier\nMoins de 3 : saute"); });
test("Mélange vélo + muscu : deux séances ; test et distance seule signalés", () => {
  assert.ok(R.ht.some(x => x.nom === "Mix 1 — vélo")); assert.ok(R.muscu.some(x => x.nom === "Mix 1 — muscu"));
  assert.ok(R.notes.some(x => x.includes("Test FTP rampe"))); assert.ok(R.notes.some(x => x.includes("Vélo dist"))); });
test("Sans ligne de titres : rien, avec un message", () => { const r = N.programmesLire("a\tb\nc\td"); assert.strictEqual(r.ht.length + r.muscu.length, 0); assert.ok(r.notes[0].includes("titres")); });
test("📝 essai 130 : consigne écrite en continu sur la route 3D", () => {
  const g = N.guide3d({ plan: { nom: "Rampe", bloc: 2, nb: 9, mode: 1, val: 80, reste: 125, dit: "Palier 1 : 3 minutes à 80 watts. Cadence 85. Reste assis.", suiv: "Palier 2 : 3 minutes à 100 watts. Souffle." } });
  assert.deepStrictEqual(g, { titre: "Palier 1 · 2/9", temps: "2:05", cible: "80 W", texte: "Cadence 85. Reste assis.", suite: "Palier 2 : 3 minutes à 100 watts", bouton: "suivant" });
  assert.strictEqual(N.guide3d({ plan: { bloc: 1, nb: 2, mode: 0, val: 0, reste: 9, dit: "10 minutes libre." } }).texte, "10 minutes libre.");
  assert.strictEqual(N.guide3d({ plan: { bloc: 3, nb: 9, mode: 1, val: 80, reste: 9, recup: true, dit: "Palier 1 : 3 minutes à 80 watts." } }).bouton, "rampe"); assert.strictEqual(N.guide3d({ plan: { bloc: 1, nb: 9, mode: 1, val: 65, reste: 9, recup: true, dit: "Échauffement : 5 minutes à 65 watts." } }).bouton, "suivant");
  assert.ok(N.guide3d({ plan: { fini: true } }).titre.includes("terminée")); assert.strictEqual(N.guide3d({ ftp: { type: "rampe", phase: "Palier 3", reste: -1, cible: 140 } }).cible, "140 W"); assert.strictEqual(N.guide3d({}), null); });
console.log("\n" + n + " tests réussis.");
