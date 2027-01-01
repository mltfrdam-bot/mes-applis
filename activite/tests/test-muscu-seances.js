/* Essai 68 : 📋 séances de muscu préparées et ⚠️ consignes « Attention » (noyau.js). */
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
const base = () => ({ reglages: {}, courses: [], imports: [] });
test("5 séances au départ (A, B, C, Étirements, 10 étirements), chaque exercice a des consignes", () => {
  const l = N.muscuSeancesLire(base()); assert.strictEqual(l.length, 5);
  l.forEach(s => s.exos.forEach(x => assert.ok(x.conseils.split("\n").length >= 2, x.nom))); });
test("Charger A : enchaînement écrit, fiches réglées (séries, objectif, charge, repos, total en fin de série)", () => {
  const B = base(), sc = N.muscuSeanceCharger(B, 0); assert.ok(sc);
  assert.deepStrictEqual(N.programmeLire(B), ["Squat barre", "Développé couché", "Tirage vertical", "Fentes haltères", "Élévations latérales", "Gainage"]);
  const e = N.exosLire(B).find(x => x.nom === "Squat barre"); assert.strictEqual(e.series, 3); assert.strictEqual(e.obj, 24); assert.strictEqual(e.charge, 40); assert.strictEqual(e.repos, 90); assert.strictEqual(e.comptage, "total");
  const f = N.exosLire(B).find(x => x.nom === "Fentes haltères"); assert.strictEqual(f.cote, "alterne"); assert.strictEqual(f.series, 4); assert.strictEqual(f.obj, 40);
  assert.strictEqual(N.exosLire(B).find(x => x.nom === "Gainage").comptage, "duree"); assert.strictEqual(B.reglages["muscu-seance-chargee"], "0"); });
test("Les consignes déjà écrites par l'utilisateur ne sont jamais écrasées", () => {
  const B = base(); N.exoAjouter(B, "Squat barre"); N.exoRegler(B, "Squat barre", { conseils: "Ma consigne à moi" }); N.muscuSeanceCharger(B, 0);
  assert.strictEqual(N.exosLire(B).find(x => x.nom === "Squat barre").conseils, "Ma consigne à moi"); });
test("Les réglages des Pompes (tuile Pompes) ne sont pas touchés par la séance C", () => {
  const B = base(); N.exoRegler(B, "Pompes", { obj: 150, repos: 45, series: 6 }); N.muscuSeanceCharger(B, 2); const p = N.exosLire(B).find(x => x.nom === "Pompes");
  assert.strictEqual(p.obj, 150); assert.strictEqual(p.repos, 45); assert.strictEqual(p.series, 6); assert.ok(p.conseils); assert.ok(N.programmeLire(B).includes("Pompes")); });
test("Consignes : nettoyées (lignes vides retirées, 6 au plus) et passées au bloc de la séance en cours", () => {
  const B = base(); N.muscuSeanceCharger(B, 1); N.exoRegler(B, "Tractions", { conseils: " a \n\n b \n c\nd\ne\nf\ng" });
  assert.strictEqual(N.exosLire(B).find(x => x.nom === "Tractions").conseils, "a\nb\nc\nd\ne\nf");
  const st = N.repsNouveau(B, "muscu", N.programmeLire(B), 1000); assert.ok(N.repsCourant(st).conseils.startsWith("Dos plat")); assert.strictEqual(st.blocs[1].conseils.split("\n")[0], "a"); });
test("💾 Garder : remplace la séance chargée, ou en crée une nouvelle", () => {
  const B = base(); N.muscuSeanceCharger(B, 0); N.exoRegler(B, "Squat barre", { charge: 50 }); N.muscuSeanceGarder(B, 0);
  assert.strictEqual(N.muscuSeancesLire(B)[0].exos[0].charge, 50); N.muscuSeanceCharger(B, 0); assert.strictEqual(N.exosLire(B).find(x => x.nom === "Squat barre").charge, 50);
  const d = N.muscuSeanceGarder(B, -1, "Séance D"); assert.strictEqual(d.nom, "Séance D"); assert.strictEqual(N.muscuSeancesLire(B).length, 6); assert.strictEqual(B.reglages["muscu-seance-chargee"], "5"); });
