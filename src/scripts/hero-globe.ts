import * as THREE from "three";
import type {
  Feature,
  FeatureCollection,
  MultiPolygon,
  Polygon,
  Position,
} from "geojson";
import type { Topology } from "topojson-specification";

type CountryGeometry = Polygon | MultiPolygon;
type Country = Feature<CountryGeometry>;

const canvas = document.querySelector<HTMLCanvasElement>("[data-poza-globe]");

if (!canvas) {
  // No globe on this page — release the preloader immediately.
  (window as unknown as { __pozaGlobeReady?: boolean }).__pozaGlobeReady = true;
  window.dispatchEvent(new CustomEvent("poza:globe-ready"));
}

if (canvas) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const africaCountryIds = new Set([
    12, 24, 72, 108, 120, 132, 140, 148, 174, 178, 180, 204, 226, 231,
    232, 262, 266, 270, 288, 324, 384, 404, 426, 430, 434, 450, 454, 466,
    478, 480, 504, 508, 516, 562, 566, 624, 646, 678, 686, 690, 694, 706,
    710, 716, 728, 729, 732, 748, 768, 788, 800, 818, 834, 854, 894,
  ]);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.04, 4.8);

  const globe = new THREE.Group();
  const globeBaseRotationY = THREE.MathUtils.degToRad(-18);
  const globeRotationSpeed = (Math.PI * 2) / 15;
  globe.rotation.set(THREE.MathUtils.degToRad(-4), globeBaseRotationY, 0);
  scene.add(globe);

  const toSphere = (longitude: number, latitude: number, radius: number) => {
    const phi = THREE.MathUtils.degToRad(latitude);
    const theta = THREE.MathUtils.degToRad(longitude);
    return new THREE.Vector3(
      radius * Math.cos(phi) * Math.sin(theta),
      radius * Math.sin(phi),
      radius * Math.cos(phi) * Math.cos(theta),
    );
  };

  const forEachRing = (
    geometry: CountryGeometry,
    visit: (ring: Position[]) => void,
  ) => {
    if (geometry.type === "Polygon") {
      geometry.coordinates.forEach(visit);
      return;
    }
    geometry.coordinates.forEach((polygon) => polygon.forEach(visit));
  };

  const boundaryGeometry = (selectedCountries: Country[], radius: number) => {
    const positions: number[] = [];
    selectedCountries.forEach((country) => {
      forEachRing(country.geometry, (ring) => {
        for (let index = 1; index < ring.length; index += 1) {
          const start = toSphere(ring[index - 1][0], ring[index - 1][1], radius);
          const end = toSphere(ring[index][0], ring[index][1], radius);
          positions.push(start.x, start.y, start.z, end.x, end.y, end.z);
        }
      });
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    return geometry;
  };

  const graticuleGeometry = () => {
    const positions: number[] = [];
    const appendLine = (points: THREE.Vector3[]) => {
      for (let index = 1; index < points.length; index += 1) {
        positions.push(...points[index - 1].toArray(), ...points[index].toArray());
      }
    };
    for (let latitude = -60; latitude <= 60; latitude += 20) {
      const line: THREE.Vector3[] = [];
      for (let longitude = -180; longitude <= 180; longitude += 4) {
        line.push(toSphere(longitude, latitude, 1.003));
      }
      appendLine(line);
    }
    for (let longitude = -180; longitude < 180; longitude += 20) {
      const line: THREE.Vector3[] = [];
      for (let latitude = -88; latitude <= 88; latitude += 4) {
        line.push(toSphere(longitude, latitude, 1.003));
      }
      appendLine(line);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    return geometry;
  };

  const sphereGeometry = new THREE.SphereGeometry(1, 96, 64);
  const depthMask = new THREE.Mesh(
    sphereGeometry,
    new THREE.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: true,
    }),
  );
  depthMask.renderOrder = 0;
  globe.add(depthMask);

  const globeBody = new THREE.Mesh(
    sphereGeometry,
    new THREE.MeshBasicMaterial({
      color: 0x30383d,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
    }),
  );
  globeBody.renderOrder = 1;
  globe.add(globeBody);

  const shell = new THREE.Mesh(
    sphereGeometry,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vWorldPosition;
        void main() {
          vNormal = normalize(mat3(modelMatrix) * normal);
          vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vWorldPosition;
        void main() {
          vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
          float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDirection), 0.0), 2.2);
          vec3 edge = vec3(0.88, 0.85, 0.78);
          vec3 center = vec3(0.27, 0.26, 0.23);
          gl_FragColor = vec4(mix(center, edge, fresnel), 0.014 + fresnel * 0.24);
        }
      `,
    }),
  );
  shell.renderOrder = 1;
  globe.add(shell);

  const graticule = new THREE.LineSegments(
    graticuleGeometry(),
    new THREE.LineBasicMaterial({
      color: 0xd8d2c4,
      transparent: true,
      opacity: 0.09,
      depthWrite: false,
    }),
  );
  graticule.renderOrder = 2;
  globe.add(graticule);

  const pointInRing = (longitude: number, latitude: number, ring: Position[]) => {
    let inside = false;
    for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index++) {
      const [x, y] = ring[index];
      const [previousX, previousY] = ring[previous];
      const crosses =
        y > latitude !== previousY > latitude &&
        longitude <
          ((previousX - x) * (latitude - y)) / (previousY - y) + x;
      if (crosses) inside = !inside;
    }
    return inside;
  };

  const pointInPolygon = (
    longitude: number,
    latitude: number,
    polygon: Position[][],
  ) =>
    pointInRing(longitude, latitude, polygon[0]) &&
    !polygon.slice(1).some((hole) => pointInRing(longitude, latitude, hole));

  const pointInCountry = (
    longitude: number,
    latitude: number,
    country: Country,
  ) => {
    const { geometry } = country;
    if (geometry.type === "Polygon") {
      return pointInPolygon(longitude, latitude, geometry.coordinates);
    }
    return geometry.coordinates.some((polygon) =>
      pointInPolygon(longitude, latitude, polygon),
    );
  };

  let seed = 20260729;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Warm-white/gold palette: distant but legible, matching the sunset grade.
  const cyan = new THREE.Color(0xf1ece1);
  const worldCyan = new THREE.Color(0xded7c8);
  const worldPale = new THREE.Color(0xf5f1e8);
  const gold = new THREE.Color(0xd8b878);
  const pale = new THREE.Color(0xf7f4ec);

  const dotMaterial = (pointSize: number, edgeStart: number, alpha: number) =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      uniforms: {
        pointSize: { value: pointSize },
      },
      vertexShader: `
        uniform float pointSize;
        varying vec3 vColor;
        void main() {
          vColor = color;
          vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = pointSize * (4.8 / -viewPosition.z);
          gl_Position = projectionMatrix * viewPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float distanceFromCenter = distance(gl_PointCoord, vec2(0.5));
          if (distanceFromCenter > 0.48) discard;
          float edge = 1.0 - smoothstep(${edgeStart.toFixed(2)}, 0.48, distanceFromCenter);
          gl_FragColor = vec4(vColor, edge * ${alpha.toFixed(2)});
        }
      `,
    });
  const africaPointsMaterial = dotMaterial(2.3, 0.36, 0.7);
  const worldPointsMaterial = dotMaterial(2.15, 0.34, 0.66);

  const addDots = (
    positions: number[],
    colors: number[],
    material: THREE.ShaderMaterial,
  ) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    geometry.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(colors, 3),
    );
    const points = new THREE.Points(geometry, material);
    points.renderOrder = 4;
    globe.add(points);
  };

  const routeCoordinates = [
    [[3.38, 6.52], [36.82, -1.29]],
    [[36.82, -1.29], [28.05, -26.2]],
    [[18.42, -33.92], [3.38, 6.52]],
    [[-0.19, 5.56], [31.24, 30.04]],
    [[30.06, -1.95], [38.75, 9.03]],
    [[28.05, -26.2], [31.24, 30.04]],
  ] as const;
  const routeCurves: THREE.QuadraticBezierCurve3[] = [];
  const packetGeometry = new THREE.SphereGeometry(0.012, 10, 8);
  const packets: THREE.Mesh[] = [];

  routeCoordinates.forEach(([startCoordinate, endCoordinate], index) => {
    const start = toSphere(startCoordinate[0], startCoordinate[1], 1.032);
    const end = toSphere(endCoordinate[0], endCoordinate[1], 1.032);
    const control = start.clone().add(end).normalize().multiplyScalar(1.085);
    const curve = new THREE.QuadraticBezierCurve3(start, control, end);
    routeCurves.push(curve);
    const route = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)),
      new THREE.LineBasicMaterial({
        color: 0xe9dfc9,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      }),
    );
    route.renderOrder = 6;
    globe.add(route);

    const packet = new THREE.Mesh(
      packetGeometry,
      new THREE.MeshBasicMaterial({
        color: 0xf6efdd,
      }),
    );
    packet.renderOrder = 7;
    packets.push(packet);
    globe.add(packet);
  });

  // Circuit-board traces: Manhattan-routed runs along the lat/long grid
  // between hub cities, with bright node dots at hubs and corner vias.
  // Densest over Africa; a few quiet runs on the other continents.
  const circuitHubs: Record<string, readonly [number, number]> = {
    dakar: [-17.45, 14.69],
    accra: [-0.19, 5.56],
    lagos: [3.38, 6.52],
    kigali: [30.06, -1.95],
    nairobi: [36.82, -1.29],
    addis: [38.75, 9.03],
    cairo: [31.24, 30.04],
    lusaka: [28.28, -15.42],
    harare: [31.05, -17.83],
    gaborone: [25.9, -24.65],
    johannesburg: [28.05, -26.2],
    capetown: [18.42, -33.92],
    london: [-0.13, 51.51],
    paris: [2.35, 48.86],
    frankfurt: [8.68, 50.11],
    dubai: [55.27, 25.2],
    mumbai: [72.88, 19.08],
    singapore: [103.85, 1.35],
    hongkong: [114.17, 22.32],
    newyork: [-74.01, 40.71],
    toronto: [-79.38, 43.65],
    saopaulo: [-46.63, -23.55],
    buenosaires: [-58.38, -34.6],
  };
  const circuitLinks: ReadonlyArray<readonly [string, string]> = [
    ["dakar", "accra"],
    ["accra", "lagos"],
    ["lagos", "kigali"],
    ["kigali", "nairobi"],
    ["nairobi", "addis"],
    ["addis", "cairo"],
    ["kigali", "lusaka"],
    ["lusaka", "harare"],
    ["harare", "johannesburg"],
    ["johannesburg", "gaborone"],
    ["johannesburg", "capetown"],
    ["london", "paris"],
    ["paris", "frankfurt"],
    ["dubai", "mumbai"],
    ["singapore", "hongkong"],
    ["newyork", "toronto"],
    ["saopaulo", "buenosaires"],
  ];

  const circuitRadius = 1.012;
  const circuitPositions: number[] = [];
  const appendCircuitRun = (
    from: readonly [number, number],
    to: readonly [number, number],
  ) => {
    const push = (a: THREE.Vector3, b: THREE.Vector3) => {
      circuitPositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
    };
    let previous = toSphere(from[0], from[1], circuitRadius);
    const lonSteps = Math.max(2, Math.ceil(Math.abs(to[0] - from[0]) / 3));
    for (let step = 1; step <= lonSteps; step += 1) {
      const point = toSphere(
        from[0] + ((to[0] - from[0]) * step) / lonSteps,
        from[1],
        circuitRadius,
      );
      push(previous, point);
      previous = point;
    }
    const latSteps = Math.max(2, Math.ceil(Math.abs(to[1] - from[1]) / 3));
    for (let step = 1; step <= latSteps; step += 1) {
      const point = toSphere(
        to[0],
        from[1] + ((to[1] - from[1]) * step) / latSteps,
        circuitRadius,
      );
      push(previous, point);
      previous = point;
    }
  };

  const circuitNodePositions: number[] = [];
  const circuitNodeColors: number[] = [];
  const addCircuitNode = (lon: number, lat: number, color: THREE.Color) => {
    const point = toSphere(lon, lat, circuitRadius + 0.004);
    circuitNodePositions.push(point.x, point.y, point.z);
    circuitNodeColors.push(color.r, color.g, color.b);
  };

  circuitLinks.forEach(([fromKey, toKey]) => {
    const from = circuitHubs[fromKey];
    const to = circuitHubs[toKey];
    appendCircuitRun(from, to);
    addCircuitNode(to[0], from[1], gold); // corner via
  });
  Object.values(circuitHubs).forEach(([lon, lat], index) => {
    addCircuitNode(lon, lat, index % 3 === 0 ? gold : pale);
  });

  const circuitGeometry = new THREE.BufferGeometry();
  circuitGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(circuitPositions, 3),
  );
  const circuitTraces = new THREE.LineSegments(
    circuitGeometry,
    new THREE.LineBasicMaterial({
      color: 0xeadfc4,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    }),
  );
  circuitTraces.renderOrder = 5;
  globe.add(circuitTraces);

  const circuitNodeMaterial = dotMaterial(3.4, 0.22, 0.95);
  const circuitNodeGeometry = new THREE.BufferGeometry();
  circuitNodeGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(circuitNodePositions, 3),
  );
  circuitNodeGeometry.setAttribute(
    "color",
    new THREE.Float32BufferAttribute(circuitNodeColors, 3),
  );
  const circuitNodes = new THREE.Points(circuitNodeGeometry, circuitNodeMaterial);
  circuitNodes.renderOrder = 6;
  globe.add(circuitNodes);

  const shieldUniforms = {
    time: { value: 0 },
    color: { value: new THREE.Color(0xdcd6c8) },
    warmColor: { value: new THREE.Color(0xd6bd8c) },
    accentColor: { value: new THREE.Color(0xc4b294) },
    successColor: { value: new THREE.Color(0xe4dfd2) },
  };
  const atmosphericShield = new THREE.Mesh(
    new THREE.SphereGeometry(1.26, 128, 96),
    new THREE.ShaderMaterial({
      uniforms: shieldUniforms,
      transparent: true,
      side: THREE.FrontSide,
      blending: THREE.NormalBlending,
      depthTest: true,
      depthWrite: false,
      vertexShader: `
        varying vec3 localPosition;
        varying vec3 worldNormal;
        varying vec3 worldPosition;

        void main() {
          localPosition = position;
          worldNormal = normalize(normalMatrix * normal);
          worldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform vec3 color;
        uniform vec3 warmColor;
        uniform vec3 accentColor;
        uniform vec3 successColor;
        varying vec3 localPosition;
        varying vec3 worldNormal;
        varying vec3 worldPosition;

        float hash(vec2 value) {
          return fract(sin(dot(value, vec2(127.1, 311.7))) * 43758.5453);
        }

        float noise(vec2 value) {
          vec2 cell = floor(value);
          vec2 blend = fract(value);
          blend = blend * blend * (3.0 - 2.0 * blend);
          return mix(
            mix(hash(cell), hash(cell + vec2(1.0, 0.0)), blend.x),
            mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), blend.x),
            blend.y
          );
        }

        void main() {
          vec3 direction = normalize(localPosition);
          float longitude = atan(direction.z, direction.x);
          float latitude = asin(clamp(direction.y, -1.0, 1.0));
          float flowCenter = sin(longitude * 2.0 + time * 0.055) * 0.075
            + sin(longitude * 5.0 - time * 0.035) * 0.025;
          float distanceFromFlow = abs(latitude - flowCenter);
          float cloudNoise = noise(vec2(longitude * 2.8 - time * 0.018, latitude * 7.0));
          float fineNoise = noise(vec2(longitude * 9.0 + time * 0.035, latitude * 23.0));
          float broadFlow = (1.0 - smoothstep(0.08, 0.48, distanceFromFlow))
            * mix(0.45, 1.0, cloudNoise);
          float upperCurrent = 1.0 - smoothstep(
            0.035,
            0.115,
            abs(latitude - flowCenter - 0.13 - sin(longitude * 4.0 + time * 0.04) * 0.065)
          );
          float centerCurrent = 1.0 - smoothstep(
            0.045,
            0.145,
            abs(latitude - flowCenter + sin(longitude * 3.0 - time * 0.03) * 0.045)
          );
          float lowerCurrent = 1.0 - smoothstep(
            0.03,
            0.1,
            abs(latitude - flowCenter + 0.16 - sin(longitude * 5.0 + time * 0.025) * 0.075)
          );
          vec3 viewDirection = normalize(cameraPosition - worldPosition);
          float facing = max(dot(normalize(worldNormal), viewDirection), 0.0);
          float fresnel = pow(1.0 - facing, 2.25);
          float globalMist = 0.024 + cloudNoise * 0.018 + fineNoise * 0.008;
          float alpha = globalMist
            + broadFlow * 0.055
            + upperCurrent * 0.035
            + centerCurrent * 0.045
            + lowerCurrent * 0.028
            + fresnel * 0.12;
          vec3 coolColor = mix(
            color,
            vec3(0.92, 0.94, 0.95),
            fresnel * 0.48 + upperCurrent * 0.24 + fineNoise * 0.08
          );
          coolColor = mix(coolColor, successColor, upperCurrent * 0.12);
          vec3 warmCurrent = mix(warmColor, accentColor, 0.28);
          vec3 finalColor = mix(coolColor, warmCurrent, lowerCurrent * 0.26);
          gl_FragColor = vec4(finalColor, alpha);
        }
      `,
    }),
  );
  atmosphericShield.renderOrder = 8;
  scene.add(atmosphericShield);

  const shieldCurrent = new THREE.Mesh(
    new THREE.SphereGeometry(1.11, 128, 72),
    new THREE.ShaderMaterial({
      uniforms: shieldUniforms,
      transparent: true,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      vertexShader: `
        varying vec3 localPosition;

        void main() {
          localPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform vec3 color;
        uniform vec3 warmColor;
        uniform vec3 accentColor;
        uniform vec3 successColor;
        varying vec3 localPosition;

        float hash(vec2 value) {
          return fract(sin(dot(value, vec2(127.1, 311.7))) * 43758.5453);
        }

        float noise(vec2 value) {
          vec2 cell = floor(value);
          vec2 blend = fract(value);
          blend = blend * blend * (3.0 - 2.0 * blend);
          return mix(
            mix(hash(cell), hash(cell + vec2(1.0, 0.0)), blend.x),
            mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), blend.x),
            blend.y
          );
        }

        void main() {
          vec3 direction = normalize(localPosition);
          float longitude = atan(direction.z, direction.x);
          float latitude = asin(clamp(direction.y, -1.0, 1.0));
          float center = sin(longitude * 2.0 + time * 0.065) * 0.085
            + sin(longitude * 5.0 - time * 0.04) * 0.035;
          float cloudNoise = noise(vec2(longitude * 3.4 - time * 0.025, latitude * 10.0));
          float fineNoise = noise(vec2(longitude * 11.0 + time * 0.045, latitude * 28.0));
          float body = (1.0 - smoothstep(0.08, 0.4, abs(latitude - center)))
            * mix(0.32, 1.0, cloudNoise);
          float upperStrand = 1.0 - smoothstep(
            0.025,
            0.09,
            abs(latitude - center - 0.12 - sin(longitude * 4.0 + time * 0.035) * 0.055)
          );
          float lowerStrand = 1.0 - smoothstep(
            0.03,
            0.105,
            abs(latitude - center + 0.14 - sin(longitude * 6.0 - time * 0.03) * 0.065)
          );
          float brokenFlow = mix(0.42, 1.0, fineNoise);
          float alpha = body * 0.055
            + upperStrand * brokenFlow * 0.19
            + lowerStrand * brokenFlow * 0.14;
          vec3 coolCurrent = mix(color, vec3(0.93, 0.95, 0.96), upperStrand * 0.55);
          coolCurrent = mix(coolCurrent, successColor, upperStrand * 0.22);
          vec3 warmCurrent = mix(warmColor, accentColor, 0.42);
          vec3 finalColor = mix(coolCurrent, warmCurrent, lowerStrand * 0.52);
          gl_FragColor = vec4(finalColor, alpha);
        }
      `,
    }),
  );
  shieldCurrent.renderOrder = 9;
  scene.add(shieldCurrent);

  // "Sphere of influence": one frosted-glass ticker band wrapping the globe.
  // Symbols span currencies, equities, crypto, commodities, and an African
  // index, each with a small drawn icon where one is recognisable.
  const tickerItems = [
    { symbol: "POZA", change: "+0.54%", tone: "gold", brand: true, icon: "poza" },
    { symbol: "USD", change: "+0.21%", tone: "up", brand: false, icon: "usd" },
    { symbol: "EUR", change: "+0.18%", tone: "up", brand: false, icon: "eur" },
    { symbol: "GBP", change: "+0.12%", tone: "up", brand: false, icon: "gbp" },
    { symbol: "BTC", change: "+1.23%", tone: "up", brand: false, icon: "btc" },
    { symbol: "ETH", change: "+0.85%", tone: "up", brand: false, icon: "eth" },
    { symbol: "AAPL", change: "+0.52%", tone: "up", brand: false, icon: "aapl" },
    { symbol: "TSLA", change: "+1.10%", tone: "up", brand: false, icon: "tsla" },
    { symbol: "GOLD", change: "+0.41%", tone: "gold", brand: false, icon: "gold" },
    { symbol: "MSCI AFRICA", change: "+0.34%", tone: "up", brand: false, icon: null },
  ] as const;

  const drawBadgeIcon = (
    context: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    fill: string,
    glyph: string,
  ) => {
    context.save();
    context.shadowBlur = 0;
    context.fillStyle = fill;
    context.beginPath();
    context.arc(cx, cy, r, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#ffffff";
    context.font = `800 ${Math.round(r * 1.3)}px Arial, sans-serif`;
    context.textAlign = "center";
    context.fillText(glyph, cx, cy + 1);
    context.restore();
  };

  const drawPozaIcon = (
    context: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
  ) => {
    context.save();
    context.shadowBlur = 0;
    context.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 3;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      i === 0 ? context.moveTo(x, y) : context.lineTo(x, y);
    }
    context.closePath();
    context.fillStyle = "rgba(20, 26, 30, 0.85)";
    context.fill();
    context.lineWidth = 3;
    context.strokeStyle = "#e3ba70";
    context.stroke();
    context.fillStyle = "#e3ba70";
    context.font = `800 ${Math.round(r * 1.15)}px Georgia, serif`;
    context.textAlign = "center";
    context.fillText("P", cx, cy + 1);
    context.restore();
  };

  const drawEthIcon = (
    context: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
  ) => {
    context.save();
    context.shadowBlur = 0;
    context.fillStyle = "#c9d4ea";
    context.beginPath();
    context.moveTo(cx, cy - r);
    context.lineTo(cx + r * 0.66, cy);
    context.lineTo(cx, cy + r);
    context.lineTo(cx - r * 0.66, cy);
    context.closePath();
    context.fill();
    context.fillStyle = "#8fa1c7";
    context.beginPath();
    context.moveTo(cx, cy - r);
    context.lineTo(cx + r * 0.66, cy);
    context.lineTo(cx, cy + r);
    context.closePath();
    context.fill();
    context.restore();
  };

  const drawAppleIcon = (
    context: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
  ) => {
    // Drawn on a scratch canvas so the bite can be erased without
    // punching a hole in the band texture underneath.
    const size = Math.ceil(r * 2.4);
    const scratch = document.createElement("canvas");
    scratch.width = size;
    scratch.height = size;
    const g = scratch.getContext("2d");
    if (!g) return;
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.ellipse(size * 0.5, size * 0.6, size * 0.34, size * 0.34, 0, 0, Math.PI * 2);
    g.fill();
    g.globalCompositeOperation = "destination-out";
    g.beginPath();
    g.arc(size * 0.94, size * 0.52, size * 0.2, 0, Math.PI * 2);
    g.fill();
    g.globalCompositeOperation = "source-over";
    g.beginPath();
    g.ellipse(size * 0.58, size * 0.18, size * 0.14, size * 0.075, -0.75, 0, Math.PI * 2);
    g.fill();
    context.save();
    context.shadowBlur = 0;
    context.drawImage(scratch, cx - size / 2, cy - size / 2);
    context.restore();
  };

  const drawGoldIcon = (
    context: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
  ) => {
    context.save();
    context.shadowBlur = 0;
    const ingot = (x: number, y: number, w: number, h: number) => {
      context.beginPath();
      context.moveTo(x - w * 0.36, y - h * 0.5);
      context.lineTo(x + w * 0.36, y - h * 0.5);
      context.lineTo(x + w * 0.5, y + h * 0.5);
      context.lineTo(x - w * 0.5, y + h * 0.5);
      context.closePath();
      context.fill();
    };
    const w = r * 1.3;
    const h = r * 0.72;
    context.fillStyle = "#e0b654";
    ingot(cx - w * 0.55, cy + h * 0.55, w, h);
    ingot(cx + w * 0.55, cy + h * 0.55, w, h);
    context.fillStyle = "#eccb74";
    ingot(cx, cy - h * 0.55, w, h);
    context.restore();
  };

  const drawTickerIcon = (
    context: CanvasRenderingContext2D,
    icon: string,
    cx: number,
    cy: number,
    r: number,
  ) => {
    switch (icon) {
      case "poza":
        return drawPozaIcon(context, cx, cy, r);
      case "usd":
        return drawBadgeIcon(context, cx, cy, r, "#3d5a99", "$");
      case "eur":
        return drawBadgeIcon(context, cx, cy, r, "#4668a8", "\u20ac");
      case "gbp":
        return drawBadgeIcon(context, cx, cy, r, "#5b4a9e", "\u00a3");
      case "btc":
        return drawBadgeIcon(context, cx, cy, r, "#f7931a", "\u20bf");
      case "eth":
        return drawEthIcon(context, cx, cy, r);
      case "aapl":
        return drawAppleIcon(context, cx, cy, r);
      case "tsla":
        return drawBadgeIcon(context, cx, cy, r, "#c22e2e", "T");
      case "gold":
        return drawGoldIcon(context, cx, cy, r);
    }
  };

  const createInfluenceTexture = () => {
    const bandCanvas = document.createElement("canvas");
    bandCanvas.width = 4096;
    bandCanvas.height = 128;
    const context = bandCanvas.getContext("2d");
    if (!context) return null;

    // Neutral charcoal glass: airy gray-white edges with a faint dark core
    // so the type keeps contrast without the band reading as solid material.
    const background = context.createLinearGradient(0, 0, 0, bandCanvas.height);
    background.addColorStop(0, "rgba(224, 230, 235, 0.28)");
    background.addColorStop(0.18, "rgba(122, 133, 142, 0.26)");
    background.addColorStop(0.4, "rgba(16, 21, 26, 0.58)");
    background.addColorStop(0.6, "rgba(16, 21, 26, 0.58)");
    background.addColorStop(0.82, "rgba(122, 133, 142, 0.26)");
    background.addColorStop(1, "rgba(224, 230, 235, 0.28)");
    context.fillStyle = background;
    context.fillRect(0, 0, bandCanvas.width, bandCanvas.height);

    // Glass sheen across the upper third.
    const sheen = context.createLinearGradient(0, 8, 0, 52);
    sheen.addColorStop(0, "rgba(255, 255, 255, 0.16)");
    sheen.addColorStop(1, "rgba(255, 255, 255, 0.0)");
    context.fillStyle = sheen;
    context.fillRect(0, 8, bandCanvas.width, 44);

    // Bright rim edges catching the light.
    context.fillStyle = "rgba(255, 255, 255, 0.85)";
    context.fillRect(0, 0, bandCanvas.width, 3);
    context.fillRect(0, bandCanvas.height - 3, bandCanvas.width, 3);
    context.fillStyle = "rgba(230, 236, 240, 0.3)";
    context.fillRect(0, 3, bandCanvas.width, 2);
    context.fillRect(0, bandCanvas.height - 5, bandCanvas.width, 2);

    // Subtle monochrome chevron line along the lower edge — a quiet nod to
    // Ndebele geometry without adding colour.
    context.strokeStyle = "rgba(255, 255, 255, 0.12)";
    context.lineWidth = 2;
    context.beginPath();
    const chevronWidth = 26;
    for (let x = 0; x <= bandCanvas.width; x += chevronWidth) {
      const y = (x / chevronWidth) % 2 === 0 ? bandCanvas.height - 20 : bandCanvas.height - 10;
      if (x === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();

    const slotWidth = bandCanvas.width / tickerItems.length;
    const middleY = bandCanvas.height / 2;
    const toneColors: Record<string, string> = {
      up: "#9fdd66",
      down: "#f58a52",
      gold: "#e3ba70",
    };

    // Separators: thin outline diamonds, with a sparse gold triangle accent.
    tickerItems.forEach((_, index) => {
      const edge = slotWidth * index;
      if (index % 4 === 2) {
        context.fillStyle = "rgba(214, 168, 90, 0.85)";
        context.beginPath();
        context.moveTo(edge, middleY - 11);
        context.lineTo(edge + 12, middleY + 9);
        context.lineTo(edge - 12, middleY + 9);
        context.closePath();
        context.fill();
      } else {
        context.strokeStyle = "rgba(255, 255, 255, 0.5)";
        context.lineWidth = 2.5;
        context.beginPath();
        context.moveTo(edge, middleY - 13);
        context.lineTo(edge + 9, middleY);
        context.lineTo(edge, middleY + 13);
        context.lineTo(edge - 9, middleY);
        context.closePath();
        context.stroke();
      }
    });

    context.textAlign = "left";
    context.textBaseline = "middle";
    context.shadowColor = "rgba(10, 16, 22, 0.6)";
    context.shadowBlur = 6;
    const iconRadius = 24;
    const iconGap = 12;
    tickerItems.forEach((item, index) => {
      const middle = slotWidth * index + slotWidth / 2;
      context.font = "800 44px Arial, sans-serif";
      const symbolWidth = context.measureText(item.symbol).width;
      context.font = "600 28px Arial, sans-serif";
      const changeWidth = context.measureText(item.change).width;
      const iconWidth = item.icon ? iconRadius * 2 + iconGap : 0;
      const startX = middle - (iconWidth + symbolWidth + 14 + changeWidth) / 2;

      if (item.icon) {
        drawTickerIcon(context, item.icon, startX + iconRadius, middleY, iconRadius);
      }
      context.font = "800 44px Arial, sans-serif";
      context.fillStyle = item.brand ? "#e3ba70" : "#ffffff";
      context.fillText(item.symbol, startX + iconWidth, middleY);
      context.font = "600 28px Arial, sans-serif";
      context.fillStyle = toneColors[item.tone];
      context.fillText(item.change, startX + iconWidth + symbolWidth + 14, middleY);
    });
    return bandCanvas;
  };

  const influenceCanvas = createInfluenceTexture();
  const sphereOfInfluence = new THREE.Group();
  // Steeper tilt gives the band a clearer elliptical wrap around the planet.
  sphereOfInfluence.rotation.set(0.16, 0, -0.03);
  scene.add(sphereOfInfluence);
  let influenceTexture: THREE.CanvasTexture | null = null;
  if (influenceCanvas) {
    influenceTexture = new THREE.CanvasTexture(influenceCanvas);
    influenceTexture.colorSpace = THREE.SRGBColorSpace;
    influenceTexture.wrapS = THREE.RepeatWrapping;
    influenceTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const influenceGeometry = new THREE.CylinderGeometry(1.38, 1.38, 0.125, 160, 1, true);
    const influenceBack = new THREE.Mesh(
      influenceGeometry,
      new THREE.MeshBasicMaterial({
        color: 0xdfe3e6,
        transparent: true,
        opacity: 0.1,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    );
    influenceBack.renderOrder = 10;
    sphereOfInfluence.add(influenceBack);

    const influenceBand = new THREE.Mesh(
      influenceGeometry,
      new THREE.MeshBasicMaterial({
        map: influenceTexture,
        transparent: true,
        opacity: 0.9,
        side: THREE.FrontSide,
        depthWrite: false,
      }),
    );
    influenceBand.renderOrder = 11;
    sphereOfInfluence.add(influenceBand);
  }

  const sparklePositions: number[] = [];
  const sparkleColors: number[] = [];
  const sparklePhases: number[] = [];
  const sparkleScales: number[] = [];
  const sparkleTeal = new THREE.Color(0xece5d6);
  const sparkleCyan = new THREE.Color(0xf8f5ec);
  const sparkleGold = new THREE.Color(0xd8b878);
  const sparkleOrange = new THREE.Color(0xcdbb98);
  const sparkleGreen = new THREE.Color(0xefe9dc);
  for (let index = 0; index < 25; index += 1) {
    const longitude = random() * Math.PI * 2;
    const vertical = random() * 2 - 1;
    const horizontal = Math.sqrt(1 - vertical * vertical);
    const radius = 1.07 + random() * 0.17;
    sparklePositions.push(
      horizontal * Math.cos(longitude) * radius,
      vertical * radius,
      horizontal * Math.sin(longitude) * radius,
    );
    const colorChoice = random();
    const sparkleColor = colorChoice < 0.14
      ? sparkleOrange
      : colorChoice < 0.3
        ? sparkleGold
        : colorChoice < 0.47
          ? sparkleGreen
          : colorChoice < 0.72
            ? sparkleTeal
            : sparkleCyan;
    sparkleColors.push(sparkleColor.r, sparkleColor.g, sparkleColor.b);
    sparklePhases.push(random() * Math.PI * 2);
    sparkleScales.push(0.7 + random() * 1.15);
  }

  const sparkleGeometry = new THREE.BufferGeometry();
  sparkleGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(sparklePositions, 3),
  );
  sparkleGeometry.setAttribute(
    "color",
    new THREE.Float32BufferAttribute(sparkleColors, 3),
  );
  sparkleGeometry.setAttribute(
    "phase",
    new THREE.Float32BufferAttribute(sparklePhases, 1),
  );
  sparkleGeometry.setAttribute(
    "pointScale",
    new THREE.Float32BufferAttribute(sparkleScales, 1),
  );
  const sparkleMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    uniforms: {
      time: shieldUniforms.time,
      pointSize: { value: 7.0 },
    },
    vertexShader: `
      uniform float pointSize;
      attribute float phase;
      attribute float pointScale;
      varying vec3 pointColor;
      varying float pointPhase;

      void main() {
        pointColor = color;
        pointPhase = phase;
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = pointSize * pointScale * (4.8 / -viewPosition.z);
        gl_Position = projectionMatrix * viewPosition;
      }
    `,
    fragmentShader: `
      uniform float time;
      varying vec3 pointColor;
      varying float pointPhase;

      void main() {
        float distanceFromCenter = distance(gl_PointCoord, vec2(0.5));
        if (distanceFromCenter > 0.5) discard;
        float core = 1.0 - smoothstep(0.04, 0.18, distanceFromCenter);
        float glow = 1.0 - smoothstep(0.08, 0.5, distanceFromCenter);
        float twinkle = 0.78 + sin(time * 0.8 + pointPhase) * 0.16;
        gl_FragColor = vec4(pointColor, (core + glow * 0.5) * twinkle);
      }
    `,
  });
  const shieldSparkles = new THREE.Points(sparkleGeometry, sparkleMaterial);
  shieldSparkles.renderOrder = 10;
  atmosphericShield.add(shieldSparkles);

  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.6);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.updateProjectionMatrix();
    africaPointsMaterial.uniforms.pointSize.value = 2.3 * pixelRatio;
    worldPointsMaterial.uniforms.pointSize.value = 2.15 * pixelRatio;
    circuitNodeMaterial.uniforms.pointSize.value = 3.4 * pixelRatio;
    sparkleMaterial.uniforms.pointSize.value = 7.0 * pixelRatio;
  };

  const render = (time: number) => {
    const seconds = time / 1000;
    globe.rotation.y = globeBaseRotationY + seconds * globeRotationSpeed;
    shieldUniforms.time.value = seconds;
    atmosphericShield.rotation.y = seconds * 0.012;
    shieldCurrent.rotation.y = seconds * 0.016;
    if (influenceTexture) influenceTexture.offset.x = seconds * 0.011;
    packets.forEach((packet, index) => {
      const progress = (seconds * (0.045 + index * 0.003) + index / packets.length) % 1;
      packet.position.copy(routeCurves[index].getPointAt(progress));
    });
    renderer.render(scene, camera);
  };

  let animationFrame = 0;
  let running = false;
  const loop = (time: number) => {
    render(time);
    animationFrame = window.requestAnimationFrame(loop);
  };
  const start = () => {
    if (running || reduceMotion.matches) return;
    running = true;
    animationFrame = window.requestAnimationFrame(loop);
  };
  const stop = () => {
    running = false;
    window.cancelAnimationFrame(animationFrame);
  };

  resize();
  render(0);
  start();

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    document.hidden ? stop() : start();
  });
  new IntersectionObserver(
    ([entry]) => (entry.isIntersecting ? start() : stop()),
    { threshold: 0.02 },
  ).observe(canvas);
  reduceMotion.addEventListener("change", () => {
    if (reduceMotion.matches) {
      stop();
      render(0);
    } else {
      start();
    }
  });

  // Geography is built in one pass and the page preloader waits for it, so
  // the globe never shows half-populated continents during first rotations.
  const announceGlobeReady = () => {
    (window as unknown as { __pozaGlobeReady?: boolean }).__pozaGlobeReady = true;
    window.dispatchEvent(new CustomEvent("poza:globe-ready"));
  };

  const loadGeography = async () => {
    const [{ feature }, topologyModule] = await Promise.all([
      import("topojson-client"),
      import("world-atlas/countries-110m.json"),
    ]);
    const topology = topologyModule.default as unknown as Topology;
    const countries = feature(
      topology,
      topology.objects.countries,
    ) as unknown as FeatureCollection<CountryGeometry>;
    const africa = countries.features.filter((country) =>
      africaCountryIds.has(Number(country.id)),
    );

    const worldBoundaries = new THREE.LineSegments(
      boundaryGeometry(countries.features, 1.008),
      new THREE.LineBasicMaterial({
        color: 0xe8e2d4,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );
    worldBoundaries.renderOrder = 3;
    globe.add(worldBoundaries);

    const africaBoundaries = new THREE.LineSegments(
      boundaryGeometry(africa, 1.016),
      new THREE.LineBasicMaterial({
        color: 0xf3eee1,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
    );
    africaBoundaries.renderOrder = 5;
    globe.add(africaBoundaries);

    const worldPointPositions: number[] = [];
    const worldPointColors: number[] = [];
    for (let latitude = -58; latitude <= 82; latitude += 1.75) {
      for (let longitude = -180; longitude <= 180; longitude += 1.75) {
        if (random() > 0.6) continue; // ~40% lower point density
        const sampleLongitude = longitude + (random() - 0.5) * 0.7;
        const sampleLatitude = latitude + (random() - 0.5) * 0.7;
        const country = countries.features.find((candidate) =>
          pointInCountry(sampleLongitude, sampleLatitude, candidate),
        );
        if (!country || africaCountryIds.has(Number(country.id))) continue;

        const point = toSphere(sampleLongitude, sampleLatitude, 1.014);
        const colorChoice = random();
        const color =
          colorChoice < 0.035 ? gold : colorChoice < 0.16 ? worldPale : worldCyan;
        worldPointPositions.push(point.x, point.y, point.z);
        worldPointColors.push(color.r, color.g, color.b);
      }
    }
    addDots(worldPointPositions, worldPointColors, worldPointsMaterial);

    const africaPointPositions: number[] = [];
    const africaPointColors: number[] = [];
    for (let latitude = -35; latitude <= 38; latitude += 1.35) {
      for (let longitude = -18; longitude <= 52; longitude += 1.35) {
        const sampleLongitude = longitude + (random() - 0.5) * 0.44;
        const sampleLatitude = latitude + (random() - 0.5) * 0.44;
        if (
          !africa.some((country) =>
            pointInCountry(sampleLongitude, sampleLatitude, country),
          )
        ) {
          continue;
        }
        const point = toSphere(sampleLongitude, sampleLatitude, 1.022);
        const colorChoice = random();
        const color = colorChoice < 0.16 ? gold : colorChoice < 0.28 ? pale : cyan;
        africaPointPositions.push(point.x, point.y, point.z);
        africaPointColors.push(color.r, color.g, color.b);
      }
    }
    addDots(africaPointPositions, africaPointColors, africaPointsMaterial);
    if (!running) render(0);
  };
  loadGeography()
    .catch((error) => {
      console.error("Poza globe geography failed to load", error);
    })
    .finally(announceGlobeReady);
}