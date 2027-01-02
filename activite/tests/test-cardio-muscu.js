/* ❤️ Cardio des pompes et de la musculation (données inventées) */
const assert = require("assert"), N = require("../noyau.js");
let n = 0; const test = (t, f) => { try { f(); } catch (e) { console.log("❌ " + t); throw e; } n++; console.log("✅ " + t); };
const M = new Date(2026, 5, 18, 12).getTime(), base = () => { const b = N.baseVide(); N.fcProfilEcrire(b, 55, 180); return b; };
/* 4 séries de 15 pompes, 2 s par pompe, 90 s de repos ; fcs = cardio vu au moment des séries ; cf = [de, a] secondes mesurées en continu */
function seance(act, avecSeries, cf, exos) { const st = N.repsNouveau(base(), act, exos || ["Pompes"], M); let t = M + 20000;
  st.blocs.forEach((b, k) => { st.index = k; for (let s = 0; s < 4; s++) { for (let i = 0; i < 15; i++) { N.repsAppui(st, t, avecSeries ? 100 + i : 0); if (avecSeries) N.repsFc(st, 100 + i); t += 2000; } N.repsFinSerie(st, t, avecSeries ? 118 : 0); t += 90000; } });
  if (cf) { const P = []; for (let s = cf[0]; s < cf[1]; s++) P.push(M + s * 1000 + 300, 110 + (s % 5)); N.repsCardio(st, P); }
  return { st, s: N.repsSeance(st, t) }; }
const ligne = (s) => { const b = base(); N.fusionner(b, { courses: [s], reglages: {} }); return { b, x: N.lignesHistorique(b)[0] }; };
const D = (s) => { const { b, x } = ligne(s); return N.depenseSeance(b, x, 70, 40); };

test("ceinture : le cardio est gardé chaque seconde, séries ET repos, sans doublon", () => {
  const { st, s } = seance("pompes", true, [0, 420]); assert.ok(s.cardio.length >= 400); assert.strictEqual(N.repsCardio(st, [M + 5300, 110]), 0); assert.strictEqual(N.repsCardio(st, [M - 5000, 110, M + 9e9, 110, M + 1000, 0]), 0);
  const d = D(s); assert.ok(!d.partiel && !d.sans && !d.parSerie); assert.ok(d.fcTravail >= 110 && d.fcRepos >= 110); });
test("cardio par série seulement : utilisé, marqué « ~ cardio par série », jamais « sans cardio »", () => {
  const d = D(seance("pompes", true).s); assert.ok(d.parSerie && d.partiel && !d.sans); assert.strictEqual(N.cardioTxt(d), "~ cardio par série"); assert.ok(d.fcTravail > 100 && d.fcTravail < 118); assert.ok(d.fcRepos > 100); });
test("aucune mesure : « sans cardio »", () => { const d = D(seance("pompes", false).s); assert.ok(d.sans); assert.strictEqual(N.cardioTxt(d), "sans cardio"); assert.ok(d.kcal > 0); });
test("cardio incomplet : « cardio mesuré N min sur M » ; un trou de 10 s est comblé", () => {
  const d = D(seance("pompes", false, [0, 200]).s); assert.ok(d.partiel); assert.strictEqual(N.cardioTxt(d), "cardio mesuré 3 min sur 7"); { const { s } = seance("pompes", false, [0, 410]), y = D(s); assert.ok(!y.partiel && y.total === 390, "toute la séance, jusqu'à la dernière répétition"); }

  const { s } = seance("pompes", true, [0, 420]); s.cardio.fill(0, 100, 108); assert.ok(!D(s).partiel); s.cardio.fill(0, 100, 200); assert.ok(D(s).partiel); });
test("calcul : travail et repos séparés, jamais plus que la formule de la course ni que l'ancien calcul à cardio normal", () => {
  const { s } = seance("pompes", true, [0, 420]), { b, x } = ligne(s), d = N.depenseSeance(b, x, 70, 40); assert.strictEqual(d.travail, 4 * 30); assert.strictEqual(d.repos, 3 * 90);
  assert.ok(d.kcal < N.depenseMinute(112, 70, 40) * (d.travail + d.repos) / 60); assert.ok(d.kcal < N.depenseMuscuAvant(x).kcal);
  const P = N.fcProfil(b); for (let fc = 60; fc <= 180; fc += 10) ["travail", "repos"].forEach(q => assert.ok(N.muscuMinute(q, fc, P, 70, 40) <= N.depenseMinute(fc, 70, 40) + 1e-9)); assert.ok(N.muscuMinute("travail", 150, P, 70, 40) > N.muscuMinute("repos", 150, P, 70, 40)); });
