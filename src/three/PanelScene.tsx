import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Html, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { motion, lowPower } from './store';
import { flowFragment, planeVertex } from './shaders';
import { useCellMaterial } from './SolarPanelMesh';

const { damp, smoothstep, lerp } = THREE.MathUtils;
const W = 3.2;
const H = 2.0;

/* phase helpers driven by section progress (0..1) */
const phase = (p: number) => ({
  photons: 1 - smoothstep(p, 0.2, 0.3),
  explode: smoothstep(p, 0.25, 0.42) * (1 - smoothstep(p, 0.74, 0.86)),
  glow: smoothstep(p, 0.5, 0.6),
  flow: smoothstep(p, 0.76, 0.86),
  labels: smoothstep(p, 0.34, 0.42) * (1 - smoothstep(p, 0.5, 0.56)),
});

type Layer = { key: string; label: string; spec: string; z: number; offset: number };
const LAYERS: Layer[] = [
  { key: 'glass', label: 'Tempered glass', spec: '3.2 mm · anti-reflective', z: 0.05, offset: 2 },
  { key: 'eva1', label: 'EVA encapsulant', spec: 'UV-stable bonding', z: 0.03, offset: 1 },
  { key: 'cells', label: 'PERC / TOPCon cells', spec: '21–22.5% efficiency', z: 0.0, offset: 0 },
  { key: 'eva2', label: 'EVA encapsulant', spec: 'moisture barrier', z: -0.03, offset: -1 },
  { key: 'back', label: 'Backsheet', spec: 'electrical insulation', z: -0.05, offset: -2 },
  { key: 'frame', label: 'Aluminium frame', spec: 'anodised · 30–35 mm', z: -0.06, offset: -3 },
];

function LayerLabel({ layer, opacity }: { layer: Layer; opacity: { current: number } }) {
  const el = useRef<HTMLDivElement>(null);
  useFrame(() => {
    if (el.current) el.current.style.opacity = String(opacity.current);
  });
  return (
    <Html position={[W / 2 + 0.1, 0, 0]} zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
      <div ref={el} className="layer-label" style={{ opacity: 0 }}>
        <span className="layer-label__line" />
        <span className="layer-label__text">
          <strong>{layer.label}</strong>
          <em>{layer.spec}</em>
        </span>
      </div>
    </Html>
  );
}

function Frame() {
  const t = 0.06;
  return (
    <group>
      {[
        [0, H / 2 + t / 2, W + t * 2, t],
        [0, -H / 2 - t / 2, W + t * 2, t],
        [W / 2 + t / 2, 0, t, H],
        [-W / 2 - t / 2, 0, t, H],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0]}>
          <boxGeometry args={[w, h, 0.12]} />
          <meshStandardMaterial color="#d5dde8" metalness={1} roughness={0.22} />
        </mesh>
      ))}
      <mesh position={[0, H * 0.28, -0.1]}>
        <boxGeometry args={[0.5, 0.3, 0.12]} />
        <meshStandardMaterial color="#1a1f27" roughness={0.6} />
      </mesh>
    </group>
  );
}

function Module() {
  const group = useRef<THREE.Group>(null);
  const layerRefs = useRef<(THREE.Group | null)[]>([]);
  const glow = useRef(0);
  const labelOpacity = useRef(0);
  const cellMat = useCellMaterial(10, 6);
  const { size } = useThree();

  useFrame((state, dt) => {
    const ph = phase(motion.panel);
    const t = state.clock.elapsedTime;
    cellMat.uniforms.uTime.value = t;
    glow.current = damp(glow.current, ph.glow, 4, dt);
    cellMat.uniforms.uGlow.value = glow.current;
    labelOpacity.current = damp(labelOpacity.current, size.width < 900 ? 0 : ph.labels, 6, dt);

    layerRefs.current.forEach((g, i) => {
      if (!g) return;
      const L = LAYERS[i];
      const target = L.z + L.offset * 0.55 * ph.explode;
      g.position.z = damp(g.position.z, target, 5, dt);
    });

    if (group.current) {
      const p = motion.panel;
      const rx = lerp(-1.05, -0.35, smoothstep(p, 0.15, 0.4)) + smoothstep(p, 0.7, 1) * 0.15;
      const ry = lerp(0.0, 0.75, smoothstep(p, 0.2, 0.45)) - smoothstep(p, 0.55, 0.9) * 1.05;
      group.current.rotation.x = damp(group.current.rotation.x, rx + motion.mouseY * 0.05, 3, dt);
      group.current.rotation.y = damp(group.current.rotation.y, ry + motion.mouseX * 0.08 + motion.panelDrag, 3, dt);
      group.current.position.y = Math.sin(t * 0.8) * 0.05;
    }
  });

  return (
    <group ref={group}>
      {LAYERS.map((L, i) => (
        <group key={L.key} ref={(el) => (layerRefs.current[i] = el)} position={[0, 0, L.z]}>
          {L.key === 'glass' && (
            <mesh>
              <boxGeometry args={[W, H, 0.02]} />
              <meshPhysicalMaterial
                color="#cfe9ff"
                transparent
                opacity={0.14}
                roughness={0.04}
                metalness={0.1}
                clearcoat={1}
                envMapIntensity={1.3}
              />
            </mesh>
          )}
          {(L.key === 'eva1' || L.key === 'eva2') && (
            <mesh>
              <planeGeometry args={[W, H]} />
              <meshStandardMaterial color="#cce1f2" transparent opacity={0.06} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
          )}
          {L.key === 'cells' && (
            <mesh material={cellMat}>
              <planeGeometry args={[W, H]} />
            </mesh>
          )}
          {L.key === 'back' && (
            <mesh>
              <boxGeometry args={[W, H, 0.01]} />
              <meshStandardMaterial color="#eef2f7" roughness={0.7} />
            </mesh>
          )}
          {L.key === 'frame' && <Frame />}
          <LayerLabel layer={L} opacity={labelOpacity} />
        </group>
      ))}
    </group>
  );
}

