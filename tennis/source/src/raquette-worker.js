// Détection de la raquette dans un fil séparé, pour ne pas ralentir l'analyse du corps.
import { ObjectDetector } from '@mediapipe/tasks-vision';
let d;
const adr = x => x instanceof Blob ? URL.createObjectURL(x) : x;
onmessage = async ({ data: m }) => {
  if (m.charge) {
    try {
      d = await ObjectDetector.createFromOptions({ wasmLoaderPath: adr(m.charge.wasm.wasmLoaderPath), wasmBinaryPath: adr(m.charge.wasm.wasmBinaryPath) }, { baseOptions: { modelAssetPath: adr(m.charge.modele), delegate: 'CPU' }, runningMode: 'IMAGE', scoreThreshold: 0.2, maxResults: 4, categoryAllowlist: ['tennis racket'] });
      postMessage({ pret: true });
    } catch (e) { postMessage({ erreur: String(e) }); }
    return;
  }
  let boites = [];
  try { boites = d.detect(m.image).detections.map(x => ({ ...x.boundingBox, score: x.categories[0].score })); } catch (e) { postMessage({ erreur: String(e) }); }
  postMessage({ id: m.id, boites }); m.image.close();
};
