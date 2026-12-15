// Topics: one small felt object above each topic, all drawn by one canvas (scissor per slot).
// AI skills: a spark over a chip. Soft skills: two speech bubbles talking. Leadership: someone climbing to the top step.
import { THREE, reduce, clamp, token, felt, Spring, renderer as makeRenderer, stage, roundedBox, mesh, whileVisible } from "./feltkit.js?v=10";

const grid = document.querySelector(".tp-grid"), canvas = document.getElementById("topics3d");
const slots = [...grid.querySelectorAll(".tp-obj")];
const cols = slots.map((s) => s.parentElement);
const R = makeRenderer(canvas); R.setScissorTest(true);
const C = (k) => token(k);
const deep = C("--t-1"), mid = C("--t-2"), soft = C("--t-3"), acc = C("--accent");

function spark() {
  const s = new THREE.Shape(), n = 4, ro = 0.62, ri = 0.17;
  for (let i = 0; i <= n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? ri : ro, x = Math.cos(a) * r, y = Math.sin(a) * r;
    i ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 5 });
  g.translate(0, 0, -0.06); return g;
}
function bubble(w, h, tailLeft) {
  const g = new THREE.Group();
  const body = mesh(roundedBox(w, h, 0.22, 0.2), 0xffffff); g.add(body);
  const tail = mesh(new THREE.ConeGeometry(0.12, 0.26, 24), 0xffffff);
  tail.rotation.z = tailLeft ? -2.6 : 2.6; tail.position.set(tailLeft ? -w * 0.28 : w * 0.28, -h / 2 - 0.06, 0); g.add(tail);
  return g;
}
const paint = (o, c) => { o.traverse((m) => { if (m.isMesh) m.material = felt(c); }); return o; };

// 1 · AI skills
function makeAI() {
  const g = new THREE.Group();
  const chip = mesh(roundedBox(1.1, 1.1, 0.22, 0.18), deep); chip.rotation.x = -Math.PI / 2; chip.position.y = 0.11; g.add(chip);
  // little pins along two edges of the chip
  for (let i = 0; i < 4; i++) for (const sgn of [-1, 1]) {
    const pin = mesh(roundedBox(0.1, 0.22, 0.06, 0.03), mid); pin.rotation.x = -Math.PI / 2;
    pin.position.set(-0.36 + i * 0.24, 0.05, sgn * 0.62); g.add(pin);
  }
  const st = mesh(spark(), mid); st.position.y = 0.95; g.add(st);
  const orb = mesh(new THREE.SphereGeometry(0.09, 24, 16), acc); g.add(orb);
  return { g, tick(t, h) { st.rotation.y = t * 0.8 + h * 2; st.position.y = 0.95 + Math.sin(t * 1.6) * 0.07 + h * 0.2; const a = t * 1.7; orb.position.set(Math.cos(a) * 0.72, 0.95 + Math.sin(a * 1.3) * 0.22, Math.sin(a) * 0.72); } };
}
// 2 · Soft skills
function makeSoft() {
  const g = new THREE.Group();
  const a = paint(bubble(1.05, 0.68, true), deep); a.position.set(-0.32, 0.75, 0); g.add(a);
  const b = paint(bubble(0.86, 0.56, false), mid); b.position.set(0.42, 0.42, 0.3); g.add(b);
  const dots = [0, 1, 2].map((i) => { const d = mesh(new THREE.SphereGeometry(0.065, 20, 14), acc); d.position.set(-0.6 + i * 0.26, 0.75, 0.15); g.add(d); return d; });
  return { g, tick(t, h) {
    a.position.y = 0.78 + Math.sin(t * 1.4) * 0.07 + h * 0.15; b.position.y = 0.42 + Math.sin(t * 1.4 + 2.2) * 0.07 + h * 0.1;
    a.rotation.z = Math.sin(t * 0.9) * 0.05; b.rotation.z = Math.sin(t * 0.9 + 1.5) * 0.06;
    dots.forEach((d, i) => { d.position.y = a.position.y + Math.max(0, Math.sin(t * 5 - i * 0.7)) * 0.07; });
  } };
}
// 3 · Leadership
function makeLead() {
  const g = new THREE.Group();
  const steps = [deep, mid, soft].map((c, i) => { const s = mesh(roundedBox(0.5, 0.26 + i * 0.26, 0.7, 0.06), c); s.position.set(-0.55 + i * 0.52, (0.26 + i * 0.26) / 2, 0); g.add(s); return s; });
  const who = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.3, 24), deep); body.position.y = 0.15; who.add(body);
  const head = mesh(new THREE.SphereGeometry(0.1, 24, 16), acc); head.position.y = 0.4; who.add(head);
  g.add(who);
  const pole = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.6, 12), deep); pole.position.set(0.66, 0.78 + 0.3, -0.18); g.add(pole);
  const flag = mesh(roundedBox(0.3, 0.18, 0.03, 0.02), acc); flag.position.set(0.82, 1.28, -0.18); g.add(flag);
  const tops = steps.map((s, i) => new THREE.Vector3(s.position.x, 0.26 + i * 0.26, 0.05));
  return { g, tick(t, h) {
    // climb one step every 1.1s, pause at the top, then walk back down quietly
    const cycle = 4.4, u = reduce ? 0.99 : (t % cycle) / cycle;
    const f = clamp(u / 0.75) * 2, i = Math.min(2, Math.floor(f)), k = Math.min(1, f - i);
    const from = tops[Math.min(i, 2)], to = tops[Math.min(i + 1, 2)];
    const e = k * k * (3 - 2 * k);
    if (u < 0.75) { who.position.lerpVectors(from, to, e); who.position.y += Math.sin(e * Math.PI) * 0.22; }
    else { const b = (u - 0.75) / 0.25; who.position.lerpVectors(tops[2], tops[0], b * b * (3 - 2 * b)); who.position.y += Math.sin(b * Math.PI) * 0.1; }
    flag.rotation.y = Math.sin(t * 3) * 0.25; flag.scale.x = 1 + h * 0.3;
  } };
}

