import { PoseLandmarker } from '@mediapipe/tasks-vision';
let pose;
const el = id => document.getElementById(id);
// Version en un seul fichier : l'IA est compressée dans la page. Version en ligne : fichiers à côté.
const dejaLu = {};
export const ressource = (id, url, type) => dejaLu[id] ??= lisRessource(id, url, type);
async function lisRessource(id, url, type) {
  const e = el(id); if (!e) return url;
  const bin = Uint8Array.from(atob(e.textContent.trim()), c => c.charCodeAt(0));
  const b = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return URL.createObjectURL(new Blob([b], { type }));
}
export async function chargeIA() {
  if (pose) return pose;
  const w = { wasmLoaderPath: await ressource('ia-js', './ia/vision.js', 'text/javascript'), wasmBinaryPath: await ressource('ia-wasm', './ia/vision.wasm', 'application/wasm') };
  const modelAssetPath = await ressource('ia-modele', './ia/pose_lite.task', 'application/octet-stream');
  const o = d => ({ baseOptions: { modelAssetPath, delegate: d }, runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
  try { pose = await PoseLandmarker.createFromOptions(w, o('GPU')); } catch (e) { console.warn('GPU indisponible', e); pose = await PoseLandmarker.createFromOptions(w, o('CPU')); }
  return pose;
}
export class Camera {
  constructor(video) { this.v = video; this.fps = 0; this.dernier = 0; }
  async ouvre(choix) {
    this.ferme();
    const q = { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 60 } };
    if (choix === 'avant') q.facingMode = 'user'; else if (choix === 'arriere') q.facingMode = { ideal: 'environment' }; else q.deviceId = { exact: choix };
    const f = this.flux = await navigator.mediaDevices.getUserMedia({ video: q, audio: false });
    this.v.srcObject = f; await this.v.play(); this.n = (this.n || 0) + 1; this.boucle(this.n);
  }
  ferme() { this.flux?.getTracks().forEach(t => t.stop()); this.flux = null; this.n = (this.n || 0) + 1; }
  boucle(n) {
    const suite = (now, meta) => {
      if (n !== this.n) return;
      const pf = meta?.presentedFrames;
      if (pf) { const n0 = performance.now(); if (!this.pf) this.pf = [pf, n0]; else if (n0 - this.pf[1] > 2000) { this.brut = Math.round((pf - this.pf[0]) / (n0 - this.pf[1]) * 1000); this.pf = [pf, n0]; } }
      if (pose && this.v.videoWidth) {
        const ms = Math.max(this.dernier + 1, performance.now()); let t = meta?.captureTime ?? now ?? ms; if (Math.abs(ms - t) > 400) t = ms;
        if (this.dernier) { const f = 1000 / (ms - this.dernier); this.fps = this.fps ? this.fps + (f - this.fps) * 0.05 : f; } this.dernier = ms;
        try { const r = pose.detectForVideo(this.v, ms); this.points = r.landmarks[0] || null; const d = performance.now() - ms; this.duree = this.duree ? this.duree + (d - this.duree) * 0.05 : d; this.quand?.(this.points, this.v.videoWidth / this.v.videoHeight, t / 1000); } catch (e) { console.error(e); }
      }
      prochain();
    };
    const prochain = () => this.v.requestVideoFrameCallback ? this.v.requestVideoFrameCallback(suite) : requestAnimationFrame(t => suite(t));
    prochain();
  }
}
