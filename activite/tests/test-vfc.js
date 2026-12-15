/* Essai 71 : 📉 VFC et seuil aérobie (DFA alpha 1) — données inventées */
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
let graine = 7; const hasard = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
const gauss = () => { let s = 0; for (let i = 0; i < 12; i++) s += hasard(); return s - 6; };
test("alpha 1 : bruit blanc ≈ 0,5, bruit qui « traîne » (AR 0,9) ≈ 1,2 ou plus", () => {
  const blanc = Array.from({ length: 240 }, () => 600 + 20 * gauss());
  let e = 0; const ar = Array.from({ length: 240 }, () => (e = 0.9 * e + 10 * gauss(), 800 + e));
  const a = N.dfaA1(blanc), b = N.dfaA1(ar); console.log("   blanc " + a.toFixed(2) + " · AR " + b.toFixed(2));
  assert.ok(a > 0.35 && a < 0.65); assert.ok(b > 1.1); });
/* Rampe inventée : 10 min tranquille puis paliers de 3 min ; FC monte, la VFC devient « blanche » en montant. */
function rampe(artefacts) { const rr = [], velo = []; let t = 0, e = 0, s = 0;
  while (t < 1800) { const p = t < 600 ? 0 : (t - 600) / 1200, fc = 100 + 70 * p, base = 60000 / fc, phi = 0.92 - 0.9 * p;
    e = phi * e + 12 * gauss(); let v = base + e * (1 - 0.5 * p) + 6 * p * gauss(); if (artefacts && hasard() < artefacts) v = v * 1.6;
    t += base / 1000; s = Math.floor(t); rr.push(s, Math.round(v)); }
  for (let k = 0; k < 1800; k++) velo.push([k, k < 600 ? 90 : 100 + 20 * Math.floor((k - 600) / 180), 88, 250, 1, 0]);
  return { debut: Date.UTC(2026, 11, 15, 5), act: "velo", l: [], res: {}, rr, velo: { l: velo } }; }
test("Rampe : alpha 1 descend, seuil à 0,75 trouvé en FC et en watts, 0,5 plus haut", () => {
  const V = N.vfcSuivi(rampe(0)), S = V.seuils, p = V.points;
  console.log("   début " + p[0].a1 + " · fin " + p[p.length - 1].a1 + " · seuil FC " + S.fc75 + " / " + S.w75 + " W · 0,5 : FC " + S.fc50 + " / " + S.w50 + " W · r " + S.r);
  assert.ok(p[0].a1 > p[p.length - 1].a1 + 0.4); assert.ok(S.ok); assert.ok(S.fc75 > 105 && S.fc75 < 165); assert.ok(S.fc50 > S.fc75); assert.ok(S.w50 > S.w75); assert.strictEqual(V.artefacts, 0); });
test("Ceinture mal mise (10 % de battements faux) : signalé, mesures écartées", () => {
  const V = N.vfcSuivi(rampe(0.1)); assert.ok(V.artefacts > 5); assert.ok(V.points.some(p => !p.ok));
  assert.ok(N.vfcTxt(rampe(0.1)).join("\n").includes("ceinture à mouiller")); });
test("Effort resté facile : pas de seuil inventé", () => {
  let e = 0, t = 0; const rr = []; while (t < 900) { e = 0.9 * e + 12 * gauss(); const v = 600 + e; t += v / 1000; rr.push(Math.floor(t), Math.round(v)); }
  const S = N.vfcSuivi({ debut: 0, act: "velo", l: [], res: {}, rr }).seuils; assert.strictEqual(S.ok, false); console.log("   " + S.raison); });
test("Texte du détail et RR bruts copiables", () => {
  const R = rampe(0), T = N.vfcTxt(R).join("\n"); assert.ok(T.includes("Seuil aérobie (alpha 1 = 0,75) : FC")); assert.ok(T.includes("Heure | FC | Watts | alpha 1 | artefacts"));
  const B = N.rrTexte(R); assert.ok(B.startsWith("RR BRUTS")); assert.ok(B.split("\n").length > 1000);
  assert.deepStrictEqual(N.vfcTxt({ debut: 0, l: [] }), []); assert.strictEqual(N.rrTexte({}), ""); });

/* Essai 73 : tests au repos */
function repos(debut, fc, bruit, secs, chute) { const rr = [], l = []; let t = 0, e = 0;
  while (t < secs) { const f = chute ? fc + Math.max(0, chute * (1 - t / 120)) : fc; e = 0.5 * e + bruit * gauss(); const v = 60000 / f + e; t += v / 1000; rr.push(Math.floor(t), Math.round(v)); }
  for (let k = 0; k < secs; k++) l.push([k, Math.round(chute ? fc + Math.max(0, chute * (1 - k / 120)) : fc), 0, 0, 0]);
  return { debut, act: "vfc", l, res: {}, rr }; }
test("Test du réveil : VFC (RMSSD) et FC de repos après 1 min pour se poser ; pas de feu avant 7 tests, puis 🟢 / 🔴", () => {
  const b = N.baseVide(), J = 86400e3, t0 = Date.UTC(2026, 11, 12, 2, 30); let e;
  for (let i = 0; i < 7; i++) { e = N.vfcTestNoter(b, repos(t0 + i * 2 * J, 52, 40, 180), "reveil"); assert.ok(e.fiable); assert.ok(Math.abs(e.fc - 52) <= 2, "FC " + e.fc); }
  assert.strictEqual(e.verdict.feu, null); assert.strictEqual(e.verdict.n, 6); assert.ok(e.rmssd > 30 && e.rmssd < 90, "RMSSD " + e.rmssd);
  const bon = N.vfcTestNoter(b, repos(t0 + 20 * J, 50, 50, 180), "reveil"), mauvais = N.vfcTestNoter(b, repos(t0 + 21 * J, 60, 12, 180), "reveil");
  console.log("   RMSSD habituel ~" + bon.verdict.moy + " ms · bon " + bon.rmssd + " " + bon.verdict.feu + " · fatigué " + mauvais.rmssd + " " + mauvais.verdict.feu);
  assert.strictEqual(bon.verdict.feu, "🟢"); assert.strictEqual(mauvais.verdict.feu, "🔴"); assert.ok(N.vfcTestTxt(mauvais).includes("récupération conseillée")); });
