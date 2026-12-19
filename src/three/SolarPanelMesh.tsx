import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { cellFragment, cellVertex } from './shaders';

type Props = {
  width?: number;
  height?: number;
  cols?: number;
  rows?: number;
  glow?: { current: number };
  frame?: boolean;
} & JSX.IntrinsicElements['group'];

/** A solar module: shader-driven PV cells inside an aluminium frame. */
export function useCellMaterial(cols: number, rows: number) {
  return useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uGlow: { value: 0 },
          uGrid: { value: new THREE.Vector2(cols, rows) },
          uOpacity: { value: 1 },
        },
        vertexShader: cellVertex,
        fragmentShader: cellFragment,
        side: THREE.DoubleSide,
      }),
    [cols, rows],
  );
}

export default function SolarPanelMesh({
  width = 1.2,
  height = 0.75,
  cols = 6,
  rows = 4,
  glow,
  frame = true,
  ...group
}: Props) {
  const material = useCellMaterial(cols, rows);
  const t = 0.035;

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    if (glow) material.uniforms.uGlow.value = glow.current;
  });

  return (
    <group {...group}>
      <mesh material={material}>
        <planeGeometry args={[width, height]} />
      </mesh>
      {frame && (
        <group>
          {[
            [0, height / 2 + t / 2, width + t * 2, t],
            [0, -height / 2 - t / 2, width + t * 2, t],
            [width / 2 + t / 2, 0, t, height],
            [-width / 2 - t / 2, 0, t, height],
          ].map(([x, y, w, h], i) => (
            <mesh key={i} position={[x, y, 0]}>
              <boxGeometry args={[w, h, t * 1.2]} />
              <meshStandardMaterial color="#c9d3df" metalness={0.9} roughness={0.28} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
