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
  assert.ok(apres.muscle > avec.muscle + 15 && apres.muscle <= avec.muscle + 2 * 25 + 2 * 20, apres.muscle + " " + avec.muscle); });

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

/* ⛽ essai 91 : le détail des réserves */
const sante = (l, poids) => ({ sante: poids ? [{ date: "2026-12-10", poids }] : [], nut: l.map(([j, h, g]) => ({ d: "2026-12-" + j, h: String(h).padStart(2, "0") + ":00", g, p: 5 })) });
const L8 = [[10, 6, 60], [10, 12, 100], [10, 16, 40], [10, 19, 90], [11, 6, 60], [11, 12, 100], [11, 16, 40], [11, 19, 90]];
test("détail : mêmes chiffres que l'accueil, bilan des grammes exact, rien de faux quand tout est noté", () => { const S = sante(L8, 62), now = R4(11, 20), D = N.reservesDetail(N.baseVide(), S, now, "footing"), A = N.reservesBilan(N.baseVide(), S, now);
  assert.strictEqual(D.R.pct, A.pct); const f = D.R.flux; assert.ok(Math.abs(0.7 * 372 + 60 + f.range - f.jeune - f.sport - (D.R.muscle + D.R.foie)) <= 3, JSON.stringify(D.R)); assert.strictEqual(D.trous.length, 0); assert.strictEqual(D.niveau, "ok"); assert.ok(D.bon.length >= 2, N.reservesDetailTxt(D)); assert.ok(!/undefined|NaN/.test(N.reservesDetailTxt(D))); });
test("détail : repas oubliés signalés, réserves basses, plus à manger", () => { const D = N.reservesDetail(N.baseVide(), sante([[10, 20, 50]], 62), R4(12, 18), "footing"); assert.ok(!D.R.fiable); assert.ok(D.trous.length >= 2); assert.ok(D.mauvais.some(x => /Foie bas/.test(x))); assert.ok(D.mauvais.some(x => /pas notés/.test(x))); assert.ok(D.quoi[0].g > 0 && D.quoi[1].g > D.quoi[0].g); });
test("détail : aliments du même repas regroupés ; carnet vide sans erreur", () => { const S = sante([], 62); S.nut = [{ d: "2026-12-12", h: "12:00", g: 40 }, { d: "2026-12-12", h: "12:20", g: 25 }, { d: "2026-12-12", h: "16:00", g: 20 }]; assert.deepStrictEqual(N.reservesDetail(N.baseVide(), S, R4(12, 18)).repas.map(r => r.g), [65, 20]);
  const T = N.reservesDetailTxt(N.reservesDetail(N.baseVide(), { nut: [] }, R4(12, 18))); assert.ok(/Aucun repas noté sur 48 h/.test(T) && /aucune pesée/.test(T) && !/undefined|NaN/.test(T)); });
test("détail : une séance enregistrée apparaît avec son sucre brûlé", () => { const b = N.baseVide(), d = R4(11, 17), l = []; for (let s = 0; s < 3600; s++) l.push([s, 150, 100, 200, 0]); N.ajouterEnregistrement(b, { debut: d, fin: d + 3600e3, act: "tennis", l, res: { duree: 3600, fcMoy: 150, fcMax: 160 } });
  const D = N.reservesDetail(b, sante(L8, 62), R4(11, 20)); assert.strictEqual(D.seances.length, 1); assert.ok(D.seances[0].g > 60); assert.ok(D.R.flux.sport > 0); assert.ok(/Tennis/.test(N.reservesDetailTxt(D))); console.log(N.reservesDetailTxt(D)); });

