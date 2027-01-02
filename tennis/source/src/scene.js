import * as T from 'three';
import { LIGNE, DEMI, ZJ, ZA, ZR, HANCHE } from './partie.js';
const Mat = c => new T.MeshLambertMaterial({ color: c });
export class Scene {
  constructor(canvas) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    const mob = /Android|iPhone|iPad/i.test(navigator.userAgent); // téléphone : la puissance va d'abord à la caméra
    r.setPixelRatio(mob ? 1 : Math.min(devicePixelRatio, 1.5)); r.shadowMap.enabled = !mob;
    const s = this.s = new T.Scene(); s.background = new T.Color(0x9fd0f2); s.fog = new T.Fog(0x9fd0f2, 45, 110);
    this.c = new T.PerspectiveCamera(50, 1, 0.1, 150);
    s.add(new T.HemisphereLight(0xffffff, 0x6f8f78, 2.1));
    const so = new T.DirectionalLight(0xfff2dd, 2.2); so.position.set(-9, 20, 8); so.castShadow = true;
    Object.assign(so.shadow.camera, { left: -11, right: 11, top: 17, bottom: -17, far: 50 }); so.shadow.mapSize.set(2048, 2048); s.add(so);
    const sol = (w, l, c, y) => { const m = new T.Mesh(new T.PlaneGeometry(w, l), Mat(c)); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; s.add(m); return m; };
    sol(140, 140, 0x4f8a5b, -0.02); sol(20, 38, 0x2f7d5b, -0.01); sol(10.97, LIGNE * 2, 0x2a68b0, 0);
    const li = (x, z, w, l) => { const m = new T.Mesh(new T.PlaneGeometry(w, l), new T.MeshBasicMaterial({ color: 0xffffff })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); s.add(m); };
    for (const k of [-1, 1]) { li(k * DEMI, 0, 0.07, LIGNE * 2); li(k * 5.485, 0, 0.07, LIGNE * 2); li(0, k * LIGNE, 10.97, 0.1); li(0, k * 6.4, DEMI * 2, 0.07); li(0, k * (LIGNE - 0.1), 0.07, 0.2); }
    li(0, 0, 0.07, 12.8);
    // filet
    const cv = document.createElement('canvas'); cv.width = cv.height = 32; const g = cv.getContext('2d'); g.strokeStyle = '#111a'; g.lineWidth = 3; g.strokeRect(0, 0, 32, 32);
    const tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(160, 12);
    const fi = new T.Mesh(new T.PlaneGeometry(12.8, 0.9), new T.MeshBasicMaterial({ map: tx, transparent: true, side: T.DoubleSide })); fi.position.y = 0.45; s.add(fi);
    const ba = new T.Mesh(new T.BoxGeometry(12.8, 0.07, 0.03), new T.MeshBasicMaterial({ color: 0xffffff })); ba.position.y = 0.91; s.add(ba);
    for (const k of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.07), Mat(0x333333)); p.position.set(k * 6.4, 0.53, 0); s.add(p); }
    // fond, tribunes et public
    const mur = (w, x, z, ry) => { const m = new T.Mesh(new T.BoxGeometry(w, 1.5, 0.2), Mat(0x1d4f3b)); m.position.set(x, 0.75, z); m.rotation.y = ry; s.add(m); };
    mur(21, 0, -19, 0); mur(42, -10.5, 1, Math.PI / 2); mur(42, 10.5, 1, Math.PI / 2);
    const n = 1100, pu = new T.InstancedMesh(new T.SphereGeometry(0.24, 6, 5), Mat(0xffffff), n), d = new T.Object3D(), co = new T.Color();
    const gr = (w, x, z, ry, i) => { const m = new T.Mesh(new T.BoxGeometry(w, 0.7, 1), Mat(0x3d4c61)); m.position.set(x, 1 + i * 0.7, z); m.rotation.y = ry; s.add(m); };
    for (let i = 0; i < 6; i++) { gr(24, 0, -20.5 - i, 0, i); gr(40, -11.8 - i, 0, Math.PI / 2, i); gr(40, 11.8 + i, 0, Math.PI / 2, i); }
    for (let i = 0; i < n; i++) { const r = Math.floor(Math.random() * 6), c = i % 3, y = 1.65 + r * 0.7; if (c === 0) d.position.set((Math.random() - 0.5) * 23, y, -20.5 - r); else d.position.set((c === 1 ? -1 : 1) * (11.8 + r), y, (Math.random() - 0.5) * 38); d.updateMatrix(); pu.setMatrixAt(i, d.matrix); pu.setColorAt(i, co.setHSL(0.58 + Math.random() * 0.1, 0.25, 0.16 + Math.random() * 0.2)); }
    s.add(pu);
    // balle
    this.balle = new T.Mesh(new T.SphereGeometry(0.075, 16, 12), new T.MeshLambertMaterial({ color: 0xe2ff3b, emissive: 0x778800 })); this.balle.castShadow = true; s.add(this.balle);
    this.ombre = new T.Mesh(new T.CircleGeometry(0.1, 20), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.45 })); this.ombre.rotation.x = -Math.PI / 2; s.add(this.ombre);
    this.fil = new T.Mesh(new T.BoxGeometry(0.018, 1, 0.018), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })); this.fil.visible = false; s.add(this.fil); // relie la balle au sol
    this.trace = []; for (let i = 0; i < 10; i++) { const m = new T.Mesh(this.balle.geometry, new T.MeshBasicMaterial({ color: 0xf3ff9a, transparent: true, opacity: 0.3 * (1 - i / 10) })); m.scale.setScalar(1 - i * 0.07); s.add(m); this.trace.push(m); }
    const an = (a, b, c) => { const m = new T.Mesh(new T.RingGeometry(a, b, 40), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, side: T.DoubleSide, depthTest: false })); s.add(m); return m; };
    this.cible = an(0.13, 0.16, 0xffffff); this.cercle = an(0.96, 1, 0xffd21f);
    this.sol = new T.Mesh(new T.RingGeometry(0.2, 0.32, 36), new T.MeshBasicMaterial({ color: 0xff8a1f, transparent: true, opacity: 0.95 })); this.sol.rotation.x = -Math.PI / 2; this.sol.position.y = 0.02; s.add(this.sol);
    const ro = this.robot = new T.Group(), pi = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; ro.add(o); return o; };
    pi(new T.BoxGeometry(0.75, 0.75, 0.6), Mat(0xf2f4f7), 0, 0.55, 0); pi(new T.BoxGeometry(0.95, 0.3, 0.75), Mat(0xd22f2f), 0, 1.35, -0.15);
    pi(new T.CylinderGeometry(0.13, 0.16, 0.55, 18), Mat(0x222b3a), 0, 1, 0.35).rotation.x = Math.PI / 2; for (const k of [-1, 1]) pi(new T.CylinderGeometry(0.17, 0.17, 0.1, 18), Mat(0x222222), k * 0.42, 0.17, 0).rotation.z = Math.PI / 2;
    this.lampe = pi(new T.SphereGeometry(0.11, 14, 10), new T.MeshBasicMaterial({ color: 0x666666 }), 0, 1.65, 0); ro.scale.setScalar(1.35); ro.position.z = ZR - 0.9; s.add(ro);
    // ligne du joueur : de la tête aux pieds, avec son repère au sol, et la zone où se placer
    const jo = this.joueur = new T.Group(), jm = this.jm = new T.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0.85 });
    const li2 = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.5, 10), jm); li2.position.y = 0.75; const te = new T.Mesh(new T.SphereGeometry(0.12, 16, 12), jm); te.position.y = 1.62;
    const pd = new T.Mesh(new T.RingGeometry(0.16, 0.27, 32), jm); pd.rotation.x = -Math.PI / 2; pd.position.y = 0.03; jo.add(li2, te, pd); jo.position.z = ZJ + 0.25; s.add(jo);
    this.zones = [0, 1].map(() => { const m = new T.Mesh(new T.PlaneGeometry(0.7, 0.7), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.022, ZJ + 0.25); s.add(m); return m; });
    const ce = new T.Mesh(new T.TorusGeometry(0.11, 0.025, 8, 24), jm); ce.rotation.x = Math.PI / 2; ce.position.y = HANCHE; jo.add(ce); // ceinture : hauteur du bassin
    this.fantome = new T.Mesh(new T.SphereGeometry(0.2, 18, 14), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); s.add(this.fantome); // où la balle du robot arrivera
    this.adv = this.perso(); s.add(this.adv.g);
    this.raq = this.raquette(0xd22f2f); s.add(this.raq); this.elan = -9; this.elanS = 1; this.advCoup = -9; this.camX = 0; this.taille();
  }
  raquette(c) {
    const g = new T.Group(), m = Mat(c);
    const a = new T.Mesh(new T.TorusGeometry(0.14, 0.014, 8, 28), m); a.scale.y = 1.25; a.position.y = 0.48;
    const t = new T.Mesh(new T.CircleGeometry(0.135, 24), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, side: T.DoubleSide })); t.scale.y = 1.25; t.position.y = 0.48;
    const k = new T.Mesh(new T.CylinderGeometry(0.018, 0.02, 0.32), Mat(0x222222)); k.position.y = 0.15; g.add(a, t, k); return g;
  }
  perso() {
    const g = new T.Group(), peau = Mat(0xc98d63), haut = Mat(0xf06a1d), bas = Mat(0x22304a);
    const mb = (geo, m, x, y, z, p = g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
    mb(new T.CapsuleGeometry(0.19, 0.4, 6, 14), haut, 0, 1.22, 0); mb(new T.CapsuleGeometry(0.17, 0.12, 6, 14), bas, 0, 0.88, 0);
    mb(new T.SphereGeometry(0.125, 18, 14), peau, 0, 1.72, 0); mb(new T.SphereGeometry(0.13, 18, 10, 0, 7, 0, 1.5), Mat(0xffffff), 0, 1.75, 0);
    const jambe = x => { const p = new T.Group(); p.position.set(x, 0.85, 0); g.add(p); mb(new T.CapsuleGeometry(0.07, 0.62, 4, 10), peau, 0, -0.38, 0, p); mb(new T.BoxGeometry(0.11, 0.09, 0.27), Mat(0xffffff), 0, -0.79, 0.05, p); return p; };
    const bras = x => { const p = new T.Group(); p.position.set(x, 1.45, 0); g.add(p); mb(new T.CapsuleGeometry(0.05, 0.48, 4, 10), peau, 0, -0.28, 0, p); return p; };
    const o = { g, jg: jambe(-0.1), jd: jambe(0.1), bg: bras(0.25), bd: bras(-0.25) };
    const r = this.raquette(0x1d5fd2); r.position.y = -0.55; r.rotation.x = Math.PI; o.bd.add(r); g.scale.setScalar(1.2); return o;
  }
  taille() { const w = innerWidth, h = innerHeight; this.r.setSize(w, h, false); this.c.aspect = w / h; this.c.fov = w > h ? 50 : 75; this.c.updateProjectionMatrix(); }
  image(p, t, dt, main) {
    const xj = p ? p.xJ : 0; this.camX += ((p?.dos ? 0 : xj * 0.85) - this.camX) * Math.min(1, dt * 7);
    const ro = !!p?.dos; // avec le robot, on se voit de dos sur le terrain
    if (ro) { this.c.position.set(0, 2.7, 17); this.c.lookAt(0, 0.75, 0); } else { this.c.position.set(this.camX, 1.95, 14.1); this.c.lookAt(this.camX * 0.55, 0.75, -2); }
    this.joueur.visible = ro; this.zones.forEach((z, i) => { const x = ro && (p.phase === 'versJoueur' || p.phase === 'posee') ? p.zones?.[i] : undefined; z.visible = x !== undefined; if (z.visible) { z.position.x = x; z.position.z = LIGNE - (p.avVoulu || 0); const ok = Math.abs(xj - x) < 0.35 && Math.abs(p.av - (p.avVoulu || 0)) < 0.7; z.material.color.set(ok ? 0x2fe06b : 0xffffff); } });
    if (ro) { this.joueur.position.x = xj; this.joueur.position.z = LIGNE - p.av; this.jm.color.set(this.zones.some(z => z.visible && z.material.color.g > 0.7 && z.material.color.r < 0.5) ? 0x2fe06b : 0xffd21f); }
    const rob = p?.mode === 'robot'; this.robot.visible = rob; this.adv.g.visible = !ro;
    this.fantome.visible = rob && p.phase === 'versJoueur' && t < p.tc; if (this.fantome.visible) this.fantome.position.copy(p.contact);
    if (rob) this.lampe.material.color.set(p.phase === 'attente' && p.tPhase - t < 0.8 ? 0x23e05c : 0x666666);
    const b = p?.balle, v = !!b; this.balle.visible = this.ombre.visible = v;
    if (v) {
      const q = b.pos(t); this.balle.position.copy(q); if (p.mode === 'pose') this.balle.scale.setScalar(p.phase === 'posee' ? 2.7 : 1.8); else if (rob) { const ap = p.phase === 'versJoueur' ? Math.max(0, Math.min(1.1, (t - b.t0 - b.T) / (p.tc - b.t0 - b.T))) : 0; this.balle.scale.setScalar(1.5 + Math.max(0, 7.4 - q.z) * 0.13 + ap * 1.4); } else this.balle.scale.setScalar(1);
      this.fil.visible = ro && q.y > 0.15; this.fil.position.set(q.x, q.y / 2, q.z); this.fil.scale.y = q.y; this.ombre.position.set(q.x, 0.02, q.z); this.ombre.scale.setScalar(1 + q.y * 0.5);
      this.trace.forEach((m, i) => { const u = t - (i + 1) * 0.014; m.visible = u > b.t0; if (m.visible) m.position.copy(b.pos(u)); });
    } else { this.fil.visible = false; this.trace.forEach(m => m.visible = false); }
    const am = v && p.phase === 'versJoueur' && p.N.aide && t < p.tc; this.cible.visible = this.cercle.visible = am;
    if (am) { const c = p.contact, k = Math.max(0, p.tc - t); this.cible.position.set(c.x, c.y, ZJ); this.cercle.position.copy(this.cible.position); this.cercle.visible = k < 1.1; this.cercle.scale.setScalar(0.16 + k * 0.5); }
    if (am && rob) { // deux temps : rebond (orange), puis frappe (cercle)
      const ap = t >= b.t0 + b.T, k = Math.max(0, p.tc - t) / (p.tc - b.t0 - b.T); this.cible.visible = this.cercle.visible = ap; this.cercle.scale.setScalar(0.17 + k * 0.45);
    }
    this.sol.visible = am && rob && t < b.t0 + b.T; if (this.sol.visible) this.sol.position.set(b.bx, 0.02, b.bz);
    if (am) this.cercle.material.color.set(rob && p.tc - t < 0.13 ? 0x2fe06b : 0xffd21f);
    // adversaire
    const a = this.adv, ax = p ? p.adv.x : 0, vx = (ax - (this.ax ?? ax)) / Math.max(dt, 0.001); this.ax = ax; a.g.position.set(ax, 0, ZA - 0.3);
    const cours = Math.min(1, Math.abs(vx) / 2.5), ph = Math.sin(t * 13) * 0.8 * cours; a.jg.rotation.x = ph; a.jd.rotation.x = -ph;
    a.g.rotation.y = Math.max(-0.7, Math.min(0.7, vx * 0.2)); a.g.position.y = cours < 0.1 ? Math.abs(Math.sin(t * 5)) * 0.04 : 0;
    const k = (t - this.advCoup) / 0.4, prep = p?.phase === 'versAdv' ? Math.max(0, 1 - Math.max(0, p.tc - t) / 0.6) : 0;
    a.bd.rotation.set(-0.5, 0, -0.5 - prep * 0.9); a.bg.rotation.set(-0.7, 0, 0.35);
    if (k < 1) { a.bd.rotation.set(-1.5 * Math.sin(k * Math.PI) - 0.5, 0, -1.4 + k * 2.2); }
    // raquette du joueur, qui suit la main
    const m = this.main || { mx: 0.5 * main, my: -0.6 }; let mx = m.mx, my = m.my;
    const e = (t - this.elan) / 0.28; if (!this.main && e >= 0 && e < 1) { mx = this.elanS * (1.4 - 2.6 * e); my = -0.7 + e * 0.9; }
    const R = this.raq, f = Math.min(1, dt * 25); R.position.x += (xj + mx * 0.55 - R.position.x) * f; R.position.y += (Math.max(0.3, 1.35 + my * 0.5) - R.position.y) * f; R.position.z = ro ? LIGNE - 0.45 - p.av : ZJ + 0.1;
    const D = this.main && this.dir, an = D ? -Math.atan2(D.x, D.y) : -Math.atan2(mx, 1.1 + Math.max(-0.6, my)); R.rotation.z += Math.atan2(Math.sin(an - R.rotation.z), Math.cos(an - R.rotation.z)) * f;
    this.r.render(this.s, this.c);
  }
}
