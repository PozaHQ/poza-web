import * as THREE from 'three';
import land from '../data/concept-land.json';
import boundaries from '../data/hero-lab-boundaries.json';
import { addHistoricalAtmosphere } from './hero-lab-atmosphere';
import { drawHistoricalStill } from './hero-lab-globe-still';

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
  camera.position.set(0, .04, 4.4);
  const globe = new THREE.Group();
  globe.rotation.set(-4 * radians, -18 * radians, 0);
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
    drawHistoricalStill(canvas, Math.max(1, root.clientWidth));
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
  // Translucent body and warm Fresnel shell follow the August source.
  const mask = new THREE.Mesh(new THREE.SphereGeometry(.99, 64, 48), new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:true}));
  globe.add(mask);
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), new THREE.MeshBasicMaterial({color:0x30383d,transparent:true,opacity:.08,depthWrite:false}));
  globe.add(sphere);
  const updateAtmosphere = addHistoricalAtmosphere(scene, globe);
  const boundaryPoints: THREE.Vector3[] = [];
  for (const ring of boundaries) for (let i=1; i<ring.length; i++) boundaryPoints.push(point(ring[i-1][0],ring[i-1][1],1.008),point(ring[i][0],ring[i][1],1.008));
  globe.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(boundaryPoints), new THREE.LineBasicMaterial({color:0xe8e2d4,transparent:true,opacity:.55,depthWrite:false})));
  const textureCanvas = document.createElement('canvas'); textureCanvas.width = textureCanvas.height = 32;
  const ctx = textureCanvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(16, 16, 14, 0, Math.PI * 2); ctx.fill();
  const dotTexture = new THREE.CanvasTexture(textureCanvas);
  const dots = new THREE.BufferGeometry().setFromPoints(land.map(([lon, lat]) => point(lon, lat, 1.004)));
  globe.add(new THREE.Points(dots, new THREE.PointsMaterial({ color: '#d9e5dc', size: .016, map: dotTexture, alphaTest: .2, transparent: true, opacity: .9 })));

  const gridPoints: THREE.Vector3[] = [];
  for (let lat = -60; lat <= 60; lat += 30) for (let lon = -180; lon < 180; lon += 3) gridPoints.push(point(lon, lat, 1.002), point(lon + 3, lat, 1.002));
  for (let lon = -180; lon < 180; lon += 30) for (let lat = -87; lat < 87; lat += 3) gridPoints.push(point(lon, lat, 1.002), point(lon, lat + 3, 1.002));
  globe.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gridPoints), new THREE.LineBasicMaterial({ color: '#d8d2c4', transparent: true, opacity: .09 })));

  let elapsed = 0;
  function render() { if (!destroyed) { updateAtmosphere(elapsed); renderer.render(scene, camera); } }
  function animate(time: number) {
    frame = 0;
    if (destroyed || paused || !visible || document.hidden) return;
    if (previousTime) { const delta=Math.min(time - previousTime, 48); globe.rotation.y += delta / 90000 * Math.PI * 2; elapsed += delta/1000; }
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
