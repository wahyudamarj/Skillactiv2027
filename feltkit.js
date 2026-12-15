// Shared pieces for the felt 3D scenes: material, colors from the theme, a spring, and a renderer.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

export { THREE };
export const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const fine = matchMedia("(pointer: fine)").matches;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (t) => 1 - Math.pow(1 - clamp(t), 3);

const css = () => getComputedStyle(document.documentElement);
export const token = (k) => css().getPropertyValue(k).trim();

// wool fibres drive a soft bump; sheen gives felt its fuzzy edge light
let FIB;
function fibres() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
  g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * 256, y = Math.random() * 256, a = Math.random() * Math.PI, l = 3 + Math.random() * 9, s = (90 + Math.random() * 90) | 0;
    g.strokeStyle = `rgba(${s},${s},${s},.55)`; g.lineWidth = 0.6 + Math.random() * 0.8;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1) * l * 0.5, y + Math.sin(a + 1) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.6, 1.6); return t;
}
const cache = new Map();
export function felt(color) {
  const key = String(color);
  if (!cache.has(key)) {
    FIB = FIB || fibres();
    const c = new THREE.Color(color);
    cache.set(key, new THREE.MeshPhysicalMaterial({ color: c, roughness: 1, metalness: 0, sheen: 1, sheenRoughness: 0.8, sheenColor: c.clone().lerp(new THREE.Color(0xffffff), 0.45), bumpMap: FIB, bumpScale: 1.2 }));
  }
  return cache.get(key);
}

export class Spring {
  constructor(x, k = 90, z = 0.72) { this.x = x; this.t = x; this.v = 0; this.k = k; this.z = z; }
  step(dt) { const a = this.k * (this.t - this.x) - 2 * this.z * Math.sqrt(this.k) * this.v; this.v += a * dt; this.x += this.v * dt; }
}

export function renderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
  r.setClearColor(0x000000, 0);
  return r;
}

// soft studio light plus a shadow-only floor
export function stage({ groundY = 0, shadow = 0.25, size = 4, dark = false } = {}) {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xfff6ea, dark ? 0x232845 : 0xd6dbe8, dark ? 1.45 : 1.6));
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.1);
  sun.position.set(-4, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 8; sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 30 });
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xffffff, dark ? 1.3 : 0.7); rim.position.set(5, 4, -7); scene.add(rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: shadow }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = groundY; floor.receiveShadow = true; scene.add(floor);
  return scene;
}

export function roundedBox(w, h, d, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const b = Math.min(r * 0.6, d / 3);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 14 });
  g.translate(0, 0, -(d - b * 2) / 2);
  return g;
}

export const mesh = (geo, color) => { const m = new THREE.Mesh(geo, felt(color)); m.castShadow = true; m.receiveShadow = true; return m; };

// run a frame loop only while the element is on screen
export function whileVisible(el, frame) {
  let on = false, raf = 0, last = 0;
  const tick = (now) => {
    raf = 0; if (!on) { last = 0; return; }
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60; last = now;
    frame(dt, now / 1000);
    raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(el);
}
