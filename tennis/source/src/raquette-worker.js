// Détection de la raquette dans un fil séparé, pour ne pas ralentir l'analyse du corps.
import { ObjectDetector } from '@mediapipe/tasks-vision';
let d;
const adr = x => x instanceof Blob ? URL.createObjectURL(x) : x;
// pièce sombre : on éclaircit la zone avant de chercher
let k, g;
function eclaircit(im) {
  if (typeof OffscreenCanvas === 'undefined') return im;
  const W = im.width, H = im.height; k ||= new OffscreenCanvas(W, H); g ||= k.getContext('2d', { willReadFrequently: true });
  if (!g) return im;
  g.filter = 'none'; g.clearRect(0, 0, W, H); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, W, H), v = d.data, h = [];
  for (let i = 0; i < v.length; i += 404) if (v[i + 3]) h.push(Math.max(v[i], v[i + 1], v[i + 2]));
  h.sort((a, b) => a - b); const f = Math.min(4, 235 / Math.max(1, h[h.length * 0.97 | 0] || 235)); if (f < 1.15) return im;
  for (let i = 0; i < v.length; i += 4) { v[i] *= f; v[i + 1] *= f; v[i + 2] *= f; }
  return d;
}
onmessage = async ({ data: m }) => {
  if (m.charge) {
    try {
      d = await ObjectDetector.createFromOptions({ wasmLoaderPath: adr(m.charge.wasm.wasmLoaderPath), wasmBinaryPath: adr(m.charge.wasm.wasmBinaryPath) }, { baseOptions: { modelAssetPath: adr(m.charge.modele), delegate: 'CPU' }, runningMode: 'IMAGE', scoreThreshold: 0.2, maxResults: 4, categoryAllowlist: ['tennis racket'] });
      postMessage({ pret: true });
    } catch (e) { postMessage({ erreur: String(e) }); }
    return;
  }
  let boites = [];
  try { boites = d.detect(eclaircit(m.image)).detections.map(x => ({ ...x.boundingBox, score: x.categories[0].score })); } catch (e) { postMessage({ erreur: String(e) }); }
  postMessage({ id: m.id, boites }); m.image.close();
};
