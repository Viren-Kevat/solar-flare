import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { motion, lowPower } from './store';
import { photonFragment, photonVertex } from './shaders';
import SolarPanelMesh from './SolarPanelMesh';
import Sun from './Sun';
import { haptic } from '../hooks/haptic';

const damp = THREE.MathUtils.damp;

function Photons({ count }: { count: number }) {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const dir = new Float32Array(count * 3);
    const speed = new Float32Array(count);
    const offset = new Float32Array(count);
    const v = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      v.randomDirection();
      v.y *= 0.55; // flatten towards the orbital plane
      v.normalize();
      dir.set([v.x, v.y, v.z], i * 3);
      speed[i] = 0.04 + Math.random() * 0.08;
      offset[i] = Math.random();
    }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute('aDir', new THREE.BufferAttribute(dir, 3));
    g.setAttribute('aSpeed', new THREE.BufferAttribute(speed, 1));
    g.setAttribute('aOffset', new THREE.BufferAttribute(offset, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 12);
    return g;
  }, [count]);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uSize: { value: 9 }, uColor: { value: new THREE.Color('#ffd76a') } }),
    [],
  );
  useFrame((_, dt) => {
    // photons stream faster while the sun is flaring
    uniforms.uTime.value += dt * (1 + motion.flare * 5);
    uniforms.uSize.value = 9 + motion.flare * 7;
  });
  return (
    <points geometry={geometry}>
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={photonVertex}
        fragmentShader={photonFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function PanelRing({ count = 9, radius = 4.2 }) {
  const ring = useRef<THREE.Group>(null);
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        return { a, bob: Math.random() * Math.PI * 2, scale: 0.85 + Math.random() * 0.4 };
      }),
    [count],
  );
  const panels = useRef<(THREE.Group | null)[]>([]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    if (ring.current) ring.current.rotation.y += dt * (0.08 + motion.spin);
    panels.current.forEach((p, i) => {
      if (!p) return;
      const it = items[i];
      p.position.set(Math.cos(it.a) * radius, Math.sin(t * 0.6 + it.bob) * 0.25, Math.sin(it.a) * radius);
      p.lookAt(0, 0, 0);
      p.rotateZ(Math.sin(t * 0.3 + it.bob) * 0.15);
    });
  });

  return (
    <group rotation={[0.38, 0, -0.12]}>
      <group ref={ring}>
        {items.map((it, i) => (
          <group key={i} ref={(el) => (panels.current[i] = el)} scale={it.scale}>
            <SolarPanelMesh width={1.2} height={0.75} cols={6} rows={4} />
          </group>
        ))}
      </group>
      {/* faint orbit line */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius - 0.005, radius + 0.005, 160]} />
        <meshBasicMaterial color="#80b4de" transparent opacity={0.18} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Rig() {
  const group = useRef<THREE.Group>(null);
  const bright = useRef(1);
  const { camera, size } = useThree();
  // mobile: park the sun in the clear stage above the copy (see .hero__content padding on ≤767px)
  // and scale the group so the sun fits that stage, instead of sitting behind the headline
  const fit = useRef({ key: '', y: 1.6, scale: 1 });
  useFrame((_, dt) => {
    // decay touch-driven spin and tap flare
    motion.spin *= Math.exp(-dt * 1.4);
    motion.flare = Math.max(0, motion.flare - dt * 0.7);
    bright.current = 1 + motion.flare * 0.9;

    const mobile = size.width < 768;
    const p = motion.hero;
    const baseZ = mobile ? 13 : 10;
    camera.position.z = damp(camera.position.z, baseZ - p * 3.5, 4, dt);
    camera.position.x = damp(camera.position.x, motion.mouseX * 0.6, 3, dt);
    camera.position.y = damp(camera.position.y, -motion.mouseY * 0.4 + p * 1.2, 3, dt);
    camera.lookAt(0, p * 0.6, 0);
    const key = `${size.width}x${size.height}`;
    if (mobile && fit.current.key !== key) {
      const eyebrow = document.querySelector<HTMLElement>('.hero__eyebrow');
      const navH = 72;
      const stageBottom = eyebrow ? eyebrow.offsetTop : size.height * 0.45;
      const usable = Math.max(160, stageBottom - navH);
      const centerPx = navH + usable / 2;
      const halfH = baseZ * Math.tan(THREE.MathUtils.degToRad(20)); // fov 40
      const pxPerUnit = size.height / (2 * halfH);
      const sunPx = Math.min(size.width * 0.24, usable * 0.28);
      fit.current = { key, y: halfH * (1 - (2 * centerPx) / size.height), scale: sunPx / 1.15 / pxPerUnit };
    }
    if (group.current) {
      const targetX = mobile ? 0 : 2.6;
      const targetY = mobile ? fit.current.y : 0.2;
      const s = mobile ? fit.current.scale : 1;
      group.current.scale.setScalar(damp(group.current.scale.x, s, 4, dt));
      group.current.position.x = damp(group.current.position.x, targetX, 3, dt);
      const y = THREE.MathUtils.lerp(-7, targetY + p * 1.5, motion.intro);
      group.current.position.y = damp(group.current.position.y, y, 3, dt);
      group.current.rotation.z = damp(group.current.rotation.z, motion.mouseX * 0.08, 2, dt);
    }
  });
  return (
    <group ref={group} position={[2.6, -6, 0]}>
      <Sun
        bright={bright}
        onTap={() => {
          motion.flare = 1;
          motion.spin += 1.6;
          haptic(12);
        }}
      />
      <PanelRing />
      <Photons count={lowPower() ? 320 : 1400} />
    </group>
  );
}

export default function HeroScene({ active }: { active: boolean }) {
  const low = lowPower();
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, low ? 1.25 : 1.75]}
      camera={{ position: [0, 0, 10], fov: 40 }}
      gl={{ antialias: false, powerPreference: 'high-performance', alpha: false }}
    >
      <color attach="background" args={['#020a18']} />
      <fog attach="fog" args={['#020a18', 14, 34]} />
      <ambientLight intensity={0.35} color="#7fb6ff" />
      <directionalLight position={[-6, 4, 6]} intensity={0.6} color="#9ccfff" />
      <Stars radius={60} depth={40} count={low ? 900 : 2500} factor={3} saturation={0} fade speed={0.6} />
      <Rig />
      {!low && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={1.05} luminanceThreshold={0.55} luminanceSmoothing={0.2} />
          <Vignette eskil={false} offset={0.25} darkness={0.75} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
