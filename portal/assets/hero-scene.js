// Hero backdrop: a low-poly mountain range that drifts toward the viewer.
// The terrain is displaced in the vertex shader, so the CPU only updates two uniforms per frame.
import {
  WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, ShaderMaterial,
  Mesh, Points, Color, Vector2,
} from './vendor/three.module.min.js';

const canvas = document.querySelector('.hero-canvas');
const hero = document.querySelector('.hero');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

// CSS colours are oklch; let the browser convert them to sRGB through a 1px canvas.
const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
function cssColor(name) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  probe.fillStyle = '#000';
  probe.fillStyle = value;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return new Color(r / 255, g / 255, b / 255);
}

const noise = /* glsl */ `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }
  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m; m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }
  // Ridged peaks that grow toward the back.
  float terrain(vec2 p, float t) {
    vec2 q = vec2(p.x, p.y + t);
    float h = 0.0, amp = 1.0, freq = 0.045;
    for (int i = 0; i < 4; i++) {
      h += amp * (1.0 - abs(snoise(q * freq)));
      amp *= 0.5; freq *= 2.0;
    }
    float depth = smoothstep(-10.0, 38.0, p.y);
    // Low hills under the text on the left, the high range behind the portrait on the right.
    float side = smoothstep(-40.0, 30.0, p.x);
    return h * h * 4.2 * depth * mix(0.22, 1.0, side);
  }
`;

const uniforms = {
  uTime: { value: 0 },
  uLow: { value: new Color() },
  uHigh: { value: new Color() },
  uBg: { value: new Color() },
  uPointSize: { value: 2.0 },
  uFogNear: { value: 20 },
  uFogFar: { value: 95 },
};

const vertex = /* glsl */ `
  ${noise}
  uniform float uTime;
  uniform float uPointSize;
  varying float vHeight;
  varying float vDepth;
  void main() {
    vec3 p = position;
    p.z = terrain(p.xy, uTime);
    vHeight = p.z;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_PointSize = uPointSize * (40.0 / vDepth);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragment = (isPoint) => /* glsl */ `
  uniform vec3 uLow;
  uniform vec3 uHigh;
  uniform vec3 uBg;
  uniform float uFogNear;
  uniform float uFogFar;
  varying float vHeight;
  varying float vDepth;
  void main() {
    ${isPoint ? 'if (length(gl_PointCoord - 0.5) > 0.5) discard;' : ''}
    vec3 col = mix(uLow, uHigh, smoothstep(3.0, 14.0, vHeight));
    float fog = smoothstep(uFogNear, uFogFar, vDepth);
    gl_FragColor = vec4(mix(col, uBg, fog), ${isPoint ? '1.0' : '0.55'} * (1.0 - fog));
  }
`;

function start() {
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (e) {
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));

  const scene = new Scene();
  const camera = new PerspectiveCamera(55, 1, 0.1, 200);
  const base = { x: 0, y: 6, z: 26 };
  camera.position.set(base.x, base.y, base.z);
  camera.lookAt(0, 5, -20);

  // The plane stays in xy for the shader (z is height); rotating the meshes lays it on the floor,
  // so local +y points away from the camera.
  const geometry = new PlaneGeometry(150, 110, 110, 80);
  const wire = new Mesh(geometry, new ShaderMaterial({
    uniforms, vertexShader: vertex, fragmentShader: fragment(false),
    wireframe: true, transparent: true, depthWrite: false,
  }));
  const dots = new Points(geometry, new ShaderMaterial({
    uniforms, vertexShader: vertex, fragmentShader: fragment(true), transparent: true,
  }));
  wire.rotation.x = dots.rotation.x = -Math.PI / 2;
  scene.add(wire, dots);

  function paint() {
    uniforms.uLow.value.copy(cssColor('--line'));
    uniforms.uHigh.value.copy(cssColor('--accent'));
    uniforms.uBg.value.copy(cssColor('--bg'));
  }
  paint();
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { paint(); frame(); });

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Narrow screens see less of the range, so pull back a little.
    camera.position.z = base.z + (width < 720 ? 10 : 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(() => { resize(); frame(); }).observe(canvas);
  resize();

  // Pointer parallax eases toward the cursor; it never drives the scene directly.
  const target = new Vector2();
  const eased = new Vector2();
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    target.set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
  });
  hero.addEventListener('pointerleave', () => target.set(0, 0));

  let visible = true;
  let running = false;
  let last = performance.now();

  function frame() {
    eased.lerp(target, 0.04);
    camera.position.x = base.x + eased.x * 6;
    camera.position.y = base.y - eased.y * 2.5;
    camera.lookAt(eased.x * 4, 5, -20);
    renderer.render(scene, camera);
  }
  function loop(now) {
    if (!running) return;
    uniforms.uTime.value += Math.min(now - last, 50) * 0.0016;
    last = now;
    frame();
    requestAnimationFrame(loop);
  }
  function update() {
    const should = visible && !document.hidden && !reduceMotion.matches;
    if (should && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
    if (!should) { running = false; frame(); }
  }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(hero);
  document.addEventListener('visibilitychange', update);
  reduceMotion.addEventListener('change', update);

  frame();
  update();
  canvas.classList.add('ready');
}

start();
