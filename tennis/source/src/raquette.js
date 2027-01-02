// Cherche la raquette autour de la main. Entre deux détections, ou si elle est floue, le jeu la déduit de l'avant-bras.
import { ressource } from './camera.js';
export const COTE = 300;
// zone carrée autour de la main ; buste en pixels
export const zone = (x, y, buste, large) => { const c = buste * (large ? 3.2 : 2.2); return { x: x - c / 2, y: y - c / 2, c }; };
// garde la boîte la plus sûre qui touche la main ; renvoie le bout de la raquette en pixels de l'image
export function choisit(boites, z, mx, my, buste) {
  const k = z.c / COTE; let m = null;
  for (const b of boites) {
    const x = z.x + b.originX * k, y = z.y + b.originY * k, w = b.width * k, h = b.height * k;
    const loin = Math.hypot(Math.max(x - mx, mx - x - w, 0), Math.max(y - my, my - y - h, 0));
    if (loin > buste * 0.5 || Math.max(w, h) > buste * 2.6) continue;
    if (!m || b.score > m.score) m = { score: b.score, x, y, w, h, bx: mx + 2 * (x + w / 2 - mx), by: my + 2 * (y + h / 2 - my) };
  }
  return m;
}
export class Raquette {
  constructor() { this.pret = false; this.occupe = false; this.dernier = 0; this.vue = null; this.essais = 0; this.vues = 0; }
  async charge() {
    if (this.w) return;
    // version en un fichier : on transmet le contenu, le fil séparé ne peut pas lire nos adresses blob
    const abs = async u => u.startsWith('blob:') ? (await fetch(u)).blob() : new URL(u, document.baseURI).href;
    const src = await ressource('ia-raquette', './raquette.js?v=6', 'text/javascript');
    const wasm = { wasmLoaderPath: await abs(await ressource('ia-js', './ia/vision.js', 'text/javascript')), wasmBinaryPath: await abs(await ressource('ia-wasm', './ia/vision.wasm', 'application/wasm')) };
    const modele = await abs(await ressource('ia-objets', './ia/objets.tflite', 'application/octet-stream'));
    this.w = new Worker(src);
    this.w.onerror = e => { this.erreur = e.message || 'erreur'; this.pret = false; };
    this.w.onmessage = ({ data: m }) => {
      if (m.pret) { this.pret = true; return; }
      if (m.erreur) { this.erreur = m.erreur; this.occupe = false; if (!m.boites) this.pret = false; console.warn('raquette', m.erreur); return; }
      this.occupe = false; const q = this.demande; if (!q) return;
      const r = choisit(m.boites, q.z, q.mx, q.my, q.buste); this.essais++; this.duree = performance.now() - q.t0;
      if (!r) this.large = !this.large; // pas trouvée : on essaie l'autre cadrage
      if (r) { this.vues++; this.vue = { ...r, mx: q.mx, my: q.my, buste: q.buste, t: q.t }; }
      this.quand?.(r, q);
    };
    this.w.postMessage({ charge: { wasm, modele } });
  }
  // main en points normalisés
  async cherche(video, main, busteN, t, vite, ecart = 250) {
    const n = performance.now(); if (!this.pret || this.occupe || n - this.dernier < Math.max(ecart, (this.duree || 0) * 1.6)) return;
    this.occupe = true; this.dernier = n;
    const W = video.videoWidth, H = video.videoHeight, mx = main.x * W, my = main.y * H, buste = busteN * H, z = zone(mx, my, buste, this.large);
    try {
      const image = await createImageBitmap(video, Math.round(z.x), Math.round(z.y), Math.round(z.c), Math.round(z.c), { resizeWidth: COTE, resizeHeight: COTE });
      this.demande = { z, mx, my, buste, t, t0: n, vite }; this.w.postMessage({ image }, [image]);
    } catch { this.occupe = false; }
  }
}
