import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { windStore } from './windStore';

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uWind;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.55;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      value += amp * noise(p);
      p = rot * p * 2.0;
      amp *= 0.55;
    }
    return value;
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.02;

    // Sky
    vec3 top = vec3(0.965, 0.937, 0.886);   // ivory
    vec3 mid = vec3(0.918, 0.824, 0.647);   // warm sand
    vec3 low = vec3(0.788, 0.643, 0.416);   // dune
    vec3 sky = mix(low, mid, smoothstep(0.15, 0.72, uv.y));
    sky = mix(sky, top, smoothstep(0.55, 1.0, uv.y));

    // Dune ridges
    float windShift = uWind.x * 0.03;
    float ridge1 = 0.34 + 0.06 * sin((uv.x * 2.2) + windShift + fbm(vec2(uv.x * 1.6 + t, 0.2)) * 1.2);
    float ridge2 = 0.24 + 0.05 * sin((uv.x * 3.4) - 0.6 + windShift * 0.6 + fbm(vec2(uv.x * 2.2 - t * 0.6, 1.7)) * 1.4);
    float ridge3 = 0.16 + 0.035 * sin((uv.x * 5.0) + 0.9 + windShift * 0.4 + fbm(vec2(uv.x * 2.8 + t * 0.3, 3.1)) * 1.1);

    float d1 = smoothstep(ridge1 + 0.01, ridge1 - 0.02, uv.y);
    float d2 = smoothstep(ridge2 + 0.01, ridge2 - 0.02, uv.y);
    float d3 = smoothstep(ridge3 + 0.01, ridge3 - 0.02, uv.y);

    vec3 duneA = vec3(0.827, 0.682, 0.455);
    vec3 duneB = vec3(0.741, 0.576, 0.353);
    vec3 duneC = vec3(0.596, 0.427, 0.247);

    vec3 color = sky;
    color = mix(color, duneA, d1 * 0.95);
    color = mix(color, duneB, d2 * 0.95);
    color = mix(color, duneC, d3 * 0.98);

    // Warm rim light / sun bloom
    vec2 sun = vec2(0.72, 0.62);
    float sunDist = distance(uv, sun);
    float bloom = smoothstep(0.55, 0.0, sunDist);
    color += vec3(0.851, 0.706, 0.357) * bloom * 0.22;

    // Subtle grain
    float grain = (hash(uv * 900.0 + uTime * 0.1) - 0.5) * 0.03;
    color += grain;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function DunePlane() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWind: { value: new THREE.Vector2(0.65, -0.12) },
    }),
    [],
  );

  useFrame((_, delta) => {
    if (materialRef.current) {
      const wind = windStore.getState();
      materialRef.current.uniforms.uTime.value += delta * (0.8 + wind.strength * 0.2);
      materialRef.current.uniforms.uWind.value.set(
        Math.cos(wind.direction) * wind.strength,
        Math.sin(wind.direction) * wind.strength,
      );
    }
  });

  return (
    <mesh scale={[2, 2, 1]}>
      <planeGeometry args={[2, 2, 1, 1]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}
