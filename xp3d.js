// Experience: a felt tray with one bar per workplace, laid out on a timeline of years.
// The bars grow in from their start year when the section appears; the bar of the entry being read lifts,
// turns persimmon, and a small felt figure hops over to stand on it.
import { THREE, reduce, fine, clamp, token, felt, Spring, renderer as makeRenderer, stage, roundedBox, mesh, whileVisible } from "./feltkit.js?v=10";

const box = document.querySelector(".xp-stage"), canvas = document.getElementById("xp3d");
const yearsEl = box.querySelector(".xp-years");
const items = [...document.querySelectorAll(".xp-item")];
const R = makeRenderer(canvas);
const scene = stage({ groundY: 0, shadow: 0.45, size: 5.5, dark: true });
const cam = new THREE.OrthographicCamera(-4, 4, 3, -3, 0.1, 60);
const root = new THREE.Group(); scene.add(root);

const U = 0.9, X = (y) => (y - 2023.5) * U;
const TRAY_TOP = 0.24, FRONT = 1.7;
// entries in the order of the list: start and end year (end is where the bar stops)
const SPANS = [[2026, 2027], [2024, 2026.95], [2020, 2025.95], [2021, 2023.95]];
const laneZ = (i) => -1.2 + i * 0.8;

const tray = mesh(roundedBox(7.4, 3.9, TRAY_TOP, 0.26), token("--xp-tray"));
tray.rotation.x = -Math.PI / 2; tray.position.set(0, TRAY_TOP / 2, 0.25); root.add(tray);

// a tiny ink stud at the front edge for every year
const YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026];
YEARS.forEach((y) => { const d = mesh(new THREE.SphereGeometry(0.045, 16, 12), "#15161C"); d.position.set(X(y), TRAY_TOP, FRONT); root.add(d); });
const labels = YEARS.map((y) => { const s = document.createElement("span"); s.textContent = y; yearsEl.appendChild(s); return s; });

const barMat = felt(token("--xp-bar")), onMat = felt(token("--xp-on"));
const bars = SPANS.map(([s, e], i) => {
  const len = (e - s) * U - 0.08;
  const g = new THREE.Group(); g.position.set(X(s) + 0.04, TRAY_TOP, laneZ(i)); root.add(g);
  const m = mesh(roundedBox(len, 0.5, 0.28, 0.13), token("--xp-bar"));
  m.rotation.x = -Math.PI / 2; m.position.set(len / 2, 0.14, 0); g.add(m);
  return { g, m, mid: X(s) + 0.04 + len / 2, z: laneZ(i), grow: new Spring(reduce ? 1 : 0.001, 60, 0.8), lift: new Spring(0, 120, 0.7), at: (s - 2020) * 0.12 };
});

// the figure: an ink body with a butter head
const fig = new THREE.Group(); root.add(fig);
const body = mesh(new THREE.CapsuleGeometry(0.12, 0.2, 8, 20), "#15161C"); body.position.y = 0.22; fig.add(body);
const head = mesh(new THREE.SphereGeometry(0.115, 24, 16), token("--xp-head")); head.position.y = 0.53; fig.add(head);
const F = { x: new Spring(bars[0].mid, 40, 0.85), z: new Spring(bars[0].z, 40, 0.85) };

let shown = false, born = 0, px = 0.5;
new IntersectionObserver(([e]) => { if (e.isIntersecting && !shown) { shown = true; born = performance.now() / 1000; } }, { threshold: 0.25 }).observe(box);
if (fine) addEventListener("pointermove", (e) => { px = e.clientX / innerWidth; }, { passive: true });

const dir = new THREE.Vector3(0.85, 1.5, 1.9).normalize(), target = new THREE.Vector3(0, 0.1, 0.35);
function fit() {
  const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
  R.setSize(w, h, false); canvas.style.width = w + "px"; canvas.style.height = h + "px";
  const a = w / h, half = Math.max(4.45 / a, 2.45); // keep the whole tray in view at any shape
  Object.assign(cam, { left: -half * a, right: half * a, top: half, bottom: -half });
  cam.updateProjectionMatrix();
  cam.position.copy(target).addScaledVector(dir, 20); cam.lookAt(target);
}
new ResizeObserver(fit).observe(box); fit();

const v = new THREE.Vector3();
whileVisible(box, (dt, t) => {
  const on = Math.max(0, items.findIndex((it) => it.classList.contains("on")));
  const since = t - born;
  bars.forEach((b, i) => {
    if (shown && since > b.at) b.grow.t = 1;
    b.lift.t = i === on ? 0.34 : 0;
    if (reduce) { b.grow.x = b.grow.t; b.lift.x = b.lift.t; } else { b.grow.step(dt); b.lift.step(dt); }
    b.g.scale.x = Math.max(0.001, b.grow.x);
    b.g.position.y = TRAY_TOP + b.lift.x + (i === on && !reduce ? Math.sin(t * 1.6) * 0.03 : 0);
    b.m.material = i === on ? onMat : barMat;
  });
  // the figure hops to the lifted bar: higher while it still has far to go
  const b = bars[on];
  F.x.t = b.mid; F.z.t = b.z;
  if (reduce) { F.x.x = F.x.t; F.z.x = F.z.t; } else { F.x.step(dt); F.z.step(dt); }
  const far = Math.hypot(F.x.t - F.x.x, F.z.t - F.z.x);
  fig.position.set(F.x.x, b.g.position.y + 0.28 + Math.min(0.7, far * 0.45), F.z.x);
  fig.visible = shown && since > 0.9;
  fig.rotation.y = reduce ? 0 : Math.sin(t * 2) * 0.15;
  root.rotation.y = reduce ? 0 : (px - 0.5) * 0.12 + Math.sin(t * 0.25) * 0.02;
  R.render(scene, cam);
  // year labels sit under their studs
  const w = box.clientWidth, h = box.clientHeight;
  root.updateMatrixWorld();
  YEARS.forEach((y, i) => {
    v.set(X(y), 0, 2.75).applyMatrix4(root.matrixWorld).project(cam);
    labels[i].style.left = ((v.x + 1) / 2 * w).toFixed(1) + "px";
    labels[i].style.top = ((1 - v.y) / 2 * h).toFixed(1) + "px";
    labels[i].hidden = w < 560 && i % 2 === 1; // narrow screens: every other year
  });
});
