import * as THREE from 'three';
/**
 * Shell and atmospheric current shaders adapted directly from Poza's August globe.
 * Source: 8dd559fa8a4ab31a66db587b766b46f45f14d076, src/scripts/hero-globe.ts.
 * These shader blocks also exist in fe24212992a345404c98acc5a1da3ce7eff01066.
 * Price ticker, asset icons, city nodes and transaction packets are intentionally omitted.
 */
export function addHistoricalAtmosphere(scene: THREE.Scene, globe: THREE.Group) {
 const sphereGeometry = new THREE.SphereGeometry(1, 64, 48);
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

  const shieldUniforms = {
    time: { value: 0 },
    color: { value: new THREE.Color(0xdcd6c8) },
    warmColor: { value: new THREE.Color(0xd6bd8c) },
    accentColor: { value: new THREE.Color(0xc4b294) },
    successColor: { value: new THREE.Color(0xe4dfd2) },
  };
  const atmosphericShield = new THREE.Mesh(
    new THREE.SphereGeometry(1.26, 64, 48),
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
          worldNormal = normalize(mat3(modelMatrix) * normal);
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
    new THREE.SphereGeometry(1.11, 64, 48),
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


 return (seconds: number) => {
  shieldUniforms.time.value = seconds;
  atmosphericShield.rotation.y = seconds * .012;
  shieldCurrent.rotation.y = seconds * .016;
 };
}