test("Test après séance : minutes depuis la fin de la séance, chute de FC à 1 et 2 min seulement si commencé tout de suite, feu comparé au même délai", () => {
  const b = N.baseVide(), deb = Date.UTC(2026, 11, 11, 12, 24), l = []; for (let k = 0; k < 1200; k++) l.push([k, 160, 200, 900, 1]);
  assert.ok(N.ajouterEnregistrement(b, { debut: deb, fin: deb + 1200e3, act: "tennis", l, res: { pics: 1200, fcMoy: 160, fcMax: 160 } }));
  const fin = deb + 1200e3, tout = N.vfcTestNoter(b, repos(fin + 60e3, 100, 15, 300, 50), "apres"), tard = N.vfcTestNoter(b, repos(fin + 33 * 60e3, 85, 20, 300), "apres");
  assert.deepStrictEqual(tout.apres, { min: 1, act: "tennis" }); assert.strictEqual(tard.apres.min, 33);
  console.log("   1 min après : chute " + tout.chute1 + " / " + tout.chute2 + " · 33 min après : FC " + tard.fc + ", VFC " + tard.rmssd);
  assert.ok(tout.chute1 >= 20 && tout.chute2 > tout.chute1); assert.ok(N.vfcTestTxt(tout).includes("Chute de FC : −")); assert.ok(N.vfcTestTxt(tard).includes("pas mesurée"));
  assert.ok(N.vfcTestTxt(tard).includes("33 min après tennis")); assert.ok(N.vfcTestTxt(tard).includes("même délai : 30-60 min"));
  for (let i = 0; i < 7; i++) N.vfcTestNoter(b, repos(fin + (i + 1) * 86400e3, 85, 20, 300), "apres");   // pas de séance juste avant : délai « plus de 3 h »
  assert.strictEqual(N.vfcFeu(N.vfcTests(b), tard).n, 0, "les tests d'autres délais ne comptent pas");
  const T = N.vfcTestsTableTxt(b); assert.ok(T.startsWith("🧘 TESTS VFC AU REPOS (9)")); assert.ok(T.includes("33 min"));
  assert.strictEqual(N.vfcRepos({ debut: 0, l: [], rr: [1, 800] }, "reveil"), null, "trop peu de battements"); });
test("Essai 74 : respiration profonde (plusieurs battements qui montent ensemble) = pas un artefact ; battement oublié ou en trop = artefact", () => {
  const rr = []; let s = 0; for (let i = 0; i < 200; i++) { const v = i % 12 >= 4 && i % 12 <= 6 ? 1000 - (i % 12 - 4) * 60 : 720; s += v / 1000; rr.push(Math.floor(s), v); }
  assert.strictEqual(N.vfcRepos({ debut: 0, l: [], rr }, "reveil").art, 0);
  const faux = rr.slice(); faux[2 * 100 + 1] = 1440; faux[2 * 150 + 1] = 330; const r = N.vfcRepos({ debut: 0, l: [], rr: faux }, "reveil"); assert.ok(r.art > 0 && r.art < 2, "art " + r.art); });
test("Essai 88 : réveil ASSIS — anciens tests allongés (avant le 15/12) gardés à part, jamais mélangés dans la référence", () => {
  const b = N.baseVide(), H = 3600e3, J = 86400e3, ancien = (t, rm) => ({ t, type: "reveil", fiable: true, ln: Math.log(rm), rmssd: rm, fc: 50, art: 0, n: 200 });
  b.reglages["vfc-tests"] = JSON.stringify([ancien(Date.UTC(2026, 11, 12, 1), 42), ancien(Date.UTC(2026, 11, 13, 1, 50), 87.5), ancien(Date.UTC(2026, 11, 15, 0, 41), 73.1)]);
  const l = N.vfcTests(b); assert.deepStrictEqual(l.map(N.vfcPos), ["allongé", "allongé", "assis"]);
  assert.strictEqual(N.vfcNom(l[2]), "Réveil (assis)"); assert.strictEqual(N.VFC_TYPES.reveil.pos, "assis");
  let e; for (let i = 1; i <= 7; i++) { e = N.vfcTestNoter(b, repos(Date.UTC(2026, 11, 15, 1) + i * J, 50, 40, 180), "reveil"); assert.strictEqual(e.pos, "assis"); }
  assert.ok(e.verdict.feu, "7 tests assis (celui du 15/12 compris) → feu"); assert.strictEqual(e.verdict.n, 7);
  const L = N.vfcTests(b), r = N.vfcFeu(L, L[L.length - 1]); assert.ok(r.feu);
  assert.strictEqual(N.vfcFeu(L, L[1]).n, 1, "le test allongé du 13/12 ne compare qu'avec celui du 12/12");
  const T = N.vfcTestsTableTxt(b); assert.ok(T.includes("Réveil (allongé)") && T.includes("Réveil (assis)"));
  void H; });
console.log(n + " tests VFC OK");