/* ===== modif 16 (02/01/2027) — données inventées ===== */
const tennis = (b, debut, min, f, sansCardio) => { const l = []; for (let s = 0; s < min * 60; s++) { const fc = f(s); if (fc) l.push([s, fc, 0, 0, 0]); } const moy = l.length ? Math.round(l.reduce((a, x) => a + x[1], 0) / l.length) : null; N.ajouterEnregistrement(b, { debut, fin: debut + min * 60000, act: "tennis", l, pics: [], deconnexions: [], coupures: 0, res: { pics: 0, actif: 0, duree: min * 60, fcMoy: moy, fcMax: 170 } }); return b; };
const PROF = { taille: 175, age: 40, sexe: "h", poids: null }, S16 = (l, o) => Object.assign(sante(l, 70), { profil: PROF, sante: [8, 9, 10].map(j => ({ date: "2026-12-" + String(j).padStart(2, "0"), poids: 69 + (j - 8) })) }, o), depuis = (t) => N.lignesHistorique(t).filter(x => x.act === "tennis")[0];
test("remplissage : un gros repas digère plus longtemps, « en digestion » baisse, jamais plus vite que la limite, 25 g/h après un effort", () => { const R = (h, rep, se, vit) => N.reservesCalc({ now: R4(12, h), poids: 70, repas: rep, seances: se || [], vit }), m = [{ ts: R4(12, 8), g: 150 }], a = R(9, m), b = R(12, m), c = R(14, m);
  assert.strictEqual(a.digestion, 120); assert.strictEqual(b.digestion, 30); assert.strictEqual(c.digestion, 0); assert.strictEqual(R(9, [{ ts: R4(12, 8), g: 75 }, { ts: R4(12, 8, 20), g: 75 }]).digestion > 110, true, "deux aliments = un seul repas");
  const gros = [0, 1, 2, 3].map(h => ({ ts: R4(12, 8 + h), g: 400 })), x0 = R(8, []), x4 = R(12, gros); assert.ok(x4.muscle - x0.muscle <= 80 && x4.muscle - x0.muscle > 50, x4.muscle - x0.muscle); const se = [{ debut: R4(12, 7), fin: R4(12, 8), sucre: 60 }], y0 = R(8, [], se), y4 = R(12, gros, se); assert.ok(y4.muscle - y0.muscle <= 90 && y4.muscle - y0.muscle > x4.muscle - x0.muscle, y4.muscle - y0.muscle); assert.ok(R(12, gros, [], { muscle: 10, effort: 10 }).muscle < x4.muscle);
  const o = N.baseVide(); assert.deepStrictEqual(N.sucreOpt(o), { muscle: 20, effort: 25 }); assert.ok(N.sucreOptEcrire(o, { muscle: "15", effort: "22,5" })); assert.ok(!N.sucreOptEcrire(o, { muscle: "0", effort: "25" })); assert.deepStrictEqual(N.sucreOpt(o), { muscle: 15, effort: 22.5 }); });
test("remplacé, en partie, pas remplacé : face au besoin du bilan des calories, avec les grammes qui manquent", () => { const t = (b, m, br) => { const k = m < b ? b - m : 0; return N.sucreRemplaceTxt({ brule: br, mange: m, besoin: b, manque: k, etat: k <= b * .05 ? "✅" : k < br ? "🟠" : "🔴" }); }; assert.strictEqual(t(400, 420, 120), "Sport 24 h : ~120 g brûlés. Mangé : 420 g. Besoin : 400 g. ✅ Remplacé."); assert.ok(/🟠 Remplacé en partie : il manque ~60 g/.test(t(400, 340, 120)));
  const b = tennis(N.baseVide(), R4(11, 16), 60, () => 150), now = R4(11, 21), S = S16(L8), g = 250, X = N.sucreRemplace(b, S, now, 90, g), C = N.calBesoin(b, S, "2026-12-11", N.lignesHistorique(b).filter(x => x.act === "tennis"), now); assert.strictEqual(X.besoin, C.besoin.g); const be = X.besoin; assert.strictEqual(N.sucreRemplace(b, S, now, 90, be).etat, "✅"); assert.strictEqual(N.sucreRemplace(b, S, now, 90, be - 60).etat, "🟠"); assert.strictEqual(N.sucreRemplace(b, S, now, 90, be - 200).etat, "🔴"); assert.strictEqual(N.sucreRemplace(b, S, now, 90, be - 200).manque, 200);
  const T = N.reservesDetailTxt(N.reservesDetail(b, S, now, "tennis")); assert.ok(!/forcément|5 g par kilo|même dure/.test(T)); assert.ok(/Besoin : \d+ g/.test(T)); assert.ok(/il manque ta taille, ton âge/.test(N.reservesDetailTxt(N.reservesDetail(b, sante(L8, 70), now)))); });
