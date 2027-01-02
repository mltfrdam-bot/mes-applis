// Pont montre -> ordinateur, à lancer dans Termux sur le téléphone :  node pont.cjs
// Il laisse seulement lire les coups de tennis (GET /jeu) depuis le Wi-Fi de la maison. Rien d'autre du Journal n'est accessible.
const http = require('http'), os = require('os');
const PORT = +process.env.PORT_PONT || 47131, JOURNAL = +process.env.PORT_JOURNAL || 47130, SITE = 'https://mltfrdam-bot.github.io';
const prive = a => /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test((a || '').replace('::ffff:', ''));
let etat = ''; const dis = s => { if (s !== etat) { etat = s; console.log(new Date().toLocaleTimeString('fr-FR'), s); } };
http.createServer((q, r) => {
  const cors = q.headers.origin === SITE ? { 'Access-Control-Allow-Origin': SITE, 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Allow-Private-Network': 'true', Vary: 'Origin' } : {};
  const rend = (c, o) => { if (r.headersSent) return; r.writeHead(c, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Connection: 'close', ...cors }); r.end(typeof o === 'string' ? o : JSON.stringify(o)); };
  if (!prive(q.socket.remoteAddress)) return q.socket.destroy();
  if (q.method === 'GET' && q.url === '/pont') return rend(200, { pont: 'tennis-tv' });
  if (!/^\/jeu(\?d=\d{1,15})?$/.test(q.url) || !['GET', 'OPTIONS'].includes(q.method)) return rend(404, { ok: false });
  if (q.method === 'OPTIONS') return rend(200, {});
  const absent = () => { dis('Journal ESSAI ne répond pas : ouvre-le sur ce téléphone.'); rend(200, { ok: false, pourquoi: 'journal' }); };
  const d = http.get({ host: '127.0.0.1', port: JOURNAL, path: q.url, timeout: 9000 }, x => { let s = ''; x.setEncoding('utf8'); x.on('data', y => s += y); x.on('error', absent); x.on('end', () => { dis('Ordinateur relié, Journal trouvé.'); rend(200, s); }); });
  d.on('timeout', () => d.destroy()); d.on('error', absent); r.on('close', () => d.destroy());
}).on('error', e => { console.log(e.code === 'EADDRINUSE' ? 'Le pont tourne déjà dans une autre fenêtre.' : String(e)); process.exit(1); })
  .listen(PORT, '0.0.0.0', () => { let l = []; try { l = Object.values(os.networkInterfaces()).flat().filter(a => a.family === 'IPv4' && !a.internal && prive(a.address)).map(a => a.address); } catch {} console.log('Pont prêt. Laisse cette fenêtre ouverte.' + (l.length ? ` Adresse du téléphone : ${l.join(' ou ')}` : '')); });
