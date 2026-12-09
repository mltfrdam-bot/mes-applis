#!/usr/bin/env node
/* 🎮 Relais de l'essai « Guidon » — à lancer sur la tablette (Termux) : node relais.js
   Il sert la page guidon.html en https (certificat d'essai intégré, d'où l'avertissement du navigateur)
   et fait passer les messages entre le téléphone (🎮 Manette) et l'écran (🖥️ Écran) par le Wi-Fi.
   Aucun module à installer : Node seul suffit. Rien ne sort sur Internet. */
const https = require("https"), crypto = require("crypto"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = Number(process.env.PORT) || 8443;
const CLE = `-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDYrO2w3CoqoJrw
DI8Y+xYzJetGywucuznPVRVWyNdWUbEng1RkmT3glaSjLjH7wkAjoyntL20Pz/8W
4wSbmCdst79IUrrpIjdbz6ZffrckODQjeZbqI+tfkkmBsSOEM2+Vtusv1fQQZgHH
sDJy3t/OzRm8NBQg3/B5pVCIbJJrV9W1k6I34GmfUGTBNLHz+aJrwWrPKsqSeG5b
STYPUNPiPunZ4P9IVR5ShXCBHfcr4XNPATgFWItnxb/LARVx1b77jLIoWMPFJelg
4yc/V+6+OBkjRErw+lmEMI8GkZXf0lzsxPi/nWcdTvNK1wEQoJSmnKKhQ0PBhZna
uHpGC12tAgMBAAECggEANAbH1wLydARW16NoW8L0eGkXNossGWDiV2ySYGF+xTj9
3OM9qR8bmrjLzKvbsBwbKwNzXoKYASc8FMqDcXnmI4Z2XV8SBscivD6esAjc4EtH
h6obKNLhojPdxxCZ2tU/6pa+n6CTxzk7Ha/q2Sa3XjBkyMpHeAJVe1wMu4k4WiIO
d4J5fsRWBw1pBWt/VT9j9xS5HreVjFl4iAtXEcL0DT5umBBJ53KLuLW2ZK/zjhYL
zEUYj1r8byXB8JKGwLv2ahwhA+VoUKJV9Y26VV0vgDnjbn5lVof1MUIHxAu/rdgu
9da4tTUq5A56BwXKVmtO5ll/VbnSOURui1+7H48c0QKBgQD68ySFMXwK7bmN219N
1+VBvPjvWNQwj+a2rdWfpAjUjD+Os1gVRqEuVWnxt3uKJO0d6l/fZMbc1Lfznp+N
24HC2P1Zqlw9l/kzXbthhs2Xd677eydzxgdReMDe7G3NVct2ch7gWn2DJIVvTw6P
lQgwf+T/kyAQapZMaIW5QvRUMQKBgQDdCTWsqS2eX4qtg6rDq0Oreu3pfSrnsQ6m
nbXH6c+FvpHOBSiUHXDglz3DMmmDBnLO61g6RH2Pxs/hJVNAysLNH3TB4553XRYG
BFTuORlr8yJy7JWJa1eSvluuhdnhrAaNwIvOH7PCKbUsxyutZi0FKbM8yjUMLCrT
pkKTJbquPQKBgQDg9iJg/HFUYrOahXO0Frw/6CXIensNZZLPZJpCWAxKbcd0JzXp
LL3FCXDF7VPkDSI7VSXI31CeGlslG6ewxXxXranAPcYeuSP+diJKVUvsYrAMZOSD
Fpzs3jEYJh5wml6gucEQIk6tx4mOtPI6qMEEqUIiEkQGM2a07GYkI+9foQKBgAw2
Zw3MJyYZ90qQ/M1k2A9Qcna1ILq+cKXKDvIlu/6SwfGVHWHZopP2J0ZysZu4rn06
SZymjh10iaXR7yCkU1EMDOJtliLYNNBOSvcClqH9RAj/g1+dW7BS7jPdV2V9oLsS
SWcxHzh6H3WC56nj/FbNsAaK0ZWDlzYseH8y1XatAoGAF6oQrzvjLz+TTDlCC+Wq
yMaagb//h6BK9ea2ozwWHzRE3Cdf6UajKJFjKKtEtXLXr6pU06pEELwChKWwdDlb
Lqbu6681snjARB/dKDp1tTc+QMAJvL48Pi1xHR1MHnwP+Ih9TxD2dHpWLuo32qL/
SzUEDKvT6PedSBX8+78YfDU=
-----END PRIVATE KEY-----`;
const CERT = `-----BEGIN CERTIFICATE-----
MIIDDzCCAfegAwIBAgIUcmbAw8WO3QBerfCR0i2PMxhJHVcwDQYJKoZIhvcNAQEL
BQAwFzEVMBMGA1UEAwwMZ3VpZG9uLWVzc2FpMB4XDTI2MTIwOTE1MjM0NloXDTM2
MTIwNjE1MjM0NlowFzEVMBMGA1UEAwwMZ3VpZG9uLWVzc2FpMIIBIjANBgkqhkiG
9w0BAQEFAAOCAQ8AMIIBCgKCAQEA2KztsNwqKqCa8AyPGPsWMyXrRssLnLs5z1UV
VsjXVlGxJ4NUZJk94JWkoy4x+8JAI6Mp7S9tD8//FuMEm5gnbLe/SFK66SI3W8+m
X363JDg0I3mW6iPrX5JJgbEjhDNvlbbrL9X0EGYBx7Ayct7fzs0ZvDQUIN/weaVQ
iGySa1fVtZOiN+Bpn1BkwTSx8/mia8FqzyrKknhuW0k2D1DT4j7p2eD/SFUeUoVw
gR33K+FzTwE4BViLZ8W/ywEVcdW++4yyKFjDxSXpYOMnP1fuvjgZI0RK8PpZhDCP
BpGV39Jc7MT4v51nHU7zStcBEKCUppyioUNDwYWZ2rh6RgtdrQIDAQABo1MwUTAd
BgNVHQ4EFgQUU37ok4YyR5RbWWvhlyjereW5tYkwHwYDVR0jBBgwFoAUU37ok4Yy
R5RbWWvhlyjereW5tYkwDwYDVR0TAQH/BAUwAwEB/zANBgkqhkiG9w0BAQsFAAOC
AQEArd6AGzZpGQu0W0cOF0jKOXtj7KWS3ubgj1oB4gTswqtdzTt8O2fmvjDZnwnQ
5Bf1tPtdSNnrQqA/K6OGkAJXu9ZkRAC2Z37I0gpJmjQmDlEplrxtL6I7m4YCj/Bb
c12S/3gOR0F8qg5LVTT4P1HWMqtikVgnOGBCfEbGX6n4Kg+jKrGUm9Z9y5r+xsK5
+zQ5PX4g+eR4nInChZBHDw18esnFKP1cqNW5KHW3fp2HiIiwHRV1wSXAHCFIedNN
dMh5VP3XL4yP6HEh13pVa9jwUBWOMIifYvYa1mXMyYifmM9KU3viOVByMknFm+s/
xEpebUiB6bHe+3lPq+ElBP7VfQ==
-----END CERTIFICATE-----`;
const clients = new Set();
function page(res) { const f = path.join(__dirname, "guidon.html"); fs.readFile(f, (e, d) => { if (e) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); res.end("guidon.html introuvable à côté de relais.js"); return; }
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }); res.end(d); }); }
const serveur = https.createServer({ key: CLE, cert: CERT }, (req, res) => { const ch = req.url.split("?")[0]; if (ch === "/" || ch.startsWith("/guidon")) page(res); else { res.writeHead(404); res.end(); } });
/* WebSocket minimal (texte seulement) */
function trame(txt) { const p = Buffer.from(txt), n = p.length; let h; if (n < 126) h = Buffer.from([0x81, n]); else if (n < 65536) { h = Buffer.alloc(4); h[0] = 0x81; h[1] = 126; h.writeUInt16BE(n, 2); } else { h = Buffer.alloc(10); h[0] = 0x81; h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); } return Buffer.concat([h, p]); }
serveur.on("upgrade", (req, sock) => { const k = req.headers["sec-websocket-key"]; if (!k) { sock.destroy(); return; }
  const acc = crypto.createHash("sha1").update(k + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64");
  sock.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + acc + "\r\n\r\n"); sock.setNoDelay(true);
  const c = { sock, buf: Buffer.alloc(0) }; clients.add(c); console.log("➕ appareil connecté (" + req.socket.remoteAddress + ") — " + clients.size + " en tout");
  sock.on("data", (d) => { c.buf = Buffer.concat([c.buf, d]);
    while (c.buf.length >= 2) { const op = c.buf[0] & 15, m = c.buf[1] & 128; let n = c.buf[1] & 127, o = 2;
      if (n === 126) { if (c.buf.length < 4) return; n = c.buf.readUInt16BE(2); o = 4; } else if (n === 127) { if (c.buf.length < 10) return; n = Number(c.buf.readBigUInt64BE(2)); o = 10; }
      const tot = o + (m ? 4 : 0) + n; if (c.buf.length < tot) return; const masque = m ? c.buf.slice(o, o + 4) : null, p = Buffer.from(c.buf.slice(o + (m ? 4 : 0), tot)); c.buf = c.buf.slice(tot);
      if (masque) for (let i = 0; i < p.length; i++) p[i] ^= masque[i & 3];
      if (op === 8) { sock.end(); return; } if (op === 9) { sock.write(Buffer.concat([Buffer.from([0x8a, p.length]), p])); continue; }
      if (op === 1) { const t = trame(p.toString()); clients.forEach(x => { if (x !== c && !x.sock.destroyed) x.sock.write(t); }); } } });
  const fin = () => { if (clients.delete(c)) console.log("➖ appareil parti — " + clients.size + " en tout"); }; sock.on("close", fin); sock.on("error", fin); });
serveur.listen(PORT, "0.0.0.0", () => { const ips = []; Object.values(os.networkInterfaces()).forEach(l => (l || []).forEach(a => { if (a.family === "IPv4" && !a.internal) ips.push(a.address); }));
  console.log("\n🎮 Relais Guidon prêt.\n");
  console.log("Sur la TABLETTE (écran), ouvre dans Chrome :  https://localhost:" + PORT);
  (ips.length ? ips : ["(adresse Wi-Fi introuvable : regarde dans les réglages Wi-Fi de la tablette)"]).forEach(ip => console.log("Sur le TÉLÉPHONE (manette), ouvre dans Chrome : https://" + ip + ":" + PORT));
  console.log("\nChrome affiche « Connexion non privée » : touche « Paramètres avancés » puis « Continuer ». C'est normal (certificat d'essai).");
  console.log("Pour arrêter : Ctrl + C.\n"); });