test("un repos très long compte 3 min au plus ; deux exercices en même temps ne sont pas comptés deux fois", () => {
  const { s } = seance("muscu", true, null, ["Squats"]), c = JSON.parse(JSON.stringify(s)), e = c.notes[0].reps; for (let i = 15; i < 60; i++) e.tl[i] += 1800; c.notes[0].t += 1800e3; assert.strictEqual(D(c).repos, 90 * 2 + 180);
  const k = JSON.parse(JSON.stringify(s)); k.notes.push(Object.assign({}, k.notes[0], { t: k.notes[0].t + 1 })); assert.ok(Math.abs(D(k).kcal - D(s).kcal) <= 1); });
test("réserves et calories : le même chiffre", () => {
  const { s } = seance("pompes", true, [0, 420]), { b, x } = ligne(s), d = N.depenseSeance(b, x, 70, 40), L = [x], S = { profil: { taille: 175, age: 40, sexe: "h", poids: 70 }, jours: [], sante: [], nut: [] }, now = M + 36e5;
  assert.strictEqual(N.calBesoin(b, S, N.isoJour(M), L, now).detail.sport, d.kcal); const R = N.reservesDetail(b, S, now, "pompes"); assert.strictEqual(R.seances[0].g, d.sucre); assert.strictEqual(R.seances[0].cardio, "");
  const o = ligne(seance("pompes", true).s).b, T = N.reservesDetailTxt(N.reservesDetail(o, S, now, "pompes")); assert.ok(/~ cardio par série/.test(T) && !/sans cardio/.test(T)); });
test("course et tennis : calcul d'avant, au gramme près", () => {
  const l = []; for (let i = 0; i < 3600; i++) l.push([i, 140, 1000, 0]); const b = base(), tk = N.depenseMinute(140, 70, 40) * 60;
  ["footing", "tennis"].forEach(act => { const x = { act, t: M, duree: 3599, ref: { n: { h10rec: { debut: M, l, res: { fcMoy: 140 } } } } }, d = N.depenseSeance(b, x, 70, 40); assert.ok(Math.abs(d.kcal - tk) <= 1); assert.ok(Math.abs(d.sucre - tk * N.partSucreDe(140, 180) / 4) <= 1); });
  const m = N.depenseSeance(b, { act: "muscu", t: M, duree: 3599, ref: { n: { h10rec: { debut: M, l, res: { fcMoy: 140 } } } } }, 70, 40); assert.ok(m.kcal < tk * 0.8 && !m.sans); });
test("rien n'est perdu : fusion, sauvegarde, corbeille puis retour ; la séance n'est pas modifiée par le calcul ; la charge ne change pas", () => {
  const { s } = seance("pompes", true, [0, 420]), { b, x } = ligne(s), av = JSON.stringify(b.courses); N.depenseSeance(b, x, 70, 40); N.muscuCalculs(b, {}, M + 36e5, 10); assert.strictEqual(JSON.stringify(b.courses), av);
  const q = base(); N.importer(q, JSON.parse(JSON.stringify(N.sauvegarde(b, "t"))), {}); assert.deepStrictEqual(q.courses[0].cardio, s.cardio);
  const vieux = JSON.parse(JSON.stringify(s)); delete vieux.cardio; const v = ligne(vieux); N.fusionner(v.b, { courses: [s], reglages: {} }); assert.deepStrictEqual(v.b.courses[0].cardio, s.cardio); assert.strictEqual(N.chargeLigne(v.x), N.chargeLigne(x));
  const e = N.supprimerLigne(b, x.id, M + 1e6); assert.ok(e && !b.courses.length); assert.ok(N.restaurer(b, e.t, e.id)); assert.deepStrictEqual(b.courses[0].cardio, s.cardio); });
test("tableau avant / après et détail de la séance", () => {
  const { s } = seance("pompes", true, [0, 420]), { b, x } = ligne(s), T = N.muscuCalculsTxt(N.muscuCalculs(b, {}, M + 36e5, 10)).join("\n"); assert.ok(/→ ~\d+ \| .*cardio complet, \d+ min \| travail/.test(T)); assert.ok(/CARDIO DE TOUTE LA SÉANCE/.test(N.detailLigne(b, x.id))); assert.ok(!/CARDIO DE TOUTE/.test(N.detailLigne(ligne(seance("pompes", true).s).b, x.id))); });
console.log("Cardio des pompes et de la muscu : " + n + " tests réussis");
