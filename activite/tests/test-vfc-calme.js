/* Essai 82 : 🧘 VFC de repos dans les moments calmes d'une activité de travail (Vrd) — données inventées */
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
let graine = 7; const hasard = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
const DEBUT = Date.UTC(2026, 11, 12, 3, 49);

/* Une matinée : actif (impacts, mouvement) sauf de calmeA à calmeB secondes ; RR plus variables au calme */
function seance(duree, calmeA, calmeB, debut, ecart) {
  const l = [], rr = []; let t = 0;
  for (let s = 0; s < duree; s++) { const calme = s >= calmeA && s < calmeB; l.push([s, calme ? 62 : 90, calme ? 15 : 110, calme ? 50 : 900, calme ? 0 : (s % 3 === 0 ? 1 : 0)]); }
  while (t < duree) { const calme = t >= calmeA && t < calmeB, v = calme ? 970 + (ecart || 40) * (hasard() - 0.5) : 660 + 10 * (hasard() - 0.5); t += v / 1000; rr.push(Math.round(t * 1000) / 1000, Math.round(v)); }
  return { act: "Vrd", debut: debut || DEBUT, l, rr, res: {} }; }

test("moment calme de 25 min trouvé, 30 s retirées au début", () => {
  const R = seance(3600, 1200, 2700); const S = N.calmesSegments(R); assert.strictEqual(S.length, 1); assert.ok(S[0][0] === 1200 && S[0][1] >= 2690, JSON.stringify(S));
  const V = N.vfcCalme(R); assert.ok(V.jour && V.jour.fiable, JSON.stringify(V)); assert.ok(V.jour.fc >= 60 && V.jour.fc <= 63, "fc " + V.jour.fc); assert.ok(V.jour.rmssd > 10 && V.jour.rmssd < 25, "rmssd " + V.jour.rmssd); });

test("moins de 5 min de calme : pas de mesure", () => {
  const R = seance(1800, 600, 840); assert.deepStrictEqual(N.calmesSegments(R), []);
  assert.ok(/aucun moment calme/.test(N.vfcCalmeTxt(R, null).join("\n"))); });

test("3 s agitées au milieu tolérées, 5 s coupent le moment", () => {
  const R = seance(3600, 600, 1500); R.l[1000][4] = 1; R.l[1001][4] = 1; R.l[1002][4] = 1; assert.strictEqual(N.calmesSegments(R).length, 1);
  const R2 = seance(3600, 600, 1500); for (let k = 1000; k < 1005; k++) R2.l[k][4] = 1; assert.strictEqual(N.calmesSegments(R2).length, 2, "coupé en deux moments de plus de 5 min");
  const R3 = seance(3600, 600, 1100); for (let k = 800; k < 805; k++) R3.l[k][4] = 1; assert.strictEqual(N.calmesSegments(R3).length, 0); });

test("cœur qui monte pendant le calme : moment écarté", () => {
  const R = seance(3600, 600, 1500); for (let s = 1100; s < 1500; s++) R.l[s][1] = 85; assert.strictEqual(N.calmesSegments(R).length, 0); });

test("seulement les activités créées (pas Course, Tennis, Home-trainer…)", () => {
  assert.ok(N.vfcCalmeAct("Vrd")); assert.ok(N.vfcCalmeAct("chantier")); ["footing", "tennis", "ht", "pompes", "muscu", "velo", "marche", "vfc"].forEach(a => assert.ok(!N.vfcCalmeAct(a), a));
  const R = seance(3600, 1200, 2700); R.act = "tennis"; assert.deepStrictEqual(N.vfcCalmeTxt(R, null), []); });

test("comparaison aux 7 journées précédentes de la même activité : feu", () => {
  const jour = 86400000, courses = [];
  for (let k = 7; k >= 1; k--) courses.push({ act: "Vrd", notes: [{ t: DEBUT - k * jour, h10rec: seance(3600, 1200, 2700, DEBUT - k * jour, 40) }] });
  courses.push({ act: "footing", notes: [{ t: DEBUT - 3600000, h10rec: Object.assign(seance(3600, 1200, 2700, DEBUT - 3600000, 40), { act: "footing" }) }] });
  const base = { courses, reglages: {} };
  const bien = N.vfcCalmeTxt(seance(3600, 1200, 2700, DEBUT, 40), base).join("\n"); assert.ok(/Journées précédentes : (.*· ){6}/.test(bien), bien); assert.ok(/🟢/.test(bien), bien);
  const fatigue = N.vfcCalmeTxt(seance(3600, 1200, 2700, DEBUT, 12), base).join("\n"); assert.ok(/🔴/.test(fatigue), fatigue);
  const peu = N.vfcCalmeTxt(seance(3600, 1200, 2700, DEBUT, 40), { courses: courses.slice(5), reglages: {} }).join("\n"); assert.ok(/2 journées sur 7/.test(peu), peu); });

console.log("VFC des moments calmes : " + n + " tests réussis");
