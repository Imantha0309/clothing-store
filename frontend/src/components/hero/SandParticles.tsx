import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { windStore } from './windStore';

type Props = {
  count: number;
  color: string;
};

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uWind;
  uniform float uGust;
  uniform float uPixelRatio;
  attribute float aScale;
  attribute float aRand;
  varying float vAlpha;
  varying float vStretch;

  void main() {
    vec3 pos = position;

    float speed = (0.18 + aScale * 0.22) * (0.55 + length(uWind) + uGust * 0.8);
    float drift = uTime * speed;
    float angle = atan(uWind.y, uWind.x);

    // Move along wind with slight per-particle variation.
    pos.x += drift * (uWind.x * 1.6 + 0.25) + sin(uTime * 0.35 + aRand * 6.2831) * 0.03;
    pos.y += drift * (uWind.y * 0.8) + cos(uTime * 0.25 + aRand * 6.2831) * 0.015;

    // Wrap into bounds.
    vec2 halfBounds = vec2(1.35, 0.95);
    pos.x = mod(pos.x + halfBounds.x, halfBounds.x * 2.0) - halfBounds.x;
    pos.y = mod(pos.y + halfBounds.y, halfBounds.y * 2.0) - halfBounds.y;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float size = (2.0 + aScale * 3.5) * uPixelRatio;
    size *= (1.0 / -mvPosition.z);
    gl_PointSize = clamp(size, 1.0, 7.0);

    vAlpha = 0.18 + aScale * 0.45;
    vStretch = clamp(1.0 + (length(uWind) + uGust) * 1.8, 1.0, 4.5);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec2 uWindDir;
  varying float vAlpha;
  varying float vStretch;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;

    // Stretch along wind direction.
    vec2 dir = normalize(uWindDir + vec2(0.0001, 0.0));
    vec2 perp = vec2(-dir.y, dir.x);
    float along = dot(p, dir);
    float across = dot(p, perp);
    float d = (along * along) / (vStretch * vStretch) + (across * across) * 1.8;

    float alpha = smoothstep(1.0, 0.2, d) * vAlpha;
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(uColor, alpha);
  }
`;

function createGeometry(count: number) {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const rands = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    positions[i3] = (Math.random() * 2 - 1) * 1.35;
    positions[i3 + 1] = (Math.random() * 2 - 1) * 0.95;
    positions[i3 + 2] = (Math.random() * 2 - 1) * 0.1;
    scales[i] = Math.random();
    rands[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute('aRand', new THREE.BufferAttribute(rands, 1));
  return geometry;
}

export function SandParticles({ count, color }: Props) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => createGeometry(count), [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWind: { value: new THREE.Vector2(0.65, -0.12) },
      uGust: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uWindDir: { value: new THREE.Vector2(1, 0) },
      uPixelRatio: { value: 1 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    uniforms.uColor.value.set(color);
  }, [color, uniforms]);

  useFrame((state, delta) => {
    windStore.step(delta);
    const wind = windStore.getState();
    const mat = materialRef.current;
    if (!mat) return;
    mat.uniforms.uTime.value += delta;
    mat.uniforms.uGust.value = wind.gust;
    mat.uniforms.uWind.value.set(
      Math.cos(wind.direction) * wind.strength,
      Math.sin(wind.direction) * wind.strength,
    );
    mat.uniforms.uWindDir.value.set(Math.cos(wind.direction), Math.sin(wind.direction));
    mat.uniforms.uPixelRatio.value = state.viewport.dpr;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </points>
  );
}
