import { MutableRefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import Sun from './Sun';
import { motion, lowPower } from './store';

type Refs = { bright: MutableRefObject<number>; zoom: MutableRefObject<number> };

function Rig({ zoom }: { zoom: MutableRefObject<number> }) {
  useFrame((state, dt) => {
    const cam = state.camera;
    const z = 15 - zoom.current * 13.4;
    cam.position.z = THREE.MathUtils.damp(cam.position.z, z, 6, dt);
    cam.position.x = THREE.MathUtils.damp(cam.position.x, motion.mouseX * 0.35, 2, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, -motion.mouseY * 0.25, 2, dt);
    cam.lookAt(0, 0, 0);
  });
  return null;
}

export default function LoaderScene({ bright, zoom }: Refs) {
  const low = lowPower();
  return (
    <Canvas dpr={[1, low ? 1.25 : 1.5]} camera={{ position: [0, 0, 15], fov: 40 }} gl={{ antialias: false, alpha: false }}>
      <color attach="background" args={['#020a18']} />
      <Stars radius={50} depth={30} count={low ? 600 : 1500} factor={2.6} saturation={0} fade speed={0.4} />
      <Rig zoom={zoom} />
      <Sun bright={bright} light={false} />
      {!low && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={1.2} luminanceThreshold={0.5} luminanceSmoothing={0.25} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
