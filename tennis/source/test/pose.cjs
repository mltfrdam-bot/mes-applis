// Balle posée : joueur simulé qui se place puis frappe, un geste sur deux s'arrête trop tôt.
const { chromium } = require('playwright'), path = require('path'); const S = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const p = await b.newPage({ viewport: { width: 900, height: 520 } }); p.on('pageerror', e => console.log('ERREUR', e.message));
  await p.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; }); await p.goto('file://' + path.resolve('dist/Tennis-TV.html')); await p.click('[data-o="mode:pose"]'); await p.screenshot({ path: `${S}/p0.png` });
  await p.evaluate(() => { __tennis.opt.balles = 8; }); await p.click('#go'); await p.waitForFunction(() => __tennis.cam.flux, null, { timeout: 40000 });
  await p.evaluate(() => {
    const cam = __tennis.cam; cam.boucle(-1); const q0 = cam.quand; cam.quand = null; let x = 0, D = 3, t0 = -9, c = 'cd', k = 0, prec = null, pret = 0;
    let der = performance.now() / 1000; const pas = () => { const fin = performance.now() / 1000; for (; der < fin; der += .045) un(der); }; const un = t => { const P = __tennis.partie; let ax = 0, aD = 3;
      if (P?.phase === 'posee') { if (prec !== P.balle) { prec = P.balle; pret = 0; } c = P.cote || 'cd'; ax = (P.contact.x - (c === 'cd' ? .8 : -.8)) / 2; aD = 3 - P.avVoulu / 2; if (Math.abs(ax - x) < .02 && Math.abs(aD - D) < .02) { pret ||= t; if (t - pret > 1.6 && t - t0 > 2.5) { t0 = t; k++; } } else pret = 0; }
      x += Math.max(-.08, Math.min(.08, ax - x)); D += Math.max(-.08, Math.min(.08, aD - D));
      const u = .5 / (D * .83), cx = .5 - x * u / 1.333 / .5, a = Array.from({ length: 33 }, () => ({ x: cx, y: .5, visibility: 1 })), h = .6 - u, sg = c === 'cd' ? 1 : -1, e = (t - t0) / .45, court = k % 2 === 0;
      a[0].y = h - .08; a[11] = { x: cx + .05, y: h }; a[12] = { x: cx - .05, y: h }; a[23] = { x: cx + .04, y: .6 }; a[24] = { x: cx - .04, y: .6 }; a[25].y = a[26].y = .75; a[27].y = a[28].y = .92;
      let m = .3 * sg, y = .55; if (e >= 0 && e < 2) { const f = Math.min(1, e), fin = court ? .1 : -1; const d0 = court ? 1.9 : 1.3; m = sg * (d0 + (fin - d0) * f); y = .62 - .25 * f; } const px = cx - m * u / 1.333; a[14] = { x: (px + cx) / 2, y: (y + h) / 2, visibility: 1 }; a[16] = { x: px, y, visibility: 1 }; a[15] = { x: px, y, visibility: 1 };
      q0(a, 1.333, t); }; setInterval(pas, 45);
  });
  await p.waitForFunction(() => __tennis.partie?.phase === 'posee', null, { timeout: 40000 }); await p.waitForTimeout(900); await p.screenshot({ path: `${S}/p1.png` }); console.log(await p.textContent('#regle span'));
  await p.waitForSelector('#bilan:not([hidden])', { timeout: 80000 }); await p.screenshot({ path: `${S}/p2.png` }); const fi = await p.evaluate(() => __tennis.partie.journal.map(j => j.fini)); if (!fi.includes(true) || !fi.includes(false)) console.log('ERREUR fin de geste', fi); console.log(await p.textContent('#titre'), await p.evaluate(() => JSON.stringify(__tennis.seance.pose))); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
