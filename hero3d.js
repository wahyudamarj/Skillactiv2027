// Hero: a balanced felt sculpture. Pieces drop in one by one, then float; the pointer turns it,
// and scrolling away lets the pieces drift apart.
import { THREE, reduce, fine, clamp, token, felt, Spring, renderer as makeRenderer, stage, roundedBox, mesh, whileVisible } from "./feltkit.js?v=10";

const canvas = document.getElementById("hero3d");
const box = canvas.parentElement;
const R = makeRenderer(canvas);
const lightStage = token("--stage-light") === "light";
const scene = stage({ groundY: 0, shadow: lightStage ? 0.2 : 0.32, size: 3.5, dark: !lightStage });
const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
const C = (k) => token(k);

const root = new THREE.Group(); scene.add(root);
const parts = [];
// home position, how far it drifts on scroll, how it floats
function add(obj, { pos, rot = [0, 0, 0], drift = [0, 0, 0], float = 0, spin = 0, delay = 0 }) {
  obj.position.set(...pos); obj.rotation.set(...rot); root.add(obj);
  parts.push({ obj, home: new THREE.Vector3(...pos), rot0: new THREE.Euler(...rot), drift: new THREE.Vector3(...drift), float, spin, phase: Math.random() * 6.28, drop: new Spring(reduce ? 0 : 3.2, 70, 0.55), at: delay });
  return obj;
}

const plinth = mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.3, 72), C("--o-1"));
add(plinth, { pos: [0, 0.15, 0], drift: [0, -0.2, 0], delay: 0 });

const arch = mesh(new THREE.TorusGeometry(0.66, 0.24, 36, 80, Math.PI), C("--o-2"));
add(arch, { pos: [-0.2, 0.3, -0.05], rot: [0, 0.35, 0], drift: [-0.7, 0.1, 0], delay: 0.14 });

const ball = mesh(new THREE.SphereGeometry(0.42, 48, 32), C("--o-3"));
add(ball, { pos: [-0.2, 1.63, -0.05], drift: [-0.3, 1.1, 0.3], float: 0.035, delay: 0.3 });

const pill = mesh(new THREE.CapsuleGeometry(0.17, 0.66, 10, 28), C("--o-4"));
add(pill, { pos: [0.72, 0.47, 0.62], rot: [0, -0.65, Math.PI / 2], drift: [1.0, -0.1, 0.6], delay: 0.22 });

const cube = mesh(roundedBox(0.56, 0.56, 0.56, 0.12), C("--o-5"));
add(cube, { pos: [0.86, 0.58, -0.48], rot: [0, 0.55, 0], drift: [1.1, 0.5, -0.5], float: 0.05, spin: 0.25, delay: 0.38 });

const ring = mesh(new THREE.TorusGeometry(0.34, 0.095, 28, 72), C("--o-1"));
add(ring, { pos: [1.08, 1.62, 0.15], rot: [0.25, -0.35, 0.3], drift: [0.8, 1.0, 0.2], float: 0.12, spin: 0.5, delay: 0.5 });

// a small learner orbiting the top of the sculpture
const dot = mesh(new THREE.SphereGeometry(0.11, 32, 20), C("--o-3"));
root.add(dot);

// framing: keep the whole sculpture in view at any panel shape
const target = new THREE.Vector3(0.45, 1.22, 0), dir = new THREE.Vector3(0.55, 1.35, 4).normalize();
function fit() {
  const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
  R.setSize(w, h, false); canvas.style.width = w + "px"; canvas.style.height = h + "px";
  cam.aspect = w / h; cam.updateProjectionMatrix();
  const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  const d = Math.max(3.4 / t, 4.2 / (t * cam.aspect)) * (lightStage ? 0.47 : 0.5); // no panel: let the sculpture fill more
  target.x = cam.aspect < 1.2 ? 0.3 : 0.45; // narrow panel on phones: centre the plinth
  cam.position.copy(target).addScaledVector(dir, d); cam.lookAt(target);
}
new ResizeObserver(fit).observe(box); fit();

let px = 0, py = 0, tx = 0, ty = 0;
if (fine && !reduce) addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });

const born = performance.now() / 1000 + 0.25;
whileVisible(box, (dt, t) => {
  const k = 1 - Math.pow(0.0015, dt);
  px += (tx - px) * k; py += (ty - py) * k;
  // 0 at the top of the page, 1 once the hero has scrolled away
  const s = reduce ? 0 : clamp(scrollY / (box.offsetTop + box.offsetHeight));
  const se = s * s * (3 - 2 * s) * (lightStage ? 0.6 : 1); // without a panel, keep the pieces inside the frame
  parts.forEach((p) => {
    if (t > born + p.at) { p.drop.t = 0; }
    p.drop.step(dt);
    const f = reduce ? 0 : Math.sin(t * 1.3 + p.phase) * p.float;
    p.obj.position.copy(p.home).addScaledVector(p.drift, se);
    p.obj.position.y += Math.max(p.drop.x, -0.05) + f;
    p.obj.rotation.set(p.rot0.x + se * p.drift.y * 0.6, p.rot0.y + (reduce ? 0 : Math.sin(t * 0.7 + p.phase) * p.spin) + se * p.drift.x * 0.5, p.rot0.z);
  });
  const a = reduce ? 0.6 : t * 0.9;
  dot.position.set(-0.2 + Math.cos(a) * 0.78, 1.63 + Math.sin(a * 0.7) * 0.18 + se * 1.4, -0.05 + Math.sin(a) * 0.78);
  dot.visible = t > born + 0.8 || reduce;
  root.rotation.y = -0.18 + px * 0.5 + se * 0.6;
  root.rotation.x = py * 0.12;
  R.render(scene, cam);
});
