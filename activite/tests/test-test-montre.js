/* 22/12/2026 : 🧪 Test montre — rapport du Journal, et extension 2.1.0 exécutée avec une fausse montre (rien n'est enregistré, la vraie sortie l'est) */
"use strict";
const path = require("path"), fs = require("fs"), os = require("os"), assert = require("assert"), { pathToFileURL } = require("url");
const racine = path.join(__dirname, "..", ".."), N = require("../noyau.js");
let n = 0; const ok = (t) => { n++; console.log("✅ " + t); };

/* ---------- rapport ---------- */
const t0 = Date.UTC(2026, 11, 22, 5, 0), T = { actif: false, debut: t0, fin: t0 + 300000, raison: "arrêté sur le téléphone", micro: true, dessus: false, vol: 5, volMax: 15, sonde: "lien 20 ok", evts: [{ t: t0 + 1000, q: "annonce", ok: 1, r: "la voix parle" }, { t: t0 + 9000, q: "micro", ok: -1, r: "écran demandé" }, { t: t0 + 14000, q: "micro", ok: 0, r: "ERREUR : l'écran ne s'est pas ouvert" }] };
const B = N.testMontreBilan(T); assert.strictEqual(B.find(b => b.q === "annonce").etat, "✅"); assert.strictEqual(B.find(b => b.q === "micro").etat, "❌"); assert.strictEqual(B.find(b => b.q === "eau").etat, "⬜");
const txt = N.testMontreTxt(T, "1.x"); ["TEST MONTRE", "applis NON", "volume 5/15", "ne s'est pas ouvert", "⬜ pas essayé", "lien 20 ok"].forEach(x => assert.ok(txt.includes(x), x)); assert.ok(/pas encore fait/.test(N.testMontreTxt({}))); ok("rapport du test : bouton par bouton, causes, dans l'ordre");