test("🧘 Étirements ajoutés une seule fois aux séances déjà enregistrées, jamais remis après suppression", () => {
  const B = base(); B.reglages["muscu-seances"] = JSON.stringify([{ nom: "Ma séance", exos: [] }]); assert.ok(N.muscuSeancesMaj(B)); assert.deepStrictEqual(N.muscuSeancesLire(B).map(x => x.nom), ["Ma séance", "Étirements", "10 étirements"]);
  assert.strictEqual(N.muscuSeancesMaj(B), false); N.muscuSeanceSupprimer(B, 1); N.muscuSeanceSupprimer(B, 1); N.muscuSeancesMaj(B); assert.strictEqual(N.muscuSeancesLire(B).length, 1);
  const C = base(); N.muscuSeancesMaj(C); assert.strictEqual(N.muscuSeancesLire(C).length, 5); N.muscuSeanceCharger(C, 3); const e = N.exosLire(C).find(x => x.nom === "Étirement psoas"); assert.strictEqual(e.comptage, "duree"); assert.strictEqual(e.cote, "alterne"); assert.strictEqual(e.series, 4); });
test("🧘 10 étirements : arrivent une fois chez l'utilisateur (Étirements déjà reçus), avatar pour chacun, 30 s par côté", () => {
  const B = base(); B.reglages["muscu-etirements"] = "1"; B.reglages["muscu-seances"] = JSON.stringify([{ nom: "Ma séance", exos: [] }]); assert.ok(N.muscuSeancesMaj(B)); assert.deepStrictEqual(N.muscuSeancesLire(B).map(x => x.nom), ["Ma séance", "10 étirements"]); assert.strictEqual(N.muscuSeancesMaj(B), false);
  N.exoAjouter(B, "Étirement dos"); N.exoRegler(B, "Étirement dos", { conseils: "à moi" }); N.muscuSeanceCharger(B, 1); const p = N.programmeLire(B), A = require("fs").readFileSync(path.join(__dirname, "../index.html"), "utf8").match(/AVATAR_EXOS = (\[[^\]]*\])/)[1]; assert.strictEqual(new Set(p).size, 10); p.forEach(x => assert.ok(JSON.parse(A).includes(x), x));
  const f = (x) => N.exosLire(B).find(e => e.nom === x); assert.deepStrictEqual([f("Étirement fessiers").series, f("Étirement fessiers").obj, f("Étirement fessiers").comptage, f("Étirement ischios").series], [2, 60, "duree", 1]); assert.strictEqual(f("Étirement dos").conseils, "à moi"); });
test("🗑 Supprimer une séance (la séance chargée suit) ; toutes supprimées = liste vide gardée", () => {
  const B = base(); N.muscuSeanceCharger(B, 2); assert.ok(N.muscuSeanceSupprimer(B, 0)); assert.strictEqual(N.muscuSeancesLire(B).length, 4); assert.strictEqual(B.reglages["muscu-seance-chargee"], "1");
  N.muscuSeanceSupprimer(B, 1); assert.strictEqual(B.reglages["muscu-seance-chargee"], undefined); N.muscuSeanceSupprimer(B, 0); N.muscuSeanceSupprimer(B, 0); N.muscuSeanceSupprimer(B, 0); assert.strictEqual(N.muscuSeancesLire(B).length, 0); });
const tl = (series, rep, repos) => { const t = []; let x = 0; series.forEach(n => { for (let i = 0; i < n; i++) { t.push(x); x += 2; } x += repos; }); return t; };
const ligne = { id: "coros-123", t: Date.UTC(2026, 11, 5, 13), ref: { notes: [
  { t: 1, reps: { exo: "Échauffement au bâton 1", tl: tl([85], 0, 0), series: [85] } },
  { t: 2, pompes: { tl: tl([20, 20, 20], 0, 240), series: [20, 20, 20] } },
  { t: 3, reps: { exo: "Squat sumo", tl: tl([12, 12, 16], 0, 180), series: [12, 12, 16], charges: [20, 20, 20], chargeType: "kg" } }] } };
test("👻 Toute la séance : enchaînement dans l'ordre, fantôme pour chaque exercice, séries/charge/repos repris, Pompes non touchées", () => {
  const B = base(); N.exoRegler(B, "Pompes", { obj: 150 }); const noms = N.muscuDepuisLigne(B, ligne, true);
  assert.deepStrictEqual(noms, ["Échauffement au bâton 1", "Pompes", "Squat sumo"]); assert.deepStrictEqual(N.programmeLire(B), noms);
  const f = N.fantLire(B).reps; noms.forEach(n => assert.strictEqual(f[n].id, "coros-123"));
  const e = N.exosLire(B).find(x => x.nom === "Squat sumo"); assert.strictEqual(e.series, 3); assert.strictEqual(e.obj, 40); assert.strictEqual(e.charge, 20); assert.ok(e.repos >= 165 && e.repos <= 210, e.repos);
  assert.strictEqual(N.exosLire(B).find(x => x.nom === "Pompes").obj, 150); });
