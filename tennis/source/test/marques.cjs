// Pose des marques avec un joueur simulé, puis correction avec un mètre et départ d'une partie.
const { chromium } = require('playwright'), path = require('path'); const S = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const p = await b.newPage({ viewport: { width: 720, height: 430 } }); p.on('pageerror', e => console.log('ERREUR', e.message));
  await p.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; }); await p.goto('file://' + path.resolve('dist/Tennis-TV.html')); await p.click('#marques'); await p.waitForFunction(() => __tennis.cam.flux, null, { timeout: 40000 });
  await p.evaluate(() => {
    const cam = __tennis.cam; cam.boucle(-1); const q0 = cam.quand; cam.quand = null; let x = 0.2, u = 0.4; // la caméra simulée voit 25 % de trop peu
    setInterval(() => { const m = __tennis.mq; if (m?.etape === 'recul') u = Math.max(0.2, u - 0.02); const c = !m || m.etape === 'recul' || m.etape === 'centre' ? 0 : m.etape === 'cible' ? m.ref + m.cible[1] : x; x += Math.max(-.2, Math.min(.2, c - x));
      const cx = .5 - x * u / 1.333 / .5 / __tennis.geste.metre, a = Array.from({ length: 33 }, () => ({ x: cx, y: .5, visibility: 1 })), h = .6 - u; a[0].y = h - .08; a[11] = { x: cx + .05, y: h }; a[12] = { x: cx - .05, y: h }; a[23] = { x: cx + .04, y: .6 }; a[24] = { x: cx - .04, y: .6 }; a[25].y = a[26].y = .75; a[27].y = a[28].y = .92; a[14].y = .5; a[16] = { x: cx - .05, y: .52 }; q0(a, 1.333, performance.now() / 1000); }, 50);
  });
  await p.waitForFunction(() => __tennis.mq?.etape === 'cible', null, { timeout: 40000 }); await p.waitForTimeout(400); await p.screenshot({ path: `${S}/m1.png` }); console.log(await p.textContent('#consigne'));
  await p.waitForSelector('#bilan:not([hidden])', { timeout: 80000 }); if (await p.evaluate(() => !!__tennis.partie)) console.log('ERREUR partie lancée');
  await p.fill('#reel', '100'); await p.click('#corrige'); console.log(await p.textContent('#mdit'), await p.evaluate(() => __tennis.opt.metre), await p.evaluate(() => JSON.stringify(__tennis.seance))); await p.screenshot({ path: `${S}/m2.png` });
  await p.click('#rejoue'); await p.waitForFunction(() => __tennis.geste?.metre > 1.1 && !document.getElementById('place').hidden, null, { timeout: 10000 }); console.log('rejouer : repasse par le placement OK'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
