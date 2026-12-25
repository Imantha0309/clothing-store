import { Canvas } from '@react-three/fiber';
import { DunePlane } from './DunePlane';
import { SandParticles } from './SandParticles';

export type HeroCanvasProps = {
  particleCount: number;
  particleColor: string;
  paused: boolean;
};

export function HeroCanvas({ particleCount, particleColor, paused }: HeroCanvasProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
      <Canvas
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 1], fov: 50 }}
        frameloop={paused ? 'never' : 'always'}
      >
        <DunePlane />
        <SandParticles count={particleCount} color={particleColor} />
      </Canvas>
    </div>
  );
}