const views = [makeAI, makeSoft, makeLead].map((make, i) => {
  const scene = stage({ groundY: 0, shadow: 0.18, size: 2 });
  const m = make(); scene.add(m.g);
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 40);
  const pop = new Spring(reduce ? 1 : 0, 80, 0.6);
  return { scene, cam, m, pop, hover: 0, hoverT: 0, i };
});
cols.forEach((c, i) => { c.addEventListener("pointerenter", () => (views[i].hoverT = 1)); c.addEventListener("pointerleave", () => (views[i].hoverT = 0)); });

let W = 0, H = 0, rects = [];
const target = new THREE.Vector3(0, 0.72, 0), dir = new THREE.Vector3(0.9, 1.5, 4).normalize();
function layout() {
  const gr = grid.getBoundingClientRect(); W = gr.width; H = gr.height;
  R.setSize(W, H, false); canvas.style.width = W + "px"; canvas.style.height = H + "px";
  rects = slots.map((s) => { const r = s.getBoundingClientRect(); return { x: r.left - gr.left, y: r.top - gr.top, w: r.width, h: r.height }; });
  views.forEach((v, i) => {
    const r = rects[i]; v.cam.aspect = r.w / r.h; v.cam.updateProjectionMatrix();
    const t = Math.tan(THREE.MathUtils.degToRad(v.cam.fov / 2));
    const d = Math.max(2.3 / t, 2.6 / (t * v.cam.aspect)) * 0.5;
    // shift the view so the object lines up with the left edge of the topic title
    const half = d * t * v.cam.aspect, aim = target.clone(); aim.x += Math.max(0, half - 1.25);
    v.cam.position.copy(aim).addScaledVector(dir, d); v.cam.lookAt(aim);
  });
}
new ResizeObserver(layout).observe(grid); layout();

let started = 0;
new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) { started = performance.now() / 1000; } }, { threshold: 0.3 }).observe(grid);

whileVisible(grid, (dt, t) => {
  views.forEach((v) => {
    if (started && t > started + v.i * 0.15) v.pop.t = 1;
    v.pop.step(dt);
    v.hover += (v.hoverT - v.hover) * (1 - Math.pow(0.002, dt));
    const s = Math.max(0.001, v.pop.x);
    v.m.g.scale.setScalar(s);
    v.m.g.rotation.y = (reduce ? 0 : Math.sin(t * 0.5 + v.i) * 0.22) + v.hover * 0.35 + (v.i === 2 ? -0.1 : -0.3);
    v.m.tick(reduce ? 1 : t, v.hover);
    const r = rects[v.i]; if (!r) return;
    R.setViewport(r.x, H - r.y - r.h, r.w, r.h); R.setScissor(r.x, H - r.y - r.h, r.w, r.h);
    R.render(v.scene, v.cam);
  });
});
