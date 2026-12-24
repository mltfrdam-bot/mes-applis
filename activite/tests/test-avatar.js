// 🧍 Avatar : chaque exercice annoncé par l'appli a son mouvement, les positions sont calculables, le corps se lit en entier
const fs = require("fs"), path = require("path"), zlib = require("zlib"), assert = require("assert"); global.THREE = require("../three.min.js");
const A = require("../avatar/avatar.js"), html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8"), N = fs.readFileSync(path.join(__dirname, "../noyau.js"), "utf8");
const noms = JSON.parse(html.match(/AVATAR_EXOS = (\[[^\]]*\])/)[1]); let ok = 0; const t = (n, f) => { f(); ok++; console.log("✔ " + n); };
t("la liste de l'appli = la liste de l'avatar", () => { assert.deepStrictEqual([...noms].sort(), [...A.Avatar.liste()].sort()); });
t("chaque nom existe dans l'appli", () => { noms.forEach(n => assert(N.includes('"' + n + '"') || html.includes('"' + n + '"; function') || html.includes('POMPES_INCL = "' + n + '"') || n === "Rowing barre", n)); });
t("majuscules et accents ne gênent pas", () => { assert(A.Avatar.a("squat BARRE") && A.Avatar.a("elevations laterales") && A.Avatar.a("Rowing buste penché") && !A.Avatar.a("Dips")); });
t("positions calculables, pieds au-dessus du sol, muscles connus", () => { A.EXA.forEach(e => { e.mus.forEach(m => assert(A.CORPS.G.includes(m), m));
  for (let k = 0; k <= 10; k++) { const P = A.poseA(e.p(k / 10)); A.mats(P).forEach(b => [...b.o, ...b.x, ...b.y, ...b.z].forEach(v => assert(Number.isFinite(v), e.nom))); P.c.forEach(c => assert(c.an[1] > 0.045, e.nom + " cheville sous le sol")); } }); });
t("corps.bin complet", () => { const d = zlib.gunzipSync(fs.readFileSync(path.join(__dirname, "../avatar/corps.bin"))), { n, t } = A.CORPS; assert.strictEqual(d.length, t * 12 + n * 24 + A.CORPS.h * 11); const ix = new Uint32Array(d.buffer.slice(d.byteOffset, d.byteOffset + t * 12)); let m = 0; for (const i of ix) if (i > m) m = i; assert.strictEqual(m, n - 1); });
console.log(ok + " tests avatar réussis");