function PhotonRain({ count = 70 }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const data = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 4.2,
        z: (Math.random() - 0.5) * 2.6,
        speed: 2.5 + Math.random() * 2.5,
        off: Math.random() * 6,
      })),
    [count],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const vis = useRef(1);

  useFrame((state, dt) => {
    vis.current = damp(vis.current, phase(motion.panel).photons, 5, dt);
    if (mat.current) mat.current.opacity = vis.current;
    if (!mesh.current) return;
    mesh.current.visible = vis.current > 0.01;
    const t = state.clock.elapsedTime;
    data.forEach((d, i) => {
      const y = 5 - ((t * d.speed + d.off) % 5.5);
      dummy.position.set(d.x, y, d.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[0.012, 0.7, 0.012]} />
      <meshBasicMaterial ref={mat} color={new THREE.Color(3, 2.3, 0.6)} transparent toneMapped={false} />
    </instancedMesh>
  );
}

function EnergyFlow() {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.6, -0.2, -0.4),
      new THREE.Vector3(1.6, -1.3, -0.6),
      new THREE.Vector3(3.4, -1.6, -0.2),
      new THREE.Vector3(5.5, -1.1, 0.4),
      new THREE.Vector3(8.5, -1.5, 0.2),
    ]);
    return new THREE.TubeGeometry(curve, 160, 0.025, 8, false);
  }, []);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uOpacity: { value: 0 }, uColor: { value: new THREE.Color('#00be62') } }),
    [],
  );
  useFrame((s, dt) => {
    uniforms.uTime.value = s.clock.elapsedTime;
    uniforms.uOpacity.value = damp(uniforms.uOpacity.value, phase(motion.panel).flow, 4, dt);
  });
  return (
    <mesh geometry={geometry}>
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={planeVertex}
        fragmentShader={flowFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function CameraRig() {
  const { camera, size } = useThree();
  useFrame((_, dt) => {
    const mobile = size.width < 900;
    const cam = camera as THREE.PerspectiveCamera;
    // On narrow screens, back the camera off until the module (plus margin) fits the viewport width.
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const fitZ = 1.9 / (tanHalf * (size.width / size.height));
    const z = mobile ? Math.max(9.5, fitZ) : 7.2;
    cam.position.z = damp(cam.position.z, z, 3, dt);
    cam.position.x = damp(cam.position.x, mobile ? 0 : -1.4, 3, dt);
    cam.position.y = damp(cam.position.y, mobile ? z * 0.1 : 0.9, 3, dt);
    // mobile: aim just under the module's centre so it sits mid-way between the heading and the step card
    cam.lookAt(mobile ? 0 : -1.4, mobile ? 0.05 : 0, 0);
  });
  return null;
}

export default function PanelScene({ active }: { active: boolean }) {
  const low = lowPower();
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, low ? 1.25 : 1.75]}
      camera={{ position: [-1.4, 0.9, 7.2], fov: 35 }}
      gl={{ antialias: false, alpha: false }}
    >
      <color attach="background" args={['#030d1f']} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 6, 4]} intensity={2.2} color="#fff1d0" />
      <directionalLight position={[-5, -2, 2]} intensity={0.6} color="#5ab8ff" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 5, -3]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#5ab8ff" position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={4} color="#ffd27a" position={[4, 4, 3]} scale={2} />
      </Environment>
      <CameraRig />
      <group position={[0, 0.2, 0]}>
        <Module />
        <PhotonRain count={low ? 36 : 80} />
        <EnergyFlow />
      </group>
      {!low && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.8} luminanceThreshold={0.75} luminanceSmoothing={0.2} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
