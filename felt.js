// Services: three felt models on a warm table. One WebGL canvas covers the service grid
// and draws each model into its own slot (scissor), so there is a single GL context.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const grid = document.getElementById("svcGrid"), canvas = document.getElementById("felt");
const cards = [...grid.querySelectorAll(".svc")], slots = cards.map((c) => c.querySelector(".slot"));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const L = window.Lab3D(THREE);
const renderer = L.setup(canvas, 10, 10, { exposure: 1.0 });
renderer.setClearColor(0x000000, 0); renderer.setScissorTest(true);

// felt: a fibre texture drives a soft bump, and sheen gives wool its fuzzy edge light
function fibres() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
  g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * 256, y = Math.random() * 256, a = Math.random() * Math.PI, l = 3 + Math.random() * 9, v = (90 + Math.random() * 90) | 0;
    g.strokeStyle = `rgba(${v},${v},${v},.55)`; g.lineWidth = 0.6 + Math.random() * 0.8;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1) * l * 0.5, y + Math.sin(a + 1) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 2.2); return t;
}
const FIB = fibres();
// felt colors and lighting come from the active theme (see style.css)
const css = getComputedStyle(document.documentElement), v = (k) => css.getPropertyValue(k).trim();
const hex = (k) => new THREE.Color(v(k)).getHex();
const FELT = { [L.C.teal]: hex("--felt-a"), [L.C.amber]: hex("--felt-b"), [L.C.bone]: hex("--felt-c"), [L.C.ink]: hex("--felt-d") };
const LIGHT_BG = v("--felt-light") === "light", SHADOW = parseFloat(v("--felt-shadow")) || 0.4;
const mats = new Map();
function felt(hex) {
  if (!mats.has(hex)) {
    const c = new THREE.Color(FELT[hex] ?? hex);
    mats.set(hex, new THREE.MeshPhysicalMaterial({ color: c, roughness: 1, metalness: 0, sheen: 1, sheenRoughness: 0.85, sheenColor: c.clone().lerp(new THREE.Color(0xffffff), 0.45), bumpMap: FIB, bumpScale: 1.4 }));
  }
  return mats.get(hex);
}

const DIR = new THREE.Vector3(1.5, 6.5, 11).normalize(), target = new THREE.Vector3(0, 0.35, 0);
const views = [L.content, L.training, L.events].map((make, i) => {
  const scene = L.stage({ groundY: -0.01, shadowOpacity: SHADOW, size: 3 });
  const hemi = scene.children.find((o) => o.isHemisphereLight), sun = scene.children.find((o) => o.isDirectionalLight);
  hemi.color.setHex(0xfff1dc); hemi.groundColor.setHex(LIGHT_BG ? 0xd9dde8 : 0x2a1f18); hemi.intensity = LIGHT_BG ? 1.6 : 1.35;
  sun.color.setHex(0xffe6c8); sun.intensity = 2.1; sun.position.set(-5, 10, 7);
  const rim = new THREE.DirectionalLight(0xffcf94, LIGHT_BG ? 0.6 : 1.6); rim.position.set(4, 4, -8); scene.add(rim);
  const g = make(); g.traverse((m) => { if (m.isMesh) m.material = felt(m.material.color.getHex()); });
  scene.add(g);
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  return { scene, g, cam, y: reduce ? 0 : 5, v: 0, lift: 0, liftT: 0, at: Infinity, yaw: 0, i };
});

let W = 0, H = 0, rects = [];
function layout() {
  const gr = grid.getBoundingClientRect();
  W = gr.width; H = gr.height; renderer.setSize(W, H);
  rects = slots.map((s) => { const r = s.getBoundingClientRect(); return { x: r.left - gr.left, y: r.top - gr.top, w: r.width, h: r.height }; });
  views.forEach((v, i) => {
    const r = rects[i], ppu = Math.min(r.w / 3.9, r.h / 2.7);
    v.cam.aspect = r.w / r.h; v.cam.updateProjectionMatrix();
    const dist = r.h / (2 * ppu * Math.tan((v.cam.fov * Math.PI) / 360));
    v.cam.position.copy(target).addScaledVector(DIR, dist); v.cam.lookAt(target);
  });
}
new ResizeObserver(layout).observe(grid);
layout();

// hover or keyboard focus lifts the model of the service you are reading
cards.forEach((c, i) => {
  const on = () => { views[i].liftT = 1; }, off = () => { views[i].liftT = 0; };
  c.addEventListener("pointerenter", on); c.addEventListener("pointerleave", off);
  c.addEventListener("focus", on); c.addEventListener("blur", off);
});
let px = 0, tpx = 0;
grid.addEventListener("pointermove", (e) => { const r = grid.getBoundingClientRect(); tpx = (e.clientX - r.left) / r.width - 0.5; }, { passive: true });

let visible = false, dropped = false, raf = 0, last = 0;
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  if (visible && !dropped && e.intersectionRatio > 0.2) { dropped = true; const t = performance.now(); views.forEach((v, i) => { v.at = t + i * 160; }); }
  if (visible && !raf) raf = requestAnimationFrame(frame);
}, { threshold: [0, 0.2, 0.5] }).observe(grid);

function frame(now) {
  raf = 0;
  if (!visible) { last = 0; return; }
  // time-based so the drop looks the same at any frame rate
  const dt = last ? Math.min((now - last) / 1000, 0.25) : 1 / 60; last = now;
  const steps = Math.ceil(dt / (1 / 120)), h = dt / steps, k = 1 - Math.pow(1 - 0.12, dt * 60);
  px += (tpx - px) * k;
  views.forEach((v) => {
    if (!reduce && now > v.at) for (let s = 0; s < steps; s++) { const a = 130 * (0 - v.y) - 2 * Math.sqrt(130) * 0.7 * v.v; v.v += a * h; v.y += v.v * h; }
    v.lift += ((reduce ? 0 : v.liftT) - v.lift) * k;
    v.g.position.y = Math.max(0, v.y) + v.lift * 0.35;
    v.g.rotation.y = reduce ? 0 : px * 0.25 + v.lift * -0.18;
    const r = rects[v.i];
    renderer.setViewport(r.x, H - r.y - r.h, r.w, r.h); renderer.setScissor(r.x, H - r.y - r.h, r.w, r.h);
    renderer.render(v.scene, v.cam);
  });
  raf = requestAnimationFrame(frame);
}
