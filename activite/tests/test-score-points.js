/* Tests du score point par point (essai 100) : 15-30-40, égalité, avantage, tie-break, annulation, statistiques. Données inventées. */
"use strict";
const assert = require("assert");
const N = require("../noyau.js");
let n = 0; function test(nom, fn) { fn(); n++; console.log("✅ " + nom); }
let t = 1000;
const match = () => ({ ts: t++, k: "match", moi: "Moi", adv: "Paul" });
const pt = (qui, c) => ({ ts: t++, k: "pt", qui, c });
const jeuBlanc = (qui) => [pt(qui), pt(qui), pt(qui), pt(qui)];

test("15, 30, 40 puis jeu", () => { const e = [match(), pt(0), pt(1), pt(0)]; let st = N.scoreEtat(e); assert.strictEqual(N.ptsTxt(st), "30-15");
  e.push(pt(0)); st = N.scoreEtat(e); assert.strictEqual(N.ptsTxt(st), "40-15"); e.push(pt(0)); st = N.scoreEtat(e); assert.deepStrictEqual(st.cur, [1, 0]); assert.strictEqual(N.ptsTxt(st), ""); });

test("égalité, avantage, retour à égalité, jeu", () => { const e = [match(), pt(0), pt(0), pt(0), pt(1), pt(1), pt(1)]; assert.strictEqual(N.ptsTxt(N.scoreEtat(e)), "40-40");
  e.push(pt(1)); assert.strictEqual(N.ptsTxt(N.scoreEtat(e)), "AV adv"); e.push(pt(0)); assert.strictEqual(N.ptsTxt(N.scoreEtat(e)), "40-40");
  e.push(pt(0), pt(0)); const st = N.scoreEtat(e); assert.deepStrictEqual(st.cur, [1, 0]); });

test("6-6 : tie-break en chiffres, gagné 7-5 → set 7-6", () => { const e = [match()]; for (let i = 0; i < 6; i++) e.push(...jeuBlanc(0), ...jeuBlanc(1));
  let st = N.scoreEtat(e); assert.deepStrictEqual(st.cur, [6, 6]); for (let i = 0; i < 5; i++) e.push(pt(0), pt(1)); e.push(pt(0)); st = N.scoreEtat(e); assert.strictEqual(N.ptsTxt(st), "6-5");
  e.push(pt(0)); st = N.scoreEtat(e); assert.deepStrictEqual(st.sets[0], { a: 7, b: 6, stb: false }); assert.deepStrictEqual(st.cur, [0, 0]); });

test("↩ annuler le dernier point", () => { const e = [match(), pt(0), pt(0), { ts: t++, k: "ptx" }]; assert.strictEqual(N.ptsTxt(N.scoreEtat(e)), "15-0"); });

test("stats : gagnants, fautes directes (au perdant), aces, doubles fautes", () => { const e = [match(), pt(0, "gagnant"), pt(1, "faute"), pt(0, "ace"), pt(1, "df"), pt(1, "gagnant"), pt(0, "faute")];
  const S = N.scoreEtat(e).stats; assert.deepStrictEqual(S.pts, [3, 3]); assert.deepStrictEqual(S.gagnant, [1, 1]); assert.deepStrictEqual(S.faute, [1, 1]); assert.deepStrictEqual(S.ace, [1, 0]); assert.deepStrictEqual(S.df, [1, 0]);
  assert.ok(/Moi : 3 pts · 1 coup gagnant · 1 faute directe · 1 ace · 1 double faute/.test(N.scoreStatsTxt(N.scoreEtat(e)))); });

test("score texte avec les points en cours, et les anciens « jeu » marchent toujours", () => { const e = [match(), { ts: t++, k: "jeu", qui: 0 }, pt(1)]; const st = N.scoreEtat(e); assert.strictEqual(N.scoreTxt(st), "1-0 en cours (0-15)"); });

console.log(n + " tests score OK");
