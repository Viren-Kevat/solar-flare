import { MutableRefObject, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { burstFragment, glowFragment, planeVertex, sunFragment, sunVertex } from './shaders';
import { lowPower } from './store';

type Props = {
  /** 0 = dim ember, 1 = full brightness, >1 = flare. Defaults to 1. */
  bright?: MutableRefObject<number>;
  light?: boolean;
  /** Makes the sun tappable (an invisible, slightly larger hit sphere). */
  onTap?: () => void;
};

/** Procedural sun: noise surface + logo-style sunburst + glow billboards. */
export default function Sun({ bright, light = true, onTap }: Props) {
  const billboard = useRef<THREE.Group>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const u = useMemo(
    () => ({
      sun: { uTime: { value: 0 }, uBright: { value: 1 } },
      burst: { uTime: { value: 0 }, uIntensity: { value: 1 } },
      glow: { uColor: { value: new THREE.Color('#ffb347') }, uIntensity: { value: 0.9 } },
      halo: { uColor: { value: new THREE.Color('#4d96d2') }, uIntensity: { value: 0.22 } },
    }),
    [],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const b = bright ? bright.current : 1;
    u.sun.uTime.value = t;
    u.sun.uBright.value = b;
    u.burst.uTime.value = t;
    u.burst.uIntensity.value = Math.pow(Math.min(b, 1.6), 1.6);
    u.glow.uIntensity.value = 0.15 + 0.75 * Math.min(b, 1.8);
    u.halo.uIntensity.value = 0.22 * Math.min(b, 1.5);
    if (lamp.current) lamp.current.intensity = 60 * b;
    if (billboard.current) billboard.current.quaternion.copy(state.camera.quaternion);
  });

  const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const;

  return (
    <group>
      {onTap && (
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onTap();
          }}
          onPointerOver={() => (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = '')}
        >
          <sphereGeometry args={[1.9, 16, 16]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      <mesh>
        <sphereGeometry args={lowPower() ? [1.15, 48, 48] : [1.15, 96, 96]} />
        <shaderMaterial uniforms={u.sun} vertexShader={sunVertex} fragmentShader={sunFragment} />
      </mesh>
      <group ref={billboard}>
        <mesh position={[0, 0, -0.2]} renderOrder={-1}>
          <planeGeometry args={[16, 16]} />
          <shaderMaterial uniforms={u.halo} vertexShader={planeVertex} fragmentShader={glowFragment} {...additive} />
        </mesh>
        <mesh position={[0, 0, -0.1]}>
          <planeGeometry args={[6.5, 6.5]} />
          <shaderMaterial uniforms={u.burst} vertexShader={planeVertex} fragmentShader={burstFragment} {...additive} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[5, 5]} />
          <shaderMaterial uniforms={u.glow} vertexShader={planeVertex} fragmentShader={glowFragment} {...additive} />
        </mesh>
      </group>
      {light && <pointLight ref={lamp} color="#ffd27a" intensity={60} distance={30} decay={1.6} />}
    </group>
  );
}