test("même besoin et même dépense que le bilan des calories", () => { const b = tennis(N.baseVide(), R4(11, 16), 60, () => 150), now = R4(12, 6), S = S16(L8), B = N.calBilan(b, S, "2026-12-11", now), D = N.reservesDetail(b, S, now, "tennis"), L = depuis(b); assert.strictEqual(B.sport[0].k, N.depenseSeance(b, L, D.poids, 40).kcal); assert.strictEqual(D.seances[0].g, N.depenseSeance(b, L, D.poids, 40).sucre); assert.strictEqual(B.detail.poids, D.poids); });
test("tennis : les pauses ne font plus tomber le sucre ; cardio coupé marqué ~ avec « N min sur M »", () => { const d = R4(11, 16), P = { max: 185 }, plat = N.depenseSeance(N.baseVide(), depuis(tennis(N.baseVide(), d, 60, () => 144)), 70, 40), pauses = N.depenseSeance(N.baseVide(), depuis(tennis(N.baseVide(), d, 60, s => s % 120 < 60 ? 75 : 135)), 70, 40), moy = N.sucreSeance(3600, 105, P, 70); assert.ok(!plat.partiel && Math.abs(plat.sucre - N.sucreSeance(3600, 144, P, 70)) <= 3); assert.ok(pauses.sucre > moy * 1.4, pauses.sucre + " / " + moy);
  const b = tennis(N.baseVide(), d, 60, s => s < 900 ? 80 : 0), c = N.depenseSeance(b, depuis(b), 70, 40); assert.ok(c.partiel && !c.sans); assert.strictEqual(N.cardioTxt(c), "cardio mesuré 15 min sur 60"); assert.ok(c.sucre > N.sucreSeance(3600, 80, P, 70) * 1.5, String(c.sucre)); const T = N.reservesDetailTxt(N.reservesDetail(b, S16(L8), R4(11, 21), "tennis")); assert.ok(/Tennis .*~\d+ g \(cardio mesuré 15 min sur 60\)/.test(T) && /Précision (moyenne|faible) : .*cardio mesuré 15 min sur 60/.test(T), T); });
test("sucre et fatigue séparés ; donnée absente dite", () => { const b = N.baseVide(), now = R4(11, 21), F = N.fatigueBilan(b, S16(L8), now); assert.strictEqual(F.niv, null); assert.strictEqual(F.lignes.length, 4); assert.ok(F.lignes.every(x => x.feu === "⚪")); for (const t of ["pas de test ce matin", "nuit pas notée"]) assert.ok(F.lignes.some(x => x.txt === t));
  for (let k = 1; k < 28; k++) tennis(b, R4(11, 10) - k * 864e5, 30, () => 120); tennis(b, R4(11, 9), 180, () => 165); const S = S16(L8); S.sante.push({ date: "2026-12-11", poids: 70, sommeil: { coucher: "23:30", lever: "04:00", qualite: 3 } }); const D = N.reservesDetail(b, S, now, "tennis"); assert.strictEqual(D.fatigue.niv, 2); assert.ok(/Fatigue haute/.test(D.fatigue.txt)); assert.strictEqual(D.fatigue.lignes[3].txt, "4 h 30, note 3/10"); assert.ok(/Sucre/.test(D.verdict)); });