/* ---------- fausse montre ---------- */
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tmontre-")); fs.mkdirSync(path.join(tmp, "page")); fs.mkdirSync(path.join(tmp, "utils")); fs.writeFileSync(path.join(tmp, "package.json"), '{"type":"module"}');
  ["fantome", "sortie", "coups", "reconnaitre", "muscu"].forEach(f => fs.writeFileSync(path.join(tmp, "utils", f + ".js"), fs.readFileSync(path.join(racine, "montre/velo-essai/utils", f + ".js"), "utf8").replace("'./reconnaitre'", "'./reconnaitre.js'").replace("'./compter'", "'./compter.js'")));
  const M = globalThis.MONTRE = { now: t0, dist: 0, sec: 0, etat: { ok: true, seance: false }, notes: [], memo: {}, widgets: [], tics: [], action: { ok: true }, recevoir: (o) => { MONTRE.page = o; } };
  Date.now = () => M.now;
  globalThis.setInterval = (f) => { M.tics.push(f); return M.tics.length; }; globalThis.clearInterval = (i) => { M.tics[i - 1] = null; }; globalThis.setTimeout = () => 0;
  M.zos = { BasePage: (o) => o, widget: { TEXT: "T", BUTTON: "B", SPORT_DATA: "S" }, prop: { TEXT: "text", COLOR: "color" }, align: {}, text_style: {}, event: { CLICK_DOWN: 1 }, edit_widget_group_type: {}, sport_data: {}, px: (x) => x,
    createWidget: (type, o) => { const w = Object.assign({ type, mort: false, clic: null }, o); w.setProperty = (p, v) => { w[p] = v; }; w.addEventListener = (e, f) => { w.clic = f; }; M.widgets.push(w); return w; }, deleteWidget: (w) => { w.mort = true; },
    capteurs: { HeartRate: class { getCurrent() { return 120; } } }, acces: { getSportData: (o, cb) => { const v = { distance: (M.dist / 1000).toFixed(2), duration: String(M.sec), speed: "9" }[o.type]; cb(v === undefined ? { code: 2 } : { code: 0, data: JSON.stringify([{ [o.type]: v }]) }); return true; } },
    LocalStorage: class { getItem(k, d) { return k in M.memo ? M.memo[k] : d; } setItem(k, v) { M.memo[k] = v; } }, getDistanceUnit: () => 0, DISTANCE_UNIT_IMPERIAL: 1 };
  let s = fs.readFileSync(path.join(racine, "montre/velo-essai/page/velo.js"), "utf8");
  s = s.replace(/import \{([^}]+)\} from '@z[^']+'/g, "const {$1} = MONTRE.zos").replace(/import \* as capteurs from '[^']+'/, "const capteurs = MONTRE.zos.capteurs").replace(/import \* as acces from '[^']+'/, "const acces = MONTRE.zos.acces").replace(/import \* as affichage from '[^']+'/, "const affichage = {}").replace(/'\.\.\/utils\/(\w+)'/g, "'../utils/$1.js'").replace("DataWidget(", "MONTRE.recevoir(");
  fs.writeFileSync(path.join(tmp, "page/velo.js"), s); await import(pathToFileURL(path.join(tmp, "page/velo.js")).href);
  const P = M.page; P.request = (r) => { if (r.method === "etat") return Promise.resolve(JSON.parse(JSON.stringify(M.etat))); if (r.method === "notes") { M.notes.push(...r.params.notes); return Promise.resolve({ ok: true, recus: r.params.notes.map(x => x.id) }); } if (r.method === "action") return Promise.resolve(M.action); return Promise.resolve({ ok: true, joue: true, vol: 1, max: 2 }); };
  const souffle = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); }, avancer = async (k, court) => { for (let i = 0; i < k; i++) { M.now += 3000; if (court !== false) { M.sec += 3; M.dist += 8; } M.tics.forEach(f => f && f()); await souffle(); } };
  const vifs = () => M.widgets.filter(w => !w.mort), voir = (re) => vifs().some(w => re.test(w.text || "")), bouton = (re) => { const b = vifs().find(w => w.type === "B" && re.test(w.text)); assert.ok(b, "bouton " + re + " absent : " + vifs().map(w => w.text).join(" | ")); return b; };
  const sorties = () => M.notes.filter(x => x.type === "sortie");

  /* séance de montre lancée, puis le téléphone dit « test » */
  P.build(); await souffle(); await avancer(3);
  const debut = M.now - 60000; M.etat = { seance: true, act: "footing", debut, gourde: "erable", test: { debut, fin: debut + 1800000 }, f: { m: 12, s: 5, d: 512, sec: 190, total: 5000, fini: false, prev: { e: 10, tenir: 380 } } };
  await avancer(5); assert.ok(voir(/\+12 m/)); assert.ok(voir(/TEST/)); ok("pendant le test : fausse course affichée, avec « TEST »");
  vifs().find(w => /\+12 m/.test(w.text)).clic(); await souffle(); assert.ok(voir(/Annonce faite/));
  M.action = { ok: false, err: "ecran bloque" }; M.now += 9000; bouton(/^<$/).click_func(); bouton(/Micro/).click_func(); await souffle(); assert.ok(voir(/Rate : ecran bloque/)); bouton(/^Dur$/).click_func(); bouton(/^>$/).click_func(); await souffle();
  bouton(/^>$/).click_func(); bouton(/Eau/).click_func(); await souffle(); M.now += 10; bouton(/Raisins \+5/).click_func(); assert.ok(voir(/5 raisins/)); bouton(/^Annuler$/).click_func(); assert.ok(!voir(/raisins$/)); M.now += 10; bouton(/Raisins \+5/).click_func(); await avancer(2); { const r = M.notes.filter(x => x.k === "raisins"); assert.ok(r.length >= 1 && r.every(x => x.q === 2.5 && x.n === 5)); }
  const ex = M.notes.filter(x => String(x.id).startsWith("ext-")); assert.ok(ex.length >= 5 && ex.every(x => x.test === true), JSON.stringify(ex)); const e = ex.filter(x => x.type === "essai"); assert.deepStrictEqual(e.map(x => [x.q, x.ok]), [["annonce", 1], ["micro", 0]]); ok("chaque bouton part marqué « test » ; la montre dit la vraie cause du raté");
  await avancer(40); await avancer(5, false); assert.strictEqual(sorties().length, 0); assert.ok(!M.memo.sorties || M.memo.sorties === "[]"); ok("test en pause : aucune sortie envoyée ni gardée");
  /* test arrêté, la séance de la montre continue : toujours rien */
  M.etat = { seance: false }; await avancer(30); assert.ok(voir(/Test fini/)); await avancer(5, false); P.onDestroy(); assert.strictEqual(sorties().length, 0); ok("test fini mais séance de la montre encore ouverte : rien d'enregistré");
  /* vraie séance ensuite */
  P.build(); M.now += 60000; M.sec = 0; M.dist = 0; await avancer(40); await avancer(5, false); assert.strictEqual(sorties().length, 1); assert.ok(sorties()[0].d.length > 20); assert.ok(!voir(/TEST|Test fini/)); ok("vraie sortie juste après le test : enregistrée et envoyée");
  console.log(n + " tests OK");
})().catch(e => { console.error(e); process.exit(1); });
