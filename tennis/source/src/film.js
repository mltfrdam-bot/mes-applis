// Filme l'écran de jeu avec la caméra en incrustation. La vidéo reste sur l'appareil.
const L = 854, H = 480, IPS = 15;
export class Film {
  constructor(jeu, video, points) { Object.assign(this, { jeu, video, points }); this.c = document.createElement('canvas'); this.c.width = L; this.c.height = H; this.g = this.c.getContext('2d'); }
  demarre(t) {
    this.jette(); this.der = 0; this.t0 = t; const m = [];
    const type = ['video/mp4;codecs=avc1.42E01F', 'video/webm;codecs=vp8', 'video/webm'].find(x => window.MediaRecorder?.isTypeSupported(x)); if (!type || !this.c.captureStream) return false;
    try { this.r = new MediaRecorder(this.c.captureStream(IPS), { mimeType: type, videoBitsPerSecond: 1.6e6 }); } catch { return false; }
    this.ext = type.includes('mp4') ? 'mp4' : 'webm'; this.r.ondataavailable = e => e.data.size && m.push(e.data);
    this.fin = new Promise(ok => { this.r.onstop = () => { this.blob = m.length ? new Blob(m, { type: type.split(';')[0] }) : null; ok(this.blob); }; });
    this.r.start(1000); return true;
  }
  // à appeler juste après le rendu 3D, dans la même image
  image(t, haut, bas) {
    if (this.r?.state !== 'recording' || t - this.der < 1 / IPS - 0.008) return; this.der = t;
    const g = this.g, j = this.jeu, k = Math.max(L / j.width, H / j.height), w = j.width * k, h = j.height * k;
    g.drawImage(j, (L - w) / 2, (H - h) / 2, w, h);
    const v = this.video; if (v.videoWidth) { const vw = 270, vh = vw * v.videoHeight / v.videoWidth; g.save(); g.translate(L - 8, 8); g.scale(-1, 1); g.drawImage(v, 0, 0, vw, vh); if (this.points.width) g.drawImage(this.points, 0, 0, vw, vh); g.restore(); }
    g.font = '600 20px system-ui'; for (const [s, y] of [[haut, 30], [bas, H - 18]]) if (s) { const q = g.measureText(s).width; g.fillStyle = '#14213dcc'; g.fillRect(8, y - 22, q + 16, 30); g.fillStyle = '#fff'; g.fillText(s, 16, y); }
  }
  async arrete() { if (this.r?.state === 'recording') this.r.stop(); return this.fin ? await this.fin : null; }
  jette() { if (this.r?.state === 'recording') { this.r.onstop = null; this.r.stop(); } this.r = this.blob = this.fin = null; }
}