test("avant et pendant séparés : plus de 2 h 30 avant n'est jamais 0 g ; 60 à 90 g/h au-delà de 2 h 30", () => { const D = N.reservesDetail(N.baseVide(), S16(L8), R4(11, 20), "velo"); assert.ok(D.quoi[2].g >= 60, JSON.stringify(D.quoi)); const T = N.reservesDetailTxt(D); assert.ok(/AVANT/.test(T) && /PENDANT/.test(T) && /Moins d'1 h \| eau/.test(T) && /1 h à 2 h 30 \| 30 à 60 g/.test(T) && /Plus de 2 h 30 \| 60 à 90 g .*à tester à l'entraînement/.test(T)); const R = N.reservesBilan(N.baseVide(), S16(L8), R4(11, 20)); assert.ok(N.sortieConseil(R, { duree: 200, intensite: "moyen" }, 200, 160).lignes.some(x => /60 à 90 g/.test(x))); });
test("poids : moyenne des pesées récentes, date et nombre ; une seule pesée = dit", () => { const S = S16(L8), W = N.poidsUtilise(S, R4(11, 20)); assert.deepStrictEqual([W.kg, W.n, W.date, W.ok], [70, 3, "2026-12-10", true]); assert.ok(/moyenne de 3 pesées \(7 jours\), la dernière le 10\/12\/2026/.test(W.txt)); const u = { sante: [{ date: "2026-12-10", poids: 90 }], profil: { poids: 70 } }; assert.strictEqual(N.poidsUtilise(u, R4(11, 20)).kg, 70); assert.ok(!N.poidsUtilise(u, R4(11, 20)).ok); delete u.profil; assert.ok(/une seule pesée/.test(N.poidsUtilise(u).txt)); const v = { sante: [1, 3, 5].map(j => ({ date: "2026-11-2" + j, poids: 70 + j })) }; assert.ok(/3 pesées \(30 jours\)/.test(N.poidsUtilise(v, R4(11, 20)).txt)); });
test("précision : bonne seulement si repas, cardio et poids sont là", () => { const now = R4(11, 20), D = N.reservesDetail(tennis(N.baseVide(), R4(11, 16), 60, () => 150), S16(L8), now, "tennis"); assert.strictEqual(D.precision.niv, "bonne", D.precision.txt); assert.strictEqual(N.reservesDetail(N.baseVide(), S16([[10, 20, 50]]), now).precision.niv, "faible"); assert.strictEqual(N.reservesDetail(N.baseVide(), sante(L8, 70), now).precision.niv, "moyenne"); });
test("cru / cuit : 87 g cru = 200 g cuit ; état d'après le nom, sinon les kcal ; question à 2 portions", () => { const i = (n, k, u) => N.ccInfo(n, u || "g", k), r = i("Riz blanc, cuit"); assert.strictEqual(r.etat, "CUIT"); assert.strictEqual(N.ccConvertir(87, "CRU", "CUIT", r.x), 200); assert.strictEqual(N.ccConvertir(200, "CUIT", "CRU", r.x), 87); assert.strictEqual(i("Riz", 350).etat, "CRU"); assert.strictEqual(i("Riz", 155).etat, "CUIT"); assert.strictEqual(i("Riz").etat, ""); assert.strictEqual(i("Pâtes sèches").etat, "CRU"); assert.strictEqual(i("Lentilles cuites").etat, "CUIT"); ["Riz au lait", "Galette de riz", "Banane", "Pâte à tartiner", "Pâtes à la carbonara"].forEach(x => assert.strictEqual(i(x, 300), null, x)); assert.strictEqual(i("Riz", 350, "portion"), null); assert.ok(N.ccDemander(r, 400, 200) && !N.ccDemander(r, 399, 200) && !N.ccDemander(null, 999, 10));
  const fs = require("fs"), m = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8").match(/\/\* cru-cuit:debut[\s\S]*?cru-cuit:fin \*\//)[0]; assert.strictEqual(m("noyau.js"), m("carnet/index.html")); });
console.log("Réserves et sorties : " + n + " tests réussis");
