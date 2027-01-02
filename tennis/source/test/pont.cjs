// Chaîne complète : faux Journal -> pont.cjs -> Montre-Tennis.bat (PowerShell) -> page du jeu. PWSH = chemin de pwsh.
const http = require('http'), { spawn } = require('child_process'), fs = require('fs'), assert = require('assert'), os = require('os');
const J = 48130, P = 48131, I = 48132, SITE = 'https://mltfrdam-bot.github.io', att = ms => new Promise(f => setTimeout(f, ms));
// copies qui acceptent aussi l'adresse de la machine de test, pour essayer la vraie recherche sur le réseau
const D = fs.mkdtempSync(os.tmpdir() + '/pont-'), ip = Object.values(os.networkInterfaces()).flat().find(a => a.family === 'IPv4' && !a.internal)?.address.split('.')[0];
for (const f of ['pont.cjs', 'Montre-Tennis.bat']) fs.writeFileSync(`${D}/${f}`, fs.readFileSync('pont/' + f, 'utf8').replace('(10\\.|', `(${ip}\\.|10\\.|`).replace('(127\\.|', `(127\\.|${ip}\\.|`));
const env = { ...process.env, PORT_JOURNAL: J, PORT_PONT: P, PORT_ICI: I, MONTRE_TENNIS: D + '/Montre-Tennis.bat', DOTNET_SYSTEM_GLOBALIZATION_INVARIANT: '1' };
(async () => {
  let n = 0, l = [], att5 = []; const reveille = () => { att5.splice(0).forEach(f => f()); };
  const faux = http.createServer((q, r) => { const d = +(q.url.match(/d=(\d+)/)?.[1] ?? -1), rep = () => r.end(JSON.stringify({ ok: true, n, l: d < 0 ? [] : l.filter(x => x.n > d) })); if (d === n) { const t = setTimeout(rep, 3000); att5.push(() => { clearTimeout(t); rep(); }); } else rep(); }); faux.listen(J, '127.0.0.1');
  const ps = spawn(process.env.PWSH, ['-NoProfile', '-Command', '& ([ScriptBlock]::Create([IO.File]::ReadAllText($env:MONTRE_TENNIS)))'], { env }); let txt = ''; ps.stdout.on('data', x => txt += x); ps.stderr.on('data', x => txt += x);
  let pont; const u = `http://127.0.0.1:${I}/jeu`, g = (s = '') => fetch(u + s, { headers: { Origin: SITE } });
  try {
    for (let i = 0; i < 60 && !/pas trouve/.test(txt); i++) await att(250);
    const a = await g(); assert.equal((await a.json()).pourquoi, 'telephone'); assert.equal(a.headers.get('access-control-allow-origin'), SITE);
    pont = spawn('node', [D + '/pont.cjs'], { env }); pont.stderr.on('data', x => txt += x); pont.stdout.on('data', x => txt += '[pont] ' + x);
    for (let i = 0; i < 80 && !/Telephone trouve/.test(txt); i++) await att(250);
    const mort = require('net').connect(I, '127.0.0.1'); await att(100); // connexion ouverte à vide, comme Chrome
    const b = await g(); assert.deepEqual(await b.json(), { ok: true, n: 0, l: [] }); assert.equal(b.headers.get('access-control-allow-origin'), SITE);
    const { Montre } = await import('../src/montre.js'), ev = [], m = new Montre((e, d) => ev.push([e, d, performance.now() / 1000]), u); m.connecte(); await att(500);
    for (let i = 0; i < 5; i++) { const t = Date.now(); l.push({ n: ++n, recu: t + 90000, m: { env: t + 3000, ev: [{ k: 'coup', c: i % 2 ? 'R' : 'D', t: t + 2600, pic: 900 }] } }); reveille(); await att(400); }
    console.log('coups reçus', ev.length, 'retard (s)', ev.map(x => (x[2] - x[1].t).toFixed(2)).join(' ')); assert.equal(ev.length, 5); assert(ev.every(x => Math.abs(x[2] - x[1].t - 0.4) < 0.15));
    faux.closeAllConnections(); faux.close(); await att(2600); console.log('Journal fermé :', m.etat); assert(/ouvre Journal/.test(m.etat)); m.ferme(); mort.destroy();
    assert.equal((await fetch(`http://127.0.0.1:${P}/montre`)).status, 404); console.log('pont OK');
  } finally { console.log(txt.trim()); ps.kill(); pont?.kill(); faux.closeAllConnections?.(); fs.rmSync(D, { recursive: true }); }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
