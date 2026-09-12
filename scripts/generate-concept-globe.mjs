// Natural Earth geography via the existing world-atlas package. Generate once
// at development time so mobile browsers do not parse and sample a world map.
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
const atlas = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/land-110m.json', import.meta.url), 'utf8'));
const land = feature(atlas, atlas.objects.land);
const features = land.type === 'FeatureCollection' ? land.features : [land];
const polygons = features.flatMap(({ geometry }) => geometry.type === 'MultiPolygon' ? geometry.coordinates : [geometry.coordinates]);
function inside(point, ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > point[1]) !== (yj > point[1]) && point[0] < (xj - xi) * (point[1] - yi) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
const points = [];
for (let lat = -55; lat <= 81; lat += 2.1) {
  const step = 2.1 / Math.cos(lat * Math.PI / 180);
  for (let lon = -180; lon < 180; lon += step) {
    if (polygons.some(p => inside([lon, lat], p[0]) && !p.slice(1).some(ring => inside([lon, lat], ring)))) points.push([+lon.toFixed(2), +lat.toFixed(2)]);
  }
}
writeFileSync(new URL('../src/data/concept-land.json', import.meta.url), JSON.stringify(points) + '\n');
console.log(`Generated ${points.length} geographic dots.`);