test("📋 En faire une séance préparée (sans fantôme), puis la recharger", () => {
  const B = base(); N.muscuDepuisLigne(B, ligne, false); assert.deepStrictEqual(N.fantLire(B).reps, {}); const sc = N.muscuSeanceGarder(B, -1, "Séance du 05/12");
  assert.strictEqual(sc.exos.length, 3); assert.strictEqual(N.muscuSeancesLire(B).length, 6); N.programmeEcrire(B, []); N.muscuSeanceCharger(B, 5); assert.strictEqual(N.programmeLire(B).length, 3); });
console.log("\n" + n + " tests réussis.");
{ /* 25/12/2026 : six exercices ajoutés une seule fois, avec leur fiche */
  const assert = require("assert"), N = require(require("path").join(__dirname, "..", "noyau.js")), b = N.baseVide(); N.exoAjouter(b, "Mollets debout"); N.exoRegler(b, "Mollets debout", { charge: 12, obj: 99 });
  assert.strictEqual(N.muscuExosMaj(b), true); const f = (n) => N.exosLire(b).find(x => x.nom === n);
  N.MUSCU_EXOS_AJOUT.forEach(x => { assert.ok(f(x.nom), x.nom); assert.strictEqual(f(x.nom).conseils.split("\n").length, 3, x.nom); });
  assert.deepStrictEqual([f("Mollets debout").charge, f("Mollets debout").obj], [12, 99], "ses réglages restent");
  const r = f("Rotation externe d'épaule"); assert.deepStrictEqual([r.series, r.obj, r.charge, r.cote], [4, 60, 2.5, "alterne"]); assert.strictEqual(f("Gainage latéral").comptage, "duree"); assert.ok(f("Pompes") && f("Biceps barre"));
  N.exoSupprimer(b, "Gainage latéral"); assert.strictEqual(N.muscuExosMaj(b), false); assert.ok(!f("Gainage latéral"), "supprimé, il ne revient pas"); console.log("✅ six exercices ajoutés une seule fois, sans toucher aux réglages existants"); }
{ /* 25/12/2026 : même exercice écrit autrement */
  const assert = require("assert"), fs = require("fs"), path = require("path"), N = require(path.join(__dirname, "..", "noyau.js")), k = N.exoCle, noms = JSON.parse(fs.readFileSync(path.join(__dirname, "../index.html"), "utf8").match(/AVATAR_EXOS = (\[[^\]]*\])/)[1]);
  assert.strictEqual(k("Curl inversé a la barre"), k("Curl inversé barre")); assert.strictEqual(k("Rowing barres"), k("Rowing barre")); assert.notStrictEqual(k("Pompes declinés"), k("Pompes inclinées")); assert.notStrictEqual(k("Pompes declinés"), k("Pompes")); assert.notStrictEqual(k("Biceps barre"), k("Curl inversé barre")); assert.strictEqual(new Set(noms.map(k)).size, noms.length, "deux avatars confondus");
  const lui = (b) => { N.exoAjouter(b, "Curl inversé a la barre"); N.exoRegler(b, "Curl inversé a la barre", { charge: 10, obj: 30 }); N.exoAjouter(b, "Rowing barres"); return b; }, f = (b, n) => N.exosLire(b).find(x => x.nom === n);
  { const b = lui(N.baseVide()); N.muscuExosMaj(b); assert.ok(!f(b, "Curl inversé barre"), "pas de doublon créé"); assert.ok(f(b, "Mollets debout")); assert.ok(N.muscuDoublons(b)); assert.ok(/Poignets droits/.test(f(b, "Curl inversé a la barre").conseils)); assert.ok(/Dos plat/.test(f(b, "Rowing barres").conseils)); assert.strictEqual(f(b, "Curl inversé a la barre").charge, 10); assert.ok(!N.muscuDoublons(b)); }
  { const b = lui(N.baseVide()); N.exoAjouter(b, "Curl inversé barre"); N.programmeEcrire(b, ["Pompes", "Curl inversé barre"]); b.reglages["muscu-exos-2512"] = "1"; N.muscuDoublons(b); assert.ok(!f(b, "Curl inversé barre"), "doublon de la 137 retiré"); assert.deepStrictEqual(N.programmeLire(b), ["Pompes", "Curl inversé a la barre"]); }
  { const b = lui(N.baseVide()); N.exoAjouter(b, "Curl inversé barre"); b.courses = [{ id: "1", debut: 1, notes: [{ t: 1, reps: { exo: "Curl inversé barre", total: 5, series: [5], tl: [1, 2, 3, 4, 5] } }] }]; N.muscuDoublons(b); assert.ok(f(b, "Curl inversé barre"), "un exercice qui a une séance n'est jamais retiré"); }
  console.log("✅ même exercice écrit autrement : reconnu, doublon retiré, historique gardé"); }
