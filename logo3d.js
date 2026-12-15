// Closing: the SA mark assembles from its four pieces as the end of the page scrolls into view.
// Ported from Home v2, now in felt and in the active theme's colors. The outline comes from sa-poly.txt.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const canvas = document.getElementById("logo3d");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;
const L = window.Lab3D(THREE);
const css = getComputedStyle(document.documentElement), v = (k) => css.getPropertyValue(k).trim();

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
class Spring {
  constructor(x, k = 80, z = 0.85) { this.x = x; this.t = x; this.v = 0; this.k = k; this.z = z; }
  step(dt) { const a = this.k * (this.t - this.x) - 2 * this.z * Math.sqrt(this.k) * this.v; this.v += a * dt; this.x += this.v * dt; }
  get busy() { return Math.abs(this.t - this.x) > 1e-3 || Math.abs(this.v) > 1e-3; }
}

// soft felt surface, shared with the services models
function fibres() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
  g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * 256, y = Math.random() * 256, a = Math.random() * Math.PI, l = 3 + Math.random() * 9, s = (90 + Math.random() * 90) | 0;
    g.strokeStyle = `rgba(${s},${s},${s},.55)`; g.lineWidth = 0.6 + Math.random() * 0.8;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.5, 1.5); return t;
}
const FIB = fibres();
const felt = (hex) => { const c = new THREE.Color(hex); return new THREE.MeshPhysicalMaterial({ color: c, roughness: 1, sheen: 1, sheenRoughness: 0.8, sheenColor: c.clone().lerp(new THREE.Color(0xffffff), 0.45), bumpMap: FIB, bumpScale: 1.2 }); };

const renderer = L.setup(canvas, canvas.clientWidth, canvas.clientHeight, { exposure: 1.05 });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
const scene = L.stage({ groundY: -1.35, shadowOpacity: 0.22, size: 5 });
const rim = new THREE.DirectionalLight(0xffffff, 1.1); rim.position.set(-5, 3, -6); scene.add(rim);
const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 60);

const mark = new THREE.Group(); mark.position.y = 0.1; scene.add(mark);
let parts = [];
const M = { yaw: new Spring(-0.5, 60), pitch: new Spring(0.08, 60) };
let px = 0.5, py = 0.5, logoW = 6, logoH = 4;

function build(path) {
  const shapes = path.split("Z").map((s) => s.trim()).filter(Boolean).map((seg) => {
    const pts = seg.replace("M", "").split("L").map((p) => p.trim().split(/\s+/).map(Number));
    return new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, -y)));
  });
  const EXT = { depth: 70, bevelEnabled: true, bevelThickness: 8, bevelSize: 5, bevelSegments: 3, curveSegments: 4 };
  const geos = shapes.map((sh) => { const g = new THREE.ExtrudeGeometry(sh, EXT); g.scale(0.0062, 0.0062, 0.0062); g.computeBoundingBox(); return g; });
  const all = new THREE.Box3(); geos.forEach((g) => all.union(g.boundingBox));
  const mid = all.getCenter(new THREE.Vector3()), size = all.getSize(new THREE.Vector3());
  logoW = size.x; logoH = size.y;
  const cap = felt(v("--logo-cap")), side = felt(v("--logo-side"));
  parts = geos.map((g, i) => {
    g.translate(-mid.x, -mid.y, -mid.z); g.computeBoundingBox();
    const pc = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-pc.x, -pc.y, -pc.z);
    const m = new THREE.Mesh(g, [cap, side]); m.castShadow = true; mark.add(m);
    const out = pc.clone().setZ(0); if (out.length() < 0.01) out.set(0, 1, 0); out.normalize();
    return { m, home: pc, off: out.multiplyScalar(2.6).add(new THREE.Vector3(0, 0.6, 2.4 + i * 0.6)),
      spin: new THREE.Vector3((i % 2 ? 1 : -1) * 1.1, (i - 1.5) * 0.8, i % 2 ? -0.6 : 0.6), k: new Spring(reduce ? 1 : 0, 90) };
  });
  fit(); onScroll();
}

function fit() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
  // back the camera off until the whole mark, with some air, fits both the width and the height
  const t = Math.tan(THREE.MathUtils.degToRad(12));
  const d = Math.max(11, (logoW * 0.64) / (t * cam.aspect), (logoH * 0.8) / t);
  cam.position.set(0, 0.8, d); cam.lookAt(0, 0, 0);
  wake();
}

let running = false, last = 0;
function wake() { if (!running && parts.length) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
function frame(now) {
  const dt = Math.min(1 / 30, (now - last) / 1000); last = now;
  const springs = [M.yaw, M.pitch, ...parts.map((p) => p.k)];
  springs.forEach((s) => s.step(dt));
  parts.forEach((p) => {
    const e = 1 - Math.pow(1 - clamp(p.k.x), 3), u = 1 - e;
    p.m.position.copy(p.home).addScaledVector(p.off, u);
    p.m.rotation.set(p.spin.x * u, p.spin.y * u, p.spin.z * u);
  });
  mark.rotation.set(M.pitch.x, M.yaw.x, 0);
  renderer.render(scene, cam);
  if (springs.some((s) => s.busy)) requestAnimationFrame(frame); else running = false;
}

// pieces fly in as the canvas rises into view; the pointer tilts the finished mark a little
function onScroll() {
  const r = canvas.getBoundingClientRect(); if (r.top > innerHeight * 1.2) return;
  const t = clamp((innerHeight - r.top) / (r.height * 0.9 + innerHeight * 0.25));
  parts.forEach((p, i) => { p.k.t = reduce ? 1 : clamp((t - i * 0.1) / 0.6); });
  // it settles facing straight ahead, centred; the pointer only tilts it a touch
  if (reduce) M.yaw.t = 0;
  else { M.yaw.t = mix(-0.6, 0, smooth(t)) + (fine ? (px - 0.5) * 0.16 : 0); M.pitch.t = 0.06 + (fine ? (py - 0.5) * 0.1 : 0); }
  wake();
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", fit);
addEventListener("pointermove", (e) => { px = e.clientX / innerWidth; py = e.clientY / innerHeight; onScroll(); }, { passive: true });

fetch("sa-poly.txt").then((r) => r.text()).then((t) => build(t.trim()));
