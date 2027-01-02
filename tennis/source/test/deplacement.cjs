// Droite puis gauche : pas simulés, coups de montre simulés, départ bras en place. Un Journal simulé répond, sauf si JOURNAL=1 (vrai serveur déjà lancé).
const { chromium } = require('playwright'), path = require('path'); const S = process.argv[2];
const http = require('http'), fs = require('fs'), SITE = 'https://mltfrdam-bot.github.io/mes-applis/tennis/', L = []; let att = [];
const rend = (r, d) => { r.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': 'https://mltfrdam-bot.github.io' }); r.end(JSON.stringify({ ok: true, n: L.length, l: d < 0 ? [] : L.slice(d) })); };
const faux = process.env.JOURNAL ? null : http.createServer((q, r) => {
  if (q.method === 'POST') { let c = ''; q.on('data', x => c += x).on('end', () => { L.push({ n: L.length + 1, recu: Date.now(), m: JSON.parse(c) }); r.end('{"ok":true}'); att.forEach(f => f()); att = []; }); return; }
  const d = +(new URL(q.url, 'http://x').searchParams.get('d') ?? -1); if (d === L.length) { const f = () => { clearTimeout(m); rend(r, d); }, m = setTimeout(() => { att = att.filter(x => x !== f); rend(r, d); }, 5000); att.push(f); } else rend(r, d);
}).listen(47130, '127.0.0.1');
const DECAL = 3000; // la montre avance de 3 s
const dit = ev => { const c = JSON.stringify({ env: Date.now() + DECAL, ev: [ev] }), q = http.request({ host: '127.0.0.1', port: 47130, path: '/jeu', method: 'POST', headers: { 'content-length': c.length } }); q.on('error', e => console.log('ERREUR', e.message)); q.end(c); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const cx = await b.newContext({ viewport: { width: 960, height: 540 } }); await cx.grantPermissions(['camera']).catch(() => {}); for (const n of ['local-network-access', 'loopback-network']) await cx.grantPermissions(['camera', n]).catch(() => {});
  const p = await cx.newPage(); await p.route(SITE + '**', r => { const f = path.join('dist/en-ligne', new URL(r.request().url()).pathname.slice('/mes-applis/tennis/'.length) || 'index.html'); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.abort(); }); p.on('pageerror', e => console.log('ERREUR', e.message));
  await p.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; }); await p.goto(SITE); await p.exposeFunction('poignet', dit); await p.screenshot({ path: `${S}/d0.png`, fullPage: true }); await p.click('#bmontre'); await p.waitForFunction(() => /Journal trouvé/.test(document.getElementById('emontre').textContent), null, { timeout: 15000 }).catch(async () => console.log('ERREUR', await p.textContent('#emontre'))); await p.waitForTimeout(300); dit({ k: 'pret', t: Date.now() + DECAL }); await p.waitForFunction(() => /reliée/.test(document.getElementById('emontre').textContent), null, { timeout: 5000 }); console.log('montre reliée'); await p.click('[data-o="lieu:dg"]'); await p.click('[data-o="ecartBalle:loin"]'); console.log(await p.textContent('#besoin')); await p.click('#go');
  await p.waitForFunction(() => __tennis.cam.flux, null, { timeout: 40000 }); console.log('vraie ouverture caméra (flux factice) OK');
  await p.evaluate(() => {
    const cam = __tennis.cam; cam.boucle(-1); const q0 = cam.quand; cam.ferme(); cam.quand = null; const RET = 0.15;
    let cx = .5; const corps = (x, y, levee) => { const a = Array.from({ length: 33 }, () => ({ x: .5, y: .5, visibility: 1 })); a[0].y = .2; a[11] = { x: .55, y: .3 }; a[12] = { x: .45, y: .3 }; a[23] = { x: .54, y: .55 }; a[24] = { x: .46, y: .55 }; a[15] = { x: .5, y: .45 }; a[16] = { x: .5 - x * .25 / 1.333, y: .3 - y * .25 }; if (levee) a[16].y = .05; for (const q of a) q.x += cx - .5; return a; };
    const cle = { cd: [[-.7, .1, -.5], [-.25, 1.3, -.6], [0, 0, 0], [.13, -.8, .3], [.4, -.9, .3], [.9, .1, -.5]], rv: [[-.7, .1, -.5], [-.25, -.9, -.6], [0, .1, 0], [.13, 1.2, .3], [.4, 1.2, .3], [.9, .1, -.5]] };
    setTimeout(function f() { const q = __tennis.partie; if (q) q.balles = 8; else setTimeout(f, 50); }, 50);
    let bal, tc, c; const d0 = performance.now(); setInterval(() => {
      const t = performance.now() / 1000, q = __tennis.partie; let x = .1, y = -.5, l = false;
      if (!document.getElementById('place').hidden) { const u = performance.now() - d0; l = u > 1500; }
      if (q?.phase === 'versJoueur' && bal !== q.balle) { bal = q.balle; tc = q.tc + RET; c = q.cote; const quand = Date.now() + (tc - t) * 1000, code = q.st.lances === 3 ? 'A' : c === 'cd' ? 'D' : 'R'; if (q.st.lances !== 5) setTimeout(() => poignet({ k: 'coup', t: quand + 3000, c: code, pic: 950 }), (tc - t) * 1000 + 560); }
      if (q?.phase === 'versJoueur') { const but = .5 - q.zones[0] / 2 * .25 / .5 / 1.333; cx += (but - cx) * .12; }
      if (tc && !l) { const u = t - tc, k = cle[c], i = k.findIndex(z => z[0] > u); if (i > 0) { const A = k[i - 1], B = k[i], f = (u - A[0]) / (B[0] - A[0]); x = A[1] + (B[1] - A[1]) * f; y = A[2] + (B[2] - A[2]) * f; } }
      q0(corps(x, y, l), 1.333, t);
    }, 33);
  });
  await p.waitForSelector('#hud:not([hidden])', { timeout: 15000 });
  await p.waitForFunction(() => { const q = __tennis.partie; return q?.phase === 'versJoueur' && q.st.lances === 4 && performance.now() / 1000 > q.tc - .25; }, null, { polling: 10, timeout: 60000 }); await p.screenshot({ path: `${S}/d1.png` });
  await p.waitForSelector('#bilan:not([hidden])', { timeout: 100000 }); console.log(await p.textContent('#titre'), JSON.stringify(await p.evaluate(() => __tennis.opt.retard)));
  await p.waitForSelector('#revoir:not([hidden])'); console.log(await p.evaluate(() => JSON.stringify(__tennis.seance.robot))); await p.evaluate(() => { const o = navigator.clipboard.writeText.bind(navigator.clipboard); navigator.clipboard.writeText = x => { window.__copie = x; return o(x); }; }); await p.click('#copier'); await p.waitForTimeout(200); console.log(await p.textContent('#copier')); const lu = JSON.parse(await p.evaluate(() => window.__copie)); if (lu.robot.balles.length !== 8 || !lu.robot.balles[0][7]) console.log('ERREUR copie'); else console.log('copie OK', lu.robot.distance, lu.robot.suivi, lu.robot.place_m, JSON.stringify(lu.robot.balles.map(x => x[7])));
  await p.evaluate(() => { const g = __tennis.geste; g.leve = 1; }); await p.waitForTimeout(600); if (await p.isHidden('#bilan')) console.log('ERREUR relance');
  const ga = await p.evaluate(() => JSON.parse(localStorage.getItem('tennis-tv-seances')).at(-1).robot.balles.length); console.log('gardée', ga);
  await p.setViewportSize({ width: 960, height: 1500 }); await p.click('#balles [data-t] >> nth=5'); await p.waitForTimeout(3000); await p.screenshot({ path: `${S}/d2.png` }); await p.click('#versmenu'); await p.waitForTimeout(300); await p.screenshot({ path: `${S}/d3.png`, fullPage: true }); await p.click('[data-copie="0"]'); if (!JSON.parse(await p.evaluate(() => window.__copie)).robot) console.log('ERREUR copie menu'); else console.log('copie du menu OK'); await b.close(); faux?.closeAllConnections(); faux?.close();
})().catch(e => { console.error(e); process.exit(1); });
