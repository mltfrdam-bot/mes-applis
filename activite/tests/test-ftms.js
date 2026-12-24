/* Teste le langage des home-trainers (Ftms.java) et l'enregistrement d'une séance de home-trainer (Velo.java), hors du téléphone. node activite/tests/test-ftms.js */
"use strict";
const assert = require("assert"), fs = require("fs"), os = require("os"), path = require("path"), { execFileSync, spawnSync } = require("child_process");
const racine = path.join(__dirname, "..", ".."), src = path.join(racine, "android-activite/app/src/main/java/fr/mesapplis/activite"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ftms-"));
const env = Object.assign({}, process.env); delete env.JAVA_TOOL_OPTIONS;
execFileSync("javac", ["-encoding", "UTF-8", "-d", path.join(tmp, "classes"), path.join(src, "Ftms.java"), path.join(src, "Velo.java"), path.join(racine, "android-activite/tests/EssaiFtms.java")], { env, stdio: "inherit" });
const r = spawnSync("java", ["-Dfile.encoding=UTF-8", "-Dstdout.encoding=UTF-8", "-cp", path.join(tmp, "classes"), "fr.mesapplis.activite.EssaiFtms", path.join(tmp, "velo.txt"), path.join(tmp, "s.json")], { env, encoding: "utf8" });
assert.strictEqual((r.stdout || "").trim(), "OK", r.stderr); const e = JSON.parse(fs.readFileSync(path.join(tmp, "s.json"), "utf8"));
let n = 0; function test(nom, fn) { fn(); n++; console.log("✅ " + nom); }
test("mesures du home-trainer : vitesse, cadence, puissance, trame en deux morceaux, trame abîmée", () => {
  assert.deepStrictEqual(e.slice(0, 4), [true, 30.5, 90, 215]); assert.deepStrictEqual(e.slice(4, 8), [true, 1234, 180, 30.5], "la vitesse d'avant reste quand la trame n'en a pas"); assert.strictEqual(e[8], false); });
test("commandes : ERG en watts, pente en centièmes de %, résistance selon la plage, rien en mode libre", () => {
  assert.deepStrictEqual(e.slice(9, 15), ["05d700", "1100008a022833", "110000d4fe2833", "04f401", "0464", null]); });
test("réponses du home-trainer en phrases simples", () => {
  assert.strictEqual(e[15], ""); assert.ok(/ne connaît pas le mode pente/.test(e[16])); assert.ok(/autre appli/.test(e[17])); assert.strictEqual(e[18], null); assert.deepStrictEqual(e[19], [0, 1000]); });
test("enregistrement à la seconde, gardé après appli tuée (même résumé relu dans le fichier)", () => {
  const v = e[20], rl = e[21]; assert.strictEqual(v.pMoy, 170); assert.strictEqual(v.pMax, 210); assert.strictEqual(v.cadMoy, 85); assert.strictEqual(v.vitMoy, 36); assert.strictEqual(v.dist, 30);
  assert.deepStrictEqual(v.l, [[0, 150, 85, 360, 1, 1500], [1, 150, 85, 360, 1, 1500], [2, 210, 85, 360, 2, 60]], "une seule ligne par seconde"); assert.deepStrictEqual(rl, v); assert.strictEqual(e[22], 2); assert.strictEqual(e[23], 6); });
/* essai 37 : 🚲 Mon VTT (Braquets.java) */
execFileSync("javac", ["-encoding", "UTF-8", "-d", path.join(tmp, "classes"), path.join(src, "Braquets.java"), path.join(racine, "android-activite/tests/EssaiBraquets.java")], { env, stdio: "inherit" });
const rb = spawnSync("java", ["-Dfile.encoding=UTF-8", "-Dstdout.encoding=UTF-8", "-cp", path.join(tmp, "classes"), "fr.mesapplis.activite.EssaiBraquets"], { env, encoding: "utf8" });
const b = JSON.parse((rb.stdout || "").trim() || "null"); assert.ok(b, rb.stderr);
test("Mon VTT : réglages par défaut = Rockrider 30 × 46-11, départ sur le 21, 15,7 km/h à 80 tr/min", () => {
  assert.deepStrictEqual(b.slice(0, 4), [21, 30, 3.271, 15.7]); assert.ok(b[4] > 55 && b[4] < 85, "plat, 21, 80 tr/min : " + b[4] + " W"); assert.strictEqual(b[5], 0, "arrêt ou roue libre : 0 W"); });
test("Mon VTT : butées (5 crans jusqu'au 46, presque dans le vide ; 9 crans jusqu'au 11, dur), un seul plateau", () => {
  assert.deepStrictEqual(b.slice(6, 8), [5, 46]); assert.ok(b[8] < 25, "46 à 80 tr/min : " + b[8] + " W"); assert.deepStrictEqual(b.slice(9, 11), [9, 11]); assert.ok(b[11] > 400, "11 à 90 tr/min : " + b[11] + " W");
  assert.strictEqual(b[12], false); assert.strictEqual(b[13], "Vitesse 10"); });
test("Mon VTT : pente de la route (5 % plus dur, descente = 0 W), code gardé dans la séance (302106 = 30×21, vitesse 6)", () => {
  assert.ok(b[14] > 200 && b[14] < 260, "5 % : " + b[14] + " W"); assert.strictEqual(b[15], 0); assert.strictEqual(b[16], 302106); });
test("Mon VTT : autre vélo (3 plateaux, pignons dans le désordre), rapport relu après appli tuée, réglages abîmés", () => {
  assert.deepStrictEqual(b.slice(17, 21), [36, 11, 18, 22]); assert.strictEqual(b[21], "Plateau 2, vitesse 7"); assert.strictEqual(b[22], 321507);
  assert.strictEqual(b[23], 15); assert.strictEqual(b[24], 15); assert.deepStrictEqual(b.slice(25), [10, 30, 21]); });
/* essai 40 : 📏 tests FTP (TestFtp.java) */
execFileSync("javac", ["-encoding", "UTF-8", "-d", path.join(tmp, "classes"), path.join(src, "TestFtp.java"), path.join(racine, "android-activite/tests/EssaiTestFtp.java")], { env, stdio: "inherit" });
const rf = spawnSync("java", ["-Dfile.encoding=UTF-8", "-Dstdout.encoding=UTF-8", "-cp", path.join(tmp, "classes"), "fr.mesapplis.activite.EssaiTestFtp"], { env, encoding: "utf8" });
const f = JSON.parse((rf.stdout || "").trim() || "null"); assert.ok(f, rf.stderr);
test("Test FTP rampe classique : 100 W +20 W/min après l'échauffement, fin quand la cadence tombe 10 s, FTP = 75 % de la meilleure minute (260 → 195)", () => {
  assert.strictEqual(f.echaufW, 100); assert.strictEqual(f.maxCible, 280); assert.strictEqual(f.rampeFinieApres, 10); assert.strictEqual(f.rampeBase, 260); assert.strictEqual(f.rampeFtp, 195);
  assert.strictEqual(f.calmeW, 60); assert.strictEqual(f.ditPalier9, 1); assert.strictEqual(f.ditDebut, 1); });
test("Test FTP rampe douce (+10 W/min) et bouton Arrêter : FTP calculée quand même", () => { assert.strictEqual(f.douceCible, 110); assert.ok(f.douceArretFtp > 0); assert.strictEqual(f.douceFini, true); });
test("Test FTP 20 min (Mon VTT, 95 % → 195 W) et 2 × 8 min (récup en ERG, 90 % → 216 W)", () => {
  assert.strictEqual(f.vingtMode, 4); assert.strictEqual(f.vingtFtp, 195); assert.strictEqual(f.vingtFini, true); assert.strictEqual(f.recupW, 90); assert.strictEqual(f.deuxFtp, 216); });
test("Test FTP arrêté pendant un effort = interrompu, pas de FTP ; secondes sautées ; réglages abîmés ; W/kg", () => {
  assert.strictEqual(f.interFtp, 0); assert.strictEqual(f.interrompu, true); assert.strictEqual(f.sauteCible, 120);
  assert.deepStrictEqual([f.abimeType, f.abimePct, f.abimeEff], ["60", 100, 3600]); assert.strictEqual(Number(f.wkg), 3.1); });
test("Essai 71 : Paliers VFC (10 min à 90 W, 100 W +20 W toutes les 3 min, stop au bouton, sans FTP)", () => {
  assert.strictEqual(f.vfcCible, 160); assert.strictEqual(f.vfcNom, "Paliers VFC"); assert.strictEqual(f.vfcFtp, 0); assert.strictEqual(f.vfcFini, true); assert.strictEqual(f.vfcDit, 1); });
/* essai 41 : 🧩 séances préparées (PlanSeance.java) */
execFileSync("javac", ["-encoding", "UTF-8", "-d", path.join(tmp, "classes"), path.join(src, "PlanSeance.java"), path.join(racine, "android-activite/tests/EssaiPlanSeance.java")], { env, stdio: "inherit" });
const rp = spawnSync("java", ["-Dfile.encoding=UTF-8", "-Dstdout.encoding=UTF-8", "-cp", path.join(tmp, "classes"), "fr.mesapplis.activite.EssaiPlanSeance"], { env, encoding: "utf8" });
const p = JSON.parse((rp.stdout || "").trim() || "null"); assert.ok(p, rp.stderr);
test("Séance préparée : blocs enchaînés (ERG 100 → ERG 250 → Mon VTT côte 6 % → libre), lignes cassées ignorées, moyennes par bloc", () => {
  assert.strictEqual(p.nb, 4); assert.deepStrictEqual([p.m0, p.v0, p.m70, p.v70, p.m100, p.v100, p.m130, p.fini], [1, 100, 1, 250, 4, 6, 0, true]);
  assert.deepStrictEqual(p.etat.moys, [100, 240, 240, 240]); });
test("Séance préparée : annonces (texte de la page, sinon automatique, 10 secondes, dernier bloc, fin)", () => {
  ["Échauffement, 1 minute à 100 watts.", "30 secondes à 250 watts.", "Côte en Mon VTT.", "Dernier bloc. 20 secondes libre.", "Séance terminée"].forEach(x => assert.ok(p.dit.includes(x), x + " | " + p.dit));
  assert.strictEqual(p.dit.split("10 secondes.").length - 1, 3); });
test("Séance préparée : ⏭ bloc suivant, ⏹ arrêt (repasse en libre), durées dites", () => {
  assert.strictEqual(p.suivV, 200); assert.strictEqual(p.suivReste, 1200); assert.strictEqual(p.stopFini, true); assert.strictEqual(p.stopMode, 0); assert.ok(p.stopDit.startsWith("Séance préparée arrêtée"));
  assert.deepStrictEqual([p.d1, p.d2], ["1 minute 30", "45 secondes"]); });
test("⏹ essai 131 : Stop rampe → récup mesurée tout de suite, puis retour au calme ; sans récup plus loin, rien", () => {
  assert.deepStrictEqual([p.rOk, p.rBloc, p.rPan, p.rDit, p.rEtat.restTotal, p.rEtat.val, p.rEtat.recup, p.rEncore, p.rSuite], [true, 4, "Récup", "Rampe arrêtée. Récup", 360, 50, false, false, 5]); });
test("Séance préparée (essai 75) : panneau du bloc donné une fois à l'entrée (V6, Effort V8, Récup V4), rien pour un bloc sans panneau", () => {
  assert.strictEqual(p.panneaux, "0:V6;9:Effort 1 minute V8;19:Récup V4;"); });
/* essai 42 : 🗺️ parcours GPX/FIT (ParcoursHt.java), inertie (Braquets), journal des changements (Velo) */
execFileSync("javac", ["-encoding", "UTF-8", "-d", path.join(tmp, "classes"), path.join(src, "ParcoursHt.java"), path.join(src, "VeloVirtuel.java"), path.join(src, "Braquets.java"), path.join(src, "Velo.java"), path.join(src, "Ftms.java"), path.join(racine, "android-activite/tests/EssaiParcoursHt.java")], { env, stdio: "inherit" });
const rr = spawnSync("java", ["-Dfile.encoding=UTF-8", "-Dstdout.encoding=UTF-8", "-cp", path.join(tmp, "classes"), "fr.mesapplis.activite.EssaiParcoursHt", tmp], { env, encoding: "utf8" });
const rt = JSON.parse((rr.stdout || "").trim() || "null"); assert.ok(rt, rr.stderr);
test("Parcours : 3 km (plat 1 km, côte 1 km à 6 %, descente), côte trouvée, pente au bon endroit, difficulté 50 %", () => {
  assert.strictEqual(rt.total, 3000); assert.strictEqual(rt.dplus, 60); assert.strictEqual(rt.nbCotes, 1); assert.deepStrictEqual([rt.coteDebut, rt.coteFin, rt.cotePente], [1000, 2000, 6]);
  assert.strictEqual(rt.p500, 0); assert.strictEqual(rt.p1500, 6); assert.strictEqual(rt.p2500, -6); assert.strictEqual(rt.p1500dif50, 3); });
test("Parcours : on avance avec la vitesse (36 km/h = 10 m/s), annonces (départ, côte 200 m avant, sommet, kilomètres, arrivée)", () => {
  assert.strictEqual(rt.posApres60s, 600); assert.strictEqual(rt.fini, true);
  ["Parcours Essai : 3 kilomètres, 60 mètres de dénivelé", "Dans 200 mètres, côte de 1 kilomètre à 6 pour cent.", "Sommet !", "Kilomètre 1.", "Kilomètre 2.", "Arrivée !"].forEach(x => assert.ok(rt.dit.includes(x), x + " | " + rt.dit)); });
test("Parcours 👻 : fantôme à 18 km/h (position, vitesse, cardio), écart en secondes, annonces aux kilomètres, victoire à l'arrivée", () => {
  assert.deepStrictEqual([rt.gFant, rt.gFantPos, rt.gFantVit, rt.gFantFc, rt.gEcartS], [true, 300, 18, 130, 60]);
  ["Tu as 1 minute 40 d'avance sur ton fantôme.", "Tu bats ton fantôme de"].forEach(x => assert.ok(rt.gDit.includes(x), x + " | " + rt.gDit));
  assert.ok(rt.hDit.includes("Tu dépasses ton fantôme !"), rt.hDit); assert.strictEqual(rt.hFc, 0); assert.deepStrictEqual([rt.sansFant, rt.sansFantJson], [false, true]); });
test("Parcours ⏸ pause : ni toi ni le fantôme n'avancez, home-trainer à plat", () => {
  assert.deepStrictEqual([rt.pausePos, rt.pauseFant, rt.pausePente], [600, 300, 0]); assert.ok(rt.pauseDit.startsWith("Pause.")); });
test("Parcours 💾 reprise après appli fermée : même position, même fantôme, « Parcours repris », pas de « Bonne route » ni de côte redite", () => {
  assert.strictEqual(rt.repPos, 1000); assert.strictEqual(rt.repPos2, 1100); assert.strictEqual(rt.repFant, 550);
  assert.ok(rt.repDit.startsWith("Parcours repris à 1 kilomètre."), rt.repDit); assert.ok(!rt.repDit2.includes("Bonne route") && !rt.repDit2.includes("côte de 1 kilomètre"), rt.repDit2); });
test("Parcours 🚦 consignes : lues, annoncées 50 m avant, gardées pour la reprise", () => {
  assert.strictEqual(rt.nbCons, 2, "la consigne au-delà de l'arrivée est ignorée");
  assert.strictEqual(rt.consDits, "Passe en vitesse 8. | Sprint de 15 secondes, en vitesse 8 ! | ", rt.consDits);
  assert.strictEqual(rt.panneaux, "100:6 200:8", "essai 53 : chaque panneau passé une fois, avec sa vitesse");
  assert.ok(rt.consEtat.endsWith(";11"), rt.consEtat); assert.strictEqual(rt.phV, "Passe en vitesse 5."); });
test("🚲 Vélo virtuel : 17,5 km/h à plat, 15 à 5 %, 40 à −10 %, ×4, départ et panneau annoncés", () => {
  assert.strictEqual(rt.vPlat, 17.5); assert.strictEqual(rt.vMont, 15); assert.strictEqual(rt.vDesc, 40); assert.ok(rt.vAv4 > 15 && rt.vAv4 < 25, rt.vAv4);
  assert.ok(rt.vDit.includes("Bonne route") && rt.vDit.includes("Passe en vitesse 8."), rt.vDit); assert.ok(rt.vEtat); });
test("Mon VTT : inertie lue (3 s par défaut, 0 à 10), journal des changements avec les watts mesurés 1, 3 et 5 s après", () => {
  assert.deepStrictEqual([rt.inertieDef, rt.inertie0, rt.inertieMax], [3, 0, 3]);
  assert.deepStrictEqual(rt.j, [[10, "Vitesse 6 → 7 · 30×18", 70, 95, 80, 71, 85, 94]]); assert.strictEqual(rt.jRepris, 1); });
fs.rmSync(tmp, { recursive: true, force: true });
console.log("\n" + n + " tests réussis.");
