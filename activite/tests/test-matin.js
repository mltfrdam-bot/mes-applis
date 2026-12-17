/* Essai 89 : 🩺 Matin dans le tableau de bord + moyenne de la tension du matin — données inventées */
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
const J = 864e5, now = new Date(2026, 11, 15, 6, 0).getTime(), jour = (k) => N.isoJour(now - k * J);
const vfc = (k, fc, rm, pos) => ({ t: now - k * J - 3600e3, type: "reveil", pos, fiable: true, ln: Math.log(rm), rmssd: rm, fc, art: 0, n: 200 });
const sante = { sante: [
  { date: jour(0), mesures: [{ heure: "04:45", sys: 128, dia: 85, pouls: 50 }, { heure: "04:48", sys: 130, dia: 84, pouls: 49 }, { heure: "20:40", sys: 150, dia: 95 }], poids: 72.1 },
  { date: jour(8), poids: 72.6 }, { date: jour(3), mesures: [{ heure: "05:00", sys: 138, dia: 88 }] } ] };
test("Tension : moyenne des seules mesures du matin, jugée au seuil maison 135/85", () => {
  const T = N.tensionMatins(sante); assert.strictEqual(T[0].n, 2); assert.strictEqual(T[0].txt, "129/84,5"); assert.strictEqual(T[0].niv.t, "proche du seuil");
  assert.strictEqual(T[1].niv.t, "au-dessus du seuil maison"); assert.strictEqual(N.tensionNiveauMoy(120, 75).t, "normale"); assert.strictEqual(N.tensionNiveauMoy(181, 90).n, 3); });
test("Matin : FC de repos comparée aux tests assis précédents, poids sur 7 jours, conseil inchangé si tout va bien", () => {
  const b = N.baseVide(); b.reglages["vfc-tests"] = JSON.stringify([vfc(5, 58, 42, "allongé"), vfc(4, 50, 70, "assis"), vfc(3, 51, 68, "assis"), vfc(2, 49, 75, "assis"), vfc(0, 50, 73, "assis")]);
  const M = N.matinEtat(b, sante, now); assert.strictEqual(M.vfc.fcMoy, 50); assert.strictEqual(M.vfc.ecartFc, 0); assert.strictEqual(M.niv, 0);
  assert.strictEqual(M.poids.ecart, -0.5); assert.strictEqual(M.tension.n, 2);
  const TB = N.tableauBord(b, sante, now), txt = N.tableauBordTxt(TB, now); console.log("   " + txt.split("\n").slice(2, 4).join("\n   "));
  assert.ok(txt.includes("🩺 Matin : FC repos 50 (habitude 50)")); assert.ok(txt.includes("tension 129/84,5 (moyenne de 2 mesures")); assert.ok(txt.includes("poids 72,1 kg (-0,5")); });
test("Matin : FC de repos +9 → conseil « pas récupéré » ; tension très élevée → pas de sport", () => {
  const b = N.baseVide(); b.reglages["vfc-tests"] = JSON.stringify([vfc(4, 50, 70, "assis"), vfc(3, 51, 68, "assis"), vfc(2, 49, 75, "assis"), vfc(0, 59, 40, "assis")]);
  assert.ok(/n'a pas récupéré/.test(N.tableauBord(b, sante, now).conseil));
  const S2 = { sante: [{ date: jour(0), mesures: [{ heure: "05:00", sys: 185, dia: 100 }] }] }; assert.ok(/pas de sport aujourd'hui/.test(N.tableauBord(N.baseVide(), S2, now).conseil)); });
test("Matin : feu VFC 🔴 après 7 tests → passe avant la charge", () => {
  const b = N.baseVide(), l = []; for (let k = 8; k >= 1; k--) l.push(vfc(k, 50, 70 + (k % 3), "assis")); l.push(vfc(0, 52, 30, "assis")); b.reglages["vfc-tests"] = JSON.stringify(l);
  const M = N.matinEtat(b, {}, now); assert.strictEqual(M.vfc.feu, "🔴"); assert.strictEqual(M.niv, 2); assert.ok(N.tableauBord(b, {}, now).conseil.startsWith("VFC du réveil 🔴")); });
/* essai 92 */
test("Tension : le message dit lequel des deux chiffres est haut", () => { assert.strictEqual(N.tensionNiveauMoy(129.3, 85).t, "2e chiffre à la limite (85)"); assert.strictEqual(N.tensionNiveauMoy(140, 80).t, "1er chiffre au-dessus (135)"); assert.strictEqual(N.tensionNiveauMoy(129, 85).n, 2);
  const S3 = { sante: [{ date: jour(0), mesures: [{ heure: "05:00", sys: 129, dia: 85 }] }] }, c = N.tableauBord(N.baseVide(), S3, now).conseil; assert.ok(/2e chiffre à la limite \(85\), l'autre est sous le seuil/.test(c), c); });
test("Charge : pompes et séances sans ceinture comptées, cardio inchangé, pause de 3 min au plus, total = somme des sports", () => { const b = N.baseVide(), tl = []; for (let k = 0; k < 5; k++) for (let i = 0; i < 20; i++) tl.push(k * 150 + i);
  const t0 = now - 864e5, P = { obj: 100, total: 100, temps: tl[99], series: [20, 20, 20, 20, 20], tl, res: "100 pompes" }; b.courses.push({ id: t0, debut: t0, act: "pompes", close: true, notes: [{ t: t0 + 620e3, pompes: P, ressenti: { effort: 3 } }] });
  const x = N.lignesHistorique(b).find(l => l.t >= t0 - 1000 && l.act === "pompes"), q = N.chargeDetail(x); assert.deepStrictEqual(q, { c: Math.round(7 * tl[99] / 60 * 0.25), estime: true });
  assert.strictEqual(N.chargeDetail({ act: "pompes", ref: { tl: [0, 1, 2, 9000, 9001] } }).c, Math.round(5 * 183 / 60 * 0.25)); assert.strictEqual(N.chargeDetail({ act: "tennis", duree: 3600, ref: { notes: [{ txt: "note" }] } }).c, 0);
  const l = []; for (let s = 0; s < 3600; s++) l.push([s, 140, 0, 0, 0]); N.ajouterEnregistrement(b, { debut: now - 2 * 864e5, fin: now - 2 * 864e5 + 3600e3, act: "tennis", l, res: { duree: 3600 } }); const y = N.lignesHistorique(b).find(v => v.act === "tennis"); assert.strictEqual(N.chargeDetail(y).c, N.chargeR(y.ref.n.h10rec)); assert.ok(!N.chargeDetail(y).estime);
  const TB = N.tableauBord(b, {}, now), T = N.tableauBordTxt(TB, now); assert.strictEqual(TB.sports.reduce((a, s) => a + s.charge, 0), TB.fatigue); assert.ok(/Pompes \| 1 \| .* \| ~18/.test(T), T); assert.ok(/Charge comptée dans le tableau de bord : ~18/.test(N.detailLigne(b, x.id, "t"))); });
console.log(n + " tests Matin OK");
