import * as THREE from 'three';
import land from '../data/concept-land.json';

const radians = Math.PI / 180;
const point = (lon: number, lat: number, radius = 1) => new THREE.Vector3(
  radius * Math.cos(lat * radians) * Math.sin(lon * radians),
  radius * Math.sin(lat * radians),
  radius * Math.cos(lat * radians) * Math.cos(lon * radians),
);

/** A slow geographic globe with no prices, badges or product claims. */
export function mountConceptGlobe(root: HTMLElement) {
  if (root.dataset.globeState) return;
  let canvas = root.querySelector<HTMLCanvasElement>('canvas')!;
  const button = root.querySelector<HTMLButtonElement>('[data-globe-motion]');
  const still = root.dataset.still === 'true';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = still || reducedMotion.matches;
  let visible = false;
  let frame = 0;
  let previousTime = 0;
  let destroyed = false;
  let renderer: THREE.WebGLRenderer;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 20);
  camera.position.z = 3.95;
  const globe = new THREE.Group();
  globe.rotation.set(-.06, -.38, -.18);
  scene.add(globe);

  function drawFallback() {
    root.dataset.globeState = 'fallback';
    root.dataset.motion = 'paused';
    if (button) button.hidden = true;
    // A fresh canvas is necessary if this element previously held WebGL.
    const replacement = document.createElement('canvas');
    replacement.setAttribute('data-concept-globe-canvas', '');
    canvas.replaceWith(replacement);
    canvas = replacement;
    const context = canvas.getContext('2d');
    if (!context) return;
    const size = Math.max(1, root.clientWidth);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * ratio); canvas.height = Math.round(size * ratio);
    context.scale(ratio, ratio);
    const center = size / 2, radius = size * .426;
    const gradient = context.createRadialGradient(size * .35, size * .3, 0, center, center, radius);
    gradient.addColorStop(0, '#faf6e8'); gradient.addColorStop(.8, '#e0e1cf'); gradient.addColorStop(1, '#c6d3c3');
    context.fillStyle = gradient; context.beginPath(); context.arc(center, center, radius, 0, Math.PI * 2); context.fill();
    globe.updateMatrix();
    for (const [lon, lat] of land) {
      const dot = point(lon, lat).applyMatrix4(globe.matrix);
      if (dot.z < 0) continue;
      context.globalAlpha = .25 + dot.z * .65;
      context.fillStyle = '#456e69';
      context.beginPath(); context.arc(center + dot.x * radius, center - dot.y * radius, Math.max(.8, size * .003), 0, Math.PI * 2); context.fill();
    }
    context.globalAlpha = 1;
  }

  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    drawFallback();
    const resize = new ResizeObserver(drawFallback);
    resize.observe(root);
    window.addEventListener('pagehide', event => { if (!event.persisted) resize.disconnect(); });
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(.991, 48, 32), new THREE.MeshStandardMaterial({ color: '#d4e3df', roughness: .88, metalness: 0 }));
  globe.add(sphere);
  scene.add(new THREE.AmbientLight('#ffffff', 1.35));
  const light = new THREE.DirectionalLight('#ffffff', 1.85); light.position.set(-3, 4, 5); scene.add(light);
  const fill = new THREE.DirectionalLight('#9abcd0', .6); fill.position.set(3, -1, 2); scene.add(fill);

  const textureCanvas = document.createElement('canvas'); textureCanvas.width = textureCanvas.height = 32;
  const ctx = textureCanvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(16, 16, 14, 0, Math.PI * 2); ctx.fill();
  const dotTexture = new THREE.CanvasTexture(textureCanvas);
  const dots = new THREE.BufferGeometry().setFromPoints(land.map(([lon, lat]) => point(lon, lat, 1.004)));
  globe.add(new THREE.Points(dots, new THREE.PointsMaterial({ color: '#325f59', size: .023, map: dotTexture, alphaTest: .2, transparent: true, opacity: .9 })));

  const gridPoints: THREE.Vector3[] = [];
  for (let lat = -60; lat <= 60; lat += 30) for (let lon = -180; lon < 180; lon += 3) gridPoints.push(point(lon, lat, 1.002), point(lon + 3, lat, 1.002));
  for (let lon = -180; lon < 180; lon += 30) for (let lat = -87; lat < 87; lat += 3) gridPoints.push(point(lon, lat, 1.002), point(lon, lat + 3, 1.002));
  globe.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gridPoints), new THREE.LineBasicMaterial({ color: '#5e8374', transparent: true, opacity: .13 })));
  // Two unlabelled routes keep the connection idea without claiming coverage.
  const routes = [[18.42, -33.92, -.12, 51.5], [3.38, 6.52, 36.82, -1.29]];
  for (const [lon1, lat1, lon2, lat2] of routes) {
    const from = point(lon1, lat1), to = point(lon2, lat2);
    const path = Array.from({ length: 65 }, (_, i) => from.clone().lerp(to, i / 64).normalize().multiplyScalar(1.013 + Math.sin(i / 64 * Math.PI) * .13));
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(path), new THREE.LineBasicMaterial({ color: '#b77941', transparent: true, opacity: .55 })));
  }

  function render() { if (!destroyed) renderer.render(scene, camera); }
  function animate(time: number) {
    frame = 0;
    if (destroyed || paused || !visible || document.hidden) return;
    if (previousTime) globe.rotation.y += Math.min(time - previousTime, 48) / 90000 * Math.PI * 2;
    previousTime = time;
    render();
    frame = requestAnimationFrame(animate);
  }
  function syncMotion() {
    cancelAnimationFrame(frame); frame = 0; previousTime = 0;
    const running = !paused && visible && !document.hidden;
    root.dataset.motion = running ? 'playing' : 'paused';
    if (button) {
      button.hidden = still;
      button.textContent = paused ? 'Play globe' : 'Pause globe';
      button.setAttribute('aria-label', paused ? 'Play globe rotation' : 'Pause globe rotation');
    }
    if (running) frame = requestAnimationFrame(animate);
  }
  function resize() {
    const size = Math.max(1, canvas.clientWidth);
    renderer.setSize(size, size, false); render();
  }
  const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(root);
  const intersection = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; syncMotion(); }, { threshold: .1 }); intersection.observe(root);
  const changePreference = () => { paused = still || reducedMotion.matches; syncMotion(); };
  const toggle = () => { paused = !paused; syncMotion(); };
  button?.addEventListener('click', toggle);
  reducedMotion.addEventListener('change', changePreference);
  document.addEventListener('visibilitychange', syncMotion);
  root.dataset.globeState = 'webgl';
  resize(); syncMotion();
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault(); destroy(); drawFallback();
  }, { once: true });
  function destroy() {
    destroyed = true; cancelAnimationFrame(frame);
    resizeObserver.disconnect(); intersection.disconnect();
    button?.removeEventListener('click', toggle);
    reducedMotion.removeEventListener('change', changePreference);
    document.removeEventListener('visibilitychange', syncMotion);
    scene.traverse(object => {
      const mesh = object as THREE.Mesh;
      mesh.geometry?.dispose();
      if (mesh.material) (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach(material => material.dispose());
    });
    dotTexture.dispose(); renderer.dispose();
  }
  // Preserve controls and drawing when Back restores this page from bfcache.
  window.addEventListener('pagehide', event => { if (!event.persisted) destroy(); });
}
