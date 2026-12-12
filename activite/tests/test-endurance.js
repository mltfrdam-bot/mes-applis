/* Essai 78 : 📈 courbe de puissance, FTP estimée, dérive cardiaque, efficacité — données inventées */
const path = require("path"), assert = require("assert");
const N = require(path.join(__dirname, "..", "noyau.js"));
let n = 0; const test = (t, f) => { f(); n++; console.log("✅ " + t); };
/* séance home-trainer inventée : watts(s) et fc(s) donnés par des fonctions */
function seance(debut, sec, watts, fc) { const L = [], l = []; for (let s = 0; s < sec; s++) { L.push([s, watts(s), 85, 300, 0, 0]); l.push([s, fc(s), 0, 0, 0]); }
  return { debut, fin: debut + sec * 1000, act: "ht", res: { duree: sec, actif: 0, pics: 0, fcMoy: 140, fcMax: 160 }, l, coupures: 0, pics: [], deconnexions: [], source: "APK essai", velo: { pMoy: 150, pMax: 400, cadMoy: 85, l: L } }; }

test("meilleure moyenne glissante : 5 s, 1 min ; trous de plus de 10 % refusés", () => {
  const w = Array.from({ length: 600 }, (_, s) => s >= 100 && s < 105 ? 500 : s >= 200 && s < 260 ? 300 : 150);
  assert.strictEqual(N.meilleurMoyen(w, 5), 500); assert.strictEqual(N.meilleurMoyen(w, 60), 300); assert.strictEqual(N.meilleurMoyen(w, 900), null);
  const trous = w.map((x, i) => i % 5 === 0 ? null : x); assert.strictEqual(N.meilleurMoyen(trous, 5), null); });

test("courbe de puissance sur l'Historique + FTP = 95 % du meilleur 20 min", () => {
  const b = N.baseVide(), t0 = Date.UTC(2026, 11, 1, 14);
  N.ajouterEnregistrement(b, seance(t0, 1800, s => s >= 300 && s < 1500 ? 200 : 120, () => 140));
  N.ajouterEnregistrement(b, seance(t0 + 2 * 864e5, 900, s => s < 5 ? 600 : s < 300 ? 260 : 130, () => 150));
  const C = N.puissanceCourbe(b); const v = Object.fromEntries(C.durees.map(x => [x.nom, x.w]));
  assert.strictEqual(v["5 s"], 600); assert.strictEqual(v["20 min"], 200); assert.strictEqual(v["1 h"], null); assert.strictEqual(C.ftp, 190); assert.ok(!C.approx);
  const seul = N.baseVide(); N.ajouterEnregistrement(seul, seance(t0, 900, s => s < 300 ? 250 : 100, () => 150)); const C2 = N.puissanceCourbe(seul); assert.strictEqual(C2.ftp, 200); assert.ok(C2.approx); });

test("dérive : FC qui monte à watts constants = découplage ; FC stable = endurance solide ; effort irrégulier signalé", () => {
  const t0 = Date.UTC(2026, 11, 3, 14);
  const monte = N.deriveVelo(seance(t0, 3600, () => 150, s => 130 + Math.floor(s / 180)));
  assert.ok(monte.ok && monte.regulier && monte.derive > 5, JSON.stringify(monte)); assert.ok(/base d'endurance à renforcer|correcte/.test(N.deriveTxt(monte)));
  const stable = N.deriveVelo(seance(t0, 3600, () => 150, () => 132)); assert.strictEqual(stable.derive, 0); assert.ok(/solide/.test(N.deriveTxt(stable))); assert.strictEqual(stable.ef, 1.14);
  const irr = N.deriveVelo(seance(t0, 3600, s => s < 2100 ? 120 : 180, () => 140)); assert.ok(!irr.regulier); assert.ok(/prudence/.test(N.deriveTxt(irr)));
  const court = N.deriveVelo(seance(t0, 1200, () => 150, () => 130)); assert.ok(!court.ok); });

test("bilan d'endurance : tableau texte, détail de séance et rapport", () => {
  const b = N.baseVide(), t0 = Date.now() - 864e5; N.ajouterEnregistrement(b, seance(t0, 3000, () => 160, s => 128 + Math.floor(s / 300)));
  const E = N.enduranceBilan(b, 8); assert.strictEqual(E.velo.length, 1); assert.ok(E.velo[0].ok);
  const T = N.enduranceTxt(E); assert.ok(/FTP estimée/.test(T) && /Watts\/battement/.test(T), T);
  const R = b.courses[0].notes[0].h10rec, det = N.rapportEnregistrement(R, null, "essai").tout; assert.ok(/Meilleurs : 5 s 160 W/.test(det) && /dérive/.test(det), det.slice(0, 500));
  assert.ok(/FTP estimée/.test(N.rapportPeriode(b, {}, 7, Date.now()))); });

console.log("Puissance et endurance : " + n + " tests réussis");
