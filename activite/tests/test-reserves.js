/* Essai 76 : ⛽ réserves de sucre estimées et 📅 sorties prévues — données inventées */
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
const R4 = (j, h, m) => Date.UTC(2026, 11, j, h - 4, m || 0);   // heure de La Réunion
const repasNormaux = [[10, 6, 60], [10, 12, 100], [10, 16, 40], [10, 19, 90], [11, 6, 60], [11, 12, 100], [11, 16, 40], [11, 19, 90]].map(([j, h, g]) => ({ ts: R4(j, h), g }));

test("repas réguliers : réserves hautes le matin, foie entamé par la nuit, estimation fiable", () => {
  const r = N.reservesCalc({ now: R4(12, 5, 30), poids: 72, repas: repasNormaux, seances: [] });
  assert.strictEqual(r.mMax, 432); assert.strictEqual(r.fMax, 100); assert.ok(r.fiable);
  assert.ok(r.pct >= 75, "pct " + r.pct); assert.ok(r.pctF < 90 && r.pctF > 20, "foie " + r.pctF); });

test("sans repas notés : réserves qui baissent, foie au plus bas (10 g), estimation fragile", () => {
  const r = N.reservesCalc({ now: R4(12, 5, 30), poids: 72, repas: [], seances: [] });
  assert.ok(!r.fiable); assert.strictEqual(r.foie, 10); assert.ok(r.pct < 65); });

test("une grosse séance vide les muscles ; un repas ensuite les remplit en partie", () => {
  const se = [{ debut: R4(11, 17), fin: R4(11, 19), sucre: N.sucreSeance(7200, 160, { max: 185 }, 72, "velo") }];
  const sans = N.reservesCalc({ now: R4(11, 19), poids: 72, repas: repasNormaux.slice(0, 7), seances: [] });
  const avec = N.reservesCalc({ now: R4(11, 19), poids: 72, repas: repasNormaux.slice(0, 7), seances: se });
  assert.ok(se[0].sucre > 200, "sucre " + se[0].sucre); assert.ok(avec.muscle < sans.muscle - 150);
  const apres = N.reservesCalc({ now: R4(11, 23), poids: 72, repas: repasNormaux.concat([{ ts: R4(11, 19, 30), g: 120 }]), seances: se });
  assert.ok(apres.muscle > avec.muscle + 50); });

test("projection au départ : sans nouveau repas, le stock baisse un peu (foie)", () => {
  const r = N.reservesCalc({ now: R4(12, 5, 30), poids: 72, repas: repasNormaux, seances: [], jusqua: R4(12, 8) });
  assert.ok(r.depart.foie < r.foie); assert.strictEqual(r.depart.muscle, r.muscle); });

test("conseil : 2 h 30 avant → repas ; 1 h avant → collation ; < 1 h → petit en-cas ; réserves basses = plus de glucides", () => {
  const haut = N.reservesCalc({ now: R4(12, 5, 30), poids: 72, repas: repasNormaux, seances: [], jusqua: R4(12, 8) });
  const bas = N.reservesCalc({ now: R4(12, 5, 30), poids: 72, repas: [], seances: [], jusqua: R4(12, 8) });
  const s = { t: R4(12, 8), act: "velo", duree: 90, intensite: "dur" };
  const a = N.sortieConseil(haut, s, 180, 160), b = N.sortieConseil(bas, s, 240, 160), c = N.sortieConseil(bas, s, 240, 70), d = N.sortieConseil(bas, s, 240, 30);
  assert.ok(/repas/.test(a.lignes[0]) && /repas/.test(b.lignes[0])); assert.ok(b.glucides > a.glucides); assert.strictEqual(b.niveau, "bas");
  assert.ok(/collation/.test(c.lignes[0]) && c.glucides === 60); assert.ok(/en-cas/.test(d.lignes[0]));
  assert.ok(b.lignes.some(l => /gourde/.test(l))); assert.ok(b.lignes.some(l => /fragile/.test(l))); });

test("sorties prévues : ajout, annulation, fusion (même id annulé une fois = annulé)", () => {
  const base = N.baseVide(), now = Date.now();
  const s = N.sortieAjouter(base, { t: now + 7200e3, act: "velo", duree: 90, intensite: "dur" });
  N.sortieAjouter(base, { t: now + 86400e3, act: "tennis", duree: 60, intensite: "moyen" });
  assert.strictEqual(N.sortiesLire(base, now).length, 2); assert.strictEqual(N.sortiesLire(base, now)[0].id, s.id);
  const copie = JSON.parse(JSON.stringify(base)); N.sortieAnnuler(copie, s.id);
  N.fusionner(base, { courses: [], reglages: copie.reglages });
  assert.strictEqual(N.sortiesLire(base, now).length, 1); assert.strictEqual(N.sortiesLire(base, now)[0].act, "tennis");
  assert.strictEqual(N.sortieDureeDefaut(base, "tennis"), 60); assert.strictEqual(N.sortieDureeDefaut(base, "marche"), 60); });

test("activité dictée → tuile", () => {
  const base = N.baseVide();
  assert.strictEqual(N.actDepuisTexte(base, "velo"), "velo"); assert.strictEqual(N.actDepuisTexte(base, "home trainer"), "ht"); assert.strictEqual(N.actDepuisTexte(base, "course"), "footing");
  assert.strictEqual(N.actDepuisTexte(base, "VTT"), "velo"); assert.strictEqual(N.actDepuisTexte(base, "tennis"), "tennis"); assert.strictEqual(N.actDepuisTexte(base, "xyz"), null); });

test("bilan complet depuis la base et le résumé du carnet (nut) + rapport", () => {
  const base = N.baseVide(), now = R4(12, 5, 30), sante = { sante: [{ date: "2026-12-11", poids: 74 }], nut: repasNormaux.map(r => { const d = new Date(r.ts + 4 * 3600e3); return { d: d.toISOString().slice(0, 10), h: d.toISOString().slice(11, 16), g: r.g, p: 10 }; }) };
  assert.strictEqual(N.poidsActuel(sante), 74); assert.strictEqual(N.repasDeSante(sante).length, 8); assert.strictEqual(N.repasDeSante(sante)[0].ts, R4(10, 6));
  const s = N.sortieAjouter(base, { t: now + 2 * 3600e3, act: "velo", duree: 90, intensite: "dur" });
  const B = N.sortieBilan(base, sante, s, now); assert.ok(B.besoin > 100); assert.ok(B.pctApres < B.pctDepart); assert.ok(/Vélo/.test(B.titre));
  assert.ok(/Réserves estimées/.test(N.sortieBilanTxt(B)));
  const T = N.rapportPeriode(base, sante, 1, now); assert.ok(/Réserves de sucre estimées/.test(T) && /Sortie prévue/.test(T)); });

console.log("Réserves et sorties : " + n + " tests réussis");
