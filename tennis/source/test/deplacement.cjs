// Droite puis gauche : pas simulés, relais de montre simulé, départ bras en place.
const { chromium } = require('playwright'), path = require('path'); const S = process.argv[2];
const http = require('http'); let flux = null, pret = false; const relais = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/event-stream', 'access-control-allow-origin': '*' }); r.write(':ok\n\n'); flux = r; }).listen(8765);
const dit = m => flux?.write(`data: ${JSON.stringify(m)}\n\n`);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', e => console.log('ERREUR', e.message));
  await p.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; }); await p.goto('file://' + path.resolve('dist/Tennis-TV.html') + '?montre=1'); await p.exposeFunction('poignet', dit); await p.click('#bmontre'); await p.click('[data-o="lieu:dg"]'); await p.click('#go');
  await p.waitForFunction(() => __tennis.cam.flux, null, { timeout: 40000 }); console.log('vraie ouverture caméra (flux factice) OK');
  await p.evaluate(() => {
    const cam = __tennis.cam; cam.boucle(-1); const q0 = cam.quand; cam.ferme(); cam.quand = null; const RET = 0.15;
    let cx = .5; const corps = (x, y, levee) => { const a = Array.from({ length: 33 }, () => ({ x: .5, y: .5, visibility: 1 })); a[0].y = .2; a[11] = { x: .55, y: .3 }; a[12] = { x: .45, y: .3 }; a[23] = { x: .54, y: .55 }; a[24] = { x: .46, y: .55 }; a[15] = { x: .5, y: .45 }; a[16] = { x: .5 - x * .25 / 1.333, y: .3 - y * .25 }; if (levee) a[16].y = .05; for (const q of a) q.x += cx - .5; return a; };
    const cle = { cd: [[-.7, .1, -.5], [-.25, 1.3, -.6], [0, 0, 0], [.13, -.8, .3], [.4, -.9, .3], [.9, .1, -.5]], rv: [[-.7, .1, -.5], [-.25, -.9, -.6], [0, .1, 0], [.13, 1.2, .3], [.4, 1.2, .3], [.9, .1, -.5]] };
    setTimeout(function f() { const q = __tennis.partie; if (q) q.balles = 8; else setTimeout(f, 50); }, 50);
    let bal, tc, c; const d0 = performance.now(); setInterval(() => {
      const t = performance.now() / 1000, q = __tennis.partie; let x = .1, y = -.5, l = false;
      if (!document.getElementById('place').hidden) { const u = performance.now() - d0; l = u > 1500; }
      if (q?.phase === 'versJoueur' && bal !== q.balle) { bal = q.balle; tc = q.tc + RET; c = q.cote; setTimeout(() => poignet({ type: 'frappe', age: 40, rot: 950, acc: 6.2 }), (tc - t) * 1000 + 40); }
      if (q?.phase === 'versJoueur') { const but = .5 - q.zones[0] / 2 * .25 / .5 / 1.333; cx += (but - cx) * .12; }
      if (tc && !l) { const u = t - tc, k = cle[c], i = k.findIndex(z => z[0] > u); if (i > 0) { const A = k[i - 1], B = k[i], f = (u - A[0]) / (B[0] - A[0]); x = A[1] + (B[1] - A[1]) * f; y = A[2] + (B[2] - A[2]) * f; } }
      q0(corps(x, y, l), 1.333, t);
    }, 33);
  });
  await p.waitForSelector('#hud:not([hidden])', { timeout: 15000 });
  await p.waitForFunction(() => { const q = __tennis.partie; return q?.phase === 'versJoueur' && q.st.lances === 4 && performance.now() / 1000 > q.tc - .25; }, null, { polling: 10, timeout: 60000 }); await p.screenshot({ path: `${S}/d1.png` });
  await p.waitForSelector('#bilan:not([hidden])', { timeout: 100000 }); console.log(await p.textContent('#titre'), JSON.stringify(await p.evaluate(() => __tennis.opt.retard)));
  await p.waitForSelector('#revoir:not([hidden])'); console.log(await p.evaluate(() => JSON.stringify(__tennis.seance.robot))); await p.setViewportSize({ width: 960, height: 1500 }); await p.click('#balles [data-t] >> nth=5'); await p.waitForTimeout(3000); await p.screenshot({ path: `${S}/d2.png` }); await b.close(); relais.closeAllConnections(); relais.close();
})().catch(e => { console.error(e); process.exit(1); });
